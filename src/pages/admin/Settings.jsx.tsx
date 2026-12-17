import { Link } from 'react-router';

export default function AdminSettings() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Platform settings</h1>
      <p className="text-sm text-slate-500">Superadmin controls for payments, commissions, and platform behaviour.</p>

      <motionCard
        title="Payment gateways"
        desc="Enable JazzCash, EasyPaisa, Stripe, and demo/test payments. Credentials are stored securely on the server (masked when viewing)."
        href="/admin/payment-settings"
        cta="Configure gateways"
      />
      <motionCard
        title="Commission rates"
        desc="Set default platform commission and view recorded commission from completed bookings."
        href="/admin/commissions"
        cta="Open commissions"
      />
      <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 text-xs text-slate-500">
        General branding, notifications, and moderation settings can be added here in a future release. Payment and commission
        settings are fully wired to the API.
      </div>
    </div>
  );
}

function motionCard({ title, desc, href, cta }: { title: string; desc: string; href: string; cta: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 className="font-bold text-[#0f1f3d]">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{desc}</p>
      </div>
      <Link to={href} className="text-sm font-bold bg-[#0f1f3d] text-white px-5 py-2.5 rounded-xl whitespace-nowrap text-center">
        {cta}
      </Link>
    </div>
  );
}