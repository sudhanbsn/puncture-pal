import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reusable browser Geolocation hook supporting both one-shot capture
 * (`getCurrentLocation`) and continuous live tracking (`startWatching` / `stopWatching`).
 */
export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const watchIdRef = useRef(null);

  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const formatGeoError = (err) => {
    switch (err?.code) {
      case 1:
        return 'Location permission denied. Please allow location access in your browser settings.';
      case 2:
        return 'GPS signal unavailable right now. Try moving near a window or outdoors.';
      case 3:
        return 'Location request timed out. Please try again.';
      default:
        return err?.message || 'Unable to fetch live GPS location.';
    }
  };

  const toCoordsPayload = (position) => ({
    lat: Number(position.coords.latitude.toFixed(6)),
    lng: Number(position.coords.longitude.toFixed(6)),
    accuracy: Math.round(position.coords.accuracy || 0),
    heading: position.coords.heading ?? null,
    updatedAt: new Date(position.timestamp || Date.now()).toISOString(),
  });

  const getCurrentLocation = useCallback(() => {
    if (!isSupported) {
      const msg = 'Geolocation is not supported by this browser.';
      setError(msg);
      return Promise.reject(new Error(msg));
    }

    setIsLocating(true);
    setError('');

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const payload = toCoordsPayload(position);
          setCoords(payload);
          setIsLocating(false);
          resolve(payload);
        },
        (err) => {
          const msg = formatGeoError(err);
          setError(msg);
          setIsLocating(false);
          reject(new Error(msg));
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 10000,
        }
      );
    });
  }, [isSupported]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && isSupported) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsWatching(false);
  }, [isSupported]);

  const startWatching = useCallback(
    (onUpdate) => {
      if (!isSupported) {
        setError('Geolocation is not supported by this browser.');
        return;
      }

      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }

      setError('');
      setIsWatching(true);

      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const payload = toCoordsPayload(position);
          setCoords(payload);
          setError('');
          if (typeof onUpdate === 'function') {
            onUpdate(payload);
          }
        },
        (err) => {
          setError(formatGeoError(err));
          setIsWatching(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 4000,
        }
      );
    },
    [isSupported]
  );

  // Clean up active GPS watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    coords,
    error,
    isSupported,
    isLocating,
    isWatching,
    getCurrentLocation,
    startWatching,
    stopWatching,
  };
}
