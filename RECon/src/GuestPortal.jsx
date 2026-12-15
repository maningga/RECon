import { useState } from 'react';
import {
  ArrowDown, ArrowUpRight, CircleAlert, CircleCheck, Clock3, FileText,
  MapPin, Recycle, RefreshCw, Wifi,
} from 'lucide-react';
import { BIN_CODE, BIN_LOCATION } from './api';
import './GuestPortal.css';
import GuestSessions from './GuestSessions';

const logos = import.meta.glob(['./assets/REConLogo.png', './assets/RECon-Logo.png'], {
  eager: true, import: 'default', query: '?url',
});
const logo = logos['./assets/REConLogo.png'] ?? logos['./assets/RECon-Logo.png'];
const reservationUrl = `${import.meta.env.BASE_URL}api/portal/reservation/`;
const guestKey = 'recon-guest';

const steps = [
  { icon: ArrowDown, title: 'Start a deposit', description: 'Reserve the tray from this phone.' },
  { icon: Recycle, title: 'Place your item', description: 'Wait for the tray to be ready, then add one item.' },
  { icon: Wifi, title: 'Check your result', description: 'See your measured weight and earned minutes.' },
];

function getGuestToken() {
  const saved = sessionStorage.getItem(guestKey) || localStorage.getItem(guestKey);
  if (/^[a-f0-9]{32}$/.test(saved ?? '')) {
    localStorage.setItem(guestKey, saved);
    return saved;
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(guestKey, token);
  return token;
}

async function requestReservation(method) {
  const headers = { Accept: 'application/json', 'X-RECon-Guest': getGuestToken() };
  const starting = method === 'POST';
  if (starting) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(reservationUrl, {
      method,
      headers,
      body: starting ? JSON.stringify({ bin_code: BIN_CODE }) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new Error('Reconnect to RECon Wi-Fi and try again.');
  }

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(import.meta.env.DEV
      ? 'The local preview cannot reach the guest API. Check the SSH tunnel to the Pi.'
      : 'The portal API is unavailable. Try again shortly.');
  }

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result?.error || result?.detail ||
      (response.status === 409 ? 'The tray is busy. Try again shortly.' : 'Please try again.'));
  }
  if (!result || typeof result.state !== 'string') {
    throw new Error('The portal could not read the deposit status. Try again.');
  }
  return result;
}

function getStatus(reservation) {
  const deposit = reservation?.deposit;
  if (deposit) {
    return deposit.status === 'VALID'
      ? { icon: CircleCheck, title: 'Deposit accepted', description: 'Your earned minutes are shown below.' }
      : { icon: CircleAlert, title: 'Deposit rejected', description: 'This item did not earn Wi-Fi minutes.' };
  }
  if (reservation?.state === 'waiting') {
    return { icon: Clock3, title: 'Waiting for your item', description: 'Place one item in the tray, then check your result.' };
  }
  if (reservation?.state === 'expired') {
    return { icon: Clock3, title: 'Deposit attempt expired', description: 'Start another deposit when you have an item ready.' };
  }
  return { icon: ArrowDown, title: 'Make a deposit', description: 'Start here when you’re at the RECon kiosk.' };
}

export default function GuestPortal() {
  const [guest] = useState(getGuestToken);
  const [rewardPolicy, setRewardPolicy] = useState(null);
  const [reservation, setReservation] = useState(null);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const isWaiting = reservation?.state === 'waiting';
  const deposit = reservation?.deposit;
  const { icon: StatusIcon, title, description } = getStatus(reservation);

  async function act(method) {
    setPending(method);
    setError('');
    try {
      const result = await requestReservation(method);
      setReservation(result);
      setChecked(method === 'GET');
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending('');
    }
  }

  return (
    <main className="guest-portal">
      <div className="guest-portal__shell">
        <header className="guest-portal__header">
          <img src={logo} alt="RECon" className="guest-portal__logo" />
          <span className="guest-portal__location"><MapPin aria-hidden="true" />{BIN_LOCATION}</span>
        </header>

        <section className="guest-portal__hero" aria-labelledby="guest-portal-title">
          <div className="guest-portal__intro">
            <h1 id="guest-portal-title">Recycle for<br /><em>Wi-Fi.</em></h1>
            <p>Bring your recyclables to the RECon kiosk and earn internet time from an accepted deposit.</p>
            {rewardPolicy && <div className="guest-portal__rate">
              <Clock3 aria-hidden="true" />
              <span>
                <strong>{rewardPolicy.minutes_per_gram == null ? 'Weight-based reward'
                  : `${Number(rewardPolicy.minutes_per_gram)} min per gram`}</strong>
                <span>{Number(rewardPolicy.minimum_deposit_grams)} g minimum</span>
              </span>
            </div>}
          </div>
          <div className="guest-portal__art" aria-hidden="true">
            <span className="guest-portal__orbit guest-portal__orbit--outer" />
            <span className="guest-portal__orbit guest-portal__orbit--inner" />
            <span className="guest-portal__node guest-portal__node--paper"><FileText /></span>
            <span className="guest-portal__node guest-portal__node--recycle"><Recycle /></span>
            <span className="guest-portal__node guest-portal__node--wifi"><Wifi /></span>
            <span className="guest-portal__dot guest-portal__dot--top" />
            <span className="guest-portal__dot guest-portal__dot--bottom" />
          </div>
        </section>

        <div className="guest-portal__grid">
          <section className="guest-portal__card guest-portal__deposit" aria-labelledby="guest-deposit-title">
            <div className="guest-portal__card-head" aria-live="polite">
              <span className="guest-portal__status-icon"><StatusIcon aria-hidden="true" /></span>
              <div>
                <h2 id="guest-deposit-title">{title}</h2>
                <p>{description}</p>
              </div>
            </div>

            {deposit && (
              <dl className="guest-portal__stats">
                <div><dt>Measured weight</dt><dd>{deposit.weight_grams} <span>g</span></dd></div>
                <div><dt>Earned time</dt><dd>{deposit.minutes_earned} <span>min</span></dd></div>
              </dl>
            )}
            {checked && reservation?.state === 'idle' && (
              <p className="guest-portal__notice" role="status">No deposit yet. Tap Start Deposit when you’re ready.</p>
            )}
            {error && (
              <p className="guest-portal__error" role="alert"><CircleAlert aria-hidden="true" />{error}</p>
            )}

            <div className="guest-portal__actions">
              {isWaiting ? (
                <button type="button" className="guest-portal__primary" disabled={Boolean(pending)} onClick={() => act('GET')}>
                  {pending ? 'Checking…' : 'Check result'}<RefreshCw aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button type="button" className="guest-portal__primary" disabled={Boolean(pending)} onClick={() => act('POST')}>
                    {pending === 'POST' ? 'Starting…' : deposit ? 'Start another deposit' : 'Start deposit'}
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                  <button type="button" className="guest-portal__secondary" disabled={Boolean(pending)} onClick={() => act('GET')}>
                    {pending === 'GET' ? 'Checking…' : 'Check result'}
                  </button>
                </>
              )}
            </div>
          </section>

          <section className="guest-portal__card guest-portal__guide" aria-labelledby="guest-guide-title">
            <h2 id="guest-guide-title">How it works</h2>
            <ol>
              {steps.map(({ icon: Icon, title: stepTitle, description: stepDescription }) => (
                <li key={stepTitle}>
                  <span><Icon aria-hidden="true" /></span>
                  <div><strong>{stepTitle}</strong><p>{stepDescription}</p></div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <GuestSessions guest={guest} depositId={deposit?.id} onRewardPolicy={setRewardPolicy} />
      </div>
    </main>
  );
}
