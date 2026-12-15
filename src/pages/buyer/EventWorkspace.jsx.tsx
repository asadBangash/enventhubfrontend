import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import Icon from '../../components/Icon';
import {
  apiAssetUrl,
  bookingApi,
  eventApi,
  listingApi,
  requestApi,
  type Booking,
  type EventRecord,
  type Listing,
  type ServiceRequest,
} from '../../api/client';

const PROGRESS_STEPS = ['Event Created', 'Finding Services', 'Quotes', 'Bookings', 'Completed'];

function serviceStatusLabel(raw: string) {
  if (raw === 'BOOKED') return { label: 'Booked', className: 'bg-emerald-50 text-emerald-700' };
  if (raw === 'QUOTED') return { label: 'Quote received', className: 'bg-emerald-50 text-emerald-700' };
  if (raw === 'PENDING') return { label: 'Pending', className: 'bg-amber-50 text-amber-700' };
  return { label: 'Not selected', className: 'bg-slate-100 text-slate-500' };
}

function computeProgressStep(event: EventRecord, bookings: Booking[], requests: ServiceRequest[]) {
  const active = bookings.filter((b) => b.status !== 'CANCELLED');
  if (active.length > 0 && active.every((b) => b.status === 'COMPLETED')) return 4;
  if (active.length > 0) return 3;
  const hasQuote = requests.some((r) => r.offers?.some((o) => ['SENT', 'ACCEPTED'].includes(o.status)));
  if (hasQuote) return 2;
  if (event.services.length > 0) return 1;
  return 0;
}

function providerForService(serviceName: string, eventId: number, requests: ServiceRequest[], bookings: Booking[]) {
  const key = serviceName.toLowerCase();
  const booking = bookings.find(
    (b) =>
      b.eventId === eventId &&
      b.status !== 'CANCELLED' &&
      (b.listing?.title?.toLowerCase().includes(key) || key.includes(b.listing?.title?.toLowerCase() || '')),
  );
  if (booking?.seller) {
    return booking.seller.sellerProfile?.businessName || booking.seller.name;
  }
  for (const req of requests.filter((r) => r.eventId === eventId)) {
    if (!req.title.toLowerCase().includes(key) && !key.includes(req.title.toLowerCase())) continue;
    const offer = req.offers?.find((o) => o.status === 'SENT' || o.status === 'ACCEPTED');
    if (offer?.seller?.name) return offer.seller.name;
  }
  return null;
}

function enrichServiceStatus(serviceName: string, rawStatus: string, eventId: number, requests: ServiceRequest[], bookings: Booking[]) {
  const provider = providerForService(serviceName, eventId, requests, bookings);
  if (provider && rawStatus === 'NEEDED') {
    if (bookings.some((b) => b.eventId === eventId && b.status !== 'CANCELLED')) return { status: 'BOOKED', provider };
    return { status: 'QUOTED', provider };
  }
  return { status: rawStatus, provider };
}

