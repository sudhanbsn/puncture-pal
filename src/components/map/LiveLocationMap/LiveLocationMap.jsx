import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  MapPin,
  Navigation,
  Radio,
  Wrench,
} from 'lucide-react';
import Badge from '../../ui/Badge/Badge';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  estimateDriveEtaMins,
  formatCoords,
  haversineDistanceKm,
  isValidCoords,
  loadGoogleMapsSdk,
} from '../../../utils/geo';
import { formatDateTime } from '../../../utils/formatters';
import './LiveLocationMap.css';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

/**
 * Dual-mode Google Maps live location tracker for both Vehicle Owners and Technicians.
 *
 * - Mode A (Interactive JS SDK): Automatically activates when `VITE_GOOGLE_MAPS_API_KEY`
 *   is set in `.env`. Displays custom markers for BOTH user and technician with a live
 *   route polyline and auto-fit bounds.
 * - Mode B (Keyless Google Maps Embed fallback): Works out of the box with zero API key,
 *   rendering real Google Maps tiles for the focused live pin (user or technician),
 *   live distance/ETA metrics, and one-click "Open Route in Google Maps" directions.
 */
export default function LiveLocationMap({
  userCoords = null,
  techCoords = null,
  userLabel = 'Vehicle Owner',
  techLabel = 'Technician',
  focus = 'auto', // 'auto' | 'user' | 'tech'
  height = 300,
  isLive = false,
  showControls = true,
  title = 'Live Google Maps Tracking',
}) {
  const mapNodeRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const techMarkerRef = useRef(null);
  const routeLineRef = useRef(null);

  const [sdkState, setSdkState] = useState(MAPS_API_KEY ? 'loading' : 'embed'); // 'loading' | 'ready' | 'embed' | 'error'
  const [sdkError, setSdkError] = useState('');
  const [embedTarget, setEmbedTarget] = useState(() => {
    if (focus === 'tech' && isValidCoords(techCoords)) return 'tech';
    if (focus === 'user' && isValidCoords(userCoords)) return 'user';
    return isValidCoords(techCoords) ? 'tech' : 'user';
  });

  // Update default focus target if coordinates arrive later
  useEffect(() => {
    if (focus === 'tech' && isValidCoords(techCoords)) {
      setEmbedTarget('tech');
    } else if (focus === 'user' && isValidCoords(userCoords)) {
      setEmbedTarget('user');
    } else if (embedTarget === 'tech' && !isValidCoords(techCoords) && isValidCoords(userCoords)) {
      setEmbedTarget('user');
    } else if (embedTarget === 'user' && !isValidCoords(userCoords) && isValidCoords(techCoords)) {
      setEmbedTarget('tech');
    }
  }, [focus, techCoords, userCoords, embedTarget]);

  const distanceKm = useMemo(
    () => haversineDistanceKm(techCoords, userCoords),
    [techCoords, userCoords]
  );

  const computedEta = useMemo(
    () => estimateDriveEtaMins(distanceKm),
    [distanceKm]
  );

  const hasUser = isValidCoords(userCoords);
  const hasTech = isValidCoords(techCoords);
  const activeEmbedCoords =
    embedTarget === 'tech' && hasTech
      ? techCoords
      : hasUser
      ? userCoords
      : hasTech
      ? techCoords
      : null;

  const directionsUrl = buildGoogleMapsDirectionsUrl(techCoords, userCoords);
  const activePinUrl = buildGoogleMapsPinUrl(activeEmbedCoords);

  // Load Google Maps JavaScript SDK when API key is configured
  useEffect(() => {
    if (!MAPS_API_KEY) {
      setSdkState('embed');
      return;
    }

    let cancelled = false;
    loadGoogleMapsSdk(MAPS_API_KEY)
      .then((maps) => {
        if (cancelled || !mapNodeRef.current) return;

        if (!mapInstanceRef.current) {
          const initialCenter = activeEmbedCoords || { lat: 12.9716, lng: 77.5946 };
          mapInstanceRef.current = new maps.Map(mapNodeRef.current, {
            center: initialCenter,
            zoom: 14,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
            ],
          });
        }

        setSdkState('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setSdkError(err.message);
        setSdkState('embed');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync live markers & route polyline when using the JS SDK
  useEffect(() => {
    if (sdkState !== 'ready' || !window.google?.maps || !mapInstanceRef.current) return;
    const maps = window.google.maps;
    const map = mapInstanceRef.current;

    if (hasUser) {
      const pos = { lat: userCoords.lat, lng: userCoords.lng };
      if (!userMarkerRef.current) {
        userMarkerRef.current = new maps.Marker({
          position: pos,
          map,
          title: userLabel,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#e85d04',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          },
        });
      } else {
        userMarkerRef.current.setPosition(pos);
        userMarkerRef.current.setMap(map);
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
    }

    if (hasTech) {
      const pos = { lat: techCoords.lat, lng: techCoords.lng };
      if (!techMarkerRef.current) {
        techMarkerRef.current = new maps.Marker({
          position: pos,
          map,
          title: techLabel,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#0f766e',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          },
        });
      } else {
        techMarkerRef.current.setPosition(pos);
        techMarkerRef.current.setMap(map);
      }
    } else if (techMarkerRef.current) {
      techMarkerRef.current.setMap(null);
    }

    if (hasUser && hasTech) {
      const path = [
        { lat: techCoords.lat, lng: techCoords.lng },
        { lat: userCoords.lat, lng: userCoords.lng },
      ];
      if (!routeLineRef.current) {
        routeLineRef.current = new maps.Polyline({
          path,
          geodesic: true,
          strokeColor: '#e85d04',
          strokeOpacity: 0.85,
          strokeWeight: 4,
          map,
        });
      } else {
        routeLineRef.current.setPath(path);
        routeLineRef.current.setMap(map);
      }

      const bounds = new maps.LatLngBounds();
      bounds.extend(path[0]);
      bounds.extend(path[1]);
      map.fitBounds(bounds, 56);
    } else {
      if (routeLineRef.current) routeLineRef.current.setMap(null);
      const single = hasTech ? techCoords : hasUser ? userCoords : null;
      if (single) {
        map.panTo({ lat: single.lat, lng: single.lng });
      }
    }
  }, [sdkState, hasUser, hasTech, userCoords, techCoords, userLabel, techLabel]);

  const latestUpdate = techCoords?.updatedAt || userCoords?.updatedAt;

  return (
    <div className="live-map">
      <div className="live-map__header">
        <div className="live-map__title-group">
          <span className="live-map__title">
            <Radio size={15} className={isLive ? 'live-map__radio--active' : ''} />
            {title}
          </span>
          <Badge tone={sdkState === 'ready' ? 'success' : 'info'}>
            {sdkState === 'ready' ? 'Live Dual-Pin SDK' : 'Google Maps Live'}
          </Badge>
        </div>

        <div className="live-map__actions">
          {sdkState !== 'ready' && hasUser && hasTech && showControls && (
            <div className="live-map__switch" role="group" aria-label="Switch map focus">
              <button
                type="button"
                className={embedTarget === 'tech' ? 'is-active' : ''}
                onClick={() => setEmbedTarget('tech')}
              >
                <Wrench size={13} /> Tech
              </button>
              <button
                type="button"
                className={embedTarget === 'user' ? 'is-active' : ''}
                onClick={() => setEmbedTarget('user')}
              >
                <MapPin size={13} /> Owner
              </button>
            </div>
          )}

          {hasUser && hasTech ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="live-map__ext-link"
            >
              <Navigation size={13} />
              Route in Google Maps
              <ExternalLink size={12} />
            </a>
          ) : (
            activeEmbedCoords && (
              <a
                href={activePinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="live-map__ext-link"
              >
                <MapPin size={13} />
                Open in Google Maps
                <ExternalLink size={12} />
              </a>
            )
          )}
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="live-map__metrics">
        <div className="live-map__metric">
          <span className="dot dot--user" />
          <div>
            <span className="live-map__metric-label">{userLabel}</span>
            <strong className="tabular">
              {hasUser ? formatCoords(userCoords, 4) : 'Waiting for GPS'}
            </strong>
          </div>
        </div>

        <div className="live-map__metric">
          <span className="dot dot--tech" />
          <div>
            <span className="live-map__metric-label">{techLabel}</span>
            <strong className="tabular">
              {hasTech ? formatCoords(techCoords, 4) : 'Not assigned yet'}
            </strong>
          </div>
        </div>

        {distanceKm !== null && (
          <div className="live-map__metric live-map__metric--eta">
            <div>
              <span className="live-map__metric-label">Live Distance / ETA</span>
              <strong className="tabular">
                {distanceKm} km · ~{computedEta} min
              </strong>
            </div>
          </div>
        )}
      </div>

      {/* Map Viewport */}
      <div className="live-map__viewport" style={{ height }}>
        {sdkState === 'ready' || sdkState === 'loading' ? (
          <div ref={mapNodeRef} className="live-map__canvas" />
        ) : activeEmbedCoords ? (
          <iframe
            title={title}
            className="live-map__iframe"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={buildGoogleMapsEmbedUrl(activeEmbedCoords, hasUser && hasTech ? 14 : 15)}
          />
        ) : (
          <div className="live-map__empty">
            <MapPin size={24} />
            <p>Share live GPS location to display Google Maps tracking.</p>
          </div>
        )}
      </div>

      {/* Footer note */}
      <div className="live-map__footer">
        <span>
          {latestUpdate
            ? `Last GPS update: ${formatDateTime(latestUpdate)}`
            : 'Real-time updates sync automatically between Owner and Technician tabs.'}
        </span>
        {sdkState !== 'ready' && !MAPS_API_KEY && (
          <span className="live-map__key-hint">
            Tip: add <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>.env</code> for dual-marker live route lines.
          </span>
        )}
        {sdkError && (
          <span className="live-map__error">{sdkError} — showing embedded Google Maps view.</span>
        )}
      </div>
    </div>
  );
}
