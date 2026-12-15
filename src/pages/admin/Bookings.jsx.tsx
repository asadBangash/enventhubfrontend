import { useCallback, useEffect, useState } from 'react';
import { adminApi, type AdminBooking } from '../../api/client';

const STATUS_OPTIONS = ['', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function statusClass(status: string) {
  if (status === 'COMPLETED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'CANCELLED') return 'bg-slate-100 text-slate-600';
  if (status === 'IN_PROGRESS') return 'bg-violet-50 text-violet-700';
  if (status === 'CONFIRMED') return 'bg-blue-50 text-blue-700';
  return 'bg-amber-50 text-amber-700';
}

function paymentClass(status: string) {
  if (status === 'PAID') return 'text-emerald-600';
  if (status === 'FAILED' || status === 'REFUNDED') return 'text-red-500';
  if (status === 'PENDING') return 'text-amber-600';
  return 'text-slate-400';
}

export default function AdminBookings() {
  const [items, setItems] = useState<AdminBooking[]>([]);
  const [filter, setFilter] = useState<(typeof STATUS_OPTIONS)[number]>('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.bookings({ pageSize: 100, ...(filter ? { status: filter } : {}) });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load bookings.');
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Bookings</h1>
          <p className="text-slate-500 text-sm mt-1">Track deals from confirmation through completion, payment, and commission.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as (typeof STATUS_OPTIONS)[number])}
          className="text-sm border border-slate-200 rounded-xl px-3 py-2"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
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
                {['ID', 'Buyer', 'Seller', 'Service', 'Amount', 'Commission', 'Payment', 'Event date', 'Status', 'Created'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-4 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-sm text-slate-500 text-center">
                    No bookings yet. They appear here when an organizer accepts a provider quote.
                  </td>
                </tr>
              )}
              {items.map((b) => (
                <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-4 text-xs font-bold text-slate-400">#{b.id}</td>
                  <td className="px-4 py-4 text-sm font-semibold text-[#0f1f3d]">{b.buyer}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{b.seller}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{b.service || b.event || '—'}</td>
                  <td className="px-4 py-4 text-sm font-semibold whitespace-nowrap">Rs. {b.amount.toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm whitespace-nowrap">
                    {b.commission !== null ? (
                      <span className="text-emerald-600 font-semibold">Rs. {b.commission.toLocaleString()}</span>
                    ) : b.commissionExpected !== null ? (
                      <span className="text-slate-500" title="Recorded after organizer payment">
                        Est. Rs. {b.commissionExpected.toLocaleString()} ({Math.round(b.commissionRate * 100)}%)
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={`px-4 py-4 text-xs font-bold ${paymentClass(b.paymentStatus)}`}>{b.paymentStatus}</td>
                  <td className="px-4 py-4 text-sm text-slate-500 whitespace-nowrap">
                    {b.date ? new Date(b.date).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${statusClass(b.status)}`}>
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(b.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}