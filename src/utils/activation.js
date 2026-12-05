// src/utils/activation.js
// ─────────────────────────────────────────────────────────────────────────────
// Cross-platform hardware identity and tamper-resistant offline activation.
//
// Security guarantees:
// 1. Mobile hardware fingerprint mixes Device hardware specs + a per-device
//    CSPRNG install salt sealed in expo-secure-store (prevents identical phone
//    models from sharing one key).
// 2. Desktop (Electron) delegates directly to main process (node-machine-id
//    + encrypted electron-store + Node crypto verifier outside renderer DevTools).
// 3. Every startup & check RE-VERIFIES the cryptographic ECDSA P-256 signature
//    stored in `licenseKeyUsed` against the live Device ID and public key.
//    Manually editing local storage / AsyncStorage flags will fail verification
//    and immediately re-lock the app.
// ─────────────────────────────────────────────────────────────────────────────

import * as Device from 'expo-device';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  verifyOfflineLicenseDetailed,
  sha256HexFallback,
} from './security';

const SECURE_STORAGE_KEY = 'scholar_practice_activation_data';
const MOBILE_HW_SALT_KEY = 'scholar_practice_hw_salt_v1';
const WEB_HW_SALT_KEY = 'scholar_practice_web_hw_salt_v1';

const isWeb = Platform.OS === 'web';

function hasDesktopBridge() {
  return typeof window !== 'undefined' && !!window.desktopLicense;
}

async function vaultGet(key) {
  if (isWeb) return AsyncStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function vaultSet(key, val) {
  if (isWeb) return AsyncStorage.setItem(key, val);
  return SecureStore.setItemAsync(key, val);
}

async function vaultDelete(key) {
  if (isWeb) return AsyncStorage.removeItem(key);
  return SecureStore.deleteItemAsync(key);
}

async function sha256Hex(input) {
  try {
    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      input
    );
    if (digest && digest.length >= 64) return digest.toLowerCase();
  } catch {
    // Non-HTTPS browser contexts cannot run WebCrypto SubtleCrypto — fallback to pure-JS SHA-256
  }
  return sha256HexFallback(input);
}

