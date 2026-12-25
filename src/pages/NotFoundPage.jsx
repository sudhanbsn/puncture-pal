import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Button from '../components/ui/Button/Button';
import Card from '../components/ui/Card/Card';

/**
 * Clean fallback view for unmatched routes.
 */
export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 68px)',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem 1rem',
      }}
    >
      <Card padding="lg" style={{ textAlign: 'center', maxWidth: 420 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 1rem',
          }}
        >
          <Compass size={26} />
        </div>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>Page not found</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
          Looks like you took a wrong turn. Head back to Puncture Pal home to get moving again.
        </p>
        <Button leftIcon={<ArrowLeft size={16} />} onClick={() => navigate('/')}>
          Back to Home
        </Button>
      </Card>
    </div>
  );
}
