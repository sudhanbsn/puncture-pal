import { useMemo, useState } from 'react';
import { Receipt, Star } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';
import Button from '../../components/ui/Button/Button';
import Modal from '../../components/ui/Modal/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { STATUS_META } from '../../data/seedData';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import './UserTabs.css';

const FILTERS = ['all', 'active', 'completed', 'cancelled'];

/**
 * Filterable service history tab with digital receipts and star rating submission.
 */
export default function ServiceHistoryTab() {
  const { currentUser } = useAuth();
  const { requests, updateRequestStatus, rateRequest } = useService();

  const [filter, setFilter] = useState('all');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const myRequests = useMemo(() => {
    const owned = requests.filter((r) => r.userId === currentUser?.id);
    if (filter === 'all') return owned;
    if (filter === 'active') {
      return owned.filter((r) => ['pending', 'accepted', 'on_the_way', 'in_progress'].includes(r.status));
    }
    return owned.filter((r) => r.status === filter);
  }, [requests, currentUser, filter]);

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Service History</h1>
          <p className="page-subtitle">
            Review past puncture repairs, inspect digital receipts, and rate technicians.
          </p>
        </div>
      </div>

      <div className="pill-tabs" role="tablist">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`pill-tab ${filter === key ? 'pill-tab--active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {myRequests.length === 0 ? (
        <Card padding="lg" className="empty-state">
          <h3>No records in this view</h3>
          <p className="muted-copy">Switch filters or book a new service request when needed.</p>
        </Card>
      ) : (
        <Card padding="none" className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Vehicle &amp; Location</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <strong className="tabular">{req.id}</strong>
                      <div className="table-sub">{formatDateTime(req.createdAt)}</div>
                    </td>
                    <td>
                      <strong>{req.issueLabel}</strong>
                      <div className="table-sub">{req.vehicleLabel}</div>
                      <div className="table-sub">{req.location}</div>
                    </td>
                    <td>
                      {req.technicianName ? (
                        <>
                          <strong>{req.technicianName}</strong>
                          <div className="table-sub">{req.workshopName}</div>
                        </>
                      ) : (
                        <span className="table-sub">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <Badge tone={STATUS_META[req.status]?.tone || 'neutral'}>
                        {STATUS_META[req.status]?.label}
                      </Badge>
                    </td>
                    <td className="tabular strong-price">{formatCurrency(req.estimatedPrice)}</td>
                    <td>
                      {req.status === 'completed' ? (
                        <div className="star-row" aria-label={`Rate ${req.id}`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="star-btn"
                              onClick={() => rateRequest(req.id, star)}
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                size={15}
                                className={
                                  star <= (req.rating || 0) ? 'star-filled' : 'star-empty'
                                }
                              />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="table-sub">—</span>
                      )}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<Receipt size={14} />}
                          onClick={() => setSelectedReceipt(req)}
                        >
                          Receipt
                        </Button>
                        {req.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => updateRequestStatus(req.id, 'cancelled')}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={Boolean(selectedReceipt)}
        title={selectedReceipt ? `Receipt · ${selectedReceipt.id}` : 'Receipt'}
        onClose={() => setSelectedReceipt(null)}
        footer={
          <Button variant="secondary" onClick={() => setSelectedReceipt(null)}>
            Close
          </Button>
        }
      >
        {selectedReceipt && (
          <dl className="receipt-list">
            <div>
              <dt>Service</dt>
              <dd>{selectedReceipt.issueLabel}</dd>
            </div>
            <div>
              <dt>Vehicle</dt>
              <dd>{selectedReceipt.vehicleLabel}</dd>
            </div>
            <div>
              <dt>Technician</dt>
              <dd>{selectedReceipt.technicianName || 'Pending assignment'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{selectedReceipt.location}</dd>
            </div>
            <div>
              <dt>Booked On</dt>
              <dd>{formatDateTime(selectedReceipt.createdAt)}</dd>
            </div>
            <div>
              <dt>Payment Mode</dt>
              <dd>{selectedReceipt.paymentMethod}</dd>
            </div>
            <div className="receipt-list__total">
              <dt>Total Amount</dt>
              <dd className="tabular">{formatCurrency(selectedReceipt.estimatedPrice)}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
