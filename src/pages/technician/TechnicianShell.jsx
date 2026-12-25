import {
  CalendarClock,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  Power,
  User,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout/DashboardLayout';
import Badge from '../../components/ui/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';

/**
 * Shell defining navigation tabs for authenticated Technicians ("technician").
 */
export default function TechnicianShell() {
  const { currentUser, toggleAvailability } = useAuth();
  const { requests, showToast } = useService();

  const openCount = requests.filter((r) => r.status === 'pending' && !r.technicianId).length;

  const navItems = [
    { to: '/technician/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      to: '/technician/requests',
      label: 'Incoming Requests',
      icon: ClipboardList,
      badge: openCount,
    },
    { to: '/technician/earnings', label: 'Earnings', icon: IndianRupee },
    { to: '/technician/schedule', label: 'Schedule & Coverage', icon: CalendarClock },
    { to: '/technician/profile', label: 'Profile', icon: User },
  ];

  const handleToggle = () => {
    toggleAvailability();
    showToast(
      currentUser?.isAvailable ? 'Set status to Offline.' : 'Set status to Online!',
      currentUser?.isAvailable ? 'warning' : 'success'
    );
  };

  return (
    <DashboardLayout
      roleLabel="Technician Dispatch Desk"
      navItems={navItems}
      topRightSlot={
        <button
          type="button"
          onClick={handleToggle}
          style={{
            background: 'transparent',
            border: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
          title="Toggle online availability"
        >
          <Badge tone={currentUser?.isAvailable ? 'success' : 'neutral'} dot>
            {currentUser?.isAvailable ? 'Online' : 'Offline'}
          </Badge>
          <Power size={15} color="#64748b" />
        </button>
      }
    />
  );
}
