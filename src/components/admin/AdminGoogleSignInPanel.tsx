import { useEffect, useState, type ReactNode } from 'react';
import { authApi, adminApi } from '../../api/client';

const ORIGIN = 'https://eventhubfrontend.ayelectronicss.com';

export default function AdminGoogleSignInPanel() {
  const [googleClientId, setGoogleClientId] = useState('');
  const [googleFromEnv, setGoogleFromEnv] = useState(false);
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void adminApi
      .oauthSettings()
      .then((o) => {
        setGoogleClientId(o.googleClientId);
        setGoogleFromEnv(o.googleFromEnv);
      })
      .catch(() => undefined);
    void authApi
      .config()
      .then((c) => setLiveEnabled(c.googleEnabled))
      .catch(() => undefined);
  }, []);

  const save = async () => {
    const trimmed = googleClientId.trim();
    if (!trimmed) {
      setError('Paste your Google OAuth Web client ID.');
      return;
    }
    if (!trimmed.includes('.apps.googleusercontent.com')) {
      setError('Client ID should end with .apps.googleusercontent.com');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const o = await adminApi.updateOauthSettings({ googleClientId: trimmed });
      setGoogleClientId(o.googleClientId);
      setGoogleFromEnv(o.googleFromEnv);
      const cfg = await authApi.config();
      setLiveEnabled(cfg.googleEnabled);
      setNotice('Google sign-in saved. Users can use “Continue with Google” on the login page.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save Google settings.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motionCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#0f1f3d]">Google sign-in</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Use a <strong>Web application</strong> OAuth client from Google Cloud Console. No redirect to payment gateways — configuration stays on
            this page.
          </p>
        </div>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full ${liveEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}
        >
          {liveEnabled ? 'Active on login' : 'Not active yet'}
        </span>
      </div>

      <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside bg-slate-50 rounded-xl p-4">
        <li>
          In Google Cloud → APIs &amp; Services → Credentials, create an OAuth client ID (type <strong>Web application</strong>).
        </li>
        <li>
          Authorized JavaScript origins: <code className="bg-white px-1 rounded">{ORIGIN}</code> and{' '}
          <code className="bg-white px-1 rounded">http://localhost:5173</code> for local dev.
        </li>
        <li>Copy the Client ID below and save. Google login uses one-tap; no client secret is required in the browser.</li>
      </ol>

      {googleFromEnv && (
        <p className="text-xs text-emerald-700 font-semibold">
          GOOGLE_CLIENT_ID is set on the server and overrides this field until you remove it from hosting env.
        </p>
      )}

      <label className="block text-sm">
        <span className="text-xs font-bold text-slate-500">Google OAuth Client ID</span>
        <input
          value={googleClientId}
          onChange={(e) => setGoogleClientId(e.target.value)}
          placeholder="123456789-xxxx.apps.googleusercontent.com"
          className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2.5 font-mono text-sm"
          disabled={googleFromEnv}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {notice && <p className="text-sm text-emerald-600">{notice}</p>}

      <button
        type="button"
        disabled={busy || googleFromEnv}
        onClick={() => void save()}
        className="text-sm font-bold bg-[#c89445] text-white px-5 py-2.5 rounded-xl disabled:opacity-50"
      >
        Save Google sign-in
      </button>
    </motionCard>
  );
}

function motionCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-2xl border border-slate-100 p-6 ${className}`}>{children}</div>;
}