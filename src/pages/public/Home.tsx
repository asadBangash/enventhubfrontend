import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import StarRating from '../../components/StarRating';
import Icon from '../../components/Icon';
import { apiAssetUrl, listingApi, publicSellerApi, type FeaturedProvider, type Listing } from '../../api/client';

const CATEGORIES = [
  { name: 'Weddings', img: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=480&h=360&fit=crop&q=75&auto=format', count: '240+ providers', slug: 'wedding' },
  { name: 'Birthdays', img: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=480&h=360&fit=crop&q=75&auto=format', count: '320+ providers', slug: 'birthday' },
  { name: 'Corporate Events', img: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=480&h=360&fit=crop&q=75&auto=format', count: '180+ providers', slug: 'corporate' },
  { name: 'Conferences', img: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=480&h=360&fit=crop&q=75&auto=format', count: '150+ providers', slug: 'conference' },
  { name: 'Catering', img: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=480&h=360&fit=crop&q=75&auto=format', count: '210+ providers', slug: 'catering' },
  { name: 'Venues', img: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=480&h=360&fit=crop&q=75&auto=format', count: '95+ providers', slug: 'venues' },
];

const HOW = [
  { step: '01', title: 'Create Your Event', desc: 'Tell us about your event — type, date, location, budget, and required services.' },
  { step: '02', title: 'Find Providers', desc: 'Browse verified service providers filtered to match your event requirements.' },
  { step: '03', title: 'Request Quotes', desc: 'Send requests and compare providers side by side at your own pace.' },
  { step: '04', title: 'Book & Pay Securely', desc: 'Accept a quote, confirm your booking, and pay safely through EventHub.' },
];

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[#a56f27] text-sm font-bold uppercase tracking-[0.12em] mb-2">{children}</p>;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-3xl sm:text-4xl font-bold text-[#0f1f3d] tracking-tight">{children}</h2>;
}

function HeroInfoCard() {
  return (
    <aside className="w-full max-w-md eh-glass-card p-6 sm:p-7 lg:max-w-sm xl:max-w-md">
      <p className="text-[#efd39f] text-xs font-bold uppercase tracking-[0.14em] mb-3">Everything in one place</p>
      <h2 className="text-2xl sm:text-[1.65rem] font-bold text-white leading-tight">
        Plan beautifully.
        <br />
        Book confidently.
      </h2>
      <div className="mt-6 space-y-3">
        {[
          ['check', 'Verified event professionals'],
          ['clipboard', 'Tailored quotes for your event'],
          ['card', 'Secure booking and payments'],
        ].map(([icon, label]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-white/12 bg-black/20 px-4 py-3.5">
            <div className="size-10 rounded-xl bg-[#c89445]/30 text-[#efd39f] flex items-center justify-center shrink-0">
              <Icon name={icon as 'check' | 'clipboard' | 'card'} className="size-4.5" />
            </div>
            <span className="text-sm font-semibold text-white/95 text-left">{label}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 mt-7 pt-6 border-t border-white/12">
        <div>
          <p className="text-2xl font-bold text-white">5,000+</p>
          <p className="text-xs text-[#A8B8D4] mt-1 font-medium">Events completed</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-white">4.8 / 5</p>
          <p className="text-xs text-[#A8B8D4] mt-1 font-medium">Average rating</p>
        </div>
      </div>
    </aside>
  );
}

function listingImage(listing: Listing) {
  const first = listing.images?.[0]?.url;
  return first ? apiAssetUrl(first) : '';
}

function providerImage(p: FeaturedProvider) {
  return p.logoUrl ? apiAssetUrl(p.logoUrl) : '';
}

export default function Home() {
  const nav = useNavigate();
  const [eventType, setEventType] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [featuredServices, setFeaturedServices] = useState<Listing[]>([]);
  const [featuredProviders, setFeaturedProviders] = useState<FeaturedProvider[]>([]);

  useEffect(() => {
    void listingApi
      .list({ featured: 'true', pageSize: 8 })
      .then((page) => setFeaturedServices(page.items))
      .catch(() => setFeaturedServices([]));
    void publicSellerApi
      .featured(6)
      .then(setFeaturedProviders)
      .catch(() => setFeaturedProviders([]));
  }, []);

  return (
    <div className="overflow-x-hidden">
      <section className="relative overflow-hidden eh-gradient-hero">
        <img
          src="https://images.unsplash.com/photo-1723832348105-2e69f948135a?w=1280&h=800&fit=crop&q=75&auto=format"
          fetchPriority="high"
          decoding="async"
          width="1280"
          height="800"
          alt=""
          aria-hidden="true"
          className="hero-cinematic absolute inset-0 size-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081B1A]/94 via-[#102C2A]/88 to-[#1a4a45]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081B1A]/75 via-transparent to-[#102C2A]/25" />
        <div className="hero-ambient-lights absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <span className="hero-light-orb hero-light-orb-gold" />
          <span className="hero-light-orb hero-light-orb-cream" />
          <span className="hero-light-orb hero-light-orb-mint" />
          <span className="hero-light-sweep" />
        </div>
        <div className="hero-fireworks absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <i className="hero-firework hero-firework-one" />
          <i className="hero-firework hero-firework-two" />
          <i className="hero-firework hero-firework-three" />
          <i className="hero-firework hero-firework-four" />
        </div>
        <div className="absolute -top-40 -left-32 size-96 rounded-full bg-[#c89445]/18 blur-3xl" />
        <div className="absolute -bottom-48 right-1/4 size-[28rem] rounded-full bg-[#9ee8d7]/12 blur-3xl" />

        <div className="eh-page relative">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-14 items-center py-16 sm:py-20 lg:py-24 xl:py-28">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-[#f7f5f0] text-xs font-semibold px-3.5 py-2 rounded-full mb-6 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-[#c89445] inline-block shadow-[0_0_12px_#e0b66f]" />
                Pakistan&apos;s trusted event marketplace
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-bold text-white leading-[1.08] mb-6 tracking-tight">
                Plan Your Event.
                <br />
                Find the Right Services.
                <br />
                <span className="text-[#e0b66f]">Book With Confidence.</span>
              </h1>
              <p className="text-[#c9ddd9] text-base sm:text-lg leading-relaxed mb-8 max-w-lg font-medium">
                Discover trusted event professionals, compare tailored quotes, and manage every booking in one premium planning experience.
              </p>

              <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_24px_60px_-20px_rgb(0_0_0_/45%)] border border-[#ebe6de]">
                <div className="grid sm:grid-cols-3 gap-3 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#71829F] mb-1.5 px-0.5">Event Type</label>
                    <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="eh-field">
                      <option value="">Select type</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#71829F] mb-1.5 px-0.5">Location</label>
                    <select value={location} onChange={(e) => setLocation(e.target.value)} className="eh-field">
                      <option value="">Select city</option>
                      {['Lahore', 'Karachi', 'Islamabad', 'Peshawar', 'Quetta'].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#71829F] mb-1.5 px-0.5">Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="eh-field" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => nav('/buyer/find-services')}
                  className="w-full eh-btn-primary py-3.5 text-sm flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Find Services
                </button>
              </div>
              <p className="text-[#A8B8D4] text-xs sm:text-sm mt-4 font-medium">
                1,200+ verified providers · 5,000+ events · No platform fee for buyers
              </p>
            </div>

            <div className="flex justify-center lg:justify-end">
              <HeroInfoCard />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#f7f5f0]">
        <div className="eh-page">
          <div className="text-center mb-12">
            <SectionEyebrow>Browse by Category</SectionEyebrow>
            <SectionTitle>Popular Event Categories</SectionTitle>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => nav(`/buyer/find-services?category=${cat.slug}`)}
                className="relative h-44 sm:h-48 overflow-hidden rounded-2xl text-left hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group shadow-md shadow-[#102c2a]/10"
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  width="480"
                  height="360"
                  className="absolute inset-0 size-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081B1A]/90 via-[#102C2A]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="font-bold text-white text-base sm:text-lg">{cat.name}</div>
                  <div className="text-[#efd39f] text-xs mt-1 font-medium">{cat.count}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white">
        <div className="eh-page">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <SectionEyebrow>Top Rated</SectionEyebrow>
              <SectionTitle>Featured Services</SectionTitle>
            </div>
            <Link to="/services" className="eh-btn-secondary shrink-0 px-5 py-2.5 text-sm font-bold">
              View All Services
            </Link>
          </div>
          {featuredServices.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No featured services yet. Approved listings marked featured in admin will appear here.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredServices.map((svc) => {
                const provider = svc.seller.sellerProfile?.businessName || svc.seller.name;
                const rating = svc.rating?.average ?? 0;
                const reviews = svc.rating?.count ?? 0;
                const img = listingImage(svc);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => nav(`/buyer/provider/${svc.sellerId}?listing=${svc.id}`)}
                    className="text-left bg-white rounded-2xl border border-[#ebe6de] hover:shadow-xl hover:shadow-[#c89445]/12 hover:-translate-y-1 transition-all duration-200 overflow-hidden group cursor-pointer"
                  >
                    <div className="relative overflow-hidden h-44 bg-slate-100">
                      {img ? (
                        <img src={img} alt={svc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">No image</div>
                      )}
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-[#0f1f3d] text-xs font-bold px-2.5 py-1 rounded-full border border-[#ebe6de]">
                        {svc.category.name}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-[#0f1f3d] text-sm leading-snug mb-1">{svc.title}</h3>
                      <p className="text-[#71829F] text-xs mb-2">{provider}</p>
                      {rating > 0 && (
                        <div className="flex items-center gap-1.5 mb-3">
                          <StarRating rating={rating} />
                          <span className="text-[#0f1f3d] text-xs font-semibold">{rating}</span>
                          <span className="text-[#71829F] text-xs">({reviews})</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs text-[#71829F]">From</span>
                          <div className="text-[#0f1f3d] font-bold text-sm">
                            {svc.currency} {Number(svc.price).toLocaleString()}
                          </div>
                        </div>
                        {svc.location && (
                          <div className="flex items-center gap-1 text-[#71829F] text-xs">
                            <Icon name="location" className="size-3.5" /> {svc.location}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          <div className="mt-10 flex justify-center sm:hidden">
            <Link to="/services" className="eh-btn-secondary px-6 py-3 text-sm font-bold">
              View All Services
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#faf8f5]">
        <div className="eh-page">
          <div className="mb-12">
            <SectionEyebrow>Top Providers</SectionEyebrow>
            <SectionTitle>Featured Providers</SectionTitle>
          </div>
          {featuredProviders.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No verified providers to highlight yet. They will appear here once admins verify businesses.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProviders.map((p) => {
                const img = providerImage(p);
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-[1.25rem] border border-[#ebe6de] hover:shadow-xl hover:shadow-[#c89445]/10 transition-all duration-200 p-7 flex flex-col items-center text-center"
                  >
                    <div className="relative mb-4">
                      {img ? (
                        <img src={img} alt={p.name} className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#f7f5f0]" />
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-[#edf5f0] text-[#0a5c3e] font-bold flex items-center justify-center ring-2 ring-[#f7f5f0]">
                          {p.name.charAt(0)}
                        </div>
                      )}
                      <div className="absolute -bottom-2 -right-2 w-7 h-7 eh-gradient-primary rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="font-bold text-[#0f1f3d] text-base mb-0.5">{p.name}</h3>
                    <p className="text-[#71829F] text-xs mb-3">{p.specialty}</p>
                    {p.rating !== null && p.rating > 0 && (
                      <div className="flex items-center gap-1.5 mb-1">
                        <StarRating rating={p.rating} />
                        <span className="text-xs font-semibold text-[#0f1f3d]">{p.rating}</span>
                        <span className="text-[#71829F] text-xs">({p.reviewCount})</span>
                      </div>
                    )}
                    <p className="text-[#71829F] text-xs mb-5">
                      {p.completedEvents} events{p.location ? ` · ${p.location}` : ''}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 w-full">
                      <button type="button" onClick={() => nav(`/buyer/provider/${p.id}`)} className="flex-1 text-xs font-semibold eh-btn-secondary py-2.5">
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => nav(`/buyer/request-quote?sellerId=${p.id}`)}
                        className="flex-1 text-xs font-semibold eh-btn-primary py-2.5 !shadow-none hover:!shadow-md"
                      >
                        Request Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="py-16 sm:py-20 bg-[#102c2a] relative overflow-hidden">
        <div className="absolute right-0 top-0 size-96 rounded-full bg-[#c89445]/12 blur-3xl" />
        <div className="absolute left-1/4 bottom-0 size-80 rounded-full bg-[#9ee8d7]/8 blur-3xl" />
        <div className="eh-page relative">
          <div className="text-center mb-14">
            <p className="text-[#e0b66f] text-sm font-bold uppercase tracking-[0.12em] mb-2">Simple Process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">How EventHub Works</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {HOW.map((item, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <div className="w-12 h-12 rounded-2xl bg-[#c89445]/22 border border-[#e0b66f]/40 flex items-center justify-center mb-4">
                  <span className="text-[#efd39f] font-bold text-sm">{item.step}</span>
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-[#A8B8D4] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white">
        <div className="eh-page">
          <div className="max-w-4xl mx-auto text-center">
            <div className="eh-gradient-hero rounded-3xl px-6 sm:px-10 py-12 sm:py-14 shadow-[0_28px_64px_-24px_rgb(8_27_26_/55%)] border border-[#c89445]/25 relative overflow-hidden">
              <div className="absolute inset-0 bg-[#c89445]/8 pointer-events-none" />
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">Start Planning Your Event Today</h2>
                <p className="text-[#c9ddd9] text-base sm:text-lg mb-8 max-w-lg mx-auto font-medium">
                  Join 10,000+ event organizers who trust EventHub.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/signup" className="inline-flex items-center justify-center eh-btn-primary px-8 py-3.5 text-sm">
                    Create Your Event — Free
                  </Link>
                  <Link
                    to="/signup?role=seller"
                    className="inline-flex items-center justify-center bg-white/10 hover:bg-white/18 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors text-sm border border-white/25 backdrop-blur-sm"
                  >
                    List Your Services
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}