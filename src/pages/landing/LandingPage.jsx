import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import { VEHICLE_TYPES } from '../../data/seedData';
import { formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import './LandingPage.css';

const STEPS = [
  {
    icon: MapPin,
    title: 'Share your spot',
    desc: 'Pick your vehicle type, tyre issue, and drop your nearby landmark in under 30 seconds.',
  },
  {
    icon: Wrench,
    title: 'Verified tech dispatched',
    desc: 'Nearest available technician accepts with a guaranteed ETA and transparent upfront rate.',
  },
  {
    icon: CheckCircle2,
    title: 'Fixed & back moving',
    desc: 'Pay digitally or in cash after inspection. Receive a receipt and rate your specialist.',
  },
];

const VEHICLE_ICONS = {
  bike: Bike,
  ev: Zap,
  hatchback: Car,
  suv: Truck,
};

/**
 * Public marketing & onboarding landing page.
 */
export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const handlePrimaryCta = () => {
    if (isAuthenticated) {
      navigate(role === 'technician' ? '/technician/dashboard' : '/user/request');
    } else {
      navigate('/auth/user');
    }
  };

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content animate-in">
            <Badge tone="primary" dot>
              24×7 On-Demand Roadside Tyre Help
            </Badge>
            <h1 className="hero__title">
              Flat tyre? Help reaches you in <span>15 minutes.</span>
            </h1>
            <p className="hero__subtitle">
              Puncture Pal pairs stranded vehicle owners with verified mobile puncture
              technicians—with live status tracking, upfront pricing, and zero guesswork.
            </p>
            <div className="hero__actions">
              <Button
                size="lg"
                rightIcon={<ArrowRight size={18} />}
                onClick={handlePrimaryCta}
              >
                {isAuthenticated ? 'Open My Dashboard' : 'Request Puncture Help'}
              </Button>
              <Button
                size="lg"
                variant="outline"
                leftIcon={<Wrench size={17} />}
                onClick={() => navigate('/auth/technician')}
              >
                Join as Technician
              </Button>
            </div>
            <div className="hero__trust">
              <span><ShieldCheck size={16} /> Verified specialists</span>
              <span><Clock size={16} /> Avg 16-min arrival</span>
              <span><Star size={16} /> 4.9/5 rated service</span>
            </div>
          </div>

          {/* Crisp UI Dispatch Preview Card */}
          <div className="hero__card-wrap">
            <div className="dispatch-preview">
              <div className="dispatch-preview__head">
                <div>
                  <span className="dispatch-preview__id">LIVE DISPATCH · REQ-4821</span>
                  <h3>RapidTyre Mobile Care</h3>
                </div>
                <Badge tone="success" dot>On the Way</Badge>
              </div>

              <div className="dispatch-preview__eta">
                <div>
                  <span className="dispatch-preview__label">Estimated arrival</span>
                  <strong className="tabular">9 mins</strong>
                </div>
                <div className="dispatch-preview__divider" />
                <div>
                  <span className="dispatch-preview__label">Upfront estimate</span>
                  <strong className="tabular">₹519</strong>
                </div>
              </div>

              <div className="dispatch-preview__route">
                <div className="route-dot route-dot--tech" />
                <div>
                  <strong>Vikram Nair</strong> · 1.8 km away · 4.9★ (142 jobs)
                </div>
              </div>
              <div className="dispatch-preview__route">
                <div className="route-dot route-dot--user" />
                <div>
                  <strong>100 Feet Road</strong> · Indiranagar Metro Pillar 42
                </div>
              </div>

              <div className="dispatch-preview__tags">
                <span>Tubeless Plug</span>
                <span>Hyundai i20</span>
                <span>Express SOS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section__head">
            <h2>Simple 3-step roadside rescue</h2>
            <p>Built for stressful highway and city stops—fast, clear, and dependable.</p>
          </div>
          <div className="grid-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="step-card">
                  <div className="step-card__top">
                    <span className="step-card__icon">
                      <Icon size={20} />
                    </span>
                    <span className="step-card__num">0{idx + 1}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transparent Pricing */}
      <section id="pricing" className="section section--tinted">
        <div className="container">
          <div className="section__head">
            <h2>Transparent starting rates</h2>
            <p>Know your call-out fee before confirming. No surprise roadside markups.</p>
          </div>
          <div className="grid-4">
            {VEHICLE_TYPES.map((v) => {
              const Icon = VEHICLE_ICONS[v.id] || Car;
              return (
                <div key={v.id} className="price-card">
                  <span className="price-card__icon">
                    <Icon size={20} />
                  </span>
                  <h3>{v.label}</h3>
                  <div className="price-card__amount tabular">
                    {formatCurrency(v.baseFee)}
                    <span> base visit</span>
                  </div>
                  <p className="price-card__note">+ repair part/plug from ₹80</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technician Banner */}
      <section id="technicians" className="section">
        <div className="container">
          <div className="tech-banner">
            <div>
              <Badge tone="primary">For Repair Technicians</Badge>
              <h2>Own a puncture shop or mobile kit?</h2>
              <p>
                Register in two minutes, control your service radius, and receive verified
                nearby dispatch requests directly on your dashboard.
              </p>
            </div>
            <div className="tech-banner__cta">
              <Button
                size="lg"
                rightIcon={<ArrowRight size={17} />}
                onClick={() => navigate('/auth/technician')}
              >
                Open Technician Portal
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer__inner">
          <p>© {new Date().getFullYear()} Puncture Pal. Built with React &amp; CSS3.</p>
          <div className="landing-footer__links">
            <button type="button" onClick={() => navigate('/auth/user')}>
              Vehicle Owner Login
            </button>
            <button type="button" onClick={() => navigate('/auth/technician')}>
              Technician Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
