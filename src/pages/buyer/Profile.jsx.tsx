import { useEffect, useRef, useState } from 'react';
import { api, bookingApi, eventApi, userApi } from '../../api/client';
import { Link } from 'react-router';

export default function BuyerProfile() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', city: '', avatarUrl: '', organizationName: '' });
  const [stats, setStats] = useState([['Events', '0'], ['Bookings', '0'], ['Reviews', '—']]);
  const [recentBooking, setRecentBooking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void userApi
      .profile()
      .then((user) =>
        setProfile({
          name: user.name,
          email: user.email,
          phone: user.buyerProfile?.phone || '',
          city: user.buyerProfile?.city || '',
          avatarUrl: user.buyerProfile?.avatarUrl || '',
          organizationName: user.buyerProfile?.organizationName || '',
        }),
      )
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load profile.'));
    void eventApi
      .list()
      .then((page) => setStats((current) => [['Events', String(page.items.length)], current[1], current[2]]))
      .catch(() => undefined);
    void bookingApi
      .list()
      .then((page) => {
        setStats((current) => [current[0], ['Bookings', String(page.items.length)], current[2]]);
        const first = page.items[0];
        if (first) setRecentBooking(`${first.listing?.title || 'Booking'} · ${first.status}`);
      })
      .catch(() => undefined);
  }, []);

  const save = async () => {
    setError('');
    try {
      const updated = await userApi.updateProfile({
        name: profile.name,
        phone: profile.phone || null,
        city: profile.city || null,
        organizationName: profile.organizationName || null,
      });
      setProfile((current) => ({
        ...current,
        name: updated.name,
        phone: updated.buyerProfile?.phone || '',
        city: updated.buyerProfile?.city || '',
      }));
      setSaved(true);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    }
  };

  const uploadAvatar = async (file?: File) => {
    if (!file) return;
    const data = new FormData();
    data.set('file', file);
    try {
      const uploaded = await api.upload<{ url: string }>('/uploads', data);
      const updated = await userApi.updateProfile({ avatarUrl: uploaded.url });
      setProfile((current) => ({ ...current, avatarUrl: updated.buyerProfile?.avatarUrl || uploaded.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload image.');
    }
  };

  const locationLabel = [profile.city, profile.organizationName].filter(Boolean).join(' · ') || 'Event Organizer';

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Your organizer identity and account activity.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/forgot-password" className="border border-slate-200 bg-white px-4 py-2 rounded-xl text-sm font-bold">
            Change Password
          </Link>
          <button type="button" onClick={() => (editing ? void save() : setEditing(true))} className="bg-[#c89445] text-white px-4 py-2 rounded-xl text-sm font-bold">
            {editing ? 'Save Profile' : 'Edit Profile'}
          </button>
        </div>
      </div>
      <div className="grid lg:grid-cols-[.7fr_1.3fr] gap-6">
        <aside className="bg-white rounded-2xl border border-slate-100 p-6 text-center">
          <img
            src={profile.avatarUrl || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop'}
            alt={profile.name || 'Organizer'}
            className="size-28 rounded-2xl object-cover mx-auto mb-4"
          />
          <h2 className="font-extrabold text-[#0f1f3d] text-xl">{profile.name || 'Organizer'}</h2>
          <p className="text-sm text-slate-500 mt-1">{locationLabel}</p>
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => void uploadAvatar(e.target.files?.[0])} />
          <button type="button" onClick={() => fileInput.current?.click()} className="mt-5 text-[#c89445] border border-blue-100 px-4 py-2 rounded-xl text-xs font-bold">
            Upload Profile Picture
          </button>
          <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-slate-100">
            {stats.map(([label, value]) => (
              <div key={label}>
                <div className="font-extrabold text-[#0f1f3d]">{value}</div>
                <div className="text-xs text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </aside>
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d] mb-5">Account information</h2>
          {error && (
            <p role="alert" className="text-sm text-red-600 mb-3">
              {error}
            </p>
          )}
          {saved && (
            <p role="status" className="text-sm text-emerald-600 mb-3">
              Changes saved
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full name" value={profile.name} disabled={!editing} onChange={(v) => setProfile((c) => ({ ...c, name: v }))} />
            <Field label="Email" value={profile.email} disabled />
            <Field label="Phone" value={profile.phone} disabled={!editing} onChange={(v) => setProfile((c) => ({ ...c, phone: v }))} />
            <Field label="City" value={profile.city} disabled={!editing} onChange={(v) => setProfile((c) => ({ ...c, city: v }))} />
            <Field
              label="Organization"
              value={profile.organizationName}
              disabled={!editing}
              onChange={(v) => setProfile((c) => ({ ...c, organizationName: v }))}
              className="sm:col-span-2"
            />
          </div>
          <div className="mt-6 rounded-xl bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm text-[#0f1f3d]">Recent booking</p>
              <p className="text-xs text-slate-500 mt-1">{recentBooking || 'No bookings yet'}</p>
            </div>
            <Link to="/buyer/bookings" className="text-xs font-bold text-[#c89445]">
              View bookings →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  disabled,
  onChange,
  className = '',
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange?: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="block text-xs font-bold text-slate-500 mb-1.5">{label}</span>
      <input
        disabled={disabled}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50"
      />
    </label>
  );
}