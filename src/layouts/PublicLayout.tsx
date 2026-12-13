import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import EventHubLogo from '../components/EventHubLogo';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-[#ebe6de] shadow-[0_4px_24px_-12px_rgb(16_44_42_/10%)]">
        <div className="eh-page">
          <div className="flex items-center justify-between h-[76px] gap-4">
            <Link to="/" className="shrink-0" aria-label="EventHub home">
              <EventHubLogo showWordmark wordmarkClass="text-[#0f1f3d]" iconClass="w-9 h-9" />
            </Link>

            <div className="hidden lg:flex items-center gap-9">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.label}
                  to={l.href}
                  className="text-[#0f1f3d] hover:text-[#a56f27] text-[15px] font-medium transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className="text-[15px] font-semibold text-[#0f1f3d] hover:text-[#a56f27] px-2 py-2 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="text-[15px] font-semibold text-[#0f1f3d] bg-[#f7f5f0] hover:bg-[#efe9de] border border-[#c89445]/18 px-4 py-2.5 rounded-xl transition-colors"
              >
                Sign Up
              </Link>
              <Link
                to="/signup"
                className="eh-btn-primary text-[15px] px-5 py-2.5 inline-flex items-center justify-center"
              >
                Create Event
              </Link>
            </div>

            <button
              type="button"
              className="md:hidden p-2.5 rounded-xl hover:bg-[#f7f5f0] transition-colors"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              <motionBars open={open} />
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-[#ebe6de] bg-white px-[clamp(1rem,5vw,5rem)] py-5 flex flex-col gap-3">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                to={l.href}
                className="text-[#0f1f3d] font-medium text-[15px] py-2 hover:text-[#a56f27]"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <hr className="border-[#ebe6de] my-1" />
            <Link to="/login" className="text-[15px] font-semibold text-[#0f1f3d] py-1" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link
              to="/signup"
              className="text-[15px] font-semibold text-center bg-[#f7f5f0] text-[#0f1f3d] px-4 py-3 rounded-xl border border-[#c89445]/18"
              onClick={() => setOpen(false)}
            >
              Sign Up
            </Link>
            <Link
              to="/signup"
              className="eh-btn-primary text-[15px] px-4 py-3 text-center"
              onClick={() => setOpen(false)}
            >
              Create Event
            </Link>
          </div>
        )}
      </nav>

      <main className="pt-[76px] flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#102c2a] text-white pt-16 pb-10">
        <div className="eh-page">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-12">
            <div className="col-span-2 lg:col-span-2">
              <EventHubLogo showWordmark wordmarkClass="text-white" iconClass="w-9 h-9" className="mb-4" />
              <p className="text-[#9eb5b0] text-[15px] leading-relaxed max-w-sm">
                Pakistan&apos;s trusted marketplace for event services — plan, compare, and book with confidence.
              </p>
            </div>
            {[
              {
                title: 'Platform',
                links: [
                  { label: 'How It Works', href: '/#how-it-works' },
                  { label: 'About Us', href: '/about' },
                  { label: 'Services', href: '/services' },
                ],
              },
              {
                title: 'Services',
                links: [
                  { label: 'Photography', href: '/services?category=photography' },
                  { label: 'Catering', href: '/services?category=catering' },
                  { label: 'Decoration', href: '/services?category=decoration' },
                  { label: 'Sound & AV', href: '/services?category=music' },
                ],
              },
              {
                title: 'Support',
                links: [
                  { label: 'Help Center', href: '/help' },
                  { label: 'Contact Us', href: '/contact' },
                  { label: 'Privacy Policy', href: '/privacy' },
                  { label: 'Terms & Conditions', href: '/terms' },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-bold text-sm text-white mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.href} className="text-[#9eb5b0] hover:text-[#e0b66f] text-sm transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[#7a9490] text-xs">© 2024 EventHub. All rights reserved.</p>
            <p className="text-[#7a9490] text-xs">Built for events across Pakistan</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function motionBars({ open }: { open: boolean }) {
  return (
    <div className="w-5 h-4 flex flex-col justify-between" aria-hidden>
      <span className={`h-0.5 bg-[#0f1f3d] rounded transition-transform ${open ? 'rotate-45 translate-y-[7px]' : ''}`} />
      <span className={`h-0.5 bg-[#0f1f3d] rounded ${open ? 'opacity-0' : ''}`} />
      <span className={`h-0.5 bg-[#0f1f3d] rounded transition-transform ${open ? '-rotate-45 -translate-y-[7px]' : ''}`} />
    </div>
  );
}