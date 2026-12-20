import { useEffect, useRef, useState } from 'react';
import { apiAssetUrl, sellerApi, userApi } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';

export default function SellerAccountSettings() {
  const { refresh } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const avatarRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void sellerApi
      .profile()
      .then((p) => {
        setName(p.contactPerson || '');
        setPhone(p.phone || '');
        setEmail(p.email || '');
        setLogoUrl(p.logoUrl ?? null);
      })
      .catch(() => undefined);
    void userApi
      .profile()
      .then((u) => setAvatarUrl(u.avatarUrl || null))
      .catch(() => undefined);
  }, []);

  const uploadAvatar = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      const res = await sellerApi.uploadAvatar(file);
      setAvatarUrl(res.avatarUrl);
      await refresh();
      setNotice('Profile photo updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload photo.');
    }
  };

  const uploadLogo = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      const res = await sellerApi.uploadLogo(file);
      setLogoUrl(res.logoUrl);
      setNotice('Business logo updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload logo.');
    }
  };

  const saveAccount = async () => {
    setError('');
    try {
      await userApi.updateProfile({ name: name.trim() || undefined, phone: phone.trim() || null });
      await sellerApi.updateProfile({ contactPerson: name.trim() || undefined, phone: phone.trim() || undefined });
      setNotice('Account details saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    }
  };

  const avatarSrc = avatarUrl ? apiAssetUrl(avatarUrl) : null;
  const logoSrc = logoUrl ? apiAssetUrl(logoUrl) : null;

  return (
    <section className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6">
      <h2 className="font-extrabold text-[#0f1f3d]">Account &amp; photos</h2>
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold text-slate-500 mb-3">Profile photo</p>
          <motionAvatar
            src={avatarSrc}
            fallback={name.charAt(0) || '?'}
            onClick={() => avatarRef.current?.click()}
          />
          <input ref={avatarRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void uploadAvatar(e.target.files?.[0])} />
          <button type="button" onClick={() => avatarRef.current?.click()} className="mt-3 text-sm font-bold text-[#0a5c3e] hover:underline">
            Upload profile photo
          </button>
        </div>
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold text-slate-500 mb-3">Business logo</p>
          <motionAvatar
            src={logoSrc}
            fallback="Logo"
            onClick={() => logoRef.current?.click()}
          />
          <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void uploadLogo(e.target.files?.[0])} />
          <button type="button" onClick={() => logoRef.current?.click()} className="mt-3 text-sm font-bold text-[#0a5c3e] hover:underline">
            Upload business logo
          </button>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm">
          <span className="text-xs font-bold text-slate-500">Display name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-bold text-slate-500">Phone</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5" />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-xs font-bold text-slate-500">Email</span>
          <input value={email} readOnly className="mt-1 w-full border rounded-xl px-3 py-2.5 bg-slate-50 text-slate-600" />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {notice && <p className="text-sm text-emerald-600">{notice}</p>}
      <button type="button" onClick={() => void saveAccount()} className="eh-btn-provider text-white font-bold px-5 py-2.5 rounded-xl text-sm">
        Save account
      </button>
    </section>
  );
}

function motionAvatar({ src, fallback, onClick }: { src: string | null; fallback: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="size-28 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center mx-auto sm:mx-0 hover:border-[#c89445]/50"
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <span className="text-sm font-bold text-slate-400 px-2">{fallback}</span>}
    </button>
  );
}