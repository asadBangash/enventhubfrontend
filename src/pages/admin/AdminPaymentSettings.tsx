import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { adminApi, type PaymentGatewaySettings } from '../../api/client';

type FormState = PaymentGatewaySettings['settings'];

export default function AdminPaymentSettings() {
  const [form, setForm] = useState<FormState | null>(null);
  const [live, setLive] = useState<PaymentGatewaySettings | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [googleClientId, setGoogleClientId] = useState('');
  const [googleFromEnv, setGoogleFromEnv] = useState(false);

  const load = async () => {
    setError('');
    const data = await adminApi.paymentSettings();
    setLive(data);
    setForm(JSON.parse(JSON.stringify(data.settings)) as FormState);
  };

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : 'Could not load payment settings.'));
    void adminApi
      .oauthSettings()
      .then((o) => {
        setGoogleClientId(o.googleClientId);
        setGoogleFromEnv(o.googleFromEnv);
      })
      .catch(() => undefined);
  }, []);

  const saveGoogle = async () => {
    setError('');
    try {
      const o = await adminApi.updateOauthSettings({ googleClientId });
      setGoogleClientId(o.googleClientId);
      setGoogleFromEnv(o.googleFromEnv);
      setNotice('Google sign-in settings saved. Refresh the login page.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save Google settings.');
    }
  };

  const save = async () => {
    if (!form) return;
    setError('');
    setNotice('');
    try {
      const data = await adminApi.updatePaymentSettings(form);
      setLive(data);
      setForm(JSON.parse(JSON.stringify(data.settings)) as FormState);
      setNotice('Payment gateway settings saved. Checkout updates within a few seconds.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save settings.');
    }
  };

  if (!form || !live) {
    return <p className="text-sm text-slate-500 p-6">Loading payment settings…</p>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link to="/admin/settings" className="text-xs text-slate-500 hover:underline">
          ← Platform settings
        </Link>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d] mt-1">Payment gateways</h1>
        <p className="text-sm text-slate-500 mt-1">
          Turn methods on/off and store credentials. Buyers see only enabled gateways. Use <strong>Demo mode</strong> for FYP
          testing without real charges.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-emerald-600">{notice}</p>}

      <StatusRow live={live} />

      {live.stripeKeysMissing && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
          Demo mode is on but Stripe is not ready. Paste <strong>pk_test_</strong> and <strong>sk_test_</strong> below and save — checkout will
          show Stripe with test card 4242…
        </p>
      )}
      {live.jazzcashNeedsCredentials && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
          JazzCash is <strong>enabled</strong> but not active at checkout until you replace defaults (<code className="text-xs">MC00000</code>
          ) with real sandbox credentials from the JazzCash merchant portal, then save again.
        </p>
      )}
      {live.easypaisaNeedsCredentials && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
          EasyPaisa is <strong>enabled</strong> but not active at checkout until you replace placeholder Store ID / Hash key with real merchant
          values, then save again.
        </p>
      )}

      <section className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
        <Toggle
          label="Demo mode (Stripe test cards)"
          hint="Checkout shows Stripe with test Visa 4242 4242 4242 4242. Requires valid pk_test_ / sk_test_ keys below or in server env."
          checked={form.demoEnabled}
          onChange={(v) => setForm({ ...form, demoEnabled: v })}
        />
      </section>

      <GatewayCard title="JazzCash (Pakistan)">
        <Toggle label="Enabled" checked={form.jazzcash.enabled} onChange={(v) => patch(form, setForm, 'jazzcash', { enabled: v })} />
        <Toggle
          label="Sandbox mode"
          checked={form.jazzcash.sandbox}
          onChange={(v) => patch(form, setForm, 'jazzcash', { sandbox: v })}
        />
        <Field label="Merchant ID" placeholder="e.g. MC12345" value={form.jazzcash.merchantId} onChange={(v) => patch(form, setForm, 'jazzcash', { merchantId: v })} />
        <Field label="Password" placeholder="pp_Password from JazzCash portal" value={form.jazzcash.password} onChange={(v) => patch(form, setForm, 'jazzcash', { password: v })} secret />
        <Field label="Integrity salt" placeholder="Shared secret for pp_SecureHash" value={form.jazzcash.integritySalt} onChange={(v) => patch(form, setForm, 'jazzcash', { integritySalt: v })} secret />
        <Field label="Default mobile" placeholder="03001234567" value={form.jazzcash.defaultMobile} onChange={(v) => patch(form, setForm, 'jazzcash', { defaultMobile: v })} />
      </GatewayCard>

      <GatewayCard title="EasyPaisa (Pakistan)">
        <Toggle label="Enabled" checked={form.easypaisa.enabled} onChange={(v) => patch(form, setForm, 'easypaisa', { enabled: v })} />
        <Toggle
          label="Sandbox mode"
          checked={form.easypaisa.sandbox}
          onChange={(v) => patch(form, setForm, 'easypaisa', { sandbox: v })}
        />
        <Field label="Store ID" placeholder="e.g. 28" value={form.easypaisa.storeId} onChange={(v) => patch(form, setForm, 'easypaisa', { storeId: v })} />
        <Field label="Hash key" placeholder="16–32 chars from merchant portal" value={form.easypaisa.hashKey} onChange={(v) => patch(form, setForm, 'easypaisa', { hashKey: v })} secret />
        <Field
          label="Payment method"
          placeholder="MA_PAYMENT or CC_PAYMENT_METHOD"
          value={form.easypaisa.paymentMethod}
          onChange={(v) => patch(form, setForm, 'easypaisa', { paymentMethod: v })}
        />
        <Field label="Default mobile" placeholder="03001234567" value={form.easypaisa.defaultMobile} onChange={(v) => patch(form, setForm, 'easypaisa', { defaultMobile: v })} />
      </GatewayCard>

      <GatewayCard title="Stripe (cards — demo & live)">
        <p className="text-xs text-slate-500">
          Get test keys from{' '}
          <a href="https://dashboard.stripe.com/test/apikeys" className="text-[#635bff] underline" target="_blank" rel="noreferrer">
            Stripe Dashboard → API keys (test mode)
          </a>
          . Use card 4242 4242 4242 4242 at checkout.
        </p>
        <Toggle label="Enabled" checked={form.stripe.enabled} onChange={(v) => patch(form, setForm, 'stripe', { enabled: v })} />
        <Field label="Publishable key" placeholder="pk_test_…" value={form.stripe.publishableKey} onChange={(v) => patch(form, setForm, 'stripe', { publishableKey: v })} />
        <Field label="Secret key" placeholder="sk_test_…" value={form.stripe.secretKey} onChange={(v) => patch(form, setForm, 'stripe', { secretKey: v })} secret />
        <Field label="Webhook secret" placeholder="whsec_…" value={form.stripe.webhookSecret} onChange={(v) => patch(form, setForm, 'stripe', { webhookSecret: v })} secret />
        <Field label="Currency" placeholder="usd" value={form.stripe.currency} onChange={(v) => patch(form, setForm, 'stripe', { currency: v })} />
        <Toggle
          label="Stripe Connect auto-payouts"
          checked={form.stripe.connectEnabled}
          onChange={(v) => patch(form, setForm, 'stripe', { connectEnabled: v })}
        />
      </GatewayCard>

      <GatewayCard title="Google sign-in (OAuth)">
        <p className="text-xs text-slate-500">
          OAuth 2.0 Web client ID from Google Cloud. Authorized JavaScript origin:{' '}
          <code className="bg-slate-100 px-1 rounded">https://eventhubfrontend.ayelectronicss.com</code>
          {googleFromEnv && (
            <span className="block mt-1 text-emerald-700">GOOGLE_CLIENT_ID is set on the server; it overrides this field when present.</span>
          )}
        </p>
        <Field
          label="Google Client ID"
          placeholder="123456789-abc.apps.googleusercontent.com"
          value={googleClientId}
          onChange={setGoogleClientId}
        />
        <button type="button" onClick={() => void saveGoogle()} className="bg-[#c89445] text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          Save Google sign-in
        </button>
      </GatewayCard>

      <button type="button" onClick={() => void save()} className="bg-[#0f1f3d] text-white font-bold px-6 py-3 rounded-xl text-sm">
        Save payment settings
      </button>
    </div>
  );
}

