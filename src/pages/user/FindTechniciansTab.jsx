import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import Card from '../../components/ui/Card/Card';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { VEHICLE_TYPES } from '../../data/seedData';
import { getInitials } from '../../utils/formatters';
import { buildGoogleMapsPinUrl, isValidCoords } from '../../utils/geo';
import './UserTabs.css';

/**
 * Searchable directory of verified puncture repair technicians.
 */
export default function FindTechniciansTab() {
  const { technicians } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [vehicleFilter, setVehicleFilter] = useState('all');

  const filtered = useMemo(() => {
    return technicians.filter((tech) => {
      if (onlyAvailable && !tech.isAvailable) return false;
      if (
        vehicleFilter !== 'all' &&
        !(tech.vehicleTypesServed || []).includes(vehicleFilter)
      ) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        tech.name?.toLowerCase().includes(q) ||
        tech.workshopName?.toLowerCase().includes(q) ||
        tech.specialization?.toLowerCase().includes(q) ||
        tech.city?.toLowerCase().includes(q)
      );
    });
  }, [technicians, query, onlyAvailable, vehicleFilter]);

  return (
    <div className="tab-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Nearby Technicians</h1>
          <p className="page-subtitle">
            Browse verified specialists by area, vehicle support, and live availability.
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <Card padding="sm">
        <div className="filter-bar">
          <div className="filter-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search technician, workshop, or area..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            aria-label="Filter by vehicle type"
          >
            <option value="all">All Vehicles</option>
            {VEHICLE_TYPES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>

          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            <span>Available now</span>
          </label>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card padding="lg" className="empty-state">
          <h3>No matching technicians found</h3>
          <p className="muted-copy">Try clearing your search or turning off the availability filter.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery('');
              setOnlyAvailable(false);
              setVehicleFilter('all');
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid-3">
          {filtered.map((tech) => (
            <Card key={tech.id} padding="md" hover className="tech-card">
              <div className="tech-card__head">
                <div className="tech-card__avatar">{getInitials(tech.name)}</div>
                <div className="tech-card__title-wrap">
                  <h3>
                    {tech.name}{' '}
                    {tech.verified && (
                      <ShieldCheck
                        size={15}
                        className="verified-icon"
                        aria-label="Verified technician"
                      />
                    )}
                  </h3>
                  <span className="tech-card__workshop">{tech.workshopName}</span>
                </div>
                <Badge tone={tech.isAvailable ? 'success' : 'neutral'} dot>
                  {tech.isAvailable ? 'Online' : 'Busy'}
                </Badge>
              </div>

              <p className="tech-card__spec">{tech.specialization}</p>
              <p className="tech-card__bio">{tech.bio}</p>

              <div className="tech-card__stats">
                <span>
                  <Star size={14} className="star-filled" />{' '}
                  <strong>{Number(tech.rating || 5).toFixed(1)}</strong> ({tech.reviewCount || 0})
                </span>
                <span>
                  <MapPin size={14} /> {tech.distanceKm} km
                </span>
                <span>
                  <Clock size={14} /> ~{tech.etaMins}m
                </span>
              </div>

              <div className="tech-card__chips">
                {(tech.vehicleTypesServed || []).map((vt) => (
                  <span key={vt}>{vt.toUpperCase()}</span>
                ))}
                {isValidCoords(tech.coords) && (
                  <a
                    href={buildGoogleMapsPinUrl(tech.coords)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      background: 'var(--color-primary-soft)',
                      padding: '0.18rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    Google Maps <ExternalLink size={10} />
                  </a>
                )}
              </div>

              <Button
                fullWidth
                variant={tech.isAvailable ? 'primary' : 'outline'}
                disabled={!tech.isAvailable}
                onClick={() => navigate('/user/request', { state: { technician: tech } })}
              >
                {tech.isAvailable ? 'Request This Technician' : 'Currently Unavailable'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
