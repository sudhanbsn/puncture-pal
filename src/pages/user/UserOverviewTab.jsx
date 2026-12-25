import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Plus,
  Square,
  Wrench,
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
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import './UserTabs.css';

/**
 * Vehicle Owner Overview tab: KPIs, live active dispatch tracker,
 * recent booking preview, and saved garage summary.
 */
export default function UserOverviewTab() {
  const { currentUser, technicians } = useAuth();
  const { requests, updateRequestStatus, updateRequestLocation, showToast } = useService();
  const { isWatching, error: geoError, startWatching, stopWatching } = useGeolocation();
  const navigate = useNavigate();

  const myRequests = requests.filter((r) => r.userId === currentUser?.id);
  const activeRequest = myRequests.find((r) =>
    ['pending', 'accepted', 'on_the_way', 'in_progress'].includes(r.status)
  );
  const completedCount = myRequests.filter((r) => r.status === 'completed').length;
  const totalSpent = myRequests
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.estimatedPrice, 0);
  const availableTechs = technicians.filter((t) => t.isAvailable).length;

  const handleToggleLiveShare = () => {
    if (!activeRequest) return;
    if (isWatching) {
      stopWatching();
      showToast('Live GPS sharing paused.', 'info');
      return;
    }
    startWatching((liveCoords) => {
      updateRequestLocation(activeRequest.id, 'user', liveCoords);
    });
    showToast('Sharing your live GPS location with your technician.', 'success');
  };

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Hello, {currentUser?.name?.split(' ')[0]} 👋
          </h1>
          <p className="page-subtitle">
            Track live roadside help or dispatch a puncture technician in seconds.
          </p>
        </div>
        <Button
          leftIcon={<Plus size={17} />}
          onClick={() => navigate('/user/request')}
        >
          New Puncture Request
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid-4">
        <StatCard
          label="Active Requests"
          value={myRequests.filter((r) => !['completed', 'cancelled'].includes(r.status)).length}
          meta={activeRequest ? `ETA ~${activeRequest.etaMins || 15} min` : 'No active jobs'}
          icon={<Clock size={17} />}
          tone="primary"
        />
        <StatCard
          label="Completed Repairs"
          value={completedCount}
          meta="All-time resolved"
          icon={<CheckCircle2 size={17} />}
          tone="success"
        />
        <StatCard
          label="Online Technicians"
          value={availableTechs}
          meta={`Out of ${technicians.length} nearby`}
          icon={<Wrench size={17} />}
          tone="info"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(totalSpent)}
          meta="Completed jobs only"
          icon={<Car size={17} />}
        />
      </div>

      {/* Active Request Tracker */}
      {activeRequest ? (
        <Card padding="lg" className="active-job-card">
          <div className="active-job__head">
            <div>
              <div className="active-job__eyebrow">
                <span className="pulse-dot" />
                Live Request · {activeRequest.id}
              </div>
              <h2 className="active-job__title">{activeRequest.issueLabel}</h2>
              <p className="active-job__sub">
                {activeRequest.vehicleLabel} · {activeRequest.location}
              </p>
            </div>
            <Badge tone={STATUS_META[activeRequest.status]?.tone || 'info'} dot>
              {STATUS_META[activeRequest.status]?.label || activeRequest.status}
            </Badge>
          </div>

          <StatusTracker status={activeRequest.status} />

          <LiveLocationMap
            title={`Live Tracking · ${activeRequest.id}`}
            userCoords={activeRequest.userCoords}
            techCoords={activeRequest.techCoords}
            userLabel="Your Location"
            techLabel={activeRequest.technicianName || 'Assigned Technician'}
            focus={activeRequest.techCoords ? 'tech' : 'user'}
            isLive={isWatching || ['on_the_way', 'in_progress'].includes(activeRequest.status)}
            height={280}
          />

          {geoError && (
            <p className="field__error" role="alert">
              {geoError}
            </p>
          )}

          <div className="active-job__meta">
            <div>
              <span className="meta-label">Assigned Technician</span>
              <strong>
                {activeRequest.technicianName
                  ? `${activeRequest.technicianName} (${activeRequest.workshopName})`
                  : 'Matching nearest specialist...'}
              </strong>
            </div>
            <div>
              <span className="meta-label">Estimated Arrival</span>
              <strong className="tabular">
                {activeRequest.etaMins ? `${activeRequest.etaMins} mins` : 'Calculating'}
              </strong>
            </div>
            <div>
              <span className="meta-label">Estimated Total</span>
              <strong className="tabular">{formatCurrency(activeRequest.estimatedPrice)}</strong>
            </div>
          </div>

          <div className="active-job__actions">
            <Button
              variant={isWatching ? 'danger' : 'secondary'}
              size="sm"
              leftIcon={isWatching ? <Square size={13} /> : <LocateFixed size={14} />}
              onClick={handleToggleLiveShare}
            >
              {isWatching ? 'Stop Sharing GPS' : 'Share My Live GPS'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/user/history')}
            >
              View Receipt
            </Button>
            {activeRequest.status === 'pending' && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => updateRequestStatus(activeRequest.id, 'cancelled')}
              >
                Cancel Request
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <Card padding="lg" className="empty-banner">
          <div className="empty-banner__icon">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h3>Need immediate roadside help?</h3>
            <p>No active puncture request right now. Tap below to get a nearby technician dispatched.</p>
          </div>
          <Button onClick={() => navigate('/user/request')}>Request SOS Help</Button>
        </Card>
      )}

      {/* Lower Split: Recent History & Saved Vehicles */}
      <div className="grid-2">
        <Card padding="md">
          <div className="section-row-head">
            <h3>Recent Service Activity</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/user/history')}>
              View all
            </Button>
          </div>
          {myRequests.length === 0 ? (
            <p className="muted-copy">Your past puncture bookings will appear here.</p>
          ) : (
            <ul className="compact-list">
              {myRequests.slice(0, 3).map((req) => (
                <li key={req.id} className="compact-list__item">
                  <div>
                    <strong>{req.issueLabel}</strong>
                    <span className="compact-list__sub">
                      <MapPin size={12} /> {req.location} · {formatDateTime(req.createdAt)}
                    </span>
                  </div>
                  <div className="compact-list__right">
                    <span className="tabular strong-price">
                      {formatCurrency(req.estimatedPrice)}
                    </span>
                    <Badge tone={STATUS_META[req.status]?.tone || 'neutral'}>
                      {STATUS_META[req.status]?.label}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padding="md">
          <div className="section-row-head">
            <h3>Saved Vehicles</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/user/profile')}>
              Manage
            </Button>
          </div>
          {!currentUser?.vehicles?.length ? (
            <div className="empty-inline">
              <p className="muted-copy">Save your bike or car for faster one-click SOS bookings.</p>
              <Button variant="outline" size="sm" onClick={() => navigate('/user/profile')}>
                Add Vehicle
              </Button>
            </div>
          ) : (
            <ul className="compact-list">
              {currentUser.vehicles.map((veh) => (
                <li key={veh.id} className="compact-list__item">
                  <div>
                    <strong>{veh.model}</strong>
                    <span className="compact-list__sub">{veh.nickname} · {veh.plate}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/user/request', { state: { vehicle: veh } })}
                  >
                    Request
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
