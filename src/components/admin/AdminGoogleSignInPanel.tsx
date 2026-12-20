import { useEffect, useState, type ReactNode } from 'react';
import { authApi, adminApi } from '../../api/client';

const ORIGIN = 'https://eventhubfrontend.ayelectronicss.com';

export default function AdminGoogleSignInPanel() {
  const [expanded, setExpanded] = useState(false);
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
        if (o.googleClientId) setExpanded(true);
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
      setExpanded(true);
      return;
    }
    if (!trimmed.includes('.apps.googleusercontent.com')) {
      setError('Client ID should end with .apps.googleusercontent.com');
      setExpanded(true);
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
      setExpanded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save Google settings.');
      setExpanded(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motionCard className="space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[#0f1f3d]">Google sign-in</h3>
          <p className="text-sm text-slate-500 mt-0.5">Let organizers and providers sign in with Gmail.</p>
        </div>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${liveEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}
        >
          {liveEnabled ? 'Active on login' : 'Not active yet'}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="text-sm font-bold bg-[#0f1f3d] text-white px-5 py-2.5 rounded-xl inline-flex items-center gap-2"
        >
          {expanded ? 'Hide setup' : 'Configure Google sign-in'}
          <span aria-hidden className="text-base leading-none">
            {expanded ? '▴' : '▾'}
          </span>
        </button>
        {!expanded && liveEnabled && googleClientId && (
          <span className="text-xs text-slate-500 font-mono truncate max-w-md">Client ID configured</span>
        )}
      </div>

      {expanded && (
        <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
          <p className="text-sm text-slate-600">
            Create a <strong>Web application</strong> OAuth client in Google Cloud Console, then paste the Client ID below.
          </p>

          <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside bg-slate-50 rounded-xl p-4">
            <li>
              APIs &amp; Services → Credentials → Create OAuth client ID (<strong>Web application</strong>).
            </li>
            <li>
              Authorized JavaScript origins: <code className="bg-white px-1 rounded">{ORIGIN}</code> and{' '}
              <code className="bg-white px-1 rounded">http://localhost:5173</code> for local dev.
            </li>
            <li>Copy the Client ID and save it here.</li>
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
        </div>
      )}
    </motionCard>
  );
}

function motionCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-2xl border border-slate-100 p-6 ${className}`}>{children}</div>;
}