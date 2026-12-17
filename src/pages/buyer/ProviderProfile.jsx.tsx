import { useEffect, useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import StarRating from '../../components/StarRating';
import { apiAssetUrl, listingApi, reviewApi } from '../../api/client';

type PackageTier = { id: number; tier: string; name: string; price: number; inclusions: string };
type ListingDetail = Awaited<ReturnType<typeof listingApi.get>> & {
  packages?: PackageTier[];
  rating?: { average: number | null; count: number };
};

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  createdAt?: string;
  buyer?: { name: string };
};

function parseFeatures(raw?: string | null) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    /* plain text */
  }
  return raw.split(/\n|•|,/).map((s) => s.trim()).filter(Boolean);
}

export default function ProviderProfile() {
  const { id } = useParams();
  const listingId = Number(id);
  const nav = useNavigate();
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [ratingSummary, setRatingSummary] = useState<{ average: number | null; count: number }>({ average: null, count: 0 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!listingId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const item = (await listingApi.get(listingId)) as ListingDetail;
        if (cancelled) return;
        setListing(item);
        const page = await reviewApi.list(item.sellerId);
        if (cancelled) return;
        setReviews((page.items || []) as ReviewRow[]);
        const summary = (page as { summary?: { average: number | null; count: number } }).summary;
        setRatingSummary({
          average: summary?.average ?? item.rating?.average ?? null,
          count: summary?.count ?? item.rating?.count ?? 0,
        });
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load provider.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const sellerName = listing?.seller.sellerProfile?.businessName || listing?.seller.name || 'Provider';
  const location = listing?.location || listing?.seller.sellerProfile?.location || 'Location not specified';
  const cover = listing?.images[0]?.url
    ? apiAssetUrl(listing.images[0].url)
    : 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&h=400&fit=crop&auto=format';
  const featureList = useMemo(() => parseFeatures(listing?.features), [listing?.features]);
  const quoteHref = `/buyer/request-quote?listingId=${listingId}`;
  const bookHref = `/buyer/book-service?listingId=${listingId}`;

  if (loading) return <p className="text-sm text-slate-500">Loading provider…</p>;

  if (!listing) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center">
        <p className="font-bold text-[#0f1f3d] mb-2">Provider not found</p>
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        <button type="button" onClick={() => nav('/buyer/find-services')} className="text-sm font-semibold text-[#c89445] hover:underline">
          Browse services
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="h-40 sm:h-56 overflow-hidden">
          <img src={cover} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 rounded-2xl bg-[#0f1f3d] border-4 border-white flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {sellerName.charAt(0)}
              </div>
              <div className="mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-extrabold text-[#0f1f3d]">{sellerName}</h1>
                  {listing.seller.sellerProfile?.isVerified && (
                    <span className="text-xs bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-full">Verified</span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#c89445] mt-0.5">{listing.title}</p>
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 mt-0.5">
                  <StarRating rating={ratingSummary.average ?? 0} />
                  <span className="font-semibold">{ratingSummary.average ?? '—'}</span>
                  <span>({ratingSummary.count} reviews)</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                    {location}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const sellerId = listing.sellerId ?? listing.seller?.id;
                  if (sellerId) nav(`/buyer/messages?to=${sellerId}&name=${encodeURIComponent(sellerName)}`);
                  else nav('/buyer/messages');
                }}
                className="text-sm font-semibold border border-slate-200 text-[#0f1f3d] px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Message
              </button>
              <button type="button" onClick={() => nav(bookHref)} className="text-sm font-semibold bg-[#c89445] text-white px-4 py-2 rounded-xl hover:bg-[#b27c32] transition-colors">
                Book now
              </button>
              <button type="button" onClick={() => nav(quoteHref)} className="text-sm font-semibold border border-[#c89445] text-[#c89445] px-4 py-2 rounded-xl hover:bg-[#c89445]/5 transition-colors">
                Request quote
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-extrabold text-[#0f1f3d] mb-3">About</h2>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{listing.description || 'No description provided.'}</p>
          </div>

          {listing.images.length > 1 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 className="font-extrabold text-[#0f1f3d] mb-4">Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {listing.images.map((img) => (
                  <div key={img.id} className="aspect-square rounded-xl overflow-hidden">
                    <img src={apiAssetUrl(img.url)} alt={img.altText || listing.title} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {listing.packages && listing.packages.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 className="font-extrabold text-[#0f1f3d] mb-4">Packages</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {listing.packages.map((pkg, index) => (
                  <div key={pkg.id} className={`rounded-xl border-2 p-5 relative ${index === 1 ? 'border-[#c89445]' : 'border-slate-100'}`}>
                    <div className="font-bold text-[#0f1f3d] text-sm mb-1">{pkg.name}</div>
                    <div className="font-extrabold text-2xl text-[#0f1f3d] mb-4">
                      {listing.currency} {Number(pkg.price).toLocaleString()}
                    </div>
                    <ul className="space-y-1.5 mb-4">
                      {parseFeatures(pkg.inclusions).map((line) => (
                        <li key={line} className="text-xs text-slate-600">
                          {line}
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => nav(quoteHref)} className="w-full text-xs font-bold py-2 rounded-lg bg-[#c89445] text-white hover:bg-[#b27c32]">
                      Request quote
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-extrabold text-[#0f1f3d] mb-4">
              Reviews <span className="text-slate-400 font-normal text-base">({ratingSummary.count})</span>
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No published reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#c89445]/10 text-[#c89445] flex items-center justify-center text-sm font-bold">
                          {(r.buyer?.name || '?')[0]}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#0f1f3d]">{r.buyer?.name || 'Customer'}</div>
                          {r.createdAt && <div className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</div>}
                        </div>
                      </div>
                      <StarRating rating={r.rating} />
                    </div>
                    <p className="text-sm text-slate-600">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="font-bold text-[#0f1f3d] mb-4 text-sm">Service details</h3>
            {[
              ['Category', listing.category.name],
              ['Location', location],
              ['Starting price', `${listing.currency} ${Number(listing.price).toLocaleString()}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-slate-50 last:border-0 text-sm gap-3">
                <span className="text-slate-500 shrink-0">{k}</span>
                <span className="font-semibold text-[#0f1f3d] text-right">{v}</span>
              </div>
            ))}
          </div>

          {featureList.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h3 className="font-bold text-[#0f1f3d] mb-4 text-sm">Highlights</h3>
              {featureList.map((s) => (
                <div key={s} className="py-2 border-b border-slate-50 last:border-0 text-sm text-slate-700">
                  {s}
                </div>
              ))}
            </div>
          )}

          <button type="button" onClick={() => nav(quoteHref)} className="w-full bg-[#c89445] hover:bg-[#b27c32] text-white font-bold py-3.5 rounded-xl text-sm transition-colors">
            Request Quote
          </button>
        </div>
      </div>
    </div>
  );
}