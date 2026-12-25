import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Car,
  Clock,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  MapPin,
} from 'lucide-react';
import FormField from '../../components/ui/FormField/FormField';
import Button from '../../components/ui/Button/Button';
import { PasswordStrength } from './PasswordStrength';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { validateLoginForm, validateUserSignupForm } from '../../utils/validation';
import './AuthPages.css';

/**
 * Dedicated authentication portal for Vehicle Owners ("user" role).
 * Supports both Sign In and Create Account with validation and role-based redirect.
 */
export default function UserAuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { isAuthenticated, role, login, registerUser } = useAuth();
  const { showToast } = useService();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return (
      <Navigate
        to={role === 'technician' ? '/technician/dashboard' : '/user/dashboard'}
        replace
      />
    );
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFormError('');
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const fillDemo = () => {
    setMode('login');
    setForm({
      name: '',
      email: 'owner@puncturepal.demo',
      phone: '',
      password: 'Owner@123',
      confirmPassword: '',
    });
    setErrors({});
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const validationErrors =
      mode === 'login' ? validateLoginForm(form) : validateUserSignupForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);

    // Small async tick to show responsive feedback before navigating
    window.setTimeout(() => {
      const result =
        mode === 'login'
          ? login({
              email: form.email,
              password: form.password,
              expectedRole: 'user',
            })
          : registerUser({
              name: form.name,
              email: form.email,
              phone: form.phone,
              password: form.password,
            });

      setSubmitting(false);

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      const target =
        location.state?.from && location.state.from.startsWith('/user')
          ? location.state.from
          : '/user/dashboard';

      showToast(
        mode === 'login'
          ? `Welcome back, ${result.user.name.split(' ')[0]}!`
          : 'Account created! You can now request repair help.',
        'success'
      );
      navigate(target, { replace: true });
    }, 260);
  };

  return (
    <div className="auth-page">
      {/* Left Brand Panel */}
      <aside className="auth-aside">
        <div>
          <span className="auth-aside__badge">
            <Car size={14} /> Vehicle Owner Portal
          </span>
          <h1 className="auth-aside__title">Back on the road in under 20 minutes.</h1>
          <p className="auth-aside__copy">
            Request verified puncture specialists right to your spot with upfront
            pricing, live arrival tracking, and digital service receipts.
          </p>

          <ul className="auth-aside__list">
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <Clock size={16} />
              </span>
              <span>Average arrival time of 16 minutes across city zones.</span>
            </li>
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <ShieldCheck size={16} />
              </span>
              <span>Background-checked technicians with transparent flat rates.</span>
            </li>
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <MapPin size={16} />
              </span>
              <span>Manage saved bikes, cars, and EVs for one-tap SOS requests.</span>
            </li>
          </ul>
        </div>

        <div className="auth-aside__stats">
          <div className="auth-aside__stat">
            <strong>14m</strong>
            <span>Median ETA</span>
          </div>
          <div className="auth-aside__stat">
            <strong>4.9★</strong>
            <span>Avg Rating</span>
          </div>
          <div className="auth-aside__stat">
            <strong>24×7</strong>
            <span>Dispatch</span>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <section className="auth-main">
        <div className="auth-card animate-in">
          <div className="auth-card__header">
            <h2 className="auth-card__title">
              {mode === 'login' ? 'Vehicle Owner Sign In' : 'Create Owner Account'}
            </h2>
            <p className="auth-card__subtitle">
              {mode === 'login'
                ? 'Access your bookings, live tracker, and saved vehicles.'
                : 'Get fast roadside puncture support anytime you need it.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'auth-tab--active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          {formError && (
            <div className="auth-alert" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{formError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <>
                <FormField
                  id="user-name"
                  label="Full Name"
                  placeholder="Aarav Sharma"
                  value={form.name}
                  onChange={handleChange('name')}
                  error={errors.name}
                  icon={<User size={16} />}
                  required
                />
                <FormField
                  id="user-phone"
                  label="Mobile Number"
                  type="tel"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  error={errors.phone}
                  icon={<Phone size={16} />}
                  required
                />
              </>
            )}

            <FormField
              id="user-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              icon={<Mail size={16} />}
              autoComplete="email"
              required
            />

            <FormField
              id="user-password"
              label="Password"
              type="password"
              placeholder={mode === 'signup' ? 'Min 8 chars, letters + numbers' : 'Enter password'}
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              icon={<Lock size={16} />}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />

            {mode === 'signup' && (
              <>
                <PasswordStrength password={form.password} />
                <FormField
                  id="user-confirm-password"
                  label="Confirm Password"
                  type="password"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  error={errors.confirmPassword}
                  icon={<Lock size={16} />}
                  autoComplete="new-password"
                  required
                />
              </>
            )}

            <Button type="submit" fullWidth size="lg" loading={submitting}>
              {mode === 'login' ? 'Sign In to Owner Dashboard' : 'Create Owner Account'}
            </Button>
          </form>

          <div className="auth-demo-box">
            <div className="auth-demo-box__row">
              <span>
                Demo owner: <code>owner@puncturepal.demo</code> / <code>Owner@123</code>
              </span>
              <Button size="sm" variant="outline" onClick={fillDemo}>
                Auto-fill
              </Button>
            </div>
          </div>

          <p className="auth-switch">
            Are you a repair technician?{' '}
            <Link to="/auth/technician">Go to Technician Portal →</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
