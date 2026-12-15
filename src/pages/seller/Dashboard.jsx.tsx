import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Icon, { type IconName } from '../../components/Icon';
import { bookingApi, requestApi, sellerApi, type Booking, type ServiceRequest } from '../../api/client';
import { useSellerBranding } from '../../hooks/useSellerBranding';

export default function SellerDashboard() {
  const nav = useNavigate();
  const { businessName } = useSellerBranding();
  const greetingName = businessName || 'there';
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      sellerApi.stats(),
      requestApi.list().then((p) => p.items.slice(0, 3)),
      bookingApi.list().then((p) => p.items.filter((b) => b.status !== 'CANCELLED').slice(0, 3)),
    ])
      .then(([s, r, b]) => {
        setStats(s);
        setRequests(r);
        setBookings(b);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard.'));
  }, []);

  const statCards: { label: string; value: string; change: string; color: string; icon: IconName }[] = stats
    ? [
        { label: 'New requests', value: String(stats.newRequests ?? 0), change: 'Awaiting response', color: 'text-blue-600 bg-blue-50', icon: 'inbox' },
        { label: 'Active bookings', value: String(stats.activeBookings ?? 0), change: 'Confirmed & in progress', color: 'text-[#0a5c3e] bg-[#edf5f0]', icon: 'booking' },
        { label: 'Net earnings', value: `Rs. ${Math.round(stats.netEarnings ?? 0).toLocaleString()}`, change: 'After commission', color: 'text-violet-600 bg-violet-50', icon: 'wallet' },
        { label: 'Avg rating', value: stats.reviewCount ? String(stats.averageRating) : '—', change: `${stats.reviewCount ?? 0} reviews`, color: 'text-amber-600 bg-amber-50', icon: 'star' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Good morning, {greetingName}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {stats ? `${stats.newRequests ?? 0} new customer request(s) need your attention.` : 'Loading your overview…'}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nav('/seller/services/new')} className="text-sm font-semibold border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
            + Add Service
          </button>
          <button type="button" onClick={() => nav('/seller/requests')} className="text-sm font-semibold eh-btn-provider text-white px-4 py-2 rounded-xl hover:brightness-110 transition-colors">
            View Requests
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <Icon name={s.icon} className="size-5" />
            </div>
            <div className="text-2xl font-extrabold text-[#0f1f3d] mb-0.5">{s.value}</div>
            <div className="text-slate-400 text-xs">{s.label}</div>
            <div className="text-xs text-[#a56f27] font-semibold mt-1">{s.change}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Recent requests</h2>
            <button type="button" onClick={() => nav('/seller/requests')} className="text-xs text-[#a56f27] font-semibold hover:underline">
              View all
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500">No requests yet.</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} onClick={() => nav('/seller/requests')} className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="font-semibold text-sm text-[#0f1f3d]">{r.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {r.buyer?.name || 'Customer'} · {r.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Upcoming bookings</h2>
            <button type="button" onClick={() => nav('/seller/bookings')} className="text-xs text-[#a56f27] font-semibold hover:underline">
              View all
            </button>
          </div>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} onClick={() => nav('/seller/bookings')} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#0f1f3d]">{b.listing?.title || `Booking #${b.id}`}</div>
                    <div className="text-xs text-slate-500">{b.buyer?.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm">
                      {b.currency} {Number(b.amount).toLocaleString()}
                    </div>
                    <span className="text-xs bg-[#edf5f0] text-[#0a5c3e] font-semibold px-2 py-0.5 rounded-full">{b.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}