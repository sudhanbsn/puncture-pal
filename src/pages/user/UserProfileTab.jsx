import { useState } from 'react';
import { Car, Plus, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import FormField from '../../components/ui/FormField/FormField';
import Button from '../../components/ui/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { VEHICLE_TYPES } from '../../data/seedData';
import './UserTabs.css';

/**
 * Vehicle Owner Profile & Garage management tab.
 */
export default function UserProfileTab() {
  const { currentUser, updateProfile, addVehicle, removeVehicle } = useAuth();
  const { showToast } = useService();

  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    city: currentUser?.city || 'Bengaluru',
  });

  const [vehicleForm, setVehicleForm] = useState({
    nickname: '',
    type: 'hatchback',
    model: '',
    plate: '',
  });
  const [vehicleError, setVehicleError] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      showToast('Name cannot be empty.', 'warning');
      return;
    }
    updateProfile({
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      city: profile.city.trim(),
    });
    showToast('Profile details updated.', 'success');
  };

  const handleAddVehicle = (e) => {
    e.preventDefault();
    if (!vehicleForm.model.trim() || !vehicleForm.plate.trim()) {
      setVehicleError('Please enter both vehicle model and registration plate.');
      return;
    }
    setVehicleError('');
    addVehicle({
      nickname: vehicleForm.nickname.trim() || 'My Vehicle',
      type: vehicleForm.type,
      model: vehicleForm.model.trim(),
      plate: vehicleForm.plate.trim().toUpperCase(),
    });
    setVehicleForm({ nickname: '', type: 'hatchback', model: '', plate: '' });
    showToast('Vehicle added to your garage.', 'success');
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile &amp; Saved Vehicles</h1>
          <p className="page-subtitle">
            Keep your contact information and garage updated for faster roadside dispatch.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <Card padding="lg">
          <h2 className="card-heading">Account Information</h2>
          <form className="form-grid" onSubmit={handleSaveProfile}>
            <FormField
              id="prof-name"
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <FormField
              id="prof-email"
              label="Email Address"
              value={currentUser?.email || ''}
              disabled
              hint="Email is tied to your login credentials."
            />
            <FormField
              id="prof-phone"
              label="Mobile Number"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              required
            />
            <FormField
              id="prof-city"
              label="Primary City"
              value={profile.city}
              onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
            />
            <Button type="submit">Save Profile Changes</Button>
          </form>
        </Card>

        <Card padding="lg">
          <h2 className="card-heading">My Garage</h2>
          <form className="form-grid" onSubmit={handleAddVehicle}>
            <div className="grid-2">
              <FormField
                id="veh-type"
                as="select"
                label="Type"
                value={vehicleForm.type}
                onChange={(e) => setVehicleForm((v) => ({ ...v, type: e.target.value }))}
                options={VEHICLE_TYPES.map((vt) => ({ value: vt.id, label: vt.label }))}
              />
              <FormField
                id="veh-nick"
                label="Nickname"
                placeholder="Daily Commuter"
                value={vehicleForm.nickname}
                onChange={(e) => setVehicleForm((v) => ({ ...v, nickname: e.target.value }))}
              />
            </div>
            <div className="grid-2">
              <FormField
                id="veh-model"
                label="Model"
                placeholder="Hyundai i20"
                value={vehicleForm.model}
                onChange={(e) => setVehicleForm((v) => ({ ...v, model: e.target.value }))}
              />
              <FormField
                id="veh-plate"
                label="Number Plate"
                placeholder="KA-01-MJ-4821"
                value={vehicleForm.plate}
                onChange={(e) => setVehicleForm((v) => ({ ...v, plate: e.target.value }))}
              />
            </div>
            {vehicleError && <p className="field__error">{vehicleError}</p>}
            <Button type="submit" variant="outline" leftIcon={<Plus size={16} />}>
              Add Vehicle
            </Button>
          </form>

          <hr className="section-divider" />

          {!currentUser?.vehicles?.length ? (
            <p className="muted-copy">No vehicles saved yet.</p>
          ) : (
            <ul className="garage-list">
              {currentUser.vehicles.map((veh) => (
                <li key={veh.id} className="garage-item">
                  <div className="garage-item__left">
                    <span className="garage-item__icon">
                      <Car size={17} />
                    </span>
                    <div>
                      <strong>{veh.model}</strong>
                      <span>
                        {veh.nickname} · {veh.plate} · {veh.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn-danger"
                    onClick={() => {
                      removeVehicle(veh.id);
                      showToast('Vehicle removed.', 'info');
                    }}
                    aria-label={`Remove ${veh.model}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
