import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Route guard enforcing authentication and role-based authorization.
 * - Unauthenticated users are redirected to the portal matching `allowedRole`.
 * - Authenticated users hitting the wrong role's URL are redirected to their own home.
 */
export default function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const loginPath = allowedRole === 'technician' ? '/auth/technician' : '/auth/user';
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }

  if (allowedRole && role !== allowedRole) {
    const fallback = role === 'technician' ? '/technician/dashboard' : '/user/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
