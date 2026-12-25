import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './FormField.css';

/**
 * Reusable accessible form input with label, optional icon,
 * password visibility toggle, hint text, and inline error state.
 */
export default function FormField({
  id,
  label,
  type = 'text',
  error = '',
  hint = '',
  icon = null,
  as = 'input',
  options = [],
  className = '',
  required = false,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const wrapperClass = [
    'field',
    error ? 'field--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClass}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
          {required && <span className="field__required" aria-hidden="true"> *</span>}
        </label>
      )}

      <div className="field__control">
        {icon && <span className="field__icon" aria-hidden="true">{icon}</span>}

        {as === 'select' ? (
          <select
            id={id}
            className={`field__input ${icon ? 'field__input--with-icon' : ''}`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            {...rest}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : as === 'textarea' ? (
          <textarea
            id={id}
            className="field__input field__textarea"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            {...rest}
          />
        ) : (
          <input
            id={id}
            type={resolvedType}
            className={[
              'field__input',
              icon ? 'field__input--with-icon' : '',
              isPassword ? 'field__input--with-toggle' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            {...rest}
          />
        )}

        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
