import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { bookingApi, paymentApi, type Booking } from '../../api/client';

export default function Payment() {
  const [params] = useSearchParams();
  const bookingId = Number(params.get('bookingId'));
  const cancelled = params.get('cancelled');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [notice, setNotice] = useState(cancelled ? 'Payment was cancelled. You can try again when ready.' : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void paymentApi.config().then((c) => setStripeEnabled(c.stripeEnabled)).catch(() => setStripeEnabled(false));
    if (bookingId) {
      bookingApi.get(bookingId).then(setBooking).catch((err) => setError(err instanceof Error ? err.message : 'Could not load booking.'));
    }
  }, [bookingId]);

  const payWithStripe = async () => {
    if (!bookingId) return;
    setError('');
    setBusy(true);
    try {
      const { url } = await paymentApi.checkout(bookingId);
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start Stripe checkout.');
      setBusy(false);
    }
  };

  const payDemo = async () => {
    if (!bookingId) return;
    setError('');
    setBusy(true);
    try {
      await paymentApi.request(bookingId);
      setNotice('Demo payment recorded. Funds are held until you confirm event completion.');
      const fresh = await bookingApi.get(bookingId);
      setBooking(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed.');
    } finally {
      setBusy(false);
    }
  };

  const provider = booking?.seller?.sellerProfile?.businessName || booking?.seller?.name || '—';
  const amount = booking ? Number(booking.amount) : 0;
  const paid = booking?.payment?.status === 'PAID';
  const canPay = booking && ['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && !paid;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Secure checkout</h1>
      <p className="text-sm text-slate-500">
        Pay after the provider accepts your booking. Payment is authorized through Stripe and held until you confirm the event
        completed; platform commission is calculated when funds are released.
      </p>

      <div className="grid sm:grid-cols-5 gap-6">
        <div className="sm:col-span-3 bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
          <h2 className="font-bold text-[#0f1f3d]">Stripe Checkout</h2>
          {booking && !['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && (
            <p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3">
              This booking is <strong>{booking.status}</strong>. Payment unlocks after the provider accepts your request.
            </p>
          )}
          {paid && (
            <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3">
              This booking is paid ({booking.payment?.method}
              {booking.payment?.escrowState === 'HELD' ? ' — escrow held' : ''}).
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="text-sm text-blue-700 bg-blue-50 rounded-xl p-3">
              {notice}
            </p>
          )}

          {canPay && stripeEnabled && (
            <button
              onClick={() => void payWithStripe()}
              disabled={busy}
              className="w-full bg-[#635bff] hover:bg-[#5449e0] text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
            >
              {busy ? 'Redirecting…' : 'Pay with Stripe →'}
            </button>
          )}

          {canPay && !stripeEnabled && (
            <>
              <p className="text-xs text-slate-500">
                Stripe keys are not configured on the server. Demo payment is for local testing only.
              </p>
              <button
                onClick={() => void payDemo()}
                disabled={busy}
                className="w-full bg-[#c89445] hover:bg-[#b27c32] text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
              >
                {busy ? 'Processing…' : 'Record demo payment'}
              </button>
            </>
          )}
        </div>

        <div className="sm:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-bold text-[#0f1f3d] mb-4">Order Summary</h2>
            <OrderSummary booking={booking} provider={provider} amount={amount} />
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderSummary({ booking, provider, amount }: { booking: Booking | null; provider: string; amount: number }) {
  return (
    <div className="space-y-2 text-sm">
      <Row label="Provider" value={provider} />
      <Row label="Service" value={booking?.listing?.title || '—'} />
      <Row label="Status" value={booking?.status || '—'} />
      <Row label="Date" value={booking?.eventDate ? new Date(booking.eventDate).toLocaleDateString() : '—'} />
      <hr className="border-slate-100 my-3" />
      <div className="flex justify-between font-extrabold text-[#0f1f3d] text-base">
        <span>Amount</span>
        <span>
          {booking?.currency || 'PKR'} {amount.toLocaleString()}
        </span>
      </div>
      <p className="text-xs text-slate-400 pt-2">Platform commission is applied when you confirm event completion and escrow is released.</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-slate-600">
      <span>{label}</span>
      <span className="font-semibold text-right">{value}</span>
    </div>
  );
}