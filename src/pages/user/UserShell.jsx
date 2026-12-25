import { useNavigate } from 'react-router-dom';
import {
  History,
  LayoutDashboard,
  MapPin,
  PlusCircle,
  Search,
  User,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout/DashboardLayout';
import Button from '../../components/ui/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';

/**
 * Shell defining navigation tabs for authenticated Vehicle Owners ("user").
 */
export default function UserShell() {
  const { currentUser } = useAuth();
  const { requests } = useService();
  const navigate = useNavigate();

  const activeCount = requests.filter(
    (r) =>
      r.userId === currentUser?.id &&
      ['pending', 'accepted', 'on_the_way', 'in_progress'].includes(r.status)
  ).length;

  const navItems = [
    { to: '/user/dashboard', label: 'Overview', icon: LayoutDashboard, badge: activeCount },
    { to: '/user/request', label: 'Request Service', icon: PlusCircle },
    { to: '/user/technicians', label: 'Find Technicians', icon: Search },
    { to: '/user/history', label: 'History', icon: History },
    { to: '/user/profile', label: 'Profile & Vehicles', icon: User },
  ];

  return (
    <DashboardLayout
      roleLabel="Vehicle Owner Portal"
      navItems={navItems}
      topRightSlot={
        <Button
          size="sm"
          leftIcon={<MapPin size={14} />}
          onClick={() => navigate('/user/request')}
        >
          Quick SOS
        </Button>
      }
    />
  );
}
