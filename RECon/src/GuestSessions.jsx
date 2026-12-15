import { useEffect, useState } from 'react';
import { Wifi } from 'lucide-react';

const url = `${import.meta.env.BASE_URL}api/portal/sessions/`;

async function fetchSessions(guest, options = {}) {
  const headers = { Accept: 'application/json', 'X-RECon-Guest': guest };
  if (options.body) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, { ...options, headers, cache: 'no-store' });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The timed Wi-Fi service is unavailable.');
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not update your Wi-Fi session.');
  return data;
}

function timeLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function GuestSessions({ guest, depositId, onRewardPolicy }) {
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [working, setWorking] = useState(false);
  const hasActive = sessions.some((session) => session.status === 'ACTIVE');

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const data = await fetchSessions(guest, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setSessions(data.sessions);
          onRewardPolicy(data.reward_policy ?? null);
          setError('');
        }
      } catch (problem) {
        if (!controller.signal.aborted) setError(problem.message);
      }
    }
    if (!working) refresh();
    const interval = !working ? window.setInterval(refresh, hasActive ? 4000 : 15000) : undefined;
    return () => {
      controller.abort();
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [guest, depositId, hasActive, working, onRewardPolicy]);

  async function act(session, action) {
    setWorking(true);
    setActionError('');
    try {
      const data = await fetchSessions(guest, {
        method: 'POST',
        body: JSON.stringify({ session_id: session.id, action }),
      });
      setSessions((previous) => previous.map((item) => item.id === data.session.id ? data.session : item));
    } catch (problem) {
      setActionError(problem.message);
    } finally {
      setWorking(false);
    }
  }

  const available = sessions.filter((session) => session.remaining_seconds > 0);
  return (
    <section className="guest-portal__card guest-portal__sessions" aria-labelledby="guest-session-title">
      <div className="guest-portal__card-head">
        <span className="guest-portal__status-icon"><Wifi aria-hidden="true" /></span>
        <div>
          <h2 id="guest-session-title">Your Wi-Fi time</h2>
          <p>{hasActive ? 'Your session is running. Access updates within a few seconds.' : 'Start a session when you’re ready to go online.'}</p>
        </div>
      </div>
      {(actionError || error) && <p className="guest-portal__error" role="alert">{actionError || error}</p>}
      {!error && !available.length && <p className="guest-portal__notice" role="status">No Wi-Fi time available.</p>}
      {available.map((session) => {
        const active = session.status === 'ACTIVE';
        return (
          <div className="guest-portal__session-row" key={session.id}>
            <div>
              <strong>{timeLabel(session.remaining_seconds)}</strong>
              <p>{active ? 'Running' : session.started ? 'Paused' : 'Ready to use'}</p>
            </div>
            <div className="guest-portal__actions">
              <button type="button" className="guest-portal__primary" disabled={working || (!active && hasActive)}
                onClick={() => act(session, active ? 'pause' : 'start')}>
                {active ? 'Pause' : session.started ? 'Resume' : 'Start session'}
              </button>
              {session.started && (
                <button type="button" className="guest-portal__secondary" disabled={working}
                  onClick={() => {
                    if (window.confirm('End this session and discard its remaining time?')) act(session, 'end');
                  }}>End</button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
