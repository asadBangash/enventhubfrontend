import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { bookingApi, paymentApi, type Booking } from '../../api/client';

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const bookingId = Number(params.get('bookingId'));
  const sessionId = params.get('session_id') || '';
  const gatewayStatus = params.get('status') || '';
  const gatewayMessage = params.get('message') || '';
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!bookingId) return;

    void (async () => {
      try {
        if (sessionId) {
          await paymentApi.confirmSession(bookingId, sessionId);
        }

        const fresh = await bookingApi.get(bookingId);
        setBooking(fresh);

        if (gatewayStatus === 'failed') {
          setError(gatewayMessage || 'Payment was not completed.');
          return;
        }

        if (fresh.payment?.status === 'PAID' || gatewayStatus === 'success' || sessionId) {
          setDone(true);
        } else if (gatewayStatus) {
          setError('Payment is still processing. Check My bookings in a moment.');
        } else {
          setDone(fresh.payment?.status === 'PAID');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not confirm payment.';
        try {
          const fallback = await bookingApi.get(bookingId);
          setBooking(fallback);
          if (fallback.payment?.status === 'PAID') {
            setDone(true);
            setError('');
            return;
          }
        } catch {
          /* ignore */
        }
        setError(message);
      }
    })();
  }, [bookingId, sessionId, gatewayStatus, gatewayMessage]);

  return (
    <div className="max-w-lg mx-auto text-center space-y-6 py-12">
      <div className="text-5xl">{error ? '⚠️' : done ? '✅' : '⏳'}</div>
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">
        {error ? 'Payment issue' : done ? 'Payment successful' : 'Confirming payment…'}
      </h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {done && booking && (
        <p className="text-sm text-slate-600">
          Paid {booking.currency} {Number(booking.amount).toLocaleString()} for booking #{booking.id}
          {booking.payment?.method ? ` via ${booking.payment.method}` : ''}. Funds are held until you confirm the event is
          completed.
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/buyer/bookings" className="bg-[#c89445] text-white font-bold px-6 py-3 rounded-xl text-sm">
          My bookings
        </Link>
        {bookingId ? (
          <Link to={`/buyer/booking?bookingId=${bookingId}`} className="border border-slate-200 font-bold px-6 py-3 rounded-xl text-sm">
            Booking details
          </Link>
        ) : null}
      </div>
    </div>
  );
}