import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import Logo from '../Logo/Logo';
import Badge from '../../ui/Badge/Badge';
import { useAuth } from '../../../hooks/useAuth';
import { getInitials } from '../../../utils/formatters';
import './DashboardLayout.css';

/**
 * Shared responsive dashboard shell for both Vehicle Owner and Technician portals.
 * Accepts `navItems` so each role defines its own dedicated tab components & routes.
 */
export default function DashboardLayout({ roleLabel, navItems, topRightSlot = null }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dash">
      {/* Mobile scrim overlay */}
      {sidebarOpen && (
        <div
          className="dash__scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside className={`dash__sidebar ${sidebarOpen ? 'dash__sidebar--open' : ''}`}>
        <div className="dash__sidebar-head">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <Logo variant="light" size="sm" />
          </Link>
          <button
            type="button"
            className="dash__sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="dash__role-pill">
          <Badge tone={role === 'technician' ? 'primary' : 'success'} dot>
            {roleLabel}
          </Badge>
        </div>

        <nav className="dash__nav" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `dash__nav-link ${isActive ? 'dash__nav-link--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="dash__nav-badge">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="dash__sidebar-footer">
          <div className="dash__profile">
            <div className="dash__avatar">{getInitials(currentUser?.name)}</div>
            <div className="dash__profile-meta">
              <div className="dash__profile-name">{currentUser?.name}</div>
              <div className="dash__profile-email">{currentUser?.email}</div>
            </div>
          </div>

          <button type="button" className="dash__logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dash__main">
        <header className="dash__topbar">
          <div className="dash__topbar-left">
            <button
              type="button"
              className="dash__menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <span className="dash__topbar-title">{roleLabel}</span>
          </div>

          <div className="dash__topbar-right">
            {topRightSlot}
          </div>
        </header>

        <main className="dash__content animate-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
