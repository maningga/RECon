import { useState } from 'react';
import { BIN_CODE, BIN_LOCATION, formatDate, staffWrite } from '../api';
import { useApiList } from '../hooks';
import { LoadStatus } from './Records';
import './BinManagement.css';

/* ===== Icons ===== */
const ICON_PATHS = {
  wifi: (
    <>
      <path d="M3 7.5a10 10 0 0 1 14 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M6 11a6 6 0 0 1 8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="15" r="1.2" fill="currentColor" />
    </>
  ),
  document: (
    <>
      <rect x="4" y="2" width="12" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 7h6M7 10.5h6M7 14h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  bin: (
    <path d="M4 6h12M8 6V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2M5.5 6l.7 10a2 2 0 0 0 2 1.8h3.6a2 2 0 0 0 2-1.8l.7-10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  ),
  gear: (
    <>
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4M15.3 15.3l-1.4-1.4M6.1 6.1 4.7 4.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  leaf: (
    <>
      <path d="M16 4C9 4 4 9 4 16c7 0 12-5 12-12Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 16C9 13 12 10 16 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  search: (
    <>
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M17 17l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  bell: (
    <>
      <path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.3 16a1.8 1.8 0 0 0 3.4 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  user: (
    <>
      <circle cx="10" cy="7" r="3.2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 17c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  signOut: (
    <>
      <path d="M8 4H5a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 5 16h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 13.5 16 10l-3.5-3.5M16 10H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  grid: (
    <>
      <rect x="2" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  plus: (
    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  ),
  chevronRight: (
    <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  clock: (
    <>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6.5V10l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  more: (
    <>
      <circle cx="10" cy="5" r="1.2" fill="currentColor" />
      <circle cx="10" cy="10" r="1.2" fill="currentColor" />
      <circle cx="10" cy="15" r="1.2" fill="currentColor" />
    </>
  ),
};

function Icon({ name, size = 18, viewBox = '0 0 20 20', className }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="none" className={className} aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

/* ===== Static data ===== */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'logs', label: 'Deposit Logs', icon: 'document' },
  { id: 'wifi', label: 'WiFi Sessions', icon: 'wifi' },
  { id: 'bins', label: 'Bin Management', icon: 'bin' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
];

const STATUS_STYLES = {
  ready:    { dot: '#22C55E', label: 'READY',    color: '#354024' },
  full:     { dot: '#BA1A1A', label: 'FULL',     color: '#93000A' },
  offline:  { dot: '#77786C', label: 'OFFLINE',  color: '#46483D' },
};

function getInitials(name) {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export default function BinManagement({
  adminName = 'Admin User',
  adminRole = 'ADMIN',
  logoSrc,
  avatarSrc,
  onSignOut,
  onNavigate,
}) {
  const data = useApiList('bins/', 5000);
  const bin = data.rows?.find((item) => item.bin_code === BIN_CODE);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function update(fields, confirmation) {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await staffWrite(`bins/${bin.id}/`, 'PATCH', fields);
      setMessage(confirmation);
      data.refresh();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSaving(false);
    }
  }

  function markEmptied() {
    if (window.confirm('Has the bin physically been emptied?')) {
      update({ status: 'READY', fill_level: 0, last_emptied_at: new Date().toISOString() }, 'Bin marked empty.');
    }
  }

  const tone = bin ? STATUS_STYLES[bin.status.toLowerCase()] : null;
  const fillLevel = bin ? Number(bin.fill_level) : 0;
  return (
    <div className="dashboard recon-admin-page">
      {/* ===== Sidebar ===== */}
      <aside className="sidebar">
        <div className="sidebar__top">
          <div className="sidebar__brand">
            {logoSrc ? (
              <img src={logoSrc} alt="" className="sidebar__logo-img" />
            ) : (
              <div className="sidebar__logo-fallback" aria-hidden="true">
                <Icon name="leaf" size={28} />
              </div>
            )}
            <div className="sidebar__brand-text">
              <p className="sidebar__title">RECon Admin</p>
              <p className="sidebar__subtitle">Smart Bin</p>
            </div>
          </div>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar__nav-item ${item.id === 'bins' ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={item.id === 'bins' ? 'page' : undefined}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar__bottom">
          <div className="sidebar__profile">
            {avatarSrc ? (
              <img src={avatarSrc} alt="" className="sidebar__avatar-img" />
            ) : (
              <div className="sidebar__avatar-fallback" aria-hidden="true">{getInitials(adminName)}</div>
            )}
            <div>
              <p className="sidebar__profile-name">{adminName}</p>
              <p className="sidebar__profile-role">{adminRole}</p>
            </div>
          </div>
          <button type="button" className="sidebar__signout" onClick={onSignOut}>
            <Icon name="signOut" size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ===== Main ===== */}
      <div className="dashboard__main">
        <header className="topbar">
          <h1 className="topbar__title">Bin Management</h1>
          <div className="topbar__actions">
            <button type="button" className="button-secondary" onClick={data.refresh} disabled={data.loading}>Refresh</button>
          </div>
        </header>

        <main className="content">
          <LoadStatus loading={data.loading} error={data.error}
            empty={data.rows && !bin ? `Configured bin ${BIN_CODE} was not found in Django.` : ''} />
          {bin && (
            <section className="bin-list recon-bin-layout">
              <article className="bin-card">
                <div className="bin-card__image-wrap recon-bin-illustration">
                  <Icon name="bin" size={50} />
                  <span className="bin-card__status-badge">
                    <span className="bin-card__status-dot" style={{ background: tone.dot }} />
                    <span style={{ color: tone.color }}>{tone.label}</span>
                  </span>
                </div>
                <div className="bin-card__body">
                  <header className="bin-card__header">
                    <div>
                      <p className="bin-card__id">ID: {bin.bin_code}</p>
                      <h2 className="bin-card__name">{BIN_LOCATION}</h2>
                    </div>
                  </header>
                  <div className="bin-card__stats">
                    <div className="bin-stat recon-bin-fill">
                      <p className="bin-stat__label">Bin fill level</p>
                      <div className="bin-stat__fill-row">
                        <span className="bin-stat__fill-value">
                          {bin.fill_updated_at ? `${fillLevel}%` : 'Awaiting sensor'}
                        </span>
                        <div className="bin-stat__track" aria-hidden>
                          <div className="bin-stat__fill" style={{ width: `${Math.min(100, Math.max(0, fillLevel))}%` }} />
                        </div>
                      </div>
                      <p className="recon-bin-sensor">
                        {bin.fill_updated_at ? `Last sensor reading ${formatDate(bin.fill_updated_at)}` : 'Waiting for an ultrasonic reading'}
                      </p>
                    </div>
                    <div className="bin-stat">
                      <p className="bin-stat__label">Total Recorded Paper</p>
                      <p className="bin-stat__cumulative">{bin.cumulative_waste_grams} g</p>
                    </div>
                  </div>
                  <footer className="bin-card__footer">
                    <div className="bin-card__last-emptied">
                      <Icon name="clock" size={14} />
                      <span>Last emptied: {formatDate(bin.last_emptied_at)}</span>
                    </div>
                    <button type="button" className="bin-card__details-link recon-bin-empty" disabled={saving} onClick={markEmptied}>
                      Mark emptied <Icon name="chevronRight" size={10} viewBox="0 0 12 12" />
                    </button>
                  </footer>
                  {bin.location_name !== BIN_LOCATION && (
                    <div className="recon-form-controls">
                      <p>Saved location: {bin.location_name}</p>
                      <button type="button" className="button-secondary" disabled={saving}
                        onClick={() => update({ location_name: BIN_LOCATION }, 'Deployment location saved.')}>Save ICT building location</button>
                    </div>
                  )}
                  {message && <p className="recon-notice" role="status">{message}</p>}
                  {error && <p className="recon-notice" role="alert">{error}</p>}
                </div>
              </article>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
