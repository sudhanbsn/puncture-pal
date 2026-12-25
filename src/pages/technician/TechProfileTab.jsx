import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import FormField from '../../components/ui/FormField/FormField';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { SPECIALIZATIONS } from '../../data/seedData';
import '../user/UserTabs.css';
import './TechTabs.css';

/**
 * Technician Profile editor tab.
 */
export default function TechProfileTab() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useService();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    workshopName: currentUser?.workshopName || '',
    phone: currentUser?.phone || '',
    city: currentUser?.city || 'Bengaluru',
    specialization: currentUser?.specialization || SPECIALIZATIONS[0],
    experience: String(currentUser?.experience ?? 0),
    bio: currentUser?.bio || '',
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.workshopName.trim()) {
      showToast('Name and workshop name are required.', 'warning');
      return;
    }
    updateProfile({
      name: form.name.trim(),
      workshopName: form.workshopName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      specialization: form.specialization,
      experience: Number(form.experience) || 0,
      bio: form.bio.trim(),
    });
    showToast('Technician profile updated.', 'success');
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Partner Profile</h1>
          <p className="page-subtitle">
            Information shown to vehicle owners when browsing nearby puncture specialists.
          </p>
        </div>
        <Badge tone="success" dot>
          Verified Partner
        </Badge>
      </div>

      <div className="request-layout">
        <Card padding="lg">
          <form className="form-grid" onSubmit={handleSave}>
            <div className="grid-2">
              <FormField
                id="tp-name"
                label="Full Name"
                value={form.name}
                onChange={handleChange('name')}
                required
              />
              <FormField
                id="tp-workshop"
                label="Workshop / Service Name"
                value={form.workshopName}
                onChange={handleChange('workshopName')}
                required
              />
            </div>

            <div className="grid-2">
              <FormField
                id="tp-phone"
                label="Dispatch Phone"
                value={form.phone}
                onChange={handleChange('phone')}
                required
              />
              <FormField
                id="tp-city"
                label="Primary Area / City"
                value={form.city}
                onChange={handleChange('city')}
              />
            </div>

            <div className="grid-2">
              <FormField
                id="tp-spec"
                as="select"
                label="Specialization"
                value={form.specialization}
                onChange={handleChange('specialization')}
                options={SPECIALIZATIONS.map((s) => ({ value: s, label: s }))}
              />
              <FormField
                id="tp-exp"
                label="Years of Experience"
                type="number"
                min="0"
                max="50"
                value={form.experience}
                onChange={handleChange('experience')}
              />
            </div>

            <FormField
              id="tp-bio"
              as="textarea"
              label="Short Equipment / Service Bio"
              value={form.bio}
              onChange={handleChange('bio')}
            />

            <Button type="submit" size="lg">
              Save Partner Profile
            </Button>
          </form>
        </Card>

        <Card padding="lg" className="estimate-card">
          <div className="verified-card-head">
            <ShieldCheck size={24} />
            <div>
              <h3>Verification Status</h3>
              <p className="table-sub">Identity &amp; kit check active</p>
            </div>
          </div>
          <dl className="receipt-list">
            <div>
              <dt>Email</dt>
              <dd>{currentUser?.email}</dd>
            </div>
            <div>
              <dt>Completed Jobs</dt>
              <dd className="tabular">{currentUser?.completedJobs ?? 0}</dd>
            </div>
            <div>
              <dt>Avg Rating</dt>
              <dd className="tabular">{Number(currentUser?.rating || 5).toFixed(1)}★</dd>
            </div>
            <div>
              <dt>Active Radius</dt>
              <dd className="tabular">{currentUser?.serviceRadius ?? 10} km</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
