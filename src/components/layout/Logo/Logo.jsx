import './Logo.css';

/**
 * Custom geometric brand mark representing a tyre + puncture rescue hub.
 */
export default function Logo({ variant = 'dark', size = 'md' }) {
  return (
    <span className={`logo logo--${variant} logo--${size}`}>
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
          <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="4.2" />
          <circle cx="16" cy="16" r="3.5" fill="currentColor" />
          <path
            d="M16 2v4M16 26v4M2 16h4M26 16h4M6.1 6.1l2.8 2.8M23.1 23.1l2.8 2.8M25.9 6.1l-2.8 2.8M8.9 23.1l-2.8 2.8"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>
      </span>
      <span className="logo__text">
        Puncture<span>Pal</span>
      </span>
    </span>
  );
}
