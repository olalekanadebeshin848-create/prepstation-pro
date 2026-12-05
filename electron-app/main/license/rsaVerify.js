// electron-app/main/license/rsaVerify.js
// ─────────────────────────────────────────────────────────────────────────────
// Desktop (Electron Main Process) port of src/utils/security.js.
// Verifies ECDSA NIST P-256 (SHA256withECDSA) compact Base32 keys (`PSP2-...`)
// using native Node crypto (with jsrsasign fallback) cleanly offline.
// ─────────────────────────────────────────────────────────────────────────────

const crypto = require('crypto');
const { KEYUTIL, KJUR } = require('jsrsasign');
const { PUBLIC_KEY_PEM } = require('./keys');

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const EPOCH_START_UTC_MS = Date.UTC(2026, 0, 1, 0, 0, 0, 0);
const MS_PER_DAY = 86400000;
const LICENSE_VERSION_2 = 0x02;
const EXPECTED_TOKEN_BYTES = 70;
const CLOCK_ROLLBACK_GRACE_MS = 86400000;

function decodeBase32(str) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (let i = 0; i < str.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(str[i]);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
    }
  }
  return Buffer.from(out);
}

function normalizeActivationKeyString(rawKey) {
  let clean = String(rawKey || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[\s\-_]+/g, '')
    .toUpperCase();
  if (clean.startsWith('PSP2')) clean = clean.slice(4);
  if (!/^[A-Z2-7]{112}$/.test(clean)) return String(rawKey || '').trim();
  const groups = clean.match(/.{1,4}/g) || [];
  return `PSP2-${groups.join('-')}`;
}

function computeExpiryTimestampMs(expiryDays) {
  if (!expiryDays || expiryDays <= 0) return null;
  return EPOCH_START_UTC_MS + (expiryDays + 1) * MS_PER_DAY - 1;
}

function verifyOfflineLicenseDetailed(deviceId, activationKey, options = {}) {
  try {
    const cleanDeviceId = String(deviceId || '').trim().toUpperCase();
    if (!cleanDeviceId || cleanDeviceId === 'SP-ERR-DEVICE-ID') {
      return { valid: false, reason: 'INVALID_DEVICE_ID' };
    }

    const rawInput = String(activationKey || '').trim();
    if (!rawInput) {
      return { valid: false, reason: 'EMPTY_KEY' };
    }

    let compact = rawInput
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[\s\-_]+/g, '')
      .toUpperCase();

    if (compact.startsWith('PSP2')) {
      compact = compact.slice(4);
    }

    if (!/^[A-Z2-7]{112}$/.test(compact)) {
      return { valid: false, reason: 'MALFORMED_KEY' };
    }

    const bytes = decodeBase32(compact);
    if (!bytes || bytes.length !== EXPECTED_TOKEN_BYTES) {
      return { valid: false, reason: 'MALFORMED_KEY' };
    }

    if (bytes[0] !== LICENSE_VERSION_2) {
      return { valid: false, reason: 'UNSUPPORTED_VERSION' };
    }

    const tierChar = String.fromCharCode(bytes[1]);
    if (tierChar !== 'P' && tierChar !== 'V') {
      return { valid: false, reason: 'INVALID_TIER' };
    }

    const expiryDays = (bytes[2] << 8) | bytes[3];
    const nonce = (bytes[4] << 8) | bytes[5];
    const concatSigBuf = bytes.subarray(6, 70);
    const signedMessage = `PSP2|${cleanDeviceId}|${tierChar}|${expiryDays}|${nonce}`;

    let verified = false;
    try {
      // Native Node OpenSSL IEEE P1363 verification
      const verifier = crypto.createVerify('SHA256');
      verifier.update(signedMessage);
      verified = verifier.verify(
        { key: PUBLIC_KEY_PEM, dsaEncoding: 'ieee-p1363' },
        concatSigBuf
      );
    } catch {
      // Fallback via jsrsasign DER conversion
      const derHex = KJUR.crypto.ECDSA.concatSigToASN1Sig(concatSigBuf.toString('hex'));
      const pubObj = KEYUTIL.getKey(PUBLIC_KEY_PEM);
      const sig = new KJUR.crypto.Signature({ alg: 'SHA256withECDSA' });
      sig.init(pubObj);
      sig.updateString(signedMessage);
      verified = sig.verify(derHex);
    }

    if (!verified) {
      return { valid: false, reason: 'SIGNATURE_MISMATCH' };
    }

    const expiresMs = computeExpiryTimestampMs(expiryDays);
    const now = typeof options.nowMs === 'number' ? options.nowMs : Date.now();
    const maxSeenTime = typeof options.maxSeenTime === 'number' ? options.maxSeenTime : 0;

    if (maxSeenTime > 0 && now + CLOCK_ROLLBACK_GRACE_MS < maxSeenTime) {
      return { valid: false, reason: 'CLOCK_TAMPERED' };
    }

    if (expiresMs !== null && Math.max(now, maxSeenTime) > expiresMs) {
      return {
        valid: false,
        reason: 'EXPIRED',
        expiresAt: new Date(expiresMs).toISOString(),
      };
    }

    return {
      valid: true,
      reason: 'VALID',
      tier: tierChar === 'V' ? 'vip_premium' : 'premium',
      expiresAt: expiresMs !== null ? new Date(expiresMs).toISOString() : null,
      normalizedKey: normalizeActivationKeyString(rawInput),
    };
  } catch (err) {
    console.error('Cryptographic verification crashed:', err);
    return { valid: false, reason: 'VERIFY_ERROR' };
  }
}

function verifyOfflineLicense(deviceId, activationKey) {
  return verifyOfflineLicenseDetailed(deviceId, activationKey).valid === true;
}

module.exports = {
  verifyOfflineLicense,
  verifyOfflineLicenseDetailed,
  normalizeActivationKeyString,
};
