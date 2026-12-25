import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  LocateFixed,
  MapPin,
  Navigation,
  Power,
  Square,
  Star,
} from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card/Card';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import StatusTracker from '../../components/ui/StatusTracker/StatusTracker';
import LiveLocationMap from '../../components/map/LiveLocationMap/LiveLocationMap';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { useGeolocation } from '../../hooks/useGeolocation';
import { STATUS_META } from '../../data/seedData';
import { formatCurrency } from '../../utils/formatters';
import { haversineDistanceKm, interpolateCoords } from '../../utils/geo';
import '../user/UserTabs.css';
import './TechTabs.css';

/**
 * Technician Dashboard Overview tab.
 */
export default function TechDashboardTab() {
  const { currentUser, toggleAvailability, updateProfile } = useAuth();
  const { requests, acceptRequest, updateRequestStatus, updateRequestLocation, showToast } =
    useService();
  const { isWatching, error: geoError, startWatching, stopWatching } = useGeolocation();
  const [simulating, setSimulating] = useState(false);
  const simTimerRef = useRef(null);
  const activeJobRef = useRef(null);
  const navigate = useNavigate();

  const myJobs = requests.filter((r) => r.technicianId === currentUser?.id);
  const activeJob = myJobs.find((r) =>
    ['accepted', 'on_the_way', 'in_progress'].includes(r.status)
  );
  activeJobRef.current = activeJob;

  const openQueue = requests.filter((r) => r.status === 'pending' && !r.technicianId);
  const completedJobs = myJobs.filter((r) => r.status === 'completed');
  const totalEarned = completedJobs.reduce((sum, r) => sum + r.estimatedPrice, 0);

  // Stop simulation cleanly on unmount
  useEffect(() => {
    return () => {
      if (simTimerRef.current) window.clearInterval(simTimerRef.current);
    };
  }, []);

  const stopSimulation = () => {
    if (simTimerRef.current) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setSimulating(false);
  };

  const handleToggleBroadcast = () => {
    if (!activeJob) return;
    if (isWatching) {
      stopWatching();
      showToast('Live GPS broadcast paused.', 'info');
      return;
    }
    stopSimulation();
    startWatching((coords) => {
      updateProfile({ coords });
      updateRequestLocation(activeJob.id, 'technician', coords);
    });
    showToast('Broadcasting live GPS to the vehicle owner!', 'success');
  };

  const handleToggleSimulate = () => {
    if (!activeJob) return;
    if (simulating) {
      stopSimulation();
      showToast('Simulated drive paused.', 'info');
      return;
    }
    stopWatching();
    setSimulating(true);
    showToast('Simulating live route movement toward owner...', 'info');

    simTimerRef.current = window.setInterval(() => {
      const current = activeJobRef.current;
      if (!current || !current.userCoords) {
        stopSimulation();
        return;
      }
      const start = current.techCoords || currentUser?.coords || current.userCoords;
      const dist = haversineDistanceKm(start, current.userCoords);
      if (dist !== null && dist <= 0.06) {
        updateRequestLocation(current.id, 'technician', current.userCoords);
        stopSimulation();
        showToast('Arrived at vehicle owner location!', 'success');
        return;
      }
      const next = interpolateCoords(start, current.userCoords, 0.24);
      updateProfile({ coords: next });
      updateRequestLocation(current.id, 'technician', next);
    }, 2200);
  };

  const handleToggle = () => {
    toggleAvailability();
    showToast(
      currentUser?.isAvailable
        ? 'You are now offline. New dispatches paused.'
        : 'You are online and visible to nearby drivers!',
      currentUser?.isAvailable ? 'warning' : 'success'
    );
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">{currentUser?.workshopName || currentUser?.name}</h1>
          <p className="page-subtitle">
            {currentUser?.specialization} · Service radius {currentUser?.serviceRadius || 10} km
          </p>
        </div>

        <Button
          variant={currentUser?.isAvailable ? 'success' : 'outline'}
          leftIcon={<Power size={16} />}
          onClick={handleToggle}
        >
          {currentUser?.isAvailable ? 'Online — Taking Jobs' : 'Offline — Go Online'}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <StatCard
          label="Open Queue"
          value={openQueue.length}
          meta="Waiting for technician"
          icon={<ClipboardList size={17} />}
          tone="warning"
        />
        <StatCard
          label="Active Jobs"
          value={myJobs.filter((j) => ['accepted', 'on_the_way', 'in_progress'].includes(j.status)).length}
          meta="Assigned to you"
          icon={<MapPin size={17} />}
          tone="primary"
        />
        <StatCard
          label="Completed Payouts"
          value={formatCurrency(totalEarned)}
          meta={`${completedJobs.length} completed jobs`}
          icon={<IndianRupee size={17} />}
          tone="success"
        />
        <StatCard
          label="Partner Rating"
          value={`${Number(currentUser?.rating || 5).toFixed(1)}★`}
          meta={`${currentUser?.reviewCount || 0} customer reviews`}
          icon={<Star size={17} />}
          tone="info"
        />
      </div>

      {/* Active Job Quick Card */}
      {activeJob ? (
        <Card padding="lg" className="active-job-card">
          <div className="active-job__head">
            <div>
              <div className="active-job__eyebrow">
                <span className="pulse-dot" />
                Active Dispatch · {activeJob.id}
              </div>
              <h2 className="active-job__title">
                {activeJob.issueLabel} — {activeJob.userName}
              </h2>
              <p className="active-job__sub">
                {activeJob.vehicleLabel} · {activeJob.location}
              </p>
            </div>
            <Badge tone={STATUS_META[activeJob.status]?.tone || 'info'} dot>
              {STATUS_META[activeJob.status]?.label}
            </Badge>
          </div>

          <StatusTracker status={activeJob.status} />

          <LiveLocationMap
            title={`Dispatch Route · ${activeJob.id}`}
            userCoords={activeJob.userCoords}
            techCoords={activeJob.techCoords || currentUser?.coords}
            userLabel={activeJob.userName}
            techLabel="Your Live Location"
            focus="tech"
            isLive={isWatching || simulating}
            height={280}
          />

          {geoError && (
            <p className="field__error" role="alert">
              {geoError}
            </p>
          )}

          <div className="active-job__actions">
            <Button
              variant={isWatching ? 'danger' : 'secondary'}
              size="sm"
              leftIcon={isWatching ? <Square size={13} /> : <LocateFixed size={14} />}
              onClick={handleToggleBroadcast}
            >
              {isWatching ? 'Stop GPS Broadcast' : 'Broadcast My Live GPS'}
            </Button>
            <Button
              variant={simulating ? 'danger' : 'outline'}
              size="sm"
              leftIcon={simulating ? <Square size={13} /> : <Navigation size={14} />}
              onClick={handleToggleSimulate}
            >
              {simulating ? 'Stop Simulation' : 'Simulate Drive'}
            </Button>
            {activeJob.status === 'accepted' && (
              <Button onClick={() => updateRequestStatus(activeJob.id, 'on_the_way')}>
                Mark On the Way
              </Button>
            )}
            {activeJob.status === 'on_the_way' && (
              <Button onClick={() => updateRequestStatus(activeJob.id, 'in_progress')}>
                Start Repair
              </Button>
            )}
            {activeJob.status === 'in_progress' && (
              <Button
                variant="success"
                leftIcon={<CheckCircle2 size={16} />}
                onClick={() => updateRequestStatus(activeJob.id, 'completed')}
              >
                Complete Job &amp; Log Payout
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/technician/requests')}>
              Open Dispatch Desk
            </Button>
          </div>
        </Card>
      ) : (
        <Card padding="lg" className="empty-banner">
          <div className="empty-banner__icon">
            <ClipboardList size={21} />
          </div>
          <div>
            <h3>No active dispatch right now</h3>
            <p>
              {openQueue.length > 0
                ? `${openQueue.length} roadside request(s) waiting in your area.`
                : 'You are all caught up. Stay online to receive new alerts.'}
            </p>
          </div>
          <Button onClick={() => navigate('/technician/requests')}>View Queue</Button>
        </Card>
      )}

      {/* Incoming Requests Preview */}
      <Card padding="md">
        <div className="section-row-head">
          <h3>Nearby Incoming Requests</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/technician/requests')}>
            See all
          </Button>
        </div>

        {openQueue.length === 0 ? (
          <p className="muted-copy">No unassigned puncture requests in the queue right now.</p>
        ) : (
          <div className="queue-preview-list">
            {openQueue.slice(0, 3).map((req) => (
              <div key={req.id} className="queue-preview-item">
                <div>
                  <div className="queue-preview-item__top">
                    <strong>{req.issueLabel}</strong>
                    <Badge tone={req.urgency === 'express' ? 'primary' : 'neutral'}>
                      {req.urgency === 'express' ? 'Express SOS' : 'Standard'}
                    </Badge>
                  </div>
                  <p className="table-sub">
                    {req.vehicleLabel} · {req.location}
                  </p>
                </div>
                <div className="queue-preview-item__right">
                  <strong className="tabular">{formatCurrency(req.estimatedPrice)}</strong>
                  <Button
                    size="sm"
                    disabled={!currentUser?.isAvailable}
                    onClick={() => acceptRequest(req.id, currentUser)}
                  >
                    Accept
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
