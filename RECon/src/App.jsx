import { cloneElement, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useMatch, useNavigate } from 'react-router-dom';
import AdminLogin from './components/AdminLogin';
import './components/AdminWorkspace.css';
import DashboardOverview from './components/DashboardOverview';
import DepositLogs from './components/DepositLogs';
import WiFiSessions from './components/WifiSessionLogs';
import BinManagement from './components/BinManagement';
import SystemSettings from './components/SystemSettings';
import { BIN_LOCATION, request, staffWrite } from './api';
import logo from './assets/REConLogo.png';

function GuestPortal() {
  return (
    <main className="recon-guest">
      <article>
        <img src={logo} alt="RECon" />
        <h1>RECon guest Wi‑Fi</h1>
        <p>{BIN_LOCATION}</p>
        <p>Guest Wi‑Fi is currently unavailable.</p>
      </article>
    </main>
  );
}

const ADMIN_ROUTES = {
  dashboard: '/dashboard', logs: '/deposit-logs', wifi: '/wifi-sessions',
  bins: '/bin-management', settings: '/settings',
};

export default function App() {
  const navigate = useNavigate();
  const isMobilePortal = Boolean(useMatch('/m/*'));
  const [user, setUser] = useState(undefined);
  const [sessionError, setSessionError] = useState('');
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    document.title = isMobilePortal ? 'RECon Mobile' : 'RECon Website';
  }, [isMobilePortal]);

  useEffect(() => {
    const controller = new AbortController();
    request('staff-session/', { signal: controller.signal }).then((session) => {
      if (!controller.signal.aborted) setUser(session.user);
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setUser(null);
        setSessionError(error.message);
      }
    });
    return () => controller.abort();
  }, []);

  async function signIn(username, password, remember) {
    const session = await staffWrite('staff-session/', 'POST', { username, password, remember });
    setSessionError('');
    setUser(session.user);
  }

  async function signOut() {
    setSignOutError('');
    try {
      await staffWrite('staff-session/', 'DELETE');
      setUser(null);
    } catch (error) {
      setSignOutError(error.message);
    }
  }

  function admin(page) {
    if (user === undefined) return <p role="status">Checking staff sign-in…</p>;
    if (!user) return <Navigate to="/login" replace />;
    return <>
      {signOutError && <p className="recon-app-error" role="alert">{signOutError}</p>}
      {cloneElement(page, {
        logoSrc: logo,
        adminName: user.username,
        adminRole: 'Administrator',
        onSignOut: signOut,
        onNavigate: (section) => navigate(ADMIN_ROUTES[section]),
      })}
    </>;
  }

  return (
    <Routes>
      <Route path="/m/*" element={<GuestPortal />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : (
        <AdminLogin signIn={signIn} connectionError={sessionError} checking={user === undefined} />
      )} />
      <Route path="/dashboard" element={admin(<DashboardOverview />)} />
      <Route path="/deposit-logs" element={admin(<DepositLogs />)} />
      <Route path="/local-deposit-logs" element={<Navigate to="/deposit-logs" replace />} />
      <Route path="/wifi-sessions" element={admin(<WiFiSessions />)} />
      <Route path="/bin-management" element={admin(<BinManagement />)} />
      <Route path="/settings" element={admin(<SystemSettings />)} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
