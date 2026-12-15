import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Icon, { type IconName } from '../../components/Icon';
import { adminApi, type AdminDashboard } from '../../api/client';

function formatMoney(n: number) {
  if (n >= 1_000_000) return `Rs. ${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `Rs. ${Math.round(n / 1_000)}K`;
  return `Rs. ${n.toLocaleString()}`;
}

export default function AdminDashboardPage() {
  const nav = useNavigate();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard.'));
  }, []);

  const stats: { label: string; value: string; change: string; color: string; icon: IconName }[] = data
    ? [
        { label: 'Buyers', value: String(data.buyers), change: 'Registered organizers', color: 'bg-blue-50 text-blue-600', icon: 'users' },
        { label: 'Sellers', value: String(data.sellers), change: `${data.pendingVerifications} pending approval`, color: 'bg-emerald-50 text-emerald-600', icon: 'building' },
        { label: 'Active services', value: String(data.activeListings), change: `${data.pendingListings} awaiting review`, color: 'bg-amber-50 text-amber-600', icon: 'package' },
        { label: 'Bookings', value: String(data.totalBookings), change: `${data.completedBookings} completed`, color: 'bg-violet-50 text-violet-600', icon: 'booking' },
        { label: 'Revenue', value: formatMoney(data.totalRevenue), change: `Commission ${formatMoney(data.totalCommission)}`, color: 'bg-pink-50 text-pink-600', icon: 'wallet' },
        { label: 'Seller approvals', value: String(data.pendingVerifications), change: 'New registrations', color: 'bg-orange-50 text-orange-600', icon: 'check' },
        { label: 'Service reviews', value: String(data.pendingListings), change: 'Requires moderation', color: 'bg-orange-50 text-orange-700', icon: 'document' },
        { label: 'Open disputes', value: String(data.openDisputes), change: 'Needs attention', color: 'bg-red-50 text-red-600', icon: 'warning' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Platform overview as of {new Date().toLocaleDateString()}</p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {!data && !error && <p className="text-sm text-slate-500">Loading dashboard…</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <Icon name={s.icon} className="size-4.5" />
            </div>
            <div className="text-xl font-extrabold text-[#0f1f3d] mb-0.5">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
            <div className="text-xs text-slate-400 mt-1">{s.change}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h2 className="font-bold text-[#0f1f3d] mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => nav('/admin/verification')}
            className="bg-orange-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            Review sellers ({data?.pendingVerifications ?? '…'})
          </button>
          <button
            type="button"
            onClick={() => nav('/admin/services')}
            className="bg-[#c89445] text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            Moderate services ({data?.pendingListings ?? '…'})
          </button>
          <button type="button" onClick={() => nav('/admin/sellers')} className="bg-[#102c2a] text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
            All sellers
          </button>
          <button type="button" onClick={() => nav('/admin/bookings')} className="bg-violet-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
            Monitor bookings ({data?.totalBookings ?? '…'})
          </button>
          <button type="button" onClick={() => nav('/admin/disputes')} className="bg-red-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
            Disputes ({data?.openDisputes ?? '…'})
          </button>
        </div>
      </div>

      {data && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-bold text-[#0f1f3d] mb-4">Booking pipeline</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-sm">
            {[
              ['Pending', data.pendingBookings ?? 0],
              ['Confirmed', data.confirmedBookings ?? 0],
              ['In progress', data.inProgressBookings ?? 0],
              ['Completed', data.completedBookings],
              ['Cancelled', data.cancelledBookings ?? 0],
            ].map(([label, count]) => (
              <button
                type="button"
                key={String(label)}
                onClick={() => nav('/admin/bookings')}
                className="rounded-xl bg-slate-50 hover:bg-slate-100 p-4 transition-colors"
              >
                <div className="text-xl font-extrabold text-[#0f1f3d]">{count}</div>
                <div className="text-xs text-slate-500 mt-1">{label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {data && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#0f1f3d]">Recent bookings</h2>
            <button type="button" onClick={() => nav('/admin/bookings')} className="text-xs font-bold text-[#c89445] hover:underline">
              View all
            </button>
          </div>
          {data.recentBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings yet.</p>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase">
                  <th className="pb-2 pr-4">Buyer</th>
                  <th className="pb-2 pr-4">Seller</th>
                  <th className="pb-2 pr-4">Service</th>
                  <th className="pb-2 pr-4">Amount</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentBookings.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="py-3 pr-4">{b.buyer}</td>
                    <td className="py-3 pr-4">{b.seller}</td>
                    <td className="py-3 pr-4">{b.service || '—'}</td>
                    <td className="py-3 pr-4">Rs. {b.amount.toLocaleString()}</td>
                    <td className="py-3">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}
    </div>
  );
}