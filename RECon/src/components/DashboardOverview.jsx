import { useState, useEffect } from 'react';
import './DashboardOverview.css';
import { BIN_CODE, BIN_LOCATION, formatDate } from '../api';
import { useApiList } from '../hooks';
import { LoadStatus } from './Records';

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
  alert: (
    <>
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6.5v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="13.5" r="1" fill="currentColor" />
    </>
  ),
  wrench: (
    <path d="M13.5 3.5a4 4 0 0 0-5.4 4.9L3 13.5 6.5 17l5.1-5.1a4 4 0 0 0 4.9-5.4l-2.3 2.3-2-2 2.3-2.3Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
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
  chevronRight: (
    <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  chevronDown: (
    <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  plus: (
    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  ),
  grid: (
    <>
      <rect x="2" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  menu: (
    <path d="M2.5 5h15M2.5 10h15M2.5 15h15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  ),
  close: (
    <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  ),
};

function Icon({ name, size = 18, viewBox = '0 0 20 20', className }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="none" className={className} aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

/* ===== Static data — swap these for real API data ===== */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'logs', label: 'Deposit Logs', icon: 'document' },
  { id: 'wifi', label: 'WiFi Sessions', icon: 'wifi' },
  { id: 'bins', label: 'Bin Management', icon: 'bin' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
];

const TONE_STYLES = {
  positive: { iconBg: '#DAE8BF', iconColor: '#5D6948', badgeBg: '#DAE8BF', badgeColor: '#151F06' },
  negative: { iconBg: '#FFDAD6', iconColor: '#BA1A1A', badgeBg: '#FFDAD6', badgeColor: '#93000A' },
};

function getInitials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
}

export default function DashboardOverview({
  adminName = 'Admin User',
  adminRole = 'ADMIN',
  logoSrc,
  avatarSrc,
  onSignOut,
  onNavigate,
}) {
  const bins = useApiList('bins/', 5000);
  const deposits = useApiList('deposits/');
  const sessions = useApiList('wifi-sessions/');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bin = bins.rows?.find((record) => record.bin_code === BIN_CODE);
  const records = deposits.rows?.filter((record) => record.bin_code === BIN_CODE);
  const wifiRecords = sessions.rows?.filter((record) => record.bin_code === BIN_CODE);
  const busy = bins.loading || deposits.loading || sessions.loading;
  const error = bins.error || deposits.error || sessions.error;
  const query = search.trim().toLowerCase();
  const activity = (records ?? [])
    .filter((entry) => [entry.deposit_code, entry.status, entry.weight_grams]
      .some((value) => String(value).toLowerCase().includes(query)))
    .slice(0, 6)
    .map((entry) => {
      const accepted = entry.status === 'VALID';
      return {
        id: entry.id, time: formatDate(entry.created_at),
        icon: accepted ? 'document' : 'alert', tone: accepted ? 'positive' : 'negative',
        title: accepted ? 'Accepted Deposit' : 'Rejected Deposit',
        detail: `${entry.deposit_code} · ${entry.weight_grams} g · ${entry.minutes_earned} minutes`,
        status: entry.status.replaceAll('_', ' '),
      };
    });
  const stats = [
    {
      id: 'active-sessions', icon: 'leaf', iconBg: '#DAE8BF', iconColor: '#5D6948',
      label: 'Active Session Records', value: wifiRecords?.filter((row) => row.status === 'ACTIVE').length ?? '—',
      valueColor: '#221A0F', link: 'View sessions', target: 'wifi',
    },
    {
      id: 'sessions-granted', icon: 'document', iconBg: '#FAECD8', iconColor: '#414822',
      label: 'Sessions Recorded', value: wifiRecords?.length ?? '—', valueColor: '#221A0F',
    },
    {
      id: 'rejected-deposits', icon: 'alert', iconBg: '#FFDAD6', iconColor: '#BA1A1A',
      label: 'Rejected Deposits', value: records?.filter((row) => row.status !== 'VALID').length ?? '—',
      valueColor: '#BA1A1A', link: 'View deposit logs', target: 'logs',
    },
  ];

  function refresh() {
    bins.refresh(); deposits.refresh(); sessions.refresh();
  }

  // Close the mobile drawer automatically if the viewport grows back to desktop size
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth > 900) setSidebarOpen(false);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function handleNavClick(id) {
    onNavigate(id);
    setSidebarOpen(false);
  }

  return (
    <div className="dashboard">
      {/* Overlay — only visible/clickable on mobile when the drawer is open */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'sidebar-overlay--visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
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
          <button
            type="button"
            className="sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar__nav-item ${item.id === 'dashboard' ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => handleNavClick(item.id)}
              aria-current={item.id === 'dashboard' ? 'page' : undefined}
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

      <div className="dashboard__main">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="hamburger"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={20} />
            </button>
            <h1 className="topbar__title">System Overview</h1>
          </div>
          <div className="topbar__actions">
            <div className="search">
              <Icon name="search" size={16} className="search__icon" />
              <input
                type="search"
                className="search__input"
                placeholder="Search logs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search logs"
              />
            </div>
            <button type="button" className="button-secondary" onClick={refresh} disabled={busy}>Refresh</button>
          </div>
        </header>

        <main className="content">
          <div className="status-pill">
            <span className="status-pill__dot" aria-hidden="true" />
            <span className="status-pill__label">{error ? 'Connection issue' : busy ? 'Refreshing' : 'Connected to Django'}</span>
            <span className="status-pill__divider" aria-hidden="true" />
            <span className="status-pill__updated">{BIN_LOCATION}</span>
          </div>

          <LoadStatus loading={busy} error={error}
            empty={bins.rows && !bin ? `Configured bin ${BIN_CODE} was not found in Django.` : ''} />
          <section className="stats" aria-label="Key metrics">
            <div className="stat-card stat-card--featured">
              <div className="stat-card--featured__top">
                <div className="stat-card--featured__icon" aria-hidden="true">
                  <Icon name="bin" size={20} />
                </div>
                <span className="badge badge--neutral">{bin?.status ?? '—'}</span>
              </div>
              <h2 className="stat-card__label stat-card__label--display">Recorded Fill Level</h2>
              <div className="fill-row">
                <p className="fill-value">
                  <span className="fill-value__number">{bin?.fill_updated_at ? Number(bin.fill_level) : "—"}</span>
                  {bin?.fill_updated_at && <span className="fill-value__unit">%</span>}
                </p>
                <p className="fill-capacity">{bin ? `${bin.cumulative_waste_grams} g collected` : 'Awaiting bin data'}</p>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${bin ? Math.min(100, Math.max(0, Number(bin.fill_level))) : 0}%` }} />
              </div>
              <p className="fill-capacity">
                {bin?.fill_updated_at ? `Last sensor reading ${formatDate(bin.fill_updated_at)}` : 'Waiting for a sensor reading'}
              </p>
            </div>

            <div className="stat-grid">
              {stats.map((stat) => (
                <div className="stat-card" key={stat.id}>
                  <div className="stat-card__icon" style={{ background: stat.iconBg, color: stat.iconColor }} aria-hidden="true">
                    <Icon name={stat.icon} size={20} />
                  </div>
                  <p className="stat-card__label">{stat.label}</p>
                  <p className="stat-card__value" style={{ color: stat.valueColor }}>{stat.value}</p>
                  {stat.sub && <p className="stat-card__sub" style={{ color: stat.subColor }}>{stat.sub}</p>}
                  {stat.link && (
                    <button type="button" className="stat-card__link" onClick={() => handleNavClick(stat.target)}>
                      {stat.link}
                      <Icon name="chevronRight" size={10} viewBox="0 0 12 12" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="activity" aria-label="Recent activity">
            <div className="activity__header">
              <div className="activity__title-row">
                <Icon name="document" size={18} />
                <h2 className="activity__title">Recent Activity</h2>
              </div>
              <button type="button" className="button-secondary" onClick={() => handleNavClick("logs")}>View All Logs</button>
            </div>

            <div className="activity-card">
              <div className="activity-table-wrap">
                <table className="activity-table">
                  <thead>
                    <tr>
                      <th scope="col">Timestamp</th>
                      <th scope="col">Activity Type</th>
                      <th scope="col">Details</th>
                      <th scope="col" className="activity-table__status-col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!activity.length && <tr><td colSpan={4}>
                      {busy ? 'Loading deposits…' : error ? 'Activity unavailable.' : 'No matching deposits.'}
                    </td></tr>}
                    {activity.map((entry) => {
                      const tone = TONE_STYLES[entry.tone];
                      return (
                        <tr key={entry.id}>
                          <td className="activity-table__time">{entry.time}</td>
                          <td>
                            <div className="activity-table__type">
                              <span
                                className="activity-table__type-icon"
                                style={{ background: tone.iconBg, color: tone.iconColor }}
                                aria-hidden="true"
                              >
                                <Icon name={entry.icon} size={14} />
                              </span>
                              <span className="activity-table__type-label">{entry.title}</span>
                            </div>
                          </td>
                          <td className="activity-table__detail">{entry.detail}</td>
                          <td className="activity-table__status-col">
                            <span
                              className="badge"
                              style={{ background: tone.badgeBg, color: tone.badgeColor }}
                            >
                              {entry.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>

      <button type="button" className="fab" aria-label="Quick report">
        <Icon name="plus" size={16} viewBox="0 0 16 16" />
        <span className="fab__tooltip">Quick Report</span>
      </button>
    </div>
  );
}
