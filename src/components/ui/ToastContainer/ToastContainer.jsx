import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useService } from '../../../hooks/useService';
import './ToastContainer.css';

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

/**
 * Floating notification stack anchored at bottom-right.
 */
export default function ToastContainer() {
  const { toasts, dismissToast } = useService();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone] || Info;
        return (
          <div key={toast.id} className={`toast toast--${toast.tone}`}>
            <Icon size={18} className="toast__icon" />
            <span className="toast__msg">{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
