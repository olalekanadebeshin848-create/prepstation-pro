// electron-app/main/license/activation.js
// ─────────────────────────────────────────────────────────────────────────────
// Desktop activation vault (Electron Main Process).
// Cryptographically verifies `licenseKeyUsed` against live hardware Device ID on
// every check so manually editing or forging the config file NEVER grants access.
// ─────────────────────────────────────────────────────────────────────────────

const Store = require('electron-store');
const { getUniqueDeviceId } = require('./deviceId');
const { verifyOfflineLicenseDetailed } = require('./rsaVerify');

const store = new Store({
  name: 'scholar_practice_activation',
  encryptionKey: 'sp-activation-vault-v1',
});

function getActivationDetails() {
  try {
    const currentDeviceId = getUniqueDeviceId();
    const saved = store.get('activation');
    if (!saved) {
      return { isActivated: false, deviceId: currentDeviceId, tier: 'basic', expiresAt: null };
    }

    // Anti-piracy check 1: hardware machine GUID must match
    if (saved.deviceId !== currentDeviceId || !saved.licenseKeyUsed) {
      store.delete('activation');
      return { isActivated: false, deviceId: currentDeviceId, tier: 'basic', expiresAt: null, reason: 'DEVICE_MISMATCH' };
    }

    // Anti-piracy check 2: ECDSA signature & expiry must re-verify cleanly
    const verified = verifyOfflineLicenseDetailed(currentDeviceId, saved.licenseKeyUsed, {
      maxSeenTime: saved.maxSeenTime || 0,
    });

    if (!verified.valid) {
      store.delete('activation');
      return { isActivated: false, deviceId: currentDeviceId, tier: 'basic', expiresAt: null, reason: verified.reason };
    }

    // Advance monotonic timestamp for timed licenses
    const now = Date.now();
    if (!saved.maxSeenTime || now - saved.maxSeenTime > 3600000) {
      try {
        store.set('activation', {
          ...saved,
          maxSeenTime: Math.max(now, saved.maxSeenTime || 0),
        });
      } catch {
        // ignore write noise
      }
    }

    return {
      isActivated: true,
      deviceId: currentDeviceId,
      tier: verified.tier || 'premium',
      expiresAt: verified.expiresAt || null,
      activatedAt: saved.activatedAt || null,
    };
  } catch {
    return { isActivated: false, tier: 'basic', expiresAt: null }; // fail closed
  }
}

function checkCurrentActivationStatus() {
  return getActivationDetails().isActivated === true;
}

function saveSuccessfulActivation(enteredKey) {
  try {
    const currentDeviceId = getUniqueDeviceId();
    const verified = verifyOfflineLicenseDetailed(currentDeviceId, enteredKey);
    if (!verified.valid) {
      return { success: false, reason: verified.reason || 'INVALID_KEY' };
    }

    store.set('activation', {
      deviceId: currentDeviceId,
      isActivated: true,
      tier: verified.tier,
      expiresAt: verified.expiresAt,
      activatedAt: new Date().toISOString(),
      maxSeenTime: Date.now(),
      licenseKeyUsed: verified.normalizedKey,
    });
    return {
      success: true,
      tier: verified.tier,
      expiresAt: verified.expiresAt,
    };
  } catch {
    return { success: false, reason: 'STORAGE_ERROR', message: 'Could not write to secure desktop storage.' };
  }
}

module.exports = {
  checkCurrentActivationStatus,
  getActivationDetails,
  saveSuccessfulActivation,
};
