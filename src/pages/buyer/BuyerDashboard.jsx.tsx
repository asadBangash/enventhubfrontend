import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Icon, { type IconName } from '../../components/Icon';
import { bookingApi, buyerStatsApi, eventApi, requestApi, type Booking, type EventRecord } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';

export default function BuyerDashboard() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof buyerStatsApi.stats>> | null>(null);
  const [nextEvent, setNextEvent] = useState<EventRecord | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([buyerStatsApi.stats(), eventApi.list(), bookingApi.list(), requestApi.list()])
      .then(([s, eventsPage, bookingsPage]) => {
        setStats(s);
        const upcoming = eventsPage.items
          .filter((e) => e.status === 'UPCOMING')
          .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
        setNextEvent(upcoming[0] || eventsPage.items[0] || null);
        setBookings(bookingsPage.items.slice(0, 3));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard.'));
  }, []);

  const statCards: { label: string; value: string; color: string; icon: IconName }[] = stats
    ? [
        { label: 'Upcoming events', value: String(stats.upcomingEvents), color: 'bg-blue-50 text-blue-600', icon: 'calendar' },
        { label: 'Pending requests', value: String(stats.pendingRequests), color: 'bg-amber-50 text-amber-600', icon: 'clipboard' },
        { label: 'Active bookings', value: String(stats.activeBookings), color: 'bg-emerald-50 text-emerald-600', icon: 'booking' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Good morning, {user?.name?.split(' ')[0] || 'there'}</h1>
          <p className="text-slate-500 text-sm mt-1">Here is what is happening with your events.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nav('/buyer/find-services')} className="text-sm font-semibold border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
            Find Services
          </button>
          <button type="button" onClick={() => nav('/buyer/create-event')} className="text-sm font-semibold bg-[#c89445] text-white px-4 py-2 rounded-xl hover:bg-[#b27c32] transition-colors">
            + Create Event
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-3 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <Icon name={s.icon} className="size-5" />
            </div>
            <div className="text-3xl font-extrabold text-[#0f1f3d] mb-1">{s.value}</div>
            <div className="text-slate-500 text-xs">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Next event</h2>
            <Link to="/buyer/events" className="text-xs text-[#c89445] font-semibold hover:underline">
              View all
            </Link>
          </div>
          {!nextEvent ? (
            <p className="text-sm text-slate-500">No events yet. Create one to get started.</p>
          ) : (
            <div className="bg-gradient-to-br from-[#0f1f3d] to-[#1a3260] rounded-xl p-5 text-white">
              <span className="text-xs bg-[#c89445]/30 text-blue-200 px-2 py-0.5 rounded-full font-medium">{nextEvent.category}</span>
              <h3 className="font-extrabold text-lg mt-2">{nextEvent.name}</h3>
              <div className="grid grid-cols-3 gap-3 text-center mt-4 text-xs text-blue-200">
                <div>{new Date(nextEvent.eventDate).toLocaleDateString()}</div>
                <div>{nextEvent.location}</div>
                <div>{nextEvent.guests} guests</div>
              </div>
              <button
                type="button"
                onClick={() => nav(`/buyer/event-workspace?eventId=${nextEvent.id}`)}
                className="mt-4 w-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold py-2 rounded-lg transition-colors"
              >
                Open Event Workspace
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Quotes & requests</h2>
            <Link to="/buyer/requests" className="text-xs text-[#c89445] font-semibold hover:underline">
              View all
            </Link>
          </div>
          <p className="text-sm text-slate-600">
            {stats ? `${stats.quotesReceived} quote(s) waiting · ${stats.pendingRequests} open request(s)` : 'Loading…'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-extrabold text-[#0f1f3d]">Recent bookings</h2>
          <Link to="/buyer/bookings" className="text-xs text-[#c89445] font-semibold hover:underline">
            View all
          </Link>
        </div>
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-500">No bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} onClick={() => nav('/buyer/booking?bookingId=' + b.id)} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
                <div>
                  <div className="font-semibold text-sm text-[#0f1f3d]">
                    #{b.id} · {b.listing?.title || 'Booking'}
                  </div>
                  <div className="text-xs text-slate-500">{b.seller?.sellerProfile?.businessName || b.seller?.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm text-[#0f1f3d]">
                    {b.currency} {Number(b.amount).toLocaleString()}
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{b.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}