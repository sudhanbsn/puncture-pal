import { IndianRupee, TrendingUp, CheckCircle2, Wallet } from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useService } from '../../hooks/useService';
import { WEEKLY_EARNINGS_SERIES } from '../../data/seedData';
import { formatCurrency, formatDate } from '../../utils/formatters';
import '../user/UserTabs.css';
import './TechTabs.css';

/**
 * Technician Earnings tab featuring KPI cards, responsive CSS bar chart,
 * and completed job payout ledger.
 */
export default function TechEarningsTab() {
  const { currentUser } = useAuth();
  const { requests } = useService();

  const completed = requests.filter(
    (r) => r.technicianId === currentUser?.id && r.status === 'completed'
  );
  const completedTotal = completed.reduce((sum, r) => sum + r.estimatedPrice, 0);
  const weeklyTotal = WEEKLY_EARNINGS_SERIES.reduce((sum, d) => sum + d.amount, 0);
  const avgPerJob = completed.length ? Math.round(completedTotal / completed.length) : 0;
  const maxDay = Math.max(...WEEKLY_EARNINGS_SERIES.map((d) => d.amount));

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Earnings &amp; Payouts</h1>
          <p className="page-subtitle">
            Track completed repairs, weekly payout trends, and average job value.
          </p>
        </div>
      </div>

      <div className="grid-4">
        <StatCard
          label="This Week (Est.)"
          value={formatCurrency(weeklyTotal)}
          meta="Mon – Sun summary"
          icon={<TrendingUp size={17} />}
          tone="success"
        />
        <StatCard
          label="Logged Payouts"
          value={formatCurrency(completedTotal)}
          meta="From completed jobs"
          icon={<Wallet size={17} />}
          tone="primary"
        />
        <StatCard
          label="Jobs Completed"
          value={completed.length}
          meta="Tracked in ledger"
          icon={<CheckCircle2 size={17} />}
          tone="info"
        />
        <StatCard
          label="Avg Job Value"
          value={formatCurrency(avgPerJob)}
          meta="Per completed repair"
          icon={<IndianRupee size={17} />}
        />
      </div>

      {/* Pure CSS Weekly Bar Chart */}
      <Card padding="lg">
        <div className="section-row-head">
          <h3>Weekly Earnings Breakdown</h3>
          <Badge tone="success">Payout cycle: Weekly</Badge>
        </div>
        <div className="bar-chart" role="img" aria-label="Weekly earnings bar chart">
          {WEEKLY_EARNINGS_SERIES.map((entry) => {
            const pct = Math.max(12, Math.round((entry.amount / maxDay) * 100));
            return (
              <div key={entry.day} className="bar-chart__col">
                <span className="bar-chart__val tabular">
                  ₹{Math.round(entry.amount / 100) / 10}k
                </span>
                <div className="bar-chart__track">
                  <div className="bar-chart__fill" style={{ height: `${pct}%` }} />
                </div>
                <span className="bar-chart__day">{entry.day}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Payout Ledger Table */}
      <Card padding="none" className="table-card">
        <div className="ledger-head">
          <h3>Completed Job Ledger</h3>
        </div>
        {completed.length === 0 ? (
          <div style={{ padding: '1.5rem' }}>
            <p className="muted-copy">Complete a repair job to see its payout logged here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Customer &amp; Service</th>
                  <th>Date</th>
                  <th>Payment Mode</th>
                  <th>Rating</th>
                  <th>Payout</th>
                </tr>
              </thead>
              <tbody>
                {completed.map((job) => (
                  <tr key={job.id}>
                    <td className="tabular"><strong>{job.id}</strong></td>
                    <td>
                      <strong>{job.issueLabel}</strong>
                      <div className="table-sub">{job.userName} · {job.vehicleLabel}</div>
                    </td>
                    <td>{formatDate(job.updatedAt)}</td>
                    <td>{job.paymentMethod}</td>
                    <td>{job.rating ? `${job.rating}★` : 'Unrated'}</td>
                    <td className="tabular strong-price">
                      {formatCurrency(job.estimatedPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
