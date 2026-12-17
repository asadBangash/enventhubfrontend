import { useCallback, useEffect, useState } from 'react';
import { adminApi, type AdminCommission } from '../../api/client';

export default function AdminCommissions() {
  const [items, setItems] = useState<AdminCommission[]>([]);
  const [summary, setSummary] = useState<{ totalCommission: number; totalSellerNet: number } | null>(null);
  const [error, setError] = useState('');
  const [defaultRatePct, setDefaultRatePct] = useState(10);
  const [settingsSaved, setSettingsSaved] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.commissions({ pageSize: 100 });
      setItems(page.items);
      setSummary(page.summary ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load commissions.');
    }
  }, []);

  useEffect(() => {
    void load();
    adminApi
      .commissionSettings()
      .then((s) => setDefaultRatePct(Math.round(s.defaultRate * 100)))
      .catch(() => undefined);
  }, [load]);

  const saveRate = async () => {
    setError('');
    setSettingsSaved('');
    try {
      const res = await adminApi.updateCommissionSettings({ defaultRate: defaultRatePct / 100 });
      setDefaultRatePct(Math.round(res.defaultRate * 100));
      setSettingsSaved('Commission rate saved.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save commission rate.');
    }
  };

  const totalBookingValue = items.reduce((sum, row) => sum + row.bookingAmount, 0);
  const ratePct = defaultRatePct;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Commission overview</h1>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {settingsSaved && <p className="text-sm text-emerald-600">{settingsSaved}</p>}

      <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="block text-xs font-bold text-slate-500 mb-1">Platform commission (%)</span>
          <input
            type="number"
            min={0}
            max={50}
            value={defaultRatePct}
            onChange={(e) => setDefaultRatePct(Number(e.target.value))}
            className="border border-slate-200 rounded-lg px-3 py-2 w-28"
          />
        </label>
        <button type="button" onClick={() => void saveRate()} className="text-sm font-bold bg-[#0f1f3d] text-white px-4 py-2 rounded-lg">
          Save rate
        </button>
        <p className="text-xs text-slate-500 w-full sm:w-auto">
          Applied when a customer confirms event completion and escrow is released.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Paid booking value', value: `Rs. ${totalBookingValue.toLocaleString()}` },
          { label: 'Commission rate', value: `${ratePct}%` },
          { label: 'Total commission', value: `Rs. ${(summary?.totalCommission ?? 0).toLocaleString()}` },
          { label: 'Seller net (paid)', value: `Rs. ${(summary?.totalSellerNet ?? 0).toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-xs font-bold text-slate-500 mb-2">{s.label}</div>
            <div className="text-2xl font-extrabold text-[#0f1f3d]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {['Booking', 'Seller', 'Booking amount', 'Rate', 'Commission', 'Seller net', 'Recorded'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No commission rows yet. They appear when a booking is paid (held in escrow until the organizer confirms completion).
                  </td>
                </tr>
              )}
              {items.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-4 text-xs font-bold text-[#c89445]">#{c.bookingId}</td>
                  <td className="px-5 py-4 text-sm text-slate-700">{c.seller}</td>
                  <td className="px-5 py-4 text-sm font-semibold">Rs. {c.bookingAmount.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm">{Math.round(c.rate * 100)}%</td>
                  <td className="px-5 py-4 text-sm text-emerald-600 font-semibold">Rs. {c.commission.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm">Rs. {c.sellerNet.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{new Date(c.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}