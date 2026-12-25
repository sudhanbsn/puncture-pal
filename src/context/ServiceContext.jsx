import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { ISSUE_TYPES, SEED_REQUESTS, VEHICLE_TYPES, calculateEstimate } from '../data/seedData';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { generateId } from '../utils/formatters';
import { estimateDriveEtaMins, haversineDistanceKm, isValidCoords } from '../utils/geo';

/**
 * ServiceContext manages repair requests across both portals and provides
 * lightweight toast notifications. Persisted to localStorage so switching
 * from a Vehicle Owner account to a Technician account shows live updates.
 */
export const ServiceContext = createContext(null);

export function ServiceProvider({ children }) {
  const [requests, setRequests] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.REQUESTS, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    writeStorage(STORAGE_KEYS.REQUESTS, SEED_REQUESTS);
    return SEED_REQUESTS;
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.REQUESTS, requests);
  }, [requests]);

  // Real-time cross-tab sync so live GPS updates flow between Owner & Tech tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.REQUESTS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setRequests(parsed);
        } catch {
          // ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, tone = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const createRequest = useCallback(
    ({
      user,
      vehicleType,
      vehicleLabel,
      issueType,
      location,
      contactPhone,
      urgency,
      notes,
      paymentMethod,
      preferredTechnician,
      userCoords = null,
    }) => {
      const estimate = calculateEstimate(vehicleType, issueType, urgency);
      const vehicleMeta = VEHICLE_TYPES.find((v) => v.id === vehicleType);
      const issueMeta = ISSUE_TYPES.find((i) => i.id === issueType);
      const code = `REQ-${Math.floor(4830 + Math.random() * 900)}`;
      const resolvedUserCoords = isValidCoords(userCoords)
        ? { ...userCoords, updatedAt: userCoords.updatedAt || new Date().toISOString() }
        : { lat: 12.9716, lng: 77.5946, updatedAt: new Date().toISOString() };
      const resolvedTechCoords = preferredTechnician?.coords || null;
      const dist = haversineDistanceKm(resolvedTechCoords, resolvedUserCoords);

      const newRequest = {
        id: code,
        userId: user.id,
        userName: user.name,
        contactPhone,
        technicianId: preferredTechnician?.id || null,
        technicianName: preferredTechnician?.name || null,
        workshopName: preferredTechnician?.workshopName || null,
        vehicleType,
        vehicleLabel: vehicleLabel?.trim() || vehicleMeta?.label || vehicleType,
        issueType,
        issueLabel: issueMeta?.label || issueType,
        location: location.trim(),
        userCoords: resolvedUserCoords,
        techCoords: resolvedTechCoords,
        distanceKm: dist,
        urgency,
        notes: notes?.trim() || '',
        paymentMethod,
        estimatedPrice: estimate.total,
        status: preferredTechnician ? 'accepted' : 'pending',
        etaMins: preferredTechnician ? estimateDriveEtaMins(dist) || preferredTechnician.etaMins : null,
        rating: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setRequests((prev) => [newRequest, ...prev]);
      showToast(`Request ${code} submitted!`, 'success');
      return newRequest;
    },
    [showToast]
  );

  const acceptRequest = useCallback(
    (requestId, technician) => {
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId) return req;
          const techCoords = technician.coords || {
            lat: 12.9719,
            lng: 77.6412,
            updatedAt: new Date().toISOString(),
          };
          const dist = haversineDistanceKm(techCoords, req.userCoords);
          return {
            ...req,
            technicianId: technician.id,
            technicianName: technician.name,
            workshopName: technician.workshopName,
            techCoords,
            distanceKm: dist,
            status: 'accepted',
            etaMins: estimateDriveEtaMins(dist) || technician.etaMins || 15,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      showToast(`Accepted ${requestId}. Headed to dispatch.`, 'success');
    },
    [showToast]
  );

  /**
   * Updates live GPS coordinates for either the vehicle owner (`role === 'user'`)
   * or assigned technician (`role === 'technician'`) and recalculates distance + ETA.
   */
  const updateRequestLocation = useCallback((requestId, role, coords) => {
    if (!isValidCoords(coords)) return;
    const stamped = {
      ...coords,
      updatedAt: coords.updatedAt || new Date().toISOString(),
    };
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextUserCoords = role === 'user' ? stamped : req.userCoords;
        const nextTechCoords = role === 'technician' ? stamped : req.techCoords;
        const dist = haversineDistanceKm(nextTechCoords, nextUserCoords);
        return {
          ...req,
          userCoords: nextUserCoords,
          techCoords: nextTechCoords,
          distanceKm: dist,
          etaMins: dist !== null ? estimateDriveEtaMins(dist) : req.etaMins,
          updatedAt: stamped.updatedAt,
        };
      })
    );
  }, []);

  const updateRequestStatus = useCallback(
    (requestId, nextStatus) => {
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: nextStatus,
                updatedAt: new Date().toISOString(),
                etaMins:
                  nextStatus === 'on_the_way'
                    ? Math.max(4, (req.etaMins || 12) - 4)
                    : nextStatus === 'in_progress' || nextStatus === 'completed'
                    ? 0
                    : req.etaMins,
              }
            : req
        )
      );
      const labels = {
        on_the_way: 'Marked as On the Way',
        in_progress: 'Repair marked In Progress',
        completed: 'Job completed! Payout logged.',
        cancelled: 'Request cancelled.',
      };
      showToast(labels[nextStatus] || 'Status updated.', nextStatus === 'cancelled' ? 'warning' : 'success');
    },
    [showToast]
  );

  const releaseRequest = useCallback(
    (requestId) => {
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? {
                ...req,
                technicianId: null,
                technicianName: null,
                workshopName: null,
                status: 'pending',
                etaMins: null,
                updatedAt: new Date().toISOString(),
              }
            : req
        )
      );
      showToast(`Returned ${requestId} to open queue.`, 'info');
    },
    [showToast]
  );

  const rateRequest = useCallback(
    (requestId, rating) => {
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, rating } : req))
      );
      showToast(`Thanks for rating ${rating}★!`, 'success');
    },
    [showToast]
  );

  const value = useMemo(
    () => ({
      requests,
      toasts,
      showToast,
      dismissToast,
      createRequest,
      acceptRequest,
      updateRequestLocation,
      updateRequestStatus,
      releaseRequest,
      rateRequest,
    }),
    [
      requests,
      toasts,
      showToast,
      dismissToast,
      createRequest,
      acceptRequest,
      updateRequestLocation,
      updateRequestStatus,
      releaseRequest,
      rateRequest,
    ]
  );

  return <ServiceContext.Provider value={value}>{children}</ServiceContext.Provider>;
}
