import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import EventHubLogo from '../components/EventHubLogo';
import Icon, { type IconName } from '../components/Icon';
import { useAuth } from '../auth/AuthProvider';
import { useSellerBranding } from '../hooks/useSellerBranding';
import { sellerApi } from '../api/client';

const SIDEBAR_LINKS: { label: string; href: string; icon: IconName }[] = [
  { label: 'Dashboard', href: '/seller', icon: 'dashboard' },
  { label: 'Business Profile', href: '/seller/profile', icon: 'building' },
  { label: 'Services', href: '/seller/services', icon: 'package' },
  { label: 'Customer Requests', href: '/seller/requests', icon: 'inbox' },
  { label: 'Quotations', href: '/seller/quotations', icon: 'document' },
  { label: 'Bookings', href: '/seller/bookings', icon: 'booking' },
  { label: 'Messages', href: '/seller/messages', icon: 'message' },
  { label: 'Earnings', href: '/seller/earnings', icon: 'wallet' },
  { label: 'Analytics', href: '/seller/analytics', icon: 'chart' },
  { label: 'Notifications', href: '/seller/notifications', icon: 'bell' },
  { label: 'Settings', href: '/seller/settings', icon: 'settings' },
];

export default function SellerLayout() {
  const loc = useLocation();
  const nav = useNavigate();
  const { logout, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      nav('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };
  const { businessName, initial } = useSellerBranding();
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);

  useEffect(() => {
    sellerApi
      .profile()
      .then((p) => setVerificationStatus(p.verificationStatus ?? null))
      .catch(() => setVerificationStatus(null));
  }, []);

  const active = (href: string) =>
    href === '/seller' ? loc.pathname === '/seller' : loc.pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex">
      <aside
        className={`eh-provider-sidebar fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center gap-2 px-5 py-5 border-b border-white/10">
          <Link to="/seller" className="min-w-0 flex-1">
            <EventHubLogo iconClass="h-14 w-14" />
          </Link>
          <button type="button" className="ml-auto lg:hidden text-white/60 hover:text-white" onClick={() => setSidebarOpen(false)}>
            ✕
          </button>
        </div>

        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full eh-gradient-primary flex items-center justify-center text-white font-bold text-sm">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-bold truncate">{businessName || 'Your business'}</div>
              <div className="text-[#e0b66f] text-xs">Service Provider</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {SIDEBAR_LINKS.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-sm font-medium transition-colors ${
                active(l.href) ? 'eh-provider-nav-active' : 'text-[#c9ddd9] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon name={l.icon} className="size-4.5 shrink-0" />
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => nav('/')}
            className="flex items-center gap-2 text-[#e0b66f] hover:text-white text-sm font-medium transition-colors w-full"
          >
            <Icon name="location" className="size-4" /> Back to Website
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            className="flex items-center gap-2 text-red-300 hover:text-red-200 text-sm font-medium transition-colors w-full disabled:opacity-50"
          >
            <Icon name="logout" className="size-4" /> {loggingOut ? 'Signing out…' : 'Logout'}
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="bg-white border-b border-[#ebe6de] px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <button type="button" className="lg:hidden p-1.5 rounded-lg hover:bg-[#f7f5f0]" onClick={() => setSidebarOpen(true)}>
            <div className="w-5 h-0.5 bg-[#0f1f3d] mb-1.5 rounded" />
            <div className="w-5 h-0.5 bg-[#0f1f3d] mb-1.5 rounded" />
            <div className="w-5 h-0.5 bg-[#0f1f3d] rounded" />
          </button>
          <span className="text-[#0f1f3d] font-bold text-sm hidden sm:block">Provider Portal</span>
          <div className="flex items-center gap-3 ml-auto">
            {user?.email && <span className="text-xs text-slate-500 hidden md:block truncate max-w-[12rem]">{user.email}</span>}
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50"
            >
              Logout
            </button>
            <Link
              to="/seller/services/new"
              className="hidden sm:flex items-center gap-1.5 eh-btn-provider text-xs font-bold px-3 py-2 rounded-lg"
            >
              + Add Service
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-8 space-y-4">
          {verificationStatus === 'submitted' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-sm px-4 py-3">
              Your business account is <strong>pending admin approval</strong>. You can update your profile and save service drafts; publishing goes live after approval.
            </div>
          )}
          {verificationStatus === 'rejected' && (
            <div className="rounded-xl border border-red-200 bg-red-50 text-red-900 text-sm px-4 py-3">
              Your business registration was <strong>not approved</strong>. Update your profile or contact support, then reach out to an administrator.
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}