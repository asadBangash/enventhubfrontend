import { useEffect, useMemo, useState } from 'react';
import { bookingApi, type Booking } from '../../api/client';

const TABS = [
  { key: 'PENDING', label: 'Requests' },
  { key: 'CONFIRMED', label: 'Accepted' },
  { key: 'IN_PROGRESS', label: 'In progress' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Rejected / cancelled' },
] as const;

export default function SellerBookings() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('PENDING');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () =>
    bookingApi.list().then((p) => setBookings(p.items)).catch((e) => setError(e instanceof Error ? e.message : 'Could not load bookings.'));

  useEffect(() => {
    void load();
  }, []);

  const items = useMemo(() => bookings.filter((b) => b.status === tab), [bookings, tab]);

  const update = async (booking: Booking, status: string, note?: string) => {
    setBusyId(booking.id);
    setError('');
    try {
      await bookingApi.updateStatus(booking.id, status, note);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update booking.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Bookings</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`flex-1 min-w-[100px] py-3.5 text-xs sm:text-sm font-semibold ${tab === t.key ? 'text-[#0a5c3e] border-b-2 border-[#0a5c3e]' : 'text-slate-500'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="p-4 space-y-3">
          {!items.length ? (
            <p className="text-center py-16 text-slate-400 text-sm">No bookings in this tab.</p>
          ) : (
            items.map((b) => {
              const paid = b.payment?.status === 'PAID';
              const pending = b.status === 'PENDING';
              const canStart = b.status === 'CONFIRMED' && paid;
              const canRequestDone = ['CONFIRMED', 'IN_PROGRESS'].includes(b.status) && paid && !b.awaitingBuyerConfirmation;
              return (
                <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-100">
                  <div>
                    <div className="font-semibold text-sm text-[#0f1f3d]">
                      #{b.id} · {b.listing?.title || 'Booking'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {b.buyer?.name} · {b.eventDate ? new Date(b.eventDate).toLocaleDateString() : 'No date'} · {b.currency}{' '}
                      {Number(b.amount).toLocaleString()}
                    </div>
                    <p className={`text-xs mt-1 font-semibold ${paid ? 'text-[#0a5c3e]' : 'text-amber-600'}`}>
                      {paid ? (b.payment?.escrowState === 'HELD' ? 'Customer paid — escrow held' : 'Paid') : 'Awaiting customer payment'}
                    </p>
                    {b.commission && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Net earnings: {b.currency} {b.commission.sellerNet.toLocaleString()} (commission {b.currency}{' '}
                        {b.commission.amount.toLocaleString()})
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pending && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => void update(b, 'CONFIRMED')}
                          className="text-xs font-bold eh-btn-provider text-white px-4 py-2 rounded-lg disabled:opacity-60"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => void update(b, 'CANCELLED', 'Unavailable for this date')}
                          className="text-xs font-bold border border-red-200 text-red-600 px-4 py-2 rounded-lg disabled:opacity-60"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {canStart && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => void update(b, 'IN_PROGRESS')}
                        className="text-xs font-bold border border-slate-200 px-4 py-2 rounded-lg disabled:opacity-60"
                      >
                        Start service
                      </button>
                    )}
                    {canRequestDone && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => void bookingApi.requestCompletion(b.id).then(load)}
                        className="text-xs font-bold bg-[#0f1f3d] text-white px-4 py-2 rounded-lg disabled:opacity-60"
                      >
                        Event done — notify customer
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}