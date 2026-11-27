import { useEffect, useMemo, useState } from 'react';
import { bookingApi, type Booking } from '../../api/client';

const TABS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'COMPLETED', label: 'Completed' },
] as const;

export default function SellerBookings() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('PENDING');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () => bookingApi.list().then((p) => setBookings(p.items)).catch((e) => setError(e instanceof Error ? e.message : 'Could not load bookings.'));

  useEffect(() => { void load(); }, []);

  const items = useMemo(() => bookings.filter((b) => b.status === tab), [bookings, tab]);

  const advance = async (booking: Booking, status: string) => {
    setBusyId(booking.id);
    setError('');
    try {
      await bookingApi.updateStatus(booking.id, status);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update booking.');
    } finally {
      setBusyId(null);
    }
  };

  const action = (b: Booking) => {
    if (b.status === 'PENDING') return { label: 'Confirm deal', status: 'CONFIRMED' };
    if (b.status === 'CONFIRMED') return { label: 'Start service', status: 'IN_PROGRESS' };
    if (b.status === 'IN_PROGRESS') return { label: 'Mark completed', status: 'COMPLETED' };
    return null;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Bookings</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={`flex-1 min-w-[100px] py-3.5 text-xs sm:text-sm font-semibold ${tab === t.key ? 'text-emerald-600 border-b-2 border-emerald-500' : 'text-slate-500'}`}>{t.label}</button>
          ))}
        </div>
        <div className="p-4 space-y-3">
          {!items.length ? <p className="text-center py-16 text-slate-400 text-sm">No {tab.toLowerCase().replace('_', ' ')} bookings.</p> : items.map((b) => {
            const next = action(b);
            const paid = b.payment?.status === 'PAID';
            return (
              <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-100">
                <div>
                  <div className="font-semibold text-sm text-[#0f1f3d]">#{b.id} · {b.listing?.title || 'Booking'}</div>
                  <div className="text-xs text-slate-500">{b.buyer?.name} · {b.eventDate ? new Date(b.eventDate).toLocaleDateString() : 'No date'} · {b.currency} {Number(b.amount).toLocaleString()}</div>
                  {b.status === 'COMPLETED' && (
                    <p className={`text-xs mt-1 font-semibold ${paid ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {paid ? 'Organizer paid — earnings available' : 'Waiting for organizer payment'}
                    </p>
                  )}
                </div>
                {next && (
                  <button disabled={busyId === b.id} onClick={() => void advance(b, next.status)} className="text-xs font-bold bg-emerald-500 text-white px-4 py-2 rounded-lg disabled:opacity-60">{busyId === b.id ? 'Saving…' : next.label}</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}