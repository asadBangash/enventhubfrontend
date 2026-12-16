import { useEffect, useState } from 'react';
import { payoutApi, paymentMethodApi, sellerEarningsApi } from '../../api/client';

type Tx = {
  bookingId: number;
  buyer: string;
  service: string | null;
  amount: number;
  commission: number;
  netEarnings: number;
  paid?: boolean;
  date: string;
};

export default function Earnings() {
  const [rows, setRows] = useState<Tx[]>([]);
  const [summary, setSummary] = useState({ revenue: 0, commission: 0, netEarnings: 0, availableBalance: 0 });
  const [payoutMethods, setPayoutMethods] = useState<Array<{ id: number; label: string }>>([]);
  const [amount, setAmount] = useState('');
  const [methodId, setMethodId] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [connect, setConnect] = useState<{ enabled: boolean; payoutsEnabled: boolean; detailsSubmitted: boolean } | null>(null);

  const load = async () => {
    const [earnings, methods, connectStatus] = await Promise.all([
      sellerEarningsApi.list(),
      paymentMethodApi.list() as Promise<Array<{ id: number; label: string }>>,
      payoutApi.stripeConnectStatus().catch(() => null),
    ]);
    if (connectStatus) setConnect(connectStatus);
    setRows((earnings.items || []) as Tx[]);
    setSummary({
      revenue: Number(earnings.summary?.revenue || 0),
      commission: Number(earnings.summary?.commission || 0),
      netEarnings: Number(earnings.summary?.netEarnings || 0),
      availableBalance: Number(earnings.summary?.availableBalance || 0),
    });
    setPayoutMethods(methods);
    if (methods[0] && methodId === '') setMethodId(methods[0].id);
  };

  useEffect(() => { void load().catch((e) => setError(e instanceof Error ? e.message : 'Could not load earnings.')); }, []);

  const startStripeConnect = async () => {
    setError('');
    try {
      const { url } = await payoutApi.stripeConnectOnboard();
      window.location.href = url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start Stripe Connect.');
    }
  };

  const requestPayout = async () => {
    const value = Number(amount);
    if (!value || value <= 0) { setError('Enter a valid amount.'); return; }
    setError('');
    try {
      await payoutApi.create({ amount: value, payoutMethodId: methodId === '' ? undefined : Number(methodId) });
      setNotice('Payout request sent to admin.');
      setAmount('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payout request failed.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Earnings</h1>
      {connect?.enabled && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm text-[#0f1f3d]">Stripe Connect (card bookings)</div>
            <p className="text-xs text-slate-500 mt-1">
              {connect.payoutsEnabled
                ? 'Automatic transfers enabled for Stripe-paid bookings after customers confirm completion.'
                : connect.detailsSubmitted
                  ? 'Finish Stripe verification to receive automatic transfers.'
                  : 'Link your Stripe account for automatic payouts on international card payments.'}
            </p>
          </div>
          {!connect.payoutsEnabled && (
            <button type="button" onClick={() => void startStripeConnect()} className="text-xs font-bold bg-[#635bff] text-white px-4 py-2 rounded-lg">
              {connect.detailsSubmitted ? 'Continue Stripe setup' : 'Connect Stripe'}
            </button>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-[#0a5c3e]">{notice}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Gross (paid bookings)', value: summary.revenue },
          { label: 'Commission (10%)', value: summary.commission },
          { label: 'Your net', value: summary.netEarnings },
          { label: 'Available to withdraw', value: summary.availableBalance },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-xs font-bold text-slate-500 mb-2">{s.label}</div>
            <div className="text-xl font-extrabold text-[#0f1f3d]">PKR {s.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <h2 className="font-bold text-[#0f1f3d]">Request payout</h2>
        <p className="text-sm text-slate-500">After organizers pay via Stripe, your net share appears here. Add a payout method in Settings first.</p>
        <div className="flex flex-wrap gap-3 items-end">
          <label className="text-sm">
            <span className="text-xs font-bold text-slate-500">Amount (PKR)</span>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" className="block mt-1 px-4 py-2 rounded-xl border border-slate-200" />
          </label>
          <label className="text-sm">
            <span className="text-xs font-bold text-slate-500">Payout method</span>
            <select value={methodId} onChange={(e) => setMethodId(e.target.value ? Number(e.target.value) : '')} className="block mt-1 px-4 py-2 rounded-xl border border-slate-200">
              {payoutMethods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void requestPayout()} className="eh-btn-provider text-white font-bold px-5 py-2.5 rounded-xl text-sm">Submit request</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-extrabold text-[#0f1f3d]">Paid bookings</div>
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              {['Booking', 'Buyer', 'Service', 'Total', 'Commission', 'Net', 'Paid'].map((h) => <th key={h} className="text-left px-5 py-3">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.bookingId} className="border-t border-slate-100">
                <td className="px-5 py-3">#{t.bookingId}</td>
                <td className="px-5 py-3">{t.buyer}</td>
                <td className="px-5 py-3">{t.service || '—'}</td>
                <td className="px-5 py-3">PKR {t.amount.toLocaleString()}</td>
                <td className="px-5 py-3 text-red-500">− PKR {t.commission.toLocaleString()}</td>
                <td className="px-5 py-3 text-[#0a5c3e] font-bold">PKR {t.netEarnings.toLocaleString()}</td>
                <td className="px-5 py-3">{t.paid ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-slate-400 text-sm">No paid bookings yet. Earnings appear after organizers pay post-completion.</p>}
        </div>
      </div>
    </div>
  );
}