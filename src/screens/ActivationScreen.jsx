import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Share,
} from 'react-native';
import { Alert } from '../components/AlertProvider';
import { useApp } from '../context/AppContext';
import { activateWithLicenseKey } from '../utils/activation';

export default function ActivationScreen() {
  const { deviceId, performSecurityCheck } = useApp();
  const [activationKey, setActivationKey] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const copyToClipboard = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(deviceId);
        Alert.alert('Copied!', 'Device ID copied. Send this to your vendor for an offline activation key.');
        return;
      }
      await Share.share({ message: `PrepStation Pro Hardware Device ID:\n${deviceId}` });
    } catch {
      Alert.alert('Your Hardware Device ID', deviceId);
    }
  };

  const handleActivationSubmit = async () => {
    const cleanKey = activationKey.trim();
    if (!cleanKey) {
      Alert.alert('Empty Key', 'Please enter the activation key provided by your vendor.');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await activateWithLicenseKey(cleanKey);
      if (result.success) {
        await performSecurityCheck();
        const expiryMsg = result.expiresAt
          ? `\nValid until: ${new Date(result.expiresAt).toLocaleDateString()}`
          : '\nPlan: Permanent Lifetime Access';
        Alert.alert('Success!', `PrepStation Pro Premium has been unlocked offline.${expiryMsg}`);
      } else {
        Alert.alert('Invalid Activation Key', result.message || 'The key could not be verified for this Device ID.');
      }
    } catch {
      Alert.alert('Activation Error', 'Verification failed. Please check the key and try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.appTitle}>PrepStation Pro</Text>
        <Text style={styles.tagline}>Offline Premium Activation</Text>

        <View style={styles.divider} />

        <Text style={styles.instructionHeading}>Hardware-Locked Offline Activation</Text>
        <Text style={styles.instructionText}>
          Send your unique Hardware Device ID below to your administrator or vendor to receive a signed offline activation key.
        </Text>

        {/* Device ID Display Box */}
        <Text style={styles.label}>Your Unique Hardware Device ID:</Text>
        <TouchableOpacity style={styles.idBox} onPress={copyToClipboard} activeOpacity={0.7}>
          <Text style={styles.deviceIdText} numberOfLines={1}>{deviceId}</Text>
          <Text style={styles.copyHint}>Tap to copy / share ID</Text>
        </TouchableOpacity>

        {/* Key Entry Input Area */}
        <Text style={styles.label}>Enter Activation Key (PSP2-...):</Text>
        <TextInput
          style={styles.input}
          placeholder="Paste your signed PSP2-... activation key here"
          placeholderTextColor="#94a3b8"
          value={activationKey}
          onChangeText={setActivationKey}
          autoCapitalize="characters"
          autoCorrect={false}
          multiline={true}
        />

        {/* Action Activation Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleActivationSubmit}
          disabled={isVerifying}
        >
          {isVerifying ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Verify & Activate Offline</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#1e3a8a',
    textAlign: 'center',
  },
  tagline: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 2,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 16,
  },
  instructionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  instructionText: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  idBox: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  deviceIdText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#0f172a',
    fontWeight: '700',
  },
  copyHint: {
    fontSize: 11,
    color: '#3b82f6',
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#0f172a',
    backgroundColor: '#fff',
    minHeight: 72,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#1d4ed8',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
