import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { bookingApi, paymentApi, type Booking } from '../../api/client';
import HostedGatewayForm from '../../components/HostedGatewayForm';

type PayMethod = 'stripe' | 'jazzcash' | 'easypaisa';

type GatewayPayload = { action: string; method: string; fields: Record<string, string> };

export default function Payment() {
  const [params] = useSearchParams();
  const bookingId = Number(params.get('bookingId'));
  const cancelled = params.get('cancelled');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [jazzcashEnabled, setJazzcashEnabled] = useState(false);
  const [easypaisaEnabled, setEasypaisaEnabled] = useState(false);
  const [demoUsesStripe, setDemoUsesStripe] = useState(false);
  const [stripeKeysMissing, setStripeKeysMissing] = useState(false);
  const [testCardHint, setTestCardHint] = useState('');
  const [method, setMethod] = useState<PayMethod>('stripe');
  const [gatewayForm, setGatewayForm] = useState<GatewayPayload | null>(null);
  const [notice, setNotice] = useState(cancelled ? 'Payment was cancelled. You can try again when ready.' : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void paymentApi
      .config()
      .then((c) => {
        setStripeEnabled(c.stripeEnabled);
        setJazzcashEnabled(c.jazzcashEnabled);
        setEasypaisaEnabled(c.easypaisaEnabled);
        setDemoUsesStripe(Boolean(c.demoUsesStripe));
        setStripeKeysMissing(Boolean(c.stripeKeysMissing));
        setTestCardHint(c.stripeTestCardHint || '');
        if (c.stripeEnabled || c.demoUsesStripe) setMethod('stripe');
        else if (c.jazzcashEnabled) setMethod('jazzcash');
        else if (c.easypaisaEnabled) setMethod('easypaisa');
      })
      .catch(() => undefined);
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

  const pay = async () => {
    if (!bookingId) return;
    setError('');
    setBusy(true);
    setGatewayForm(null);
    try {
      if (method === 'stripe') {
        await payWithStripe();
        return;
      }
      if (method === 'jazzcash') {
        const payload = await paymentApi.jazzcashCheckout(bookingId);
        setGatewayForm(payload);
        setNotice('Redirecting to JazzCash…');
        return;
      }
      const payload = await paymentApi.easypaisaCheckout(bookingId);
      setGatewayForm(payload);
      setNotice('Redirecting to EasyPaisa…');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start payment.');
    } finally {
      setBusy(false);
    }
  };

  const provider = booking?.seller?.sellerProfile?.businessName || booking?.seller?.name || '—';
  const amount = booking ? Number(booking.amount) : 0;
  const paid = booking?.payment?.status === 'PAID';
  const canPay = booking && ['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && !paid;
  const paymentInProgress = booking?.payment?.status === 'PROCESSING';
  const paymentBlocked = error.toLowerCase().includes('already in progress') || paymentInProgress;

  const cancelPaymentAttempt = async () => {
    if (!bookingId) return;
    setError('');
    setBusy(true);
    try {
      await paymentApi.abandon(bookingId);
      const fresh = await bookingApi.get(bookingId);
      setBooking(fresh);
      setNotice('Payment attempt cancelled. Choose a method and try again.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel payment.');
    } finally {
      setBusy(false);
    }
  };
  const cardAvailable = stripeEnabled || demoUsesStripe;
  const anyGateway = cardAvailable || jazzcashEnabled || easypaisaEnabled;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {gatewayForm && <HostedGatewayForm action={gatewayForm.action} method={gatewayForm.method} fields={gatewayForm.fields} />}
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Secure checkout</h1>
      <p className="text-sm text-slate-500">
        Pay after the provider accepts your booking. Use Stripe for card payments (test or live), or JazzCash / EasyPaisa when
        enabled by admin. Funds stay held until you confirm the event completed.
      </p>

      <div className="grid sm:grid-cols-5 gap-6">
        <div className="sm:col-span-3 bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
          <h2 className="font-bold text-[#0f1f3d]">Payment method</h2>
          {booking && !['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && (
            <p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3">
              This booking is <strong>{booking.status}</strong>. Payment unlocks after the provider accepts your request.
            </p>
          )}
          {paid && (
            <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3">
              Paid via {booking.payment?.method}
              {booking.payment?.escrowState === 'HELD' ? ' — held until completion' : ''}.
            </p>
          )}
          {error && (
            <div role="alert" className="text-sm text-red-600 space-y-2">
              <p>{error}</p>
              {paymentBlocked && (
                <button
                  type="button"
                  onClick={() => void cancelPaymentAttempt()}
                  disabled={busy}
                  className="text-xs font-bold text-red-700 underline disabled:opacity-60"
                >
                  Cancel payment attempt and try again
                </button>
              )}
            </div>
          )}
          {notice && (
            <p role="status" className="text-sm text-blue-700 bg-blue-50 rounded-xl p-3">
              {notice}
            </p>
          )}

          {canPay && cardAvailable && (
            <label className="flex items-start gap-3 border border-slate-200 rounded-xl p-3 cursor-pointer has-[:checked]:border-[#635bff]">
              <input type="radio" name="pay" checked={method === 'stripe'} onChange={() => setMethod('stripe')} className="mt-1" />
              <span>
                <span className="text-sm font-semibold block">
                  {demoUsesStripe ? 'Demo / test card (Stripe Checkout)' : 'Card payment (Stripe)'}
                </span>
                <span className="text-xs text-slate-500">
                  Redirects to Stripe to pay by Visa/Mastercard. Escrow until event completion.
                </span>
                {demoUsesStripe && testCardHint && (
                  <span className="text-xs text-amber-700 block mt-1 font-medium">Test card: {testCardHint}</span>
                )}
              </span>
            </label>
          )}

          {canPay && anyGateway && (
            <div className="grid gap-2">
              {jazzcashEnabled && (
                <label className="flex items-center gap-3 border border-slate-200 rounded-xl p-3 cursor-pointer has-[:checked]:border-[#c89445]">
                  <input type="radio" name="pay" checked={method === 'jazzcash'} onChange={() => setMethod('jazzcash')} />
                  <span className="text-sm font-semibold">JazzCash (wallet / cards — Pakistan)</span>
                </label>
              )}
              {easypaisaEnabled && (
                <label className="flex items-center gap-3 border border-slate-200 rounded-xl p-3 cursor-pointer has-[:checked]:border-[#c89445]">
                  <input type="radio" name="pay" checked={method === 'easypaisa'} onChange={() => setMethod('easypaisa')} />
                  <span className="text-sm font-semibold">EasyPaisa (mobile account — Pakistan)</span>
                </label>
              )}
              <button
                type="button"
                onClick={() => void pay()}
                disabled={busy}
                className="w-full bg-[#0f1f3d] hover:bg-[#1a2f52] text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
              >
                {busy ? 'Starting…' : method === 'stripe' ? 'Continue to Stripe →' : 'Continue to payment'}
              </button>
            </div>
          )}

          {canPay && !anyGateway && (
            <div className="text-xs text-slate-600 bg-amber-50 border border-amber-100 rounded-xl p-4 space-y-2">
              <p className="font-semibold text-amber-900">Stripe test keys required</p>
              <p>
                Demo mode is on, but checkout needs Stripe <strong>pk_test_</strong> and <strong>sk_test_</strong> keys. Superadmin →{' '}
                <strong>Gateways</strong> → paste keys under Stripe, then Save.
              </p>
              {stripeKeysMissing && (
                <p className="text-amber-800">Get keys from Stripe Dashboard (test mode) — card 4242 4242 4242 4242 at checkout.</p>
              )}
            </div>
          )}
        </div>

        <div className="sm:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-bold text-[#0f1f3d] mb-4">Order summary</h2>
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