import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import ImageFilePicker from '../../components/ImageFilePicker';
import { apiAssetUrl, categoryApi, listingApi, sellerApi, type Listing } from '../../api/client';
import { filterAvailableServiceCategories } from '../../constants/serviceCategories';
import { useAuth } from '../../auth/AuthProvider';

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Peshawar', 'Quetta', 'Faisalabad', 'Multan', 'Rawalpindi'];

const EXPERIENCE_OPTIONS: { label: string; value: string }[] = [
  { label: 'Less than 1 year', value: '0' },
  { label: '1–2 years', value: '2' },
  { label: '3–5 years', value: '5' },
  { label: '5–10 years', value: '8' },
  { label: '10+ years', value: '10' },
];

function experienceLabel(years: number | null | undefined) {
  if (years === null || years === undefined) return '—';
  if (years < 1) return '< 1 year';
  if (years >= 10) return '10+ years';
  return `${years}+ years`;
}

type FormState = {
  businessName: string;
  contactPerson: string;
  description: string;
  phone: string;
  email: string;
  location: string;
  website: string;
  experienceYears: string;
  primaryCategoryId: string;
};

export default function BusinessProfile() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [stats, setStats] = useState({ averageRating: 0, reviewCount: 0, completedBookings: 0, experienceYears: 0 });
  const [portfolio, setPortfolio] = useState<Array<{ id: number; imageUrl: string; title: string }>>([]);
  const [services, setServices] = useState<Listing[]>([]);
  const [brandInitial, setBrandInitial] = useState('E');
  const [isVerified, setIsVerified] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [verifyFiles, setVerifyFiles] = useState<File[]>([]);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    businessName: '',
    contactPerson: '',
    description: '',
    phone: '',
    email: '',
    location: '',
    website: '',
    experienceYears: '',
    primaryCategoryId: '',
  });

  const set =
    (key: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [profile, statRow, cats, portfolioItems, listingPage] = await Promise.all([
          sellerApi.profile(),
          sellerApi.stats(),
          categoryApi.list().catch(() => []),
          sellerApi.portfolio().catch(() => []),
          listingApi.list({ mine: 'true', pageSize: 100 }).catch(() => ({ items: [] as Listing[] })),
        ]);
        if (cancelled) return;
        const name = String(profile.businessName || '');
        setBrandInitial(name.charAt(0).toUpperCase() || 'E');
        setIsVerified(Boolean(profile.isVerified));
        setLogoUrl(profile.logoUrl ?? null);
        setCoverUrl(profile.coverUrl ?? null);
        setCategories(filterAvailableServiceCategories(cats));
        setPortfolio(portfolioItems);
        setServices(listingPage.items);
        setStats({
          averageRating: statRow.averageRating ?? 0,
          reviewCount: statRow.reviewCount ?? 0,
          completedBookings: statRow.completedBookings ?? 0,
          experienceYears: profile.experienceYears ?? 0,
        });
        setForm({
          businessName: name,
          contactPerson: String(profile.contactPerson || user?.name || ''),
          description: String(profile.description || ''),
          phone: String(profile.phone || ''),
          email: String(profile.email || ''),
          location: String(profile.location || ''),
          website: String(profile.website || ''),
          experienceYears:
            profile.experienceYears !== null && profile.experienceYears !== undefined
              ? String(profile.experienceYears)
              : '',
          primaryCategoryId: profile.primaryCategoryId ? String(profile.primaryCategoryId) : '',
        });
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load business profile.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const uploadLogo = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      const res = await sellerApi.uploadLogo(file);
      setLogoUrl(res.logoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload logo.');
    }
  };

  const submitVerification = async () => {
    if (!verifyFiles.length) return;
    setVerifyBusy(true);
    setError('');
    try {
      const uploaded = await sellerApi.uploadVerificationDocument(verifyFiles[0]);
      await sellerApi.submitVerification({
        documentType: 'BUSINESS_REGISTRATION',
        documentUrl: uploaded.url,
        note: verifyFiles.length > 1 ? `${verifyFiles.length} files selected; primary attached.` : undefined,
      });
      setVerifyFiles([]);
      setIsVerified(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification submit failed.');
    } finally {
      setVerifyBusy(false);
    }
  };

  const save = async () => {
    setError('');
    try {
      const updated = await sellerApi.updateProfile({
        businessName: form.businessName,
        contactPerson: form.contactPerson || undefined,
        description: form.description || undefined,
        phone: form.phone || undefined,
        location: form.location || undefined,
        website: form.website || undefined,
        experienceYears: form.experienceYears !== '' ? Number(form.experienceYears) : undefined,
        primaryCategoryId: form.primaryCategoryId !== '' ? Number(form.primaryCategoryId) : undefined,
      });
      setBrandInitial((updated.businessName || form.businessName).charAt(0).toUpperCase() || 'E');
      setStats((current) => ({
        ...current,
        experienceYears: updated.experienceYears ?? (form.experienceYears ? Number(form.experienceYears) : 0),
      }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    }
  };

  const statCards = [
    ['Rating', stats.reviewCount ? `${stats.averageRating} / 5` : '—'],
    ['Reviews', stats.reviewCount ? String(stats.reviewCount) : '0'],
    ['Events completed', String(stats.completedBookings)],
    ['Experience', experienceLabel(form.experienceYears !== '' ? Number(form.experienceYears) : stats.experienceYears)],
  ] as const;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Business Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Present your experience, services, and availability to customers.</p>
        </div>
        {saved && <span className="text-[#0a5c3e] text-sm font-semibold">✓ Changes saved</span>}
      </div>

      {loading && <p className="text-sm text-slate-500">Loading your profile…</p>}

      <div className="grid sm:grid-cols-4 gap-4">
        {statCards.map(([label, value]) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <p className="text-xs font-bold text-slate-400">{label}</p>
            <p className="text-xl font-extrabold text-[#0f1f3d] mt-2">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div
          className="h-32 relative bg-gradient-to-br from-[#0f1f3d] to-[#1a3260]"
          style={coverUrl ? { backgroundImage: `url(${apiAssetUrl(coverUrl)})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        />
        <div className="px-6 pb-5">
          <div className="-mt-8 flex items-end gap-4 flex-wrap">
            <button type="button" onClick={() => logoInputRef.current?.click()} className="relative group">
              {logoUrl ? (
                <img
                  src={apiAssetUrl(logoUrl)}
                  alt=""
                  className="w-16 h-16 rounded-2xl border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#c89445] border-4 border-white flex items-center justify-center text-white text-xl font-extrabold shadow-md">
                  {brandInitial}
                </div>
              )}
              <span className="absolute inset-0 rounded-2xl bg-black/40 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center">
                Change
              </span>
            </button>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void uploadLogo(e.target.files?.[0])}
            />
            {isVerified && (
              <span className="mb-1 ml-auto text-xs bg-[#edf5f0] text-[#0a5c3e] font-bold px-3 py-1 rounded-full">✓ Verified</span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
        <h2 className="font-bold text-[#0f1f3d]">Business Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Business Name</label>
            <input
              value={form.businessName}
              onChange={set('businessName')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Owner Name</label>
            <input
              value={form.contactPerson}
              onChange={set('contactPerson')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Business Category</label>
            <select
              value={form.primaryCategoryId}
              onChange={set('primaryCategoryId')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Business Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={set('description')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Phone</label>
            <input
              value={form.phone}
              onChange={set('phone')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Email</label>
            <input
              value={form.email}
              readOnly
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-600"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">City</label>
            <select
              value={form.location}
              onChange={set('location')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            >
              <option value="">Select city</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Experience</label>
            <select
              value={form.experienceYears}
              onChange={set('experienceYears')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            >
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Website</label>
            <input
              value={form.website}
              onChange={set('website')}
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            />
          </div>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={() => void save()}
          disabled={loading}
          className="eh-btn-provider hover:brightness-110 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors disabled:opacity-60"
        >
          Save Changes
        </button>
      </div>

      {!isVerified && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h2 className="font-bold text-[#0f1f3d]">Business verification</h2>
          <p className="text-sm text-slate-500">Submit registration documents for admin review.</p>
          <ImageFilePicker files={verifyFiles} onFilesChange={setVerifyFiles} multiple buttonLabel="Choose documents" />
          <button
            type="button"
            disabled={verifyBusy || verifyFiles.length === 0}
            onClick={() => void submitVerification()}
            className="text-sm font-bold eh-btn-provider text-white px-5 py-2.5 rounded-xl disabled:opacity-50"
          >
            Submit for verification
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Portfolio</h2>
          </div>
          {portfolio.length === 0 ? (
            <p className="text-sm text-slate-500">No portfolio items yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {portfolio.slice(0, 6).map((item) => (
                <img
                  key={item.id}
                  src={apiAssetUrl(item.imageUrl)}
                  alt={item.title}
                  className="w-full h-28 object-cover rounded-xl"
                />
              ))}
            </div>
          )}
        </section>
        <section className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-[#0f1f3d]">Services</h2>
            <Link to="/seller/services" className="text-xs font-bold text-[#0a5c3e]">
              Manage Services
            </Link>
          </div>
          {services.length === 0 ? (
            <p className="text-sm text-slate-500">No services listed yet.</p>
          ) : (
            services.slice(0, 5).map((service) => (
              <div key={service.id} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                <span className="text-sm font-semibold text-slate-700">{service.title}</span>
                <span className="text-xs text-[#0a5c3e] font-bold">{service.status === 'APPROVED' ? 'Active' : service.status}</span>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}