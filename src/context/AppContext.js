import React, { createContext, useState, useEffect, useContext } from 'react';
import { getActivationDetails, getUniqueDeviceId } from '../utils/activation';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [isActivated, setIsActivated] = useState(false);
  const [deviceId, setDeviceId] = useState('');
  const [activationDetails, setActivationDetails] = useState({
    isActivated: false,
    tier: 'basic',
    expiresAt: null,
  });
  const [isCheckingSecurity, setIsCheckingSecurity] = useState(true);

  // Refresh hardware Device ID and cryptographically verify offline activation
  async function performSecurityCheck() {
    setIsCheckingSecurity(true);
    try {
      const details = await getActivationDetails();
      const resolvedId = details.deviceId || (await getUniqueDeviceId());
      setDeviceId(resolvedId);
      setIsActivated(details.isActivated === true);
      setActivationDetails({ ...details, deviceId: resolvedId });
    } catch {
      const fallbackId = await getUniqueDeviceId();
      setDeviceId(fallbackId);
      setIsActivated(false);
    } finally {
      setIsCheckingSecurity(false);
    }
  }

  useEffect(() => {
    performSecurityCheck();
  }, []);

  return (
    <AppContext.Provider
      value={{
        isActivated,
        setIsActivated,
        deviceId,
        activationDetails,
        isCheckingSecurity,
        performSecurityCheck,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// Custom hook to quickly fetch safety info inside any screen component
export function useApp() {
  return useContext(AppContext);
}
