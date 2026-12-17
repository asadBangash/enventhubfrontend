import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminApi, type AdminPayment } from '../../api/client';

export default function AdminPayments() {
  const [items, setItems] = useState<AdminPayment[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.payments({ pageSize: 100 });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load payments.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Payments</h1>
        <Link to="/admin/payment-settings" className="text-sm font-bold text-[#c89445] hover:underline">
          Configure gateways →
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {['ID', 'Booking', 'Buyer', 'Seller', 'Amount', 'Method', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No payments recorded yet.
                  </td>
                </tr>
              )}
              {items.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 text-xs font-bold text-slate-400">#{p.id}</td>
                  <td className="px-5 py-4 text-xs font-bold text-[#c89445]">#{p.bookingId}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-[#0f1f3d]">{p.buyer}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{p.seller}</td>
                  <td className="px-5 py-4 text-sm font-bold">Rs. {p.amount.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{p.method}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        p.status === 'PAID' ? 'bg-emerald-50 text-emerald-700' : p.status === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}