function generateRandomHexSeed(byteCount = 16) {
  try {
    const bytes = Crypto.getRandomBytes(byteCount);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    // Fallback if getRandomBytes throws on unsupported browser env
    const gCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if (gCrypto && typeof gCrypto.getRandomValues === 'function') {
      const buf = new Uint8Array(byteCount);
      gCrypto.getRandomValues(buf);
      return Array.from(buf)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
  }
}

function mapFailureMessage(reason) {
  switch (reason) {
    case 'EMPTY_KEY':
      return 'Please enter an activation key.';
    case 'MALFORMED_KEY':
      return 'Invalid activation key format. Please copy the entire key starting with PSP2-.';
    case 'SIGNATURE_MISMATCH':
      return 'This activation key is invalid or was issued for a different Device ID.';
    case 'EXPIRED':
      return 'This activation license has expired. Contact PrepStation support for renewal.';
    case 'CLOCK_TAMPERED':
      return 'System clock mismatch detected. Restore your device date/time to validate offline license.';
    case 'INVALID_DEVICE_ID':
      return 'Could not determine a valid Hardware Device ID for this device.';
    default:
      return 'Activation verification failed. Ensure the key matches your exact Hardware Device ID.';
  }
}

/**
 * 1. Returns this device's unique, permanent Hardware Device ID (`SP-XXXX-XXXX-XXXX`).
 */
export async function getUniqueDeviceId() {
  try {
    // Electron Desktop uses stable OS machine GUID inside main process
    if (hasDesktopBridge() && typeof window.desktopLicense.getDeviceId === 'function') {
      const desktopId = await window.desktopLicense.getDeviceId();
      if (desktopId && desktopId !== 'SP-ERR-DEVICE-ID') return desktopId;
    }

    if (isWeb) {
      let webSeed = await AsyncStorage.getItem(WEB_HW_SALT_KEY);
      if (!webSeed) {
        webSeed = generateRandomHexSeed(16);
        await AsyncStorage.setItem(WEB_HW_SALT_KEY, webSeed);
      }
      const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'web';
      const fullHash = await sha256Hex(`WEB|${ua}|${webSeed}`);
      const cleanChunk = fullHash.substring(0, 12).toUpperCase();
      return `SP-${cleanChunk.match(/.{1,4}/g).join('-')}`;
    }

    // Native Mobile: combine hardware descriptors + hardware-sealed install salt
    // so even two identical phone models receive distinct Device IDs.
    let deviceSalt = await SecureStore.getItemAsync(MOBILE_HW_SALT_KEY);
    if (!deviceSalt) {
      deviceSalt = generateRandomHexSeed(16);
      await SecureStore.setItemAsync(MOBILE_HW_SALT_KEY, deviceSalt);
    }

    const hardwareFingerprint = [
      Device.brand || 'brand',
      Device.manufacturer || 'mfg',
      Device.modelName || 'model',
      Device.osInternalBuildId || Device.osBuildId || 'build',
      deviceSalt,
    ].join('|');

    const fullSecureHash = await sha256Hex(hardwareFingerprint);
    const cleanChunk = fullSecureHash.substring(0, 12).toUpperCase();
    return `SP-${cleanChunk.match(/.{1,4}/g).join('-')}`;
  } catch (error) {
    console.error('Failed to calculate hardware fingerprint:', error);
    return 'SP-ERR-DEVICE-ID';
  }
}

/**
 * 2. Returns detailed activation status after cryptographic signature verification.
 */
export async function getActivationDetails() {
  try {
    if (hasDesktopBridge()) {
      const deviceId = await window.desktopLicense.getDeviceId();
      if (typeof window.desktopLicense.getActivationDetails === 'function') {
        const res = await window.desktopLicense.getActivationDetails();
        return { deviceId, ...res };
      }
      const isActivated = await window.desktopLicense.checkActivation();
      return { deviceId, isActivated: !!isActivated, tier: isActivated ? 'premium' : 'basic', expiresAt: null };
    }

    const currentDeviceId = await getUniqueDeviceId();
    const savedDataString = await vaultGet(SECURE_STORAGE_KEY);
    if (!savedDataString) {
      return { isActivated: false, deviceId: currentDeviceId, tier: 'basic', expiresAt: null };
    }

    const savedData = JSON.parse(savedDataString);

    // Piracy check 1: device ID mismatch
    if (!savedData || savedData.deviceId !== currentDeviceId || !savedData.licenseKeyUsed) {
      await vaultDelete(SECURE_STORAGE_KEY);
      return { isActivated: false, deviceId: currentDeviceId, tier: 'basic', expiresAt: null, reason: 'DEVICE_MISMATCH' };
    }

    // Piracy check 2: cryptographic re-verification on every read
    const verified = verifyOfflineLicenseDetailed(currentDeviceId, savedData.licenseKeyUsed, {
      maxSeenTime: savedData.maxSeenTime || 0,
    });

    if (!verified.valid) {
      await vaultDelete(SECURE_STORAGE_KEY);
      return {
        isActivated: false,
        deviceId: currentDeviceId,
        tier: 'basic',
        expiresAt: null,
        reason: verified.reason,
      };
    }

    // Advance monotonic timestamp for timed licenses
    const now = Date.now();
    if (!savedData.maxSeenTime || now - savedData.maxSeenTime > 3600000) {
      try {
        await vaultSet(
          SECURE_STORAGE_KEY,
          JSON.stringify({ ...savedData, maxSeenTime: Math.max(now, savedData.maxSeenTime || 0) })
        );
      } catch {
        // non-fatal
      }
    }

    return {
      isActivated: true,
      deviceId: currentDeviceId,
      tier: verified.tier || 'premium',
      expiresAt: verified.expiresAt || null,
      activatedAt: savedData.activatedAt || null,
    };
  } catch {
    return { isActivated: false, deviceId: await getUniqueDeviceId(), tier: 'basic', expiresAt: null };
  }
}

/**
 * 3. Boolean check used throughout the app — always cryptographically re-verified.
 */
export async function checkCurrentActivationStatus() {
  try {
    if (hasDesktopBridge()) {
      return !!(await window.desktopLicense.checkActivation());
    }
    const details = await getActivationDetails();
    return details.isActivated === true;
  } catch {
    return false;
  }
}

/**
 * 4. Verifies `enteredKey` against this exact hardware Device ID completely
 *    offline, and persists the signed license ONLY if cryptographic check passes.
 */
export async function activateWithLicenseKey(enteredKey) {
  const rawKey = String(enteredKey || '').trim();
  if (!rawKey) {
    return { success: false, reason: 'EMPTY_KEY', message: mapFailureMessage('EMPTY_KEY') };
  }

  try {
    // Desktop (Electron main process verifies + stores inside encrypted electron-store)
    if (hasDesktopBridge()) {
      const desktopRes = await window.desktopLicense.activate(rawKey);
      if (desktopRes && desktopRes.success) {
        return {
          success: true,
          tier: desktopRes.tier || 'premium',
          expiresAt: desktopRes.expiresAt || null,
          message: 'PrepStation Pro Premium activated successfully!',
        };
      }
      const reason = desktopRes?.reason || 'SIGNATURE_MISMATCH';
      return {
        success: false,
        reason,
        message: mapFailureMessage(reason),
      };
    }

    const currentDeviceId = await getUniqueDeviceId();
    const verified = verifyOfflineLicenseDetailed(currentDeviceId, rawKey);

    if (!verified.valid) {
      return {
        success: false,
        reason: verified.reason,
        message: mapFailureMessage(verified.reason),
      };
    }

    const activationPayload = {
      deviceId: currentDeviceId,
      isActivated: true,
      tier: verified.tier,
      expiresAt: verified.expiresAt,
      activatedAt: new Date().toISOString(),
      maxSeenTime: Date.now(),
      licenseKeyUsed: verified.normalizedKey,
    };

    await vaultSet(SECURE_STORAGE_KEY, JSON.stringify(activationPayload));
    return {
      success: true,
      tier: verified.tier,
      expiresAt: verified.expiresAt,
      message: 'PrepStation Pro Premium unlocked permanently on this device.',
    };
  } catch (err) {
    console.error('Activation failed:', err);
    return { success: false, reason: 'STORAGE_ERROR', message: 'Could not securely store activation license on this device.' };
  }
}

// Keep legacy export name pointing to verified activation so no bypass is possible.
export async function saveSuccessfulActivation(enteredKey) {
  return activateWithLicenseKey(enteredKey);
}