export default function EventWorkspace() {
  const nav = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const stateEventId = (location.state as { eventId?: number } | null)?.eventId;
  const queryEventId = Number(searchParams.get('eventId')) || undefined;

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recommended, setRecommended] = useState<Listing[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        let id = stateEventId || queryEventId;
        if (!id) {
          const page = await eventApi.list();
          id = page.items[0]?.id;
        }
        if (!id) {
          setEvent(null);
          return;
        }

        const [ev, reqPage, bookPage, listingsPage] = await Promise.all([
          eventApi.get(id),
          requestApi.list(),
          bookingApi.list(),
          listingApi.list({ pageSize: 3, verified: 'true' }).catch(() => ({ items: [] as Listing[] })),
        ]);

        if (cancelled) return;
        setEvent(ev);
        setRequests(reqPage.items.filter((r) => r.eventId === id || !r.eventId));
        setBookings(bookPage.items.filter((b) => b.eventId === id));
        setRecommended(listingsPage.items.slice(0, 3));
        if (queryEventId !== id) {
          nav(`/buyer/event-workspace?eventId=${id}`, { replace: true, state: { eventId: id } });
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load event workspace.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [stateEventId, queryEventId]);

  const progressStep = useMemo(() => (event ? computeProgressStep(event, bookings, requests) : 0), [event, bookings, requests]);

  const services = useMemo(() => {
    if (!event) return [];
    const items =
      event.serviceItems && event.serviceItems.length > 0
        ? event.serviceItems.map((s) => ({ id: s.id, name: s.name, status: s.status }))
        : event.services.map((name, index) => ({ id: index, name, status: 'NEEDED' }));

    return items.map((item) => {
      const enriched = enrichServiceStatus(item.name, item.status, event.id, requests, bookings);
      return { ...item, ...enriched, display: serviceStatusLabel(enriched.status) };
    });
  }, [event, requests, bookings]);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading event workspace…</p>;
  }

  if (!event) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center">
        <p className="font-bold text-[#0f1f3d] mb-2">No event selected</p>
        <p className="text-sm text-slate-500 mb-6">Create an event first, then open its workspace from My Events.</p>
        <button type="button" onClick={() => nav('/buyer/create-event')} className="bg-[#c89445] text-white font-bold px-6 py-3 rounded-xl text-sm">
          Create Event
        </button>
      </div>
    );
  }

  const statusBadge =
    event.status === 'COMPLETED'
      ? 'Completed'
      : event.status === 'ONGOING'
        ? 'In progress'
        : event.status === 'DRAFT'
          ? 'Draft'
          : 'Planning';

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#0f1f3d] to-[#1a3260] rounded-2xl p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="text-xs bg-amber-400/20 text-amber-200 px-2.5 py-1 rounded-full font-semibold">{statusBadge}</span>
            <h1 className="text-2xl font-extrabold mt-2">{event.name}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-blue-200">
              <span className="inline-flex items-center gap-1">
                <Icon name="calendar" className="size-4" />
                {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : 'Date TBD'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="location" className="size-4" />
                {event.location || 'Location TBD'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="users" className="size-4" />
                {event.guests} guests
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="wallet" className="size-4" />
                Rs. {Number(event.budget).toLocaleString()} budget
              </span>
            </div>
          </div>
          <Link
            to="/buyer/events"
            className="self-start text-xs border border-white/30 text-white/80 px-4 py-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            My Events
          </Link>
        </div>

        <div className="mt-6 flex items-center gap-2">
          {PROGRESS_STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1 min-w-0">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  i < progressStep ? 'bg-emerald-400 text-white' : i === progressStep ? 'bg-[#c89445] text-white' : 'bg-white/20 text-white/50'
                }`}
              >
                {i < progressStep ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block truncate ${i === progressStep ? 'text-white font-bold' : 'text-white/50'}`}>{s}</span>
              {i < PROGRESS_STEPS.length - 1 && <div className={`flex-1 h-px ${i < progressStep ? 'bg-emerald-400' : 'bg-white/20'}`} />}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d] mb-5">Required services</h2>
          {services.length === 0 ? (
            <p className="text-sm text-slate-500">No services added for this event yet.</p>
          ) : (
            <div className="space-y-3">
              {services.map((svc) => (
                <div key={svc.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0f1f3d]">{svc.name}</div>
                    {svc.provider && <div className="text-xs text-slate-500 mt-0.5 truncate">{svc.provider}</div>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${svc.display.className}`}>{svc.display.label}</span>
                    <button
                      type="button"
                      onClick={() => nav(svc.provider ? '/buyer/requests' : '/buyer/find-services')}
                      className="text-xs font-semibold text-[#c89445] hover:underline whitespace-nowrap"
                    >
                      {svc.provider ? 'View quotes' : 'Find provider'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => nav('/buyer/find-services')}
            className="mt-4 w-full border-2 border-dashed border-slate-200 text-slate-400 text-sm font-medium py-3 rounded-xl hover:border-[#c89445] hover:text-[#c89445] transition-colors"
          >
            + Add more services
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d] mb-5">Recommended providers</h2>
          {recommended.length === 0 ? (
            <p className="text-sm text-slate-500">Browse the marketplace to find verified providers.</p>
          ) : (
            <div className="space-y-4">
              {recommended.map((p) => {
                const image = p.images?.[0]?.url;
                const seller = p.seller.sellerProfile?.businessName || p.seller.name;
                return (
                  <div key={p.id} className="flex items-center gap-3">
                    {image ? (
                      <img src={apiAssetUrl(image)} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                        {seller.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-[#0f1f3d] truncate">{p.title}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {seller} · {p.category.name}
                      </div>
                      <div className="text-xs font-bold text-[#c89445] mt-0.5">
                        From {p.currency} {Number(p.price).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => nav(`/buyer/request-quote?listingId=${p.id}&eventId=${event.id}`)}
                      className="text-xs bg-[#c89445] text-white px-2.5 py-1.5 rounded-lg hover:bg-[#b27c32] transition-colors font-semibold shrink-0"
                    >
                      Quote
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <button type="button" onClick={() => nav('/buyer/find-services')} className="mt-4 w-full text-xs text-[#c89445] font-semibold hover:underline">
            Browse all providers
          </button>
        </div>
      </div>
    </div>
  );
}