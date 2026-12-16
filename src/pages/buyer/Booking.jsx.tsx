import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { bookingApi, disputeApi, type Booking } from '../../api/client';

export default function Booking() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('bookingId'));
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const load = () => {
    if (!id) return;
    bookingApi.get(id).then(setBooking).catch((err) => setError(err instanceof Error ? err.message : 'Could not load booking.'));
  };
  useEffect(() => {
    if (!id) setError('Choose a booking to view.');
    else load();
  }, [id]);

  const provider = booking?.seller?.sellerProfile?.businessName || booking?.seller?.name || 'Service provider';
  const history: Array<{ to: string; createdAt: string }> =
    (booking as (Booking & { history?: Array<{ to: string; createdAt: string }> }) | null)?.history || [];
  const paid = booking?.payment?.status === 'PAID';
  const escrowHeld = booking?.payment?.escrowState === 'HELD';
  const canPay = booking && ['CONFIRMED', 'IN_PROGRESS'].includes(booking.status) && !paid;

  const raiseDispute = async () => {
    if (!booking || !disputeReason.trim()) return;
    try {
      await disputeApi.create({ bookingId: booking.id, description: disputeReason.trim() });
      setDisputeReason('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open dispute.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => nav('/buyer/bookings')} className="text-slate-500 hover:text-[#0f1f3d] text-sm">
          ← Back
        </button>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Booking details</h1>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {booking && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-wrap gap-2">
            <div>
              <div className="text-xs text-slate-400 mb-0.5">Booking ID</div>
              <div className="font-extrabold text-[#0f1f3d] text-lg">#{booking.id}</div>
            </div>
            <motionBadges booking={booking} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['Provider', provider],
              ['Service', booking.listing?.title || 'Service booking'],
              ['Date', booking.eventDate ? new Date(booking.eventDate).toLocaleString() : 'Not set'],
              ['Location', booking.location || booking.listing?.location || 'Not specified'],
              ['Amount', `${booking.currency} ${Number(booking.amount).toLocaleString()}`],
              ['Payment', paid ? (escrowHeld ? 'Paid — funds held until event confirmed' : 'Paid') : 'Unpaid'],
              ['Event phase', booking.eventPhase || '—'],
              ['Requirements', booking.requirements || booking.notes || '—'],
            ].map(([key, value]) => (
              <div key={key}>
                <div className="text-xs text-slate-400 mb-0.5">{key}</div>
                <div className="font-semibold text-[#0f1f3d] text-sm">{value}</div>
              </div>
            ))}
          </div>
          {paid && booking.payment?.id && (
            <p className="text-xs text-slate-500">
              Payment record #{booking.payment.id}
              {booking.payment.capturedAt ? ` · captured ${new Date(booking.payment.capturedAt).toLocaleString()}` : ''}
            </p>
          )}
          <section>
            <h3 className="font-bold text-[#0f1f3d] text-sm mb-4">Timeline</h3>
            <div className="space-y-3">
              {history.length === 0 && <p className="text-xs text-slate-400">No status changes yet.</p>}
              {history.map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 bg-emerald-500 text-white">
                    ✓
                  </div>
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0f1f3d]">{item.to}</span>
                    <span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <div className="flex flex-col gap-3">
            {canPay && (
              <button
                type="button"
                onClick={() => nav('/buyer/payment?bookingId=' + booking.id)}
                className="w-full bg-[#635bff] hover:bg-[#5449e0] text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
              >
                Pay securely (escrow)
              </button>
            )}
            {booking.awaitingBuyerConfirmation && (
              <button
                type="button"
                onClick={() => void bookingApi.confirmCompletion(booking.id).then(load)}
                className="w-full bg-[#0a5c3e] text-white font-bold py-3.5 rounded-xl text-sm"
              >
                Confirm event completed — release payout
              </button>
            )}
            <Link to="/buyer/messages" className="text-center text-sm font-semibold text-[#c89445] hover:underline">
              Message provider
            </Link>
          </div>
          {paid && escrowHeld && booking.eventPhase !== 'DISPUTED' && !booking.awaitingBuyerConfirmation && (
            <motionDispute reason={disputeReason} setReason={setDisputeReason} onSubmit={() => void raiseDispute()} />
          )}
        </div>
      )}
    </div>
  );
}

function motionBadges({ booking }: { booking: Booking }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="bg-slate-100 text-slate-700 text-sm font-bold px-4 py-1.5 rounded-full">{booking.status}</span>
      {booking.payment?.status && (
        <span className="bg-emerald-50 text-emerald-700 text-sm font-bold px-4 py-1.5 rounded-full">{booking.payment.status}</span>
      )}
    </div>
  );
}

function motionDispute({
  reason,
  setReason,
  onSubmit,
}: {
  reason: string;
  setReason: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="border border-amber-100 rounded-xl p-4 bg-amber-50/50">
      <h4 className="text-sm font-bold text-[#0f1f3d] mb-2">Report a problem</h4>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Describe the issue — payouts are paused while disputed"
        className="w-full text-sm border border-slate-200 rounded-lg p-3 mb-2 min-h-[80px]"
      />
      <button type="button" onClick={onSubmit} className="text-xs font-bold text-red-600">
        Open dispute
      </button>
    </div>
  );
}