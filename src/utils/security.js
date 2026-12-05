// src/utils/security.js
// ─────────────────────────────────────────────────────────────────────────────
// Pure JS + jsrsasign offline cryptographic license verifier (Android / iOS / Web).
// Verifies ECDSA NIST P-256 (SHA256withECDSA) compact Base32 keys (`PSP2-...`)
// bound strictly to the target device's Hardware Device ID (`SP-XXXX-XXXX-XXXX`).
// ─────────────────────────────────────────────────────────────────────────────

import { KEYUTIL, KJUR } from 'jsrsasign';
import { PUBLIC_KEY_PEM } from './keys';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const EPOCH_START_UTC_MS = Date.UTC(2026, 0, 1, 0, 0, 0, 0); // 2026-01-01
const MS_PER_DAY = 86400000;
const LICENSE_VERSION_2 = 0x02;
const EXPECTED_TOKEN_BYTES = 70; // 1B ver + 1B tier + 2B expDays + 2B nonce + 64B (r||s)
const CLOCK_ROLLBACK_GRACE_MS = 86400000; // 24h tolerance for minor TZ/NTP drift

/**
 * Decodes uppercase RFC 4648 Base32 (no padding) into Uint8Array.
 * Returns null if any non-Base32 character or unexpected bit length appears.
 */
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
  return new Uint8Array(out);
}

function bytesToHex(bytes) {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Pure-JS SHA-256 fallback (used only when WebCrypto / expo-crypto digest is
 * unavailable on non-HTTPS web contexts). Standard FIPS 180-4 SHA-256.
 */
export function sha256HexFallback(input) {
  const utf8 = new TextEncoder().encode(String(input));
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = utf8.length * 8;
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64;
  const msg = new Uint8Array(paddedLen);
  msg.set(utf8);
  msg[utf8.length] = 0x80;
  const view = new DataView(msg.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

/**
 * Formats compact Base32 token string cleanly into PSP2-XXXX-XXXX-... blocks.
 */
export function normalizeActivationKeyString(rawKey) {
  let clean = String(rawKey || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[\s\-_]+/g, '')
    .toUpperCase();
  if (clean.startsWith('PSP2')) {
    clean = clean.slice(4);
  }
  if (!/^[A-Z2-7]{112}$/.test(clean)) return String(rawKey || '').trim();
  const groups = clean.match(/.{1,4}/g) || [];
  return `PSP2-${groups.join('-')}`;
}

/**
 * Computes expiry timestamp (ms UTC) for non-zero expiryDays.
 */
export function computeExpiryTimestampMs(expiryDays) {
  if (!expiryDays || expiryDays <= 0) return null;
  return EPOCH_START_UTC_MS + (expiryDays + 1) * MS_PER_DAY - 1;
}

/**
 * Detailed cryptographic verification against the live Device ID.
 * Returns { valid, reason, tier, expiresAt, normalizedKey }.
 */
export function verifyOfflineLicenseDetailed(deviceId, activationKey, options = {}) {
  try {
    const cleanDeviceId = String(deviceId || '').trim().toUpperCase();
    if (!cleanDeviceId || cleanDeviceId === 'SP-ERR-DEVICE-ID') {
      return { valid: false, reason: 'INVALID_DEVICE_ID' };
    }

    const rawInput = String(activationKey || '').trim();
    if (!rawInput) {
      return { valid: false, reason: 'EMPTY_KEY' };
    }

    // Normalize whitespace/hyphens/case (Base32 is case-insensitive)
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

    const version = bytes[0];
    if (version !== LICENSE_VERSION_2) {
      return { valid: false, reason: 'UNSUPPORTED_VERSION' };
    }

    const tierChar = String.fromCharCode(bytes[1]);
    if (tierChar !== 'P' && tierChar !== 'V') {
      return { valid: false, reason: 'INVALID_TIER' };
    }

    const expiryDays = (bytes[2] << 8) | bytes[3];
    const nonce = (bytes[4] << 8) | bytes[5];
    const concatSigHex = bytesToHex(bytes.subarray(6, 70));

    // Convert IEEE P1363 64-byte (r||s) to ASN.1 DER signature for SHA256withECDSA
    const derSigHex = KJUR.crypto.ECDSA.concatSigToASN1Sig(concatSigHex);
    const signedMessage = `PSP2|${cleanDeviceId}|${tierChar}|${expiryDays}|${nonce}`;

    const pubKeyObj = KEYUTIL.getKey(PUBLIC_KEY_PEM);
    const sigVerifier = new KJUR.crypto.Signature({ alg: 'SHA256withECDSA' });
    sigVerifier.init(pubKeyObj);
    sigVerifier.updateString(signedMessage);

    if (!sigVerifier.verify(derSigHex)) {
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
  } catch (error) {
    console.error('Cryptographic verification crashed:', error);
    return { valid: false, reason: 'VERIFY_ERROR' };
  }
}

/**
 * Boolean wrapper matching legacy verifyOfflineLicense(deviceId, activationKey) signature.
 */
export function verifyOfflineLicense(deviceId, activationKey) {
  return verifyOfflineLicenseDetailed(deviceId, activationKey).valid === true;
}
