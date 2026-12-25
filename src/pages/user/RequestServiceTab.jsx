import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LocateFixed, MapPin, Phone, ShieldCheck, Wrench, Zap } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import FormField from '../../components/ui/FormField/FormField';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import LiveLocationMap from '../../components/map/LiveLocationMap/LiveLocationMap';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { useGeolocation } from '../../hooks/useGeolocation';
import { reverseGeocodeLabel } from '../../utils/geo';
import {
  ISSUE_TYPES,
  URGENCY_OPTIONS,
  VEHICLE_TYPES,
  calculateEstimate,
} from '../../data/seedData';
import { validateServiceRequestForm } from '../../utils/validation';
import { formatCurrency } from '../../utils/formatters';
import './UserTabs.css';

/**
 * Interactive puncture repair booking tab with live cost estimation,
 * saved vehicle pre-fill, and optional preferred technician selection.
 */
export default function RequestServiceTab() {
  const { currentUser } = useAuth();
  const { createRequest, showToast } = useService();
  const { isLocating, error: geoError, getCurrentLocation } = useGeolocation();
  const location = useLocation();
  const navigate = useNavigate();

  const preselectedTech = location.state?.technician || null;
  const preselectedVehicle = location.state?.vehicle || null;

  const [form, setForm] = useState({
    vehicleType: preselectedVehicle?.type || 'hatchback',
    vehicleLabel: preselectedVehicle
      ? `${preselectedVehicle.model} (${preselectedVehicle.plate})`
      : '',
    issueType: 'tubeless_plug',
    location: '',
    contactPhone: currentUser?.phone || '',
    urgency: 'standard',
    paymentMethod: 'UPI',
    notes: '',
  });
  const [userCoords, setUserCoords] = useState({
    lat: 12.9784,
    lng: 77.6408,
    updatedAt: null,
  });
  const [errors, setErrors] = useState({});
  const [preferredTech, setPreferredTech] = useState(preselectedTech);
  const [submitting, setSubmitting] = useState(false);

  const handleUseMyLocation = async () => {
    try {
      const gps = await getCurrentLocation();
      setUserCoords(gps);
      const label = await reverseGeocodeLabel(gps);
      setForm((prev) => ({ ...prev, location: label }));
      if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
      showToast('Live GPS location pinned on Google Maps!', 'success');
    } catch {
      // Inline geoError is already populated by useGeolocation
    }
  };

  const estimate = useMemo(
    () => calculateEstimate(form.vehicleType, form.issueType, form.urgency),
    [form.vehicleType, form.issueType, form.urgency]
  );

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handlePickSavedVehicle = (veh) => {
    setForm((prev) => ({
      ...prev,
      vehicleType: veh.type,
      vehicleLabel: `${veh.model} (${veh.plate})`,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateServiceRequestForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      createRequest({
        user: currentUser,
        ...form,
        preferredTechnician: preferredTech,
        userCoords,
      });
      setSubmitting(false);
      navigate('/user/dashboard');
    }, 280);
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Request Puncture Repair</h1>
          <p className="page-subtitle">
            Share your vehicle and location details to dispatch a specialist with upfront pricing.
          </p>
        </div>
      </div>

      <div className="request-layout">
        <Card padding="lg">
          {preferredTech && (
            <div className="selected-tech-banner">
              <div>
                <Badge tone="info" dot>Preferred Technician Selected</Badge>
                <p>
                  <strong>{preferredTech.name}</strong> · {preferredTech.workshopName} (~{preferredTech.etaMins} min ETA)
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPreferredTech(null)}>
                Change
              </Button>
            </div>
          )}

          {currentUser?.vehicles?.length > 0 && (
            <div className="saved-chips">
              <span className="saved-chips__label">Quick fill saved vehicle:</span>
              <div className="saved-chips__row">
                {currentUser.vehicles.map((veh) => (
                  <button
                    key={veh.id}
                    type="button"
                    className="chip-btn"
                    onClick={() => handlePickSavedVehicle(veh)}
                  >
                    {veh.model} ({veh.plate})
                  </button>
                ))}
              </div>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="grid-2">
              <FormField
                id="req-vehicle-type"
                as="select"
                label="Vehicle Type"
                value={form.vehicleType}
                onChange={handleChange('vehicleType')}
                error={errors.vehicleType}
                options={VEHICLE_TYPES.map((v) => ({
                  value: v.id,
                  label: `${v.label} (${formatCurrency(v.baseFee)})`,
                }))}
                required
              />
              <FormField
                id="req-vehicle-label"
                label="Vehicle Model / Plate"
                placeholder="e.g. Honda Activa · KA-01-AB-1234"
                value={form.vehicleLabel}
                onChange={handleChange('vehicleLabel')}
              />
            </div>

            <div className="grid-2">
              <FormField
                id="req-issue"
                as="select"
                label="Tyre / Puncture Issue"
                value={form.issueType}
                onChange={handleChange('issueType')}
                error={errors.issueType}
                options={ISSUE_TYPES.map((i) => ({
                  value: i.id,
                  label: `${i.label} (+${formatCurrency(i.extraFee)})`,
                }))}
                required
              />
              <FormField
                id="req-phone"
                label="Contact Number"
                type="tel"
                placeholder="9876543210"
                value={form.contactPhone}
                onChange={handleChange('contactPhone')}
                error={errors.contactPhone}
                icon={<Phone size={16} />}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <label htmlFor="req-location" className="field__label">
                  Current Location / Nearby Landmark <span className="field__required" aria-hidden="true">*</span>
                </label>
                <Button
                  size="sm"
                  variant="outline"
                  loading={isLocating}
                  leftIcon={<LocateFixed size={14} />}
                  onClick={handleUseMyLocation}
                >
                  Use My Live GPS Location
                </Button>
              </div>
              <FormField
                id="req-location"
                placeholder="e.g. Near Indiranagar Metro Pillar 42, 100 Feet Road"
                value={form.location}
                onChange={handleChange('location')}
                error={errors.location || geoError}
                icon={<MapPin size={16} />}
                required
              />
              <LiveLocationMap
                title="Pinned Breakdown Location"
                userCoords={userCoords}
                techCoords={preferredTech?.coords || null}
                userLabel="Your Breakdown Pin"
                techLabel={preferredTech?.name || 'Technician'}
                focus="user"
                isLive={Boolean(userCoords?.updatedAt)}
                height={230}
              />
            </div>

            <div className="urgency-group">
              <span className="field__label">Dispatch Priority</span>
              <div className="grid-2">
                {URGENCY_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`urgency-card ${
                      form.urgency === opt.id ? 'urgency-card--active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="urgency"
                      value={opt.id}
                      checked={form.urgency === opt.id}
                      onChange={handleChange('urgency')}
                    />
                    <div>
                      <strong>
                        {opt.id === 'express' && <Zap size={14} style={{ display: 'inline', verticalAlign: 'middle' }} />}{' '}
                        {opt.label}
                      </strong>
                      <span>
                        {opt.surcharge === 0 ? 'No extra fee' : `+${formatCurrency(opt.surcharge)} priority`}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <FormField
                id="req-payment"
                as="select"
                label="Preferred Payment Method"
                value={form.paymentMethod}
                onChange={handleChange('paymentMethod')}
                options={[
                  { value: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)' },
                  { value: 'Cash', label: 'Cash after repair' },
                  { value: 'Card', label: 'Credit / Debit Card' },
                ]}
              />
            </div>

            <FormField
              id="req-notes"
              as="textarea"
              label="Extra Notes (optional)"
              placeholder="Which tyre is flat? Any visible nail or safety instructions?"
              value={form.notes}
              onChange={handleChange('notes')}
            />

            <Button type="submit" size="lg" loading={submitting} leftIcon={<Wrench size={17} />}>
              Confirm &amp; Dispatch · {formatCurrency(estimate.total)}
            </Button>
          </form>
        </Card>

        {/* Estimate Sidebar Card */}
        <Card padding="lg" className="estimate-card">
          <h3>Transparent Price Estimate</h3>
          <p className="muted-copy">Final invoice matches this estimate unless extra parts are approved by you.</p>

          <dl className="estimate-list">
            <div>
              <dt>Base roadside visit</dt>
              <dd className="tabular">{formatCurrency(estimate.base)}</dd>
            </div>
            <div>
              <dt>Repair labour &amp; plug</dt>
              <dd className="tabular">{formatCurrency(estimate.repair)}</dd>
            </div>
            <div>
              <dt>Priority surcharge</dt>
              <dd className="tabular">{formatCurrency(estimate.surcharge)}</dd>
            </div>
            <div className="estimate-list__total">
              <dt>Estimated Total</dt>
              <dd className="tabular">{formatCurrency(estimate.total)}</dd>
            </div>
          </dl>

          <div className="estimate-guarantee">
            <ShieldCheck size={18} />
            <span>Pay only after the technician completes inspection and pressure check.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
