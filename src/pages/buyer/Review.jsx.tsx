import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import CheckBadge from '../../components/CheckBadge';
import { bookingApi, reviewApi, type Booking } from '../../api/client';

export default function Review() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const bookingId = Number(params.get('bookingId')) || undefined;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) return;
    bookingApi
      .get(bookingId)
      .then(setBooking)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load booking.'));
  }, [bookingId]);

  const sellerName = booking?.seller?.sellerProfile?.businessName || booking?.seller?.name || 'Service provider';
  const serviceTitle = booking?.listing?.title || 'Completed booking';

  const submit = async () => {
    if (!bookingId) return;
    setBusy(true);
    setError('');
    try {
      await reviewApi.create({ bookingId, rating, comment: text });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md bg-white rounded-2xl border border-slate-100 p-10">
          <CheckBadge />
          <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-2">Thank you for your review!</h2>
          <p className="text-slate-500 text-sm mb-6">Your feedback helps other organizers find great providers.</p>
          <button type="button" onClick={() => nav('/buyer')} className="bg-[#c89445] text-white font-bold px-8 py-3 rounded-xl hover:bg-[#b27c32] transition-colors text-sm">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!bookingId) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-100 p-8 text-center">
        <h1 className="text-xl font-extrabold text-[#0f1f3d] mb-2">Leave a review</h1>
        <p className="text-sm text-slate-500 mb-6">Open this page from a completed booking or payment confirmation to review your provider.</p>
        <button type="button" onClick={() => nav('/buyer/bookings')} className="text-sm font-semibold text-[#c89445] hover:underline">
          View my bookings
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d] mb-8">Leave a Review</h1>
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center space-y-6">
        <div className="flex items-center gap-3 justify-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0f1f3d] text-white flex items-center justify-center text-2xl font-bold">{sellerName.charAt(0)}</div>
          <div className="text-left">
            <div className="font-extrabold text-[#0f1f3d] text-lg">{sellerName}</div>
            <div className="text-slate-500 text-sm">{serviceTitle}</div>
          </div>
        </div>

        <div>
          <p className="text-slate-600 text-sm mb-4 font-medium">How was your experience?</p>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onMouseEnter={() => setHover(s)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(s)}
                className="text-4xl transition-transform hover:scale-110"
              >
                <span className={(hover || rating) >= s ? 'text-amber-400' : 'text-slate-200'}>★</span>
              </button>
            ))}
          </div>
          <p className="text-slate-500 text-sm mt-2 font-medium">
            {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Poor'}
          </p>
        </div>

        <div className="text-left">
          <label className="block text-sm font-semibold text-[#0f1f3d] mb-2">Your Review</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Share your experience with this provider..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 text-left">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={busy || !booking}
          onClick={() => void submit()}
          className="w-full bg-[#c89445] hover:bg-[#b27c32] text-white font-bold py-3.5 rounded-xl text-sm transition-colors disabled:opacity-60"
        >
          {busy ? 'Submitting…' : 'Submit Review'}
        </button>
      </div>
    </div>
  );
}