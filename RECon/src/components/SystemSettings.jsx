import { useState } from 'react';
import { downloadFile, formatDate, staffWrite } from '../api';
import { useApiList } from '../hooks';
import { LoadStatus } from './Records';
import './SystemSettings.css';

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
  chevronDown: (
    <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  check: (
    <path d="M3 9l4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  ),
  download: (
    <path d="M10 3v9m0 0 3.5-3.5M10 12l-3.5-3.5M4 14.5v1A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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

function getInitials(name) {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

const fields = [
  ['tier_one_max_grams', 'First tier ends at (g)', '0.01'],
  ['tier_one_multiplier', 'First tier minutes per gram', '0.01'],
  ['tier_two_max_grams', 'Second tier ends at (g)', '0.01'],
  ['tier_two_base_minutes', 'Second tier base minutes', '1'],
  ['tier_two_multiplier', 'Second tier minutes per additional gram', '0.01'],
  ['maximum_minutes_per_transaction', 'Maximum minutes per deposit', '1'],
];

function tierValues(settings) {
  return Object.fromEntries(fields.map(([key]) => [key, settings[key]]));
}

function SettingsForm({ saved, onSaved }) {
  const [form, setForm] = useState(() => tierValues(saved));
  const [rate, setRate] = useState(saved.minutes_per_gram ?? '');
  const [weight, setWeight] = useState('5.00');
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function saveSettings(endpoint, payload) {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const result = await staffWrite(endpoint, 'PATCH', payload);
      setForm(tierValues(result));
      setRate(result.minutes_per_gram ?? '');
      setPreview(null);
      setNotice('Reward settings saved for new deposits.');
      onSaved();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  function saveFlatRate(event) {
    event.preventDefault();
    saveSettings(`settings/${saved.id}/reward-rate/`, { minutes_per_gram: rate });
  }

  function saveTiers(event) {
    event.preventDefault();
    if (Number(form.tier_one_max_grams) <= Number(saved.minimum_deposit_grams)
        || Number(form.tier_two_max_grams) <= Number(form.tier_one_max_grams)
        || Number(form.tier_two_max_grams) > 300) {
      setError('Tier boundaries must increase from the minimum and end at or below 300 g.');
      return;
    }
    saveSettings(`settings/${saved.id}/`, form);
  }

  async function previewReward(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      setPreview(await staffWrite('deposits/preview/', 'POST', { weight_grams: weight }));
    } catch (problem) {
      setPreview(null);
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="settings-body recon-settings-layout">
        <div className="settings-card">
          <div className="settings-card__header">
            <div className="settings-card__icon-wrap"><Icon name="wifi" size={20} /></div>
            <h2 className="settings-card__title">Wi-Fi reward rate</h2>
          </div>
          <form className="recon-rate-form" onSubmit={saveFlatRate}>
            <div>
              <label className="field-group__label" htmlFor="minutes-per-gram">Minutes per gram</label>
              <input id="minutes-per-gram" className="field-group__input" type="number" required
                min="0.01" step="0.01" value={rate} onChange={(event) => setRate(event.target.value)} />
            </div>
            <button className="btn-primary" disabled={busy}>Save rate</button>
          </form>
          <p className="recon-settings-help">Saving applies a single rate to eligible new deposits. Existing time balances stay as earned.</p>
          <details className="recon-settings-advanced">
            <summary>Advanced tier settings</summary>
            <form onSubmit={saveTiers}>
              <div className="settings-fields">
                {fields.map(([key, label, step]) => (
                  <div className="field-group" key={key}>
                    <label className="field-group__label" htmlFor={key}>{label}</label>
                    <input id={key} className="field-group__input" type="number" required min="0" step={step}
                      value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
                  </div>
                ))}
              </div>
              <div className="settings-card__actions">
                <button className="btn-outline" disabled={busy}>Save tiers</button>
              </div>
            </form>
          </details>
        </div>
        <section className="settings-card settings-card--slim recon-settings-preview">
          <h2 className="settings-card__title">Preview a deposit</h2>
          <form className="formula-preview" onSubmit={previewReward}>
            <div className="recon-form-controls">
              <label htmlFor="preview-weight">Weight (g)</label>
              <input id="preview-weight" className="field-group__input" type="number" min="0" step="0.01"
                required value={weight} onChange={(event) => { setWeight(event.target.value); setPreview(null); }} />
              <button className="btn-outline" disabled={busy}>Calculate reward</button>
            </div>
            {preview && <p className="formula-preview__result" role="status">
              {preview.weight_grams} g · {preview.status.replaceAll('_', ' ')} · <strong className="formula-preview__highlight">{preview.minutes_earned} minutes</strong>
            </p>}
          </form>
          <dl className="recon-settings-summary">
            <div><dt>Saved rate</dt><dd>{saved.minutes_per_gram == null ? 'Custom tiers' : `${Number(saved.minutes_per_gram)} min/g`}</dd></div>
            <div><dt>Minimum deposit</dt><dd>{Number(saved.minimum_deposit_grams)} g</dd></div>
            <div><dt>Reject cutoff</dt><dd>300 g</dd></div>
          </dl>
        </section>
      </div>
      <div className="status-bar">
        <div className="status-bar__sync">
          <span className="status-bar__sync-label">Last formula update:</span>
          <span className="status-bar__sync-value">{formatDate(saved.updated_at)}</span>
        </div>
        <button type="button" className="btn-outline" onClick={() =>
          downloadFile('recon-settings.json', JSON.stringify(saved, null, 2), 'application/json')}>
          <Icon name="download" size={16} /> Export config
        </button>
      </div>
      {notice && <div className="toast" role="status" aria-live="polite">
        <Icon name="check" size={18} /> {notice}
      </div>}
      {error && <p className="recon-notice" role="alert">{error}</p>}
    </>
  );
}

export default function SystemSettings({
  adminName = 'Admin User',
  adminRole = 'ADMIN',
  logoSrc,
  avatarSrc,
  onSignOut,
  onNavigate,
}) {
  const data = useApiList('settings/');
  const settings = data.rows?.[0];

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
              className={`sidebar__nav-item ${item.id === 'settings' ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={item.id === 'settings' ? 'page' : undefined}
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
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar__breadcrumb">
            <span className="topbar__breadcrumb-root">RECon</span>
            <span className="topbar__breadcrumb-sep">/</span>
            <span className="topbar__breadcrumb-page">Global System Settings</span>
          </div>
          <div className="topbar__actions">
            <button type="button" className="button-secondary" onClick={data.refresh} disabled={data.loading}>Refresh</button>
          </div>
        </header>

        <main className="content">
          <div className="settings-heading">
            <h1 className="settings-heading__title">System Configuration</h1>
            <p className="settings-heading__desc">Manage the WiFi reward formula for the ICT Building bin.</p>
          </div>
          <LoadStatus loading={data.loading} error={data.error}
            empty={data.rows && !settings ? 'Create one System Setting in Django admin to configure rewards.' : ''} />
          {settings && <SettingsForm key={settings.id} saved={settings} onSaved={data.refresh} />}
        </main>
      </div>

    </div>
  );
}