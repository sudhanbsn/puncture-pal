import './Card.css';

/**
 * Reusable surface Card container.
 */
export function Card({ children, className = '', padding = 'md', hover = false, ...rest }) {
  const classes = [
    'card',
    `card--pad-${padding}`,
    hover ? 'card--hover' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

/**
 * Compact KPI statistic card used across both role dashboards.
 */
export function StatCard({ label, value, meta = '', icon = null, tone = 'default' }) {
  return (
    <Card className="stat-card" padding="md">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {icon && <span className={`stat-card__icon stat-card__icon--${tone}`}>{icon}</span>}
      </div>
      <div className="stat-card__value tabular">{value}</div>
      {meta && <div className="stat-card__meta">{meta}</div>}
    </Card>
  );
}

export default Card;
