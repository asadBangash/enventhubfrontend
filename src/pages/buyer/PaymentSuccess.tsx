import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { bookingApi, paymentApi, type Booking } from '../../api/client';

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const bookingId = Number(params.get('bookingId'));
  const sessionId = params.get('session_id') || '';
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!bookingId || !sessionId) return;
    void paymentApi
      .confirmSession(bookingId, sessionId)
      .then(async () => {
        setDone(true);
        setBooking(await bookingApi.get(bookingId));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not confirm payment.'));
  }, [bookingId, sessionId]);

  return (
    <div className="max-w-lg mx-auto text-center space-y-6 py-12">
      <div className="text-5xl">{error ? '⚠️' : done ? '✅' : '⏳'}</div>
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">{error ? 'Payment confirmation issue' : done ? 'Payment successful' : 'Confirming payment…'}</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {done && booking && (
        <p className="text-sm text-slate-600">
          Paid {booking.currency} {Number(booking.amount).toLocaleString()} for booking #{booking.id}. Commission was recorded for admin; the seller can request a payout from Earnings.
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/buyer/bookings" className="bg-[#4f8ef7] text-white font-bold px-6 py-3 rounded-xl text-sm">My bookings</Link>
        {bookingId ? <Link to={`/buyer/review?bookingId=${bookingId}`} className="border border-slate-200 font-bold px-6 py-3 rounded-xl text-sm">Leave a review</Link> : null}
      </div>
    </div>
  );
}