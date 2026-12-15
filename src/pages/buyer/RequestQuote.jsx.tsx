import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { listingApi, requestApi, type Listing } from '../../api/client';
import CheckBadge from '../../components/CheckBadge';

export default function RequestQuote() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const listingId = Number(params.get('listingId')) || undefined;
  const eventId = Number(params.get('eventId')) || undefined;
  const workspaceHref = eventId ? `/buyer/event-workspace?eventId=${eventId}` : '/buyer/event-workspace';
  const [listing, setListing] = useState<Listing | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ service: '', date: '', location: '', guests: '', budget: '', requirements: '', notes: '' });
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((value) => ({ ...value, [key]: event.target.value }));
  useEffect(() => { if (listingId) listingApi.get(listingId).then((value) => { setListing(value); setForm((old) => ({ ...old, service: value.title, location: value.location || '' })); }).catch((err) => setError(err instanceof Error ? err.message : 'Could not load service.')); }, [listingId]);
  const submit = async () => {
    setError(''); setBusy(true);
    try {
      const details = [form.requirements, form.notes ? 'Additional notes: ' + form.notes : '', form.guests ? 'Expected guests: ' + form.guests : ''].filter(Boolean).join('\n');
      await requestApi.create({
        title: form.service || 'Event service request',
        ...(listingId ? { listingId } : {}),
        ...(listing ? { sellerId: listing.sellerId } : {}),
        ...(eventId ? { eventId } : {}),
        ...(form.date ? { eventDate: new Date(form.date + 'T12:00:00').toISOString() } : {}),
        ...(form.location ? { location: form.location } : {}),
        ...(form.budget ? { maxBudget: Number(form.budget) } : {}),
        details,
      });
      setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not send request.'); }
    finally { setBusy(false); }
  };
  if (sent)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl p-10 text-center shadow-xl max-w-md w-full">
          <CheckBadge />
          <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-2">Quote Request Sent!</h2>
          <p className="text-slate-500 text-sm mb-6">
            {listing?.seller.sellerProfile?.businessName || listing?.seller.name || 'The service provider'} will respond when they are available.
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={() => nav('/buyer/requests')} className="flex-1 border border-slate-200 text-[#0f1f3d] font-semibold py-3 rounded-xl text-sm hover:bg-slate-50 transition-colors">
              View Requests
            </button>
            <button type="button" onClick={() => nav(workspaceHref)} className="flex-1 bg-[#c89445] text-white font-bold py-3 rounded-xl text-sm hover:bg-[#b27c32] transition-colors">
              Event Workspace
            </button>
          </div>
        </div>
      </div>
    );
  return <div className="max-w-2xl mx-auto"><h1 className="text-2xl font-extrabold text-[#0f1f3d] mb-1">Request Quote</h1><p className="text-slate-500 text-sm mb-8">Sending to: <span className="font-semibold text-[#0f1f3d]">{listing?.seller.sellerProfile?.businessName || listing?.seller.name || 'All available providers'}</span></p>
    <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 space-y-5"><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Service Required</label><input value={form.service} onChange={set('service')} placeholder="Photography or catering" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div><div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Event Date</label><input type="date" value={form.date} onChange={set('date')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Location</label><input value={form.location} onChange={set('location')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Expected Guests</label><input type="number" value={form.guests} onChange={set('guests')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Your Budget (PKR)</label><input type="number" value={form.budget} onChange={set('budget')} placeholder="e.g. 50000" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Requirements</label><textarea rows={3} value={form.requirements} onChange={set('requirements')} placeholder="Describe the service you need" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Additional Notes <span className="font-normal text-slate-400">(optional)</span></label><textarea rows={2} value={form.notes} onChange={set('notes')} placeholder="Any other details" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none"/></div>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<button onClick={() => void submit()} disabled={busy} className="w-full bg-[#c89445] hover:bg-[#b27c32] text-white font-bold py-3.5 rounded-xl text-sm transition-colors disabled:opacity-60">Send Request</button></div>
  </div>;
}