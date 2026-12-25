import { Check } from 'lucide-react';
import './StatusTracker.css';

const STEPS = [
  { key: 'pending', label: 'Requested' },
  { key: 'accepted', label: 'Assigned' },
  { key: 'on_the_way', label: 'On the Way' },
  { key: 'in_progress', label: 'Repairing' },
  { key: 'completed', label: 'Done' },
];

/**
 * Visualizes live puncture repair request progression.
 */
export default function StatusTracker({ status }) {
  const activeIdx = STEPS.findIndex((s) => s.key === status);

  if (status === 'cancelled') {
    return (
      <div className="tracker tracker--cancelled">
        This service request has been cancelled.
      </div>
    );
  }

  return (
    <ol className="tracker" aria-label="Service status timeline">
      {STEPS.map((step, index) => {
        const isDone = index < activeIdx || status === 'completed';
        const isCurrent = index === activeIdx && status !== 'completed';

        return (
          <li
            key={step.key}
            className={[
              'tracker__step',
              isDone ? 'tracker__step--done' : '',
              isCurrent ? 'tracker__step--current' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div className="tracker__node" aria-hidden="true">
              {isDone ? <Check size={13} strokeWidth={3} /> : <span>{index + 1}</span>}
            </div>
            <span className="tracker__label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
