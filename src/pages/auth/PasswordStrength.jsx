import './AuthPages.css';
import { evaluatePasswordStrength } from '../../utils/validation';

/**
 * Compact 4-bar visual indicator for signup password strength.
 */
export function PasswordStrength({ password }) {
  if (!password) return null;
  const { score, label } = evaluatePasswordStrength(password);
  const colors = ['#dc2626', '#f97316', '#eab308', '#16a34a', '#0f766e'];
  const activeColor = colors[score];

  return (
    <div className="pw-strength" aria-live="polite">
      <div className="pw-strength__bars">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className="pw-strength__bar"
            style={{ backgroundColor: level <= score ? activeColor : '#e2e8f0' }}
          />
        ))}
      </div>
      <span className="pw-strength__label" style={{ color: activeColor }}>
        {label}
      </span>
    </div>
  );
}
