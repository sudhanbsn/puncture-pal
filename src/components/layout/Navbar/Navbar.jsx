import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Wrench, Car } from 'lucide-react';
import Logo from '../Logo/Logo';
import Button from '../../ui/Button/Button';
import { useAuth } from '../../../hooks/useAuth';
import './Navbar.css';

/**
 * Responsive public top navigation bar displayed on the landing and auth pages.
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, role, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = role === 'technician' ? '/technician/dashboard' : '/user/dashboard';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <Logo />
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          <a href="/#how-it-works">How It Works</a>
          <a href="/#pricing">Pricing</a>
          <a href="/#technicians">For Technicians</a>
        </nav>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(dashboardPath)}
              >
                {currentUser?.name?.split(' ')[0]}’s Dashboard
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Wrench size={15} />}
                onClick={() => navigate('/auth/technician')}
              >
                Technician Portal
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Car size={15} />}
                onClick={() => navigate('/auth/user')}
              >
                Owner Login
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__hamburger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar__mobile">
          <a href="/#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="/#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
          <a href="/#technicians" onClick={() => setMenuOpen(false)}>For Technicians</a>
          <hr className="navbar__divider" />
          {isAuthenticated ? (
            <>
              <Button
                fullWidth
                onClick={() => {
                  setMenuOpen(false);
                  navigate(dashboardPath);
                }}
              >
                Go to Dashboard
              </Button>
              <Button fullWidth variant="outline" onClick={handleLogout}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button
                fullWidth
                variant="primary"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/auth/user');
                }}
              >
                Vehicle Owner Login
              </Button>
              <Button
                fullWidth
                variant="outline"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/auth/technician');
                }}
              >
                Technician Login
              </Button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
