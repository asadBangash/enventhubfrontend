import { Link } from 'react-router';
import type { ReactNode } from 'react';
import SettingsPage from '../../components/SettingsPage';

const ADMIN_GROUPS = [
  { title: 'General Settings', fields: ['Platform Name', 'Logo', 'Email', 'Phone', 'Location'] },
  { title: 'Admin Account', fields: ['Name', 'Email', 'Profile Picture', 'Password'] },
  { title: 'Security', fields: ['Two-Factor Authentication', 'Login Activity', 'Session Management'] },
  { title: 'Notifications', fields: ['New Users', 'New Sellers', 'New Services', 'New Bookings', 'New Reviews'] },
  { title: 'Platform Settings', fields: ['Service Approval', 'Review Moderation', 'User Registration', 'Seller Registration'] },
];

export default function AdminSettings() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Platform settings</h1>
        <p className="text-sm text-slate-500 mt-1">Superadmin controls for payments, commissions, and platform behaviour.</p>
      </header>
      <motionSection title="Integrations" desc="Production-ready modules wired to the API.">
        <SettingsLinkCard
          title="Payment gateways"
          desc="Enable JazzCash, EasyPaisa, and Stripe. Demo mode uses Stripe Checkout with test cards."
          href="/admin/payment-settings"
          cta="Configure gateways"
        />
        <SettingsLinkCard
          title="Commission rates"
          desc="Set default platform commission and view completed booking commissions."
          href="/admin/commissions"
          cta="Open commissions"
        />
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h3 className="font-bold text-[#0f1f3d]">Google sign-in</h3>
          <p className="text-sm text-slate-500 mt-1">
            Add <code className="text-xs bg-slate-100 px-1 rounded">GOOGLE_CLIENT_ID</code> to the backend on Hostinger (OAuth 2.0 Web client). Authorized
            JavaScript origins must include your frontend URL (for example{' '}
            <code className="text-xs bg-slate-100 px-1 rounded">https://eventhubfrontend.ayelectronicss.com</code>). The login page reads the client ID from{' '}
            <code className="text-xs bg-slate-100 px-1 rounded">GET /api/auth/config</code>.
          </p>
        </div>
      </motionSection>

      <SettingsPage title="Platform preferences" groups={ADMIN_GROUPS} accent="blue" />
    </div>
  );
}

function motionSection({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0f1f3d]">{title}</h2>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function SettingsLinkCard({ title, desc, href, cta }: { title: string; desc: string; href: string; cta: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h3 className="font-bold text-[#0f1f3d]">{title}</h3>
        <p className="text-sm text-slate-500 mt-1">{desc}</p>
      </div>
      <Link to={href} className="text-sm font-bold bg-[#0f1f3d] text-white px-5 py-2.5 rounded-xl whitespace-nowrap text-center">
        {cta}
      </Link>
    </div>
  );
}