import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../auth/AuthProvider';
import { categoryApi, sellerApi } from '../../api/client';
import { filterAvailableServiceCategories } from '../../constants/serviceCategories';
import ImageFilePicker from '../../components/ImageFilePicker';
import EventHubLogo from '../../components/EventHubLogo';

const EXPERIENCE_TO_YEARS: Record<string, number> = {
  'Less than 1 year': 0,
  '1–2 years': 2,
  '3–5 years': 5,
  '5–10 years': 8,
  '10+ years': 10,
};

const STEPS = ['Business Info', 'Location & Services', 'Description', 'Verification'];

export default function ProviderSignup() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [form, setForm] = useState({
    businessName: '',
    name: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    address: '',
    categoryId: '',
    experience: '3–5 years',
    description: '',
    website: '',
  });

  useEffect(() => {
    categoryApi
      .list()
      .then((items) => setCategories(filterAvailableServiceCategories(items)))
      .catch(() => setCategories([]));
  }, []);
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [verificationFiles, setVerificationFiles] = useState<File[]>([]);

  const submit = async () => {
    setError('');
    if ((form.name.trim() || form.businessName.trim()).length < 2) { setError('Please enter your name or business name (at least 2 characters).'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setError('Please enter a valid email address.'); return; }
    if (form.password.length < 10) { setError('Password must be at least 10 characters long.'); setStep(0); return; }
    if (new TextEncoder().encode(form.password).length > 72) { setError('Password must be no more than 72 bytes.'); setStep(0); return; }
    setBusy(true);
    try {
      const displayName = form.name.trim() || form.businessName.trim();
      await register({
        name: displayName,
        email: form.email,
        password: form.password,
        role: 'seller',
        phone: form.phone || undefined,
        city: form.city || undefined,
        businessName: form.businessName.trim() || displayName,
        contactPerson: form.name.trim() || undefined,
        description: form.description || undefined,
        website: form.website || undefined,
        experienceYears: EXPERIENCE_TO_YEARS[form.experience],
        primaryCategoryId: form.categoryId ? Number(form.categoryId) : undefined,
      });

      if (verificationFiles.length > 0) {
        let primaryUrl: string | undefined;
        for (let i = 0; i < verificationFiles.length; i += 1) {
          const uploaded = await sellerApi.uploadVerificationDocument(verificationFiles[i]);
          if (i === 0) primaryUrl = uploaded.url;
        }
        await sellerApi.submitVerification({
          documentType: 'BUSINESS_REGISTRATION',
          documentUrl: primaryUrl,
          note:
            verificationFiles.length > 1
              ? `Signup upload: ${verificationFiles.length} file(s) submitted; primary document attached.`
              : undefined,
        });
      }

      setDone(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Registration failed.'); }
    finally { setBusy(false); }
  };

  if (done) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-10 text-center shadow-xl max-w-md w-full">
        <div className="w-16 h-16 bg-[#edf5f0] rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">🏢</div>
        <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-2">Business Account Created!</h2>
        <p className="text-slate-500 text-sm mb-6">An administrator will review your business account shortly. You can complete your profile while you wait.</p>
        <button onClick={() => nav('/seller')} className="w-full bg-[#0a5c3e] text-white font-bold py-3 rounded-xl hover:bg-[#084f34] transition-colors">Complete Business Profile →</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex flex-col items-center justify-center px-4 py-12">
      <Link to="/" className="mb-8" aria-label="EventHub home">
        <EventHubLogo iconClass="w-14 h-14" />
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-[#ebe6de] w-full max-w-lg p-8">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d] mb-1">Create Provider Account</h1>
        <p className="text-slate-500 text-sm mb-6">Step {step + 1} of {STEPS.length}</p>

        <div className="flex items-center gap-1 mb-8">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${i < step ? 'bg-[#0a5c3e] text-white' : i === step ? 'bg-[#0a5c3e] text-white' : 'bg-slate-100 text-slate-400'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-[#0a5c3e]' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Business Name</label><input value={form.businessName} onChange={set('businessName')} placeholder="Lens & Light Studio" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Contact Person</label><input value={form.name} onChange={set('name')} placeholder="Muhammad Ali" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Email</label><input type="email" value={form.email} onChange={set('email')} placeholder="info@lenslightstudio.pk" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Phone</label><input value={form.phone} onChange={set('phone')} placeholder="+92 321 1234567" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Password</label><input type="password" minLength={10} maxLength={72} autoComplete="new-password" value={form.password} onChange={set('password')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">City</label>
              <select value={form.city} onChange={set('city')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]">
                <option value="">Select city</option>
                {['Lahore', 'Karachi', 'Islamabad', 'Peshawar', 'Quetta'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Address</label><input value={form.address} onChange={set('address')} placeholder="123 Main Street, Gulberg" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Primary Category</label>
              <select value={form.categoryId} onChange={set('categoryId')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]">
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Business Description</label><textarea rows={4} value={form.description} onChange={set('description')} placeholder="Tell clients about your business, expertise, and what makes you unique..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none" /></div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Years of Experience</label>
              <select value={form.experience} onChange={set('experience')} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]">
                {Object.keys(EXPERIENCE_TO_YEARS).map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Website / Social Links <span className="text-slate-400 font-normal">(optional)</span></label><input value={form.website} onChange={set('website')} placeholder="https://www.yourwebsite.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]" /></div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-slate-500 text-sm">Upload documents to get your business verified. Verified providers get more visibility and trust badges.</p>
            <ImageFilePicker
              multiple
              files={verificationFiles}
              onFilesChange={setVerificationFiles}
              hint="Photos of CNIC, business registration, etc. (JPG, PNG, WebP)"
              buttonLabel="Choose files"
            />
            <p className="text-xs text-slate-400">Optional — you can skip and submit documents later from the admin verification flow after login.</p>
          </div>
        )}

        {error && <p role="alert" className="text-sm text-red-600 mt-4">{error}</p>}
        <div className="flex gap-3 mt-8">
          {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="flex-1 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 text-sm transition-colors">← Back</button>}
          <button onClick={() => step < STEPS.length - 1 ? setStep((s) => s + 1) : void submit()} disabled={busy} className="flex-1 bg-[#0a5c3e] hover:bg-[#084f34] text-white font-bold py-3 rounded-xl text-sm transition-colors">
            {step < STEPS.length - 1 ? 'Continue →' : 'Create Business Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