function StatusRow({ live }: { live: PaymentGatewaySettings }) {
  const chips = [
    { label: 'Demo', on: live.demoEnabled },
    {
      label: 'JazzCash',
      on: live.jazzcashEnabled,
      hint: live.jazzcashNeedsCredentials ? 'needs creds' : live.jazzcashToggle && !live.jazzcashEnabled ? 'toggle only' : '',
    },
    {
      label: 'EasyPaisa',
      on: live.easypaisaEnabled,
      hint: live.easypaisaNeedsCredentials ? 'needs creds' : live.easypaisaToggle && !live.easypaisaEnabled ? 'toggle only' : '',
    },
    { label: 'Stripe', on: live.stripeEnabled },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <span
          key={c.label}
          className={`text-xs font-bold px-3 py-1 rounded-full ${c.on ? 'bg-emerald-50 text-emerald-700' : c.hint ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-500'}`}
        >
          {c.label}: {c.on ? 'ON' : c.hint || 'off'}
        </span>
      ))}
    </div>
  );
}

function GatewayCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
      <h2 className="font-bold text-[#0f1f3d]">{title}</h2>
      {children}
    </section>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input type="checkbox" className="mt-1" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="text-sm font-semibold text-[#0f1f3d]">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
  secret,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  secret?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-xs font-bold text-slate-500">{label}</span>
      <input
        type={secret ? 'password' : 'text'}
        className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function patch<T extends keyof FormState>(form: FormState, setForm: (f: FormState) => void, key: T, partial: Partial<FormState[T]>) {
  setForm({ ...form, [key]: { ...form[key], ...partial } });
}