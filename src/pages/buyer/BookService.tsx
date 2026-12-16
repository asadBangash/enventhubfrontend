import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { bookingApi, listingApi, type Listing } from '../../api/client';

export default function BookService() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const listingId = Number(params.get('listingId')) || undefined;
  const eventId = Number(params.get('eventId')) || undefined;
  const [listing, setListing] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    eventDate: '',
    eventTime: '',
    location: '',
    requirements: '',
    packageTier: '' as '' | 'BASIC' | 'STANDARD' | 'PREMIUM',
  });

  useEffect(() => {
    if (!listingId) return;
    listingApi
      .get(listingId)
      .then((item) => {
        setListing(item);
        setForm((f) => ({ ...f, location: item.location || '' }));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load service.'));
  }, [listingId]);

  const submit = async () => {
    if (!listingId || !form.eventDate) return;
    setBusy(true);
    setError('');
    try {
      const booking = await bookingApi.create({
        listingId,
        ...(eventId ? { eventId } : {}),
        eventDate: form.eventDate,
        ...(form.eventTime ? { eventTime: form.eventTime } : {}),
        ...(form.location ? { location: form.location } : {}),
        ...(form.requirements ? { requirements: form.requirements } : {}),
        ...(form.packageTier ? { packageTier: form.packageTier } : {}),
      });
      nav('/buyer/booking?bookingId=' + booking.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit booking.');
    } finally {
      setBusy(false);
    }
  };

  if (!listingId) {
    return (
      <p className="text-sm text-slate-500">
        Missing service.{' '}
        <button type="button" className="text-[#c89445] font-semibold" onClick={() => nav('/buyer/find-services')}>
          Browse services
        </button>
      </p>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Book service</h1>
      {listing && (
        <p className="text-sm text-slate-500">
          {listing.title} · {listing.currency} {Number(listing.price).toLocaleString()}
        </p>
      )}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Event date</label>
            <input
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Event time</label>
            <input
              type="time"
              value={form.eventTime}
              onChange={(e) => setForm((f) => ({ ...f, eventTime: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Location</label>
          <input
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        {listing?.packages && listing.packages.length > 0 && (
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Package</label>
            <select
              value={form.packageTier}
              onChange={(e) => setForm((f) => ({ ...f, packageTier: e.target.value as typeof form.packageTier }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Standard listing price</option>
              {listing.packages.map((p) => (
                <option key={p.id} value={p.tier}>
                  {p.name} — {listing.currency} {Number(p.price).toLocaleString()}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Requirements</label>
          <textarea
            rows={4}
            value={form.requirements}
            onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none"
            placeholder="Guest count, style, equipment, timing…"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={busy || !form.eventDate}
          onClick={() => void submit()}
          className="w-full bg-[#c89445] text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
        >
          {busy ? 'Submitting…' : 'Submit booking request'}
        </button>
      </div>
    </div>
  );
}