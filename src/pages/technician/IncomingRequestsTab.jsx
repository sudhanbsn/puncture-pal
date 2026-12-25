import { CheckCircle2, ExternalLink, LocateFixed, MapPin, Phone, Square, Truck, Wrench } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import StatusTracker from '../../components/ui/StatusTracker/StatusTracker';
import LiveLocationMap from '../../components/map/LiveLocationMap/LiveLocationMap';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { useGeolocation } from '../../hooks/useGeolocation';
import { STATUS_META } from '../../data/seedData';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { buildGoogleMapsPinUrl, isValidCoords } from '../../utils/geo';
import '../user/UserTabs.css';
import './TechTabs.css';

/**
 * Technician Incoming Requests & Active Job Dispatch tab.
 */
export default function IncomingRequestsTab() {
  const { currentUser, updateProfile } = useAuth();
  const {
    requests,
    acceptRequest,
    updateRequestStatus,
    updateRequestLocation,
    releaseRequest,
    showToast,
  } = useService();
  const { isWatching, error: geoError, startWatching, stopWatching } = useGeolocation();

  const handleBroadcastJob = (jobId) => {
    if (isWatching) {
      stopWatching();
      showToast('Live GPS sharing stopped.', 'info');
      return;
    }
    startWatching((coords) => {
      updateProfile({ coords });
      updateRequestLocation(jobId, 'technician', coords);
    });
    showToast('Sharing your live GPS with the owner!', 'success');
  };

  const myActive = requests.filter(
    (r) =>
      r.technicianId === currentUser?.id &&
      ['accepted', 'on_the_way', 'in_progress'].includes(r.status)
  );
  const openQueue = requests.filter((r) => r.status === 'pending' && !r.technicianId);

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Incoming Requests &amp; Dispatch</h1>
          <p className="page-subtitle">
            Accept nearby puncture jobs and update progress so vehicle owners stay informed.
          </p>
        </div>
        {!currentUser?.isAvailable && (
          <Badge tone="warning" dot>You are offline</Badge>
        )}
      </div>

      {/* Assigned Active Jobs */}
      <section className="dispatch-section">
        <h2 className="dispatch-section__title">
          My Active Jobs ({myActive.length})
        </h2>
        {myActive.length === 0 ? (
          <Card padding="md">
            <p className="muted-copy">No active jobs assigned to you yet. Accept a request below.</p>
          </Card>
        ) : (
          <div className="dispatch-list">
            {myActive.map((job) => (
              <Card key={job.id} padding="lg" className="job-card">
                <div className="active-job__head">
                  <div>
                    <span className="dispatch-preview__id">{job.id} · {formatDateTime(job.createdAt)}</span>
                    <h3>{job.issueLabel}</h3>
                    <p className="muted-copy">
                      <strong>{job.userName}</strong> · {job.vehicleLabel}
                    </p>
                  </div>
                  <div className="job-card__price-col">
                    <Badge tone={STATUS_META[job.status]?.tone || 'info'} dot>
                      {STATUS_META[job.status]?.label}
                    </Badge>
                    <strong className="tabular job-card__price">
                      {formatCurrency(job.estimatedPrice)}
                    </strong>
                  </div>
                </div>

                <div className="job-card__details">
                  <span><MapPin size={15} /> {job.location}</span>
                  <span><Phone size={15} /> {job.contactPhone}</span>
                </div>

                {job.notes && (
                  <p className="job-card__notes">Driver note: “{job.notes}”</p>
                )}

                <StatusTracker status={job.status} />

                <LiveLocationMap
                  title={`Live Dispatch Map · ${job.id}`}
                  userCoords={job.userCoords}
                  techCoords={job.techCoords || currentUser?.coords}
                  userLabel={job.userName}
                  techLabel="Your Live Location"
                  focus="tech"
                  isLive={isWatching}
                  height={250}
                />

                {geoError && (
                  <p className="field__error" role="alert">
                    {geoError}
                  </p>
                )}

                <div className="active-job__actions">
                  <Button
                    size="sm"
                    variant={isWatching ? 'danger' : 'secondary'}
                    leftIcon={isWatching ? <Square size={13} /> : <LocateFixed size={14} />}
                    onClick={() => handleBroadcastJob(job.id)}
                  >
                    {isWatching ? 'Stop Live GPS' : 'Share Live GPS'}
                  </Button>
                  {job.status === 'accepted' && (
                    <Button
                      leftIcon={<Truck size={16} />}
                      onClick={() => updateRequestStatus(job.id, 'on_the_way')}
                    >
                      Mark On the Way
                    </Button>
                  )}
                  {job.status === 'on_the_way' && (
                    <Button
                      leftIcon={<Wrench size={16} />}
                      onClick={() => updateRequestStatus(job.id, 'in_progress')}
                    >
                      Start Repair
                    </Button>
                  )}
                  {job.status === 'in_progress' && (
                    <Button
                      variant="success"
                      leftIcon={<CheckCircle2 size={16} />}
                      onClick={() => updateRequestStatus(job.id, 'completed')}
                    >
                      Complete Job
                    </Button>
                  )}
                  {job.status === 'accepted' && (
                    <Button
                      variant="outline"
                      onClick={() => releaseRequest(job.id)}
                    >
                      Return to Queue
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Open Queue */}
      <section className="dispatch-section">
        <h2 className="dispatch-section__title">
          Open Requests Nearby ({openQueue.length})
        </h2>
        {openQueue.length === 0 ? (
          <Card padding="md">
            <p className="muted-copy">No open requests right now. New requests will appear here automatically.</p>
          </Card>
        ) : (
          <div className="grid-2">
            {openQueue.map((req) => (
              <Card key={req.id} padding="md" className="job-card">
                <div className="active-job__head">
                  <div>
                    <span className="dispatch-preview__id">{req.id}</span>
                    <h3>{req.issueLabel}</h3>
                    <p className="muted-copy">{req.vehicleLabel}</p>
                  </div>
                  <Badge tone={req.urgency === 'express' ? 'primary' : 'neutral'}>
                    {req.urgency === 'express' ? 'Express SOS' : 'Standard'}
                  </Badge>
                </div>

                <div className="job-card__details">
                  <span><MapPin size={14} /> {req.location}</span>
                  <span>Payment: {req.paymentMethod}</span>
                  {isValidCoords(req.userCoords) && (
                    <a
                      href={buildGoogleMapsPinUrl(req.userCoords)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: 'var(--color-primary)',
                        fontWeight: 600,
                      }}
                    >
                      View Pin <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                <div className="queue-card__footer">
                  <strong className="tabular job-card__price">
                    {formatCurrency(req.estimatedPrice)}
                  </strong>
                  <Button
                    size="sm"
                    disabled={!currentUser?.isAvailable}
                    onClick={() => acceptRequest(req.id, currentUser)}
                  >
                    Accept Job
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
