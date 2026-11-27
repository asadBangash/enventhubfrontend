import { useEffect, useState } from 'react';
import { paymentMethodApi, paymentApi } from '../api/client';

type BuyerCard = { id: number; brand?: string | null; last4?: string | null; expMonth?: number | null; expYear?: number | null; isDefault: boolean };
type SellerMethod = { id: number; label: string; accountHolder: string; bankName?: string | null; accountNumberMasked: string; isDefault: boolean };

export default function PaymentSettingsPanel({ role }: { role: 'buyer' | 'seller' }) {
  const [items, setItems] = useState<Array<BuyerCard | SellerMethod>>([]);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ label: '', accountHolder: '', accountNumber: '', bankName: '' });

  const load = async () => {
    const [methods, config] = await Promise.all([
      paymentMethodApi.list(),
      paymentApi.config().catch(() => ({ stripeEnabled: false })),
    ]);
    setItems(methods as Array<BuyerCard | SellerMethod>);
    setStripeEnabled(Boolean(config.stripeEnabled));
  };

  useEffect(() => {
    void load().catch((err) => setError(err instanceof Error ? err.message : 'Could not load payment methods.'));
  }, []);

  const addCard = async () => {
    setBusy(true);
    setError('');
    try {
      const { url } = await paymentMethodApi.stripeSetup();
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open Stripe.');
      setBusy(false);
    }
  };

  const addPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
  setNotice('');
    try {
      await paymentMethodApi.addPayout(form);
      setForm({ label: '', accountHolder: '', accountNumber: '', bankName: '' });
      setNotice('Payout method saved.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save payout method.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await paymentMethodApi.remove(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove method.');
    }
  };

  if (role === 'buyer') {
    return (
      <section className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <h2 className="font-extrabold text-[#0f1f3d]">Payment Methods</h2>
        <p className="text-sm text-slate-500">Cards are stored securely by Stripe and used when you pay after a completed booking.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {notice && <p className="text-sm text-emerald-700">{notice}</p>}
        <CardList items={items as BuyerCard[]} onRemove={remove} />
        <button type="button" onClick={() => void addCard()} disabled={busy || !stripeEnabled} className="bg-[#4f8ef7] hover:bg-[#3a7ae8] disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          {stripeEnabled ? 'Add card via Stripe' : 'Stripe not configured on server'}
        </button>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
      <h2 className="font-extrabold text-[#0f1f3d]">Payout Methods</h2>
      <p className="text-sm text-slate-500">Add the bank account where you want to receive payouts after EventHub deducts commission.</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-emerald-700">{notice}</p>}
      <PayoutList items={items as SellerMethod[]} onRemove={remove} />
      <form onSubmit={(e) => void addPayout(e)} className="grid sm:grid-cols-2 gap-3 pt-2">
        {[
          ['label', 'Label', 'e.g. HBL Main'],
          ['accountHolder', 'Account holder', 'Business name'],
          ['accountNumber', 'Account number', 'PK00...'],
          ['bankName', 'Bank name', 'HBL'],
        ].map(([key, label, placeholder]) => (
          <label key={key} className="block text-sm">
            <span className="text-xs font-bold text-slate-500">{label}</span>
            <input
              value={form[key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder}
              className="mt-1 w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required={key !== 'bankName'}
            />
          </label>
        ))}
        <button type="submit" disabled={busy} className="sm:col-span-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-3 rounded-xl text-sm disabled:opacity-60">
          Save payout method
        </button>
      </form>
    </section>
  );
}

function CardList({ items, onRemove }: { items: BuyerCard[]; onRemove: (id: number) => void }) {
  if (!items.length) return <p className="text-sm text-slate-400">No cards saved yet.</p>;
  return (
    <ul className="space-y-2">
      {items.map((c) => (
        <li key={c.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
          <span className="text-sm font-semibold text-[#0f1f3d] capitalize">
            {c.brand || 'Card'} •••• {c.last4} {c.expMonth && c.expYear ? `(exp ${c.expMonth}/${c.expYear})` : ''}
          </span>
          <button type="button" onClick={() => void onRemove(c.id)} className="text-xs font-semibold text-red-500">Remove</button>
        </li>
      ))}
    </ul>
  );
}

function PayoutList({ items, onRemove }: { items: SellerMethod[]; onRemove: (id: number) => void }) {
  if (!items.length) return <p className="text-sm text-slate-400">No payout methods yet.</p>;
  return (
    <ul className="space-y-2">
      {items.map((m) => (
        <li key={m.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
          <div>
            <div className="text-sm font-semibold text-[#0f1f3d]">{m.label}</div>
            <div className="text-xs text-slate-500">{m.bankName || 'Bank'} · {m.accountHolder} · {m.accountNumberMasked}</div>
          </div>
          <button type="button" onClick={() => void onRemove(m.id)} className="text-xs font-semibold text-red-500">Remove</button>
        </li>
      ))}
    </ul>
  );
}