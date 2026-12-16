import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { bookingApi, type Booking } from '../../api/client';

export default function BuyerBookings() {
  const nav = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const load = () =>
    bookingApi
      .list()
      .then((page) => setBookings(page.items))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load bookings.'));
  useEffect(() => {
    void load();
  }, []);

  const cancel = async (booking: Booking) => {
    try {
      await bookingApi.updateStatus(booking.id, 'CANCELLED');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">My Bookings</h1>
        <Link to="/buyer/find-services" className="text-sm font-semibold text-[#c89445] hover:underline">
          Book a service
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="space-y-4">
        {bookings.map((booking) => {
          const paid = booking.payment?.status === 'PAID';
          const escrowHeld = booking.payment?.escrowState === 'HELD';
          const canPay = ['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && !paid;
          const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.status);
          const canConfirm = Boolean(booking.awaitingBuyerConfirmation);
          return (
            <div key={booking.id} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-400">#{booking.id}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">{booking.status}</span>
                    {paid && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {escrowHeld ? 'PAID (escrow)' : 'PAID'}
                      </span>
                    )}
                    {booking.eventPhase && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{booking.eventPhase}</span>
                    )}
                  </div>
                  <h3 className="font-bold text-[#0f1f3d]">
                    {booking.seller?.sellerProfile?.businessName || booking.seller?.name || 'Service provider'} —{' '}
                    {booking.listing?.title || 'Service booking'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {booking.eventDate ? new Date(booking.eventDate).toLocaleDateString() : 'Date not set'}
                    {booking.location ? ` · ${booking.location}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-[#0f1f3d]">
                    {booking.currency} {Number(booking.amount).toLocaleString()}
                  </span>
                  {canPay && (
                    <button
                      type="button"
                      onClick={() => nav('/buyer/payment?bookingId=' + booking.id)}
                      className="text-xs font-bold bg-[#635bff] text-white px-3 py-1.5 rounded-lg"
                    >
                      Pay securely
                    </button>
                  )}
                  {canConfirm && (
                    <button
                      type="button"
                      onClick={() => void bookingApi.confirmCompletion(booking.id).then(load)}
                      className="text-xs font-bold bg-[#0a5c3e] text-white px-3 py-1.5 rounded-lg"
                    >
                      Confirm completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => nav('/buyer/booking?bookingId=' + booking.id)}
                    className="text-xs font-semibold border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg"
                  >
                    View
                  </button>
                  {canCancel && (
                    <button type="button" onClick={() => void cancel(booking)} className="text-xs font-semibold text-red-500 px-2 py-1.5">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {!bookings.length && !error && (
          <p className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-sm text-slate-400">No bookings yet.</p>
        )}
      </div>
    </div>
  );
}