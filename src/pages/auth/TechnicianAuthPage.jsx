import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Compass,
  IndianRupee,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import FormField from '../../components/ui/FormField/FormField';
import Button from '../../components/ui/Button/Button';
import { PasswordStrength } from './PasswordStrength';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { SPECIALIZATIONS } from '../../data/seedData';
import { validateLoginForm, validateTechnicianSignupForm } from '../../utils/validation';
import './AuthPages.css';

/**
 * Dedicated authentication portal for Roadside Technicians ("technician" role).
 * Registration collects workshop name, specialization, experience, and service radius.
 */
export default function TechnicianAuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    workshopName: '',
    specialization: SPECIALIZATIONS[0],
    experience: '3',
    serviceRadius: '10',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { isAuthenticated, role, login, registerTechnician } = useAuth();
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
    setForm((prev) => ({
      ...prev,
      email: 'tech@puncturepal.demo',
      password: 'Tech@123',
    }));
    setErrors({});
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const validationErrors =
      mode === 'login' ? validateLoginForm(form) : validateTechnicianSignupForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);

    window.setTimeout(() => {
      const result =
        mode === 'login'
          ? login({
              email: form.email,
              password: form.password,
              expectedRole: 'technician',
            })
          : registerTechnician(form);

      setSubmitting(false);

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      const target =
        location.state?.from && location.state.from.startsWith('/technician')
          ? location.state.from
          : '/technician/dashboard';

      showToast(
        mode === 'login'
          ? `Welcome back, ${result.user.name.split(' ')[0]}! Ready for dispatches.`
          : 'Technician account verified! You are now online.',
        'success'
      );
      navigate(target, { replace: true });
    }, 260);
  };

  return (
    <div className="auth-page">
      {/* Left Brand Panel */}
      <aside className="auth-aside auth-aside--tech">
        <div>
          <span className="auth-aside__badge">
            <Wrench size={14} /> Partner Technician Portal
          </span>
          <h1 className="auth-aside__title">Turn local repair skill into steady income.</h1>
          <p className="auth-aside__copy">
            Go online when you’re free, accept nearby puncture jobs within your radius,
            and keep track of every payout from one clear dashboard.
          </p>

          <ul className="auth-aside__list">
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <IndianRupee size={16} />
              </span>
              <span>Transparent per-job payouts with instant weekly summaries.</span>
            </li>
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <Compass size={16} />
              </span>
              <span>Control your service radius, shift days, and vehicle types.</span>
            </li>
            <li className="auth-aside__item">
              <span className="auth-aside__item-icon">
                <ShieldCheck size={16} />
              </span>
              <span>Build repeat trust with verified badges and customer ratings.</span>
            </li>
          </ul>
        </div>

        <div className="auth-aside__stats">
          <div className="auth-aside__stat">
            <strong>₹38k+</strong>
            <span>Avg Monthly</span>
          </div>
          <div className="auth-aside__stat">
            <strong>420+</strong>
            <span>Active Techs</span>
          </div>
          <div className="auth-aside__stat">
            <strong>0%</strong>
            <span>Signup Fee</span>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <section className="auth-main">
        <div className="auth-card animate-in">
          <div className="auth-card__header">
            <h2 className="auth-card__title">
              {mode === 'login' ? 'Technician Sign In' : 'Join as a Technician'}
            </h2>
            <p className="auth-card__subtitle">
              {mode === 'login'
                ? 'Manage live puncture requests, schedule, and payouts.'
                : 'Register your mobile repair service to start accepting jobs.'}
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
              Register Partner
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
                <div className="auth-row-2">
                  <FormField
                    id="tech-name"
                    label="Full Name"
                    placeholder="Vikram Nair"
                    value={form.name}
                    onChange={handleChange('name')}
                    error={errors.name}
                    icon={<User size={16} />}
                    required
                  />
                  <FormField
                    id="tech-phone"
                    label="Mobile Number"
                    type="tel"
                    placeholder="9845011223"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    error={errors.phone}
                    icon={<Phone size={16} />}
                    required
                  />
                </div>

                <FormField
                  id="tech-workshop"
                  label="Workshop / Service Name"
                  placeholder="RapidTyre Mobile Care"
                  value={form.workshopName}
                  onChange={handleChange('workshopName')}
                  error={errors.workshopName}
                  icon={<Briefcase size={16} />}
                  required
                />

                <FormField
                  id="tech-spec"
                  as="select"
                  label="Primary Specialization"
                  value={form.specialization}
                  onChange={handleChange('specialization')}
                  error={errors.specialization}
                  options={SPECIALIZATIONS.map((spec) => ({ value: spec, label: spec }))}
                  required
                />

                <div className="auth-row-2">
                  <FormField
                    id="tech-exp"
                    label="Experience (Years)"
                    type="number"
                    min="0"
                    max="50"
                    value={form.experience}
                    onChange={handleChange('experience')}
                    error={errors.experience}
                    required
                  />
                  <FormField
                    id="tech-radius"
                    label="Service Radius (km)"
                    type="number"
                    min="1"
                    max="50"
                    value={form.serviceRadius}
                    onChange={handleChange('serviceRadius')}
                    error={errors.serviceRadius}
                    required
                  />
                </div>
              </>
            )}

            <FormField
              id="tech-email"
              label="Email Address"
              type="email"
              placeholder="partner@workshop.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              icon={<Mail size={16} />}
              autoComplete="email"
              required
            />

            <FormField
              id="tech-password"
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
                  id="tech-confirm-password"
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
              {mode === 'login' ? 'Sign In to Dispatch Desk' : 'Complete Partner Sign Up'}
            </Button>
          </form>

          <div className="auth-demo-box">
            <div className="auth-demo-box__row">
              <span>
                Demo tech: <code>tech@puncturepal.demo</code> / <code>Tech@123</code>
              </span>
              <Button size="sm" variant="outline" onClick={fillDemo}>
                Auto-fill
              </Button>
            </div>
          </div>

          <p className="auth-switch">
            Need help with a flat tyre?{' '}
            <Link to="/auth/user">Go to Vehicle Owner Login →</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
