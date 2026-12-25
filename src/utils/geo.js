/**
 * Geolocation & Google Maps URL/SDK helpers for Puncture Pal.
 */

export const DEFAULT_CITY_CENTER = {
  lat: 12.9716,
  lng: 77.5946, // Bengaluru center fallback
};

/**
 * Calculates great-circle distance in kilometers between two {lat, lng} points.
 */
export function haversineDistanceKm(a, b) {
  if (!isValidCoords(a) || !isValidCoords(b)) return null;
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Number((R * c).toFixed(2));
}

/**
 * Rough city driving ETA in minutes (assumes ~22 km/h urban speed + 2 min buffer).
 */
export function estimateDriveEtaMins(distanceKm) {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm <= 0.08) return 1;
  const drivingMins = (distanceKm / 22) * 60;
  return Math.max(2, Math.round(drivingMins + 2));
}

export function isValidCoords(coords) {
  return (
    Boolean(coords) &&
    typeof coords.lat === 'number' &&
    typeof coords.lng === 'number' &&
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng)
  );
}

export function formatCoords(coords, decimals = 5) {
  if (!isValidCoords(coords)) return '—';
  const latDir = coords.lat >= 0 ? 'N' : 'S';
  const lngDir = coords.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(coords.lat).toFixed(decimals)}° ${latDir}, ${Math.abs(coords.lng).toFixed(decimals)}° ${lngDir}`;
}

export function buildGoogleMapsPinUrl(coords) {
  if (!isValidCoords(coords)) return 'https://www.google.com/maps';
  return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
}

export function buildGoogleMapsDirectionsUrl(origin, destination) {
  if (!isValidCoords(destination)) return buildGoogleMapsPinUrl(origin);
  if (!isValidCoords(origin)) return buildGoogleMapsPinUrl(destination);
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=driving`;
}

/**
 * Keyless embedded Google Maps URL that renders real Google Maps tiles
 * for any coordinate pair without requiring a billed JS API key.
 */
export function buildGoogleMapsEmbedUrl(coords, zoom = 15) {
  if (!isValidCoords(coords)) {
    return `https://maps.google.com/maps?q=${DEFAULT_CITY_CENTER.lat},${DEFAULT_CITY_CENTER.lng}&z=12&output=embed`;
  }
  return `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=${zoom}&output=embed`;
}

/**
 * Singleton loader for the official Google Maps JavaScript SDK when
 * `VITE_GOOGLE_MAPS_API_KEY` is provided in `.env`.
 */
let mapsLoaderPromise = null;

export function loadGoogleMapsSdk(apiKey) {
  if (!apiKey) {
    return Promise.reject(new Error('Missing VITE_GOOGLE_MAPS_API_KEY'));
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (mapsLoaderPromise) {
    return mapsLoaderPromise;
  }

  mapsLoaderPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById('google-maps-sdk');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google.maps));
      existingScript.addEventListener('error', () => {
        mapsLoaderPromise = null;
        reject(new Error('Failed to load Google Maps SDK.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-sdk';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        mapsLoaderPromise = null;
        reject(new Error('Google Maps script loaded but API object is missing.'));
      }
    };

    script.onerror = () => {
      mapsLoaderPromise = null;
      reject(new Error('Unable to load Google Maps SDK. Check your API key or network.'));
    };

    document.head.appendChild(script);
  });

  return mapsLoaderPromise;
}

/**
 * Reverse-geocodes coordinates to a street address using Google Geocoding API
 * if an API key is configured; otherwise returns a readable GPS label.
 */
export async function reverseGeocodeLabel(coords) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (apiKey && isValidCoords(coords)) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.lat},${coords.lng}&key=${encodeURIComponent(
          apiKey
        )}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results?.[0]?.formatted_address) {
        return data.results[0].formatted_address;
      }
    } catch {
      // Gracefully fall back to formatted lat/lng
    }
  }
  return `Live GPS Location (${formatCoords(coords, 4)})`;
}

/**
 * Linearly interpolates a step from `from` toward `to` by `fraction` (0–1).
 */
export function interpolateCoords(from, to, fraction = 0.18) {
  if (!isValidCoords(from) || !isValidCoords(to)) return to;
  return {
    lat: Number((from.lat + (to.lat - from.lat) * fraction).toFixed(6)),
    lng: Number((from.lng + (to.lng - from.lng) * fraction).toFixed(6)),
    updatedAt: new Date().toISOString(),
  };
}
