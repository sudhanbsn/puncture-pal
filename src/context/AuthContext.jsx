import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { SEED_USERS } from '../data/seedData';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { generateId } from '../utils/formatters';
import { normalizePhone } from '../utils/validation';

/**
 * AuthContext manages authentication state for both Vehicle Owners ("user")
 * and Roadside Technicians ("technician").
 *
 * Persistence: Uses localStorage to simulate a backend user directory and
 * active session token. NOTE: In a production app, passwords must never be
 * stored client-side — replace these methods with HTTPS API calls returning
 * HTTP-only cookies or short-lived JWTs.
 */
export const AuthContext = createContext(null);

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.USERS, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
    return SEED_USERS;
  });

  const [sessionId, setSessionId] = useState(() => readStorage(STORAGE_KEYS.SESSION, null));

  // Sync user list changes to localStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  // Listen for cross-tab changes (e.g., Owner tab + Technician tab side-by-side)
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.USERS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setUsers(parsed);
        } catch {
          // ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Sync session ID changes to localStorage
  useEffect(() => {
    if (sessionId) {
      writeStorage(STORAGE_KEYS.SESSION, sessionId);
    } else {
      removeStorage(STORAGE_KEYS.SESSION);
    }
  }, [sessionId]);

  const currentUser = useMemo(() => {
    if (!sessionId) return null;
    const found = users.find((u) => u.id === sessionId);
    return sanitizeUser(found);
  }, [sessionId, users]);

  const technicians = useMemo(
    () => users.filter((u) => u.role === 'technician').map(sanitizeUser),
    [users]
  );

  /**
   * Role-aware login. Verifies credentials AND ensures the account belongs
   * to the portal the person is signing into (`expectedRole`).
   */
  const login = useCallback(
    ({ email, password, expectedRole }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const account = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (!account) {
        return { ok: false, error: 'No account found with this email address.' };
      }

      if (account.passwordHash !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      if (expectedRole && account.role !== expectedRole) {
        const otherPortal =
          account.role === 'technician' ? 'Technician Login' : 'Vehicle Owner Login';
        return {
          ok: false,
          error: `This email is registered as a ${
            account.role === 'technician' ? 'technician' : 'vehicle owner'
          }. Please sign in via ${otherPortal}.`,
        };
      }

      setSessionId(account.id);
      return { ok: true, user: sanitizeUser(account) };
    },
    [users]
  );

  /**
   * Registers a new Vehicle Owner account and logs them in immediately.
   */
  const registerUser = useCallback(
    ({ name, email, phone, password, city = 'Bengaluru' }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newUser = {
        id: generateId('usr_owner'),
        role: 'user',
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizePhone(phone),
        passwordHash: password,
        city: city.trim() || 'Bengaluru',
        joinedAt: new Date().toISOString(),
        vehicles: [],
      };

      setUsers((prev) => [newUser, ...prev]);
      setSessionId(newUser.id);
      return { ok: true, user: sanitizeUser(newUser) };
    },
    [users]
  );

  /**
   * Registers a new Technician account and logs them into the technician portal.
   */
  const registerTechnician = useCallback(
    ({ name, email, phone, workshopName, specialization, experience, serviceRadius, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newTech = {
        id: generateId('usr_tech'),
        role: 'technician',
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizePhone(phone),
        passwordHash: password,
        workshopName: workshopName.trim(),
        specialization,
        experience: Number(experience) || 0,
        serviceRadius: Number(serviceRadius) || 10,
        city: 'Bengaluru',
        rating: 5.0,
        reviewCount: 0,
        completedJobs: 0,
        distanceKm: Number((1.2 + Math.random() * 3.5).toFixed(1)),
        etaMins: Math.floor(12 + Math.random() * 14),
        coords: { lat: 12.9716, lng: 77.5946, updatedAt: new Date().toISOString() },
        isAvailable: true,
        verified: true,
        nightShift: false,
        vehicleTypesServed: ['bike', 'ev', 'hatchback'],
        bio: `New Puncture Pal partner specializing in ${specialization.toLowerCase()}.`,
        joinedAt: new Date().toISOString(),
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      };

      setUsers((prev) => [newTech, ...prev]);
      setSessionId(newTech.id);
      return { ok: true, user: sanitizeUser(newTech) };
    },
    [users]
  );

  const logout = useCallback(() => {
    setSessionId(null);
  }, []);

  /**
   * Updates editable fields for the currently authenticated user/technician.
   */
  const updateProfile = useCallback(
    (patch) => {
      if (!sessionId) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === sessionId ? { ...u, ...patch, id: u.id, role: u.role } : u))
      );
    },
    [sessionId]
  );

  const addVehicle = useCallback(
    (vehicle) => {
      if (!sessionId) return;
      const entry = { id: generateId('veh'), ...vehicle };
      setUsers((prev) =>
        prev.map((u) =>
          u.id === sessionId ? { ...u, vehicles: [entry, ...(u.vehicles || [])] } : u
        )
      );
    },
    [sessionId]
  );

  const removeVehicle = useCallback(
    (vehicleId) => {
      if (!sessionId) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === sessionId
            ? { ...u, vehicles: (u.vehicles || []).filter((v) => v.id !== vehicleId) }
            : u
        )
      );
    },
    [sessionId]
  );

  const toggleAvailability = useCallback(() => {
    if (!sessionId) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === sessionId ? { ...u, isAvailable: !u.isAvailable } : u))
    );
  }, [sessionId]);

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      role: currentUser?.role ?? null,
      technicians,
      login,
      registerUser,
      registerTechnician,
      logout,
      updateProfile,
      addVehicle,
      removeVehicle,
      toggleAvailability,
    }),
    [
      currentUser,
      technicians,
      login,
      registerUser,
      registerTechnician,
      logout,
      updateProfile,
      addVehicle,
      removeVehicle,
      toggleAvailability,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
