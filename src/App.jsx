import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import ProtectedRoute from './components/routing/ProtectedRoute';
import ToastContainer from './components/ui/ToastContainer/ToastContainer';

// Public Pages
import LandingPage from './pages/landing/LandingPage';
import UserAuthPage from './pages/auth/UserAuthPage';
import TechnicianAuthPage from './pages/auth/TechnicianAuthPage';
import NotFoundPage from './pages/NotFoundPage';

// Vehicle Owner Portal
import UserShell from './pages/user/UserShell';
import UserOverviewTab from './pages/user/UserOverviewTab';
import RequestServiceTab from './pages/user/RequestServiceTab';
import FindTechniciansTab from './pages/user/FindTechniciansTab';
import ServiceHistoryTab from './pages/user/ServiceHistoryTab';
import UserProfileTab from './pages/user/UserProfileTab';

// Technician Portal
import TechnicianShell from './pages/technician/TechnicianShell';
import TechDashboardTab from './pages/technician/TechDashboardTab';
import IncomingRequestsTab from './pages/technician/IncomingRequestsTab';
import TechEarningsTab from './pages/technician/TechEarningsTab';
import TechScheduleTab from './pages/technician/TechScheduleTab';
import TechProfileTab from './pages/technician/TechProfileTab';

/**
 * Root router organizing public routes, separate auth portals, and
 * role-protected nested dashboard routes for Vehicle Owners and Technicians.
 */
export default function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth/user" element={<UserAuthPage />} />
          <Route path="/auth/technician" element={<TechnicianAuthPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Protected Vehicle Owner Routes */}
        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRole="user">
              <UserShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<UserOverviewTab />} />
          <Route path="request" element={<RequestServiceTab />} />
          <Route path="technicians" element={<FindTechniciansTab />} />
          <Route path="history" element={<ServiceHistoryTab />} />
          <Route path="profile" element={<UserProfileTab />} />
        </Route>

        {/* Protected Technician Routes */}
        <Route
          path="/technician"
          element={
            <ProtectedRoute allowedRole="technician">
              <TechnicianShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TechDashboardTab />} />
          <Route path="requests" element={<IncomingRequestsTab />} />
          <Route path="earnings" element={<TechEarningsTab />} />
          <Route path="schedule" element={<TechScheduleTab />} />
          <Route path="profile" element={<TechProfileTab />} />
        </Route>
      </Routes>

      <ToastContainer />
    </>
  );
}
