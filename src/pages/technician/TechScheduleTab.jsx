import { useState } from 'react';
import Card from '../../components/ui/Card/Card';
import Button from '../../components/ui/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { VEHICLE_TYPES } from '../../data/seedData';
import '../user/UserTabs.css';
import './TechTabs.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Technician Schedule, Coverage Radius & Vehicle Type configuration tab.
 */
export default function TechScheduleTab() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useService();

  const [radius, setRadius] = useState(currentUser?.serviceRadius || 10);
  const [days, setDays] = useState(currentUser?.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [vehicleTypes, setVehicleTypes] = useState(
    currentUser?.vehicleTypesServed || ['bike', 'ev', 'hatchback']
  );
  const [nightShift, setNightShift] = useState(Boolean(currentUser?.nightShift));

  const toggleItem = (list, setList, value) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleSave = () => {
    if (days.length === 0 || vehicleTypes.length === 0) {
      showToast('Select at least one working day and one vehicle type.', 'warning');
      return;
    }
    updateProfile({
      serviceRadius: Number(radius),
      workingDays: days,
      vehicleTypesServed: vehicleTypes,
      nightShift,
    });
    showToast('Schedule and service coverage saved.', 'success');
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule &amp; Coverage</h1>
          <p className="page-subtitle">
            Decide how far you travel, which vehicles you repair, and when you accept jobs.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <Card padding="lg">
          <h2 className="card-heading">Service Radius</h2>
          <div className="slider-box">
            <div className="slider-box__head">
              <span>Max dispatch distance</span>
              <strong className="tabular">{radius} km</strong>
            </div>
            <input
              type="range"
              min="2"
              max="35"
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="range-input"
            />
            <div className="slider-box__scale">
              <span>2 km</span>
              <span>35 km</span>
            </div>
          </div>

          <hr className="section-divider" />

          <h2 className="card-heading">Working Days</h2>
          <div className="day-grid">
            {DAYS.map((day) => {
              const active = days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  className={`day-chip ${active ? 'day-chip--active' : ''}`}
                  onClick={() => toggleItem(days, setDays, day)}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="card-heading">Vehicles Serviced</h2>
          <div className="check-list">
            {VEHICLE_TYPES.map((vt) => (
              <label key={vt.id} className="check-row">
                <input
                  type="checkbox"
                  checked={vehicleTypes.includes(vt.id)}
                  onChange={() => toggleItem(vehicleTypes, setVehicleTypes, vt.id)}
                />
                <span>{vt.label}</span>
              </label>
            ))}
          </div>

          <hr className="section-divider" />

          <label className="check-row check-row--highlight">
            <input
              type="checkbox"
              checked={nightShift}
              onChange={(e) => setNightShift(e.target.checked)}
            />
            <div>
              <strong>Enable 24×7 Night Rescue</strong>
              <p className="table-sub">Appear in late-night highway SOS searches.</p>
            </div>
          </label>
        </Card>
      </div>

      <div>
        <Button size="lg" onClick={handleSave}>
          Save Schedule &amp; Coverage
        </Button>
      </div>
    </div>
  );
}
