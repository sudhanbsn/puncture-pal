import { useContext } from 'react';
import { ServiceContext } from '../context/ServiceContext';

/**
 * Convenience hook for reading repair requests and toast notifications.
 */
export function useService() {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error('useService must be used inside a <ServiceProvider>.');
  }
  return ctx;
}
