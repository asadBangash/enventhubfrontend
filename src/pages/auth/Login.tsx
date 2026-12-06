import { Fragment, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../auth/AuthProvider';
import EventHubLogo from '../../components/EventHubLogo';
import Icon from '../../components/Icon';
import './login.css';

const AUDIENCE_IMG =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1800&h=1100&fit=crop&auto=format&q=85';

const REMEMBER_KEY = 'eventhub.rememberedEmail';

type Role = 'buyer' | 'seller' | 'admin';

const ROLES: { id: Role; label: string }[] = [
  { id: 'buyer', label: 'Organizer' },
  { id: 'seller', label: 'Provider' },
  { id: 'admin', label: 'Admin' },
];

const FEATURES = [
  { icon: 'calendar' as const, title: 'Seamless', subtitle: 'Event Management' },
  { icon: 'users' as const, title: 'Engage Your', subtitle: 'Audience' },
  { icon: 'chart' as const, title: 'Track & Analyze', subtitle: 'Results' },
];

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(() => localStorage.getItem(REMEMBER_KEY) ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem(REMEMBER_KEY)));
  const [role, setRole] = useState<Role>('buyer');

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(email, password);
      if (user.role !== role) throw new Error('This account does not have the selected role.');
      if (remember) localStorage.setItem(REMEMBER_KEY, email);
      else localStorage.removeItem(REMEMBER_KEY);
      nav(user.role === 'admin' ? '/admin' : user.role === 'seller' ? '/seller' : '/buyer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const roleLabel = ROLES.find((r) => r.id === role)?.label ?? 'Organizer';

  return (
    <div className="login-page flex min-h-dvh w-full flex-col overflow-x-hidden lg:h-dvh lg:flex-row lg:overflow-hidden">
      <LeftPanel />

      <section className="lp-right relative flex min-h-0 flex-1 flex-col lg:w-1/2">
        <RightDecor />

        <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-8 lg:overflow-y-auto lg:py-4">
          <div className="lp-card">
            <header className="lp-section flex flex-col items-center text-center">
              <div className="lp-head-icon mb-4 flex items-center justify-center text-white">
                <CalendarCheckIcon className="size-[55%]" />
              </div>
              <h1 className="lp-card-title">Welcome Back</h1>
              <p className="mt-2 text-[16px] text-[var(--lp-muted)] sm:text-[18px]">Sign in to your EventHub account</p>
            </header>

            <div role="tablist" aria-label="Account type" className="lp-section grid grid-cols-3 gap-1 rounded-full bg-[var(--lp-surface)] p-1.5">
              {ROLES.map(({ id, label }) => {
                const active = role === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setRole(id)}
                    className={`lp-tab flex h-11 items-center justify-center gap-2 rounded-full text-[15px] font-semibold ${
                      active ? 'lp-tab-active' : 'text-[var(--lp-navy)] hover:bg-white/70'
                    }`}
                  >
                    <RoleIcon role={id} className="size-[18px] shrink-0" />
                    {label}
                  </button>
                );
              })}
            </div>

            {error && (
              <p role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={handleLogin} className="lp-stack">
              <div>
                <label htmlFor="login-email" className="lp-label mb-2">Email</label>
                <InputShell icon={<MailIcon />}>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="lp-field"
                    required
                  />
                </InputShell>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="login-password" className="lp-label">Password</label>
                  <Link to="/forgot-password" className="text-[14px] font-semibold text-[var(--lp-primary)] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <InputShell
                  icon={<LockIcon />}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="flex size-9 items-center justify-center rounded-lg text-[var(--lp-muted)] transition hover:bg-[var(--lp-surface)] hover:text-[var(--lp-primary)]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  }
                >
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="lp-field"
                    required
                  />
                </InputShell>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2.5">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="lp-check" />
                <span className="text-[15px] font-medium text-[var(--lp-muted)]">Remember me</span>
              </label>

              <button type="submit" disabled={busy} className="lp-btn-primary flex items-center justify-center gap-2.5 disabled:cursor-not-allowed disabled:opacity-70">
                {busy ? <Spinner /> : <LoginIcon className="size-5" />}
                {busy ? 'Signing in…' : `Login as ${roleLabel}`}
              </button>
            </form>

            <div className="my-[var(--lp-section)] flex items-center gap-4">
              <div className="h-px flex-1 bg-[var(--lp-border)]" />
              <span className="text-[13px] font-semibold tracking-wide text-[var(--lp-muted)]">OR</span>
              <div className="h-px flex-1 bg-[var(--lp-border)]" />
            </div>

            <button
              type="button"
              onClick={() => window.alert('Google sign-in is not configured.')}
              className="lp-btn-google flex items-center justify-center gap-3"
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <p className="mt-6 text-center text-[15px] text-[var(--lp-muted)]">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-semibold text-[var(--lp-primary)] hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function LeftPanel() {
  return (
    <section className="lp-left relative isolate flex shrink-0 flex-col overflow-hidden text-white lg:h-full lg:w-1/2">
      <img
        src={AUDIENCE_IMG}
        alt=""
        aria-hidden
        className="lp-audience pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[62%] w-full object-cover object-bottom lg:block"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[62%] bg-[#0866F5]/20 mix-blend-color lg:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[30%] bg-gradient-to-t from-[#071B45]/45 to-transparent lg:block" />
      <div className="pointer-events-none absolute -right-24 top-[22%] -z-10 size-80 rounded-full bg-[#168BFF]/25 blur-3xl" />
      <div className="lp-dots pointer-events-none absolute right-[14%] top-10 -z-10 hidden h-24 w-36 text-[#5BA4FF]/35 lg:block" />
      <div className="lp-dots pointer-events-none absolute bottom-10 left-[6.5%] -z-10 hidden h-16 w-28 text-white/20 lg:block" />

      <div className="px-6 pb-8 pt-6 sm:px-10 lg:px-[6.5%] lg:pb-0 lg:pt-[var(--lp-left-top)]">
        <Link to="/" className="inline-flex" aria-label="EventHub home">
          <EventHubLogo iconClass="size-10" wordmarkClass="text-white" wordmarkSizeClass="text-[22px]" />
        </Link>

        <div className="mt-8 max-w-[640px] lg:mt-[clamp(32px,6vh,64px)]">
          <h2 className="lp-hero-title text-[32px] sm:text-[40px]">
            Plan. Organize. <span className="text-[var(--lp-secondary)]">Connect.</span>
          </h2>
          <p className="mt-4 hidden max-w-[600px] text-[19px] leading-[1.6] text-white/80 sm:block lg:mt-5">
            Create memorable events, manage attendees, and grow your community — all in one place.
          </p>

          <ul className="mt-8 hidden items-center sm:flex lg:mt-[clamp(24px,4.5vh,40px)]">
            {FEATURES.map((f, i) => (
              <Fragment key={f.title}>
                {i > 0 && <li aria-hidden className="mx-3 h-10 w-px shrink-0 bg-white/15 2xl:mx-7" />}
                <li className="flex min-w-0 flex-col items-center gap-2 text-center xl:flex-row xl:gap-2.5 xl:text-left 2xl:gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#168BFF]/30 bg-[#0866F5]/20 text-[#5BAFFF] 2xl:size-11">
                    <Icon name={f.icon} className="size-5" />
                  </span>
                  <span className="text-[14px] font-medium leading-snug text-white/90 xl:whitespace-nowrap 2xl:text-[15px]">
                    {f.title}
                    <br />
                    {f.subtitle}
                  </span>
                </li>
              </Fragment>
            ))}
          </ul>
        </div>
      </div>

      <PanelCurve />
    </section>
  );
}

/** Light sweep along the right edge of the dark panel, blending into the form side. */
function PanelCurve() {
  return (
    <svg
      className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[clamp(64px,6vw,110px)] lg:block"
      viewBox="0 0 100 1000"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="lp-curve-glow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#168BFF" stopOpacity="0" />
          <stop offset="1" stopColor="#168BFF" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <path d="M100,0 L62,0 C20,180 8,420 34,620 C52,780 76,900 58,1000 L100,1000 Z" fill="url(#lp-curve-glow)" />
      <path d="M100,0 L78,0 C40,190 30,420 52,620 C68,780 90,900 76,1000 L100,1000 Z" fill="#FFFFFF" />
    </svg>
  );
}

function RightDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -right-32 -top-32 size-[420px] rounded-full bg-[#D9E9FF]/60 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 size-[460px] rounded-full bg-[#CFE3FF]/50 blur-3xl" />
      <svg className="absolute bottom-0 right-0 hidden h-[45%] w-[70%] sm:block" viewBox="0 0 600 400" preserveAspectRatio="none">
        <path d="M600,40 C470,120 380,260 230,320 C150,352 70,370 0,400 L600,400 Z" fill="#E3EEFF" fillOpacity="0.7" />
        <path d="M600,150 C500,220 420,310 300,350 C230,374 140,390 60,400 L600,400 Z" fill="#D6E7FF" fillOpacity="0.55" />
      </svg>
      <div className="lp-dots absolute right-8 top-8 hidden h-24 w-32 text-[#9DB8DE]/60 sm:block" />
      <div className="lp-dots absolute bottom-8 left-12 hidden h-20 w-28 text-[#9DB8DE]/45 sm:block" />
    </div>
  );
}

function InputShell({ icon, trailing, children }: { icon: ReactNode; trailing?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--lp-muted)]">{icon}</span>
      {children}
      {trailing && <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</span>}
    </div>
  );
}

function RoleIcon({ role, className }: { role: Role; className?: string }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (role === 'buyer') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    );
  }
  if (role === 'seller') {
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 20a6 6 0 0 0-4-5.6" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 3 20 7v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
    </svg>
  );
}

function CalendarCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M16 3v4M8 3v4M3 10h18M8.5 15.5l2.5 2.5 4.5-5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3 7 9 6.5L21 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 1 1 8 0v3" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}

function LoginIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
    </svg>
  );
}

function Spinner() {
  return <span className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />;
}

function GoogleIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}
