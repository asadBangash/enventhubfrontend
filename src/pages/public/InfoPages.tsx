import { Link } from 'react-router';

const CONTENT: Record<string, { eyebrow: string; title: string; intro: string; sections: { title: string; body: string }[] }> = {
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    intro: 'We protect your data and explain clearly how it is used across EventHub.',
    sections: ['Introduction', 'Information We Collect', 'How We Use Information', 'Data Protection', 'User Rights', 'Cookies', 'Contact Information'].map((title) => ({
      title,
      body: 'EventHub only collects information needed to operate bookings, payments, support, and marketplace safety. We apply appropriate safeguards and give you meaningful control over your information.',
    })),
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    intro: 'The rules that keep EventHub safe, fair, and dependable for every participant.',
    sections: ['Introduction', 'User Accounts', 'Event Organizers', 'Service Providers', 'Bookings', 'Payments', 'Cancellations', 'Reviews', 'Prohibited Activities', 'Platform Responsibilities', 'Account Termination', 'Contact'].map((title) => ({
      title,
      body: 'By using EventHub, users agree to provide accurate information, communicate responsibly, honor confirmed commitments, and follow marketplace and payment policies.',
    })),
  },
  about: {
    eyebrow: 'About EventHub',
    title: 'Better events start with trusted people',
    intro: 'We bring organizers and verified event professionals together in one transparent marketplace.',
    sections: [
      { title: 'Our mission', body: 'Make professional event planning accessible, reliable, and stress-free across Pakistan.' },
      { title: 'Why EventHub', body: 'Compare services, request tailored quotes, book securely, and manage every event from one workspace.' },
      { title: 'Built on trust', body: 'Provider verification, genuine reviews, clear pricing, and protected workflows help every event run confidently.' },
    ],
  },
};

export function InfoPage({ type }: { type: keyof typeof CONTENT }) {
  const content = CONTENT[type];
  return (
    <div className="bg-[#f7f5f0] min-h-screen">
      <section className="relative overflow-hidden bg-[#102c2a] py-16 sm:py-20 text-center">
        <div className="absolute right-0 top-0 size-96 rounded-full bg-[#c89445]/12 blur-3xl pointer-events-none" aria-hidden />
        <div className="absolute left-1/4 bottom-0 size-80 rounded-full bg-[#9ee8d7]/8 blur-3xl pointer-events-none" aria-hidden />
        <div className="eh-page relative">
          <p className="text-[#e0b66f] text-xs font-bold uppercase tracking-widest mb-3">{content.eyebrow}</p>
          <h1 className="text-4xl sm:text-4xl font-extrabold text-white mb-4">{content.title}</h1>
          <p className="text-[#c9ddd9]/90 max-w-2xl mx-auto px-4">{content.intro}</p>
        </div>
      </section>
      <div className="eh-page py-14 space-y-5">
        {content.sections.map((section) => (
          <section key={section.title} className="bg-white border border-[#ebe6de] rounded-2xl p-6 shadow-sm shadow-[#102c2a]/5">
            <h2 className="text-lg font-extrabold text-[#0f1f3d] mb-2">{section.title}</h2>
            <p className="text-[#64748b] leading-7 text-sm">{section.body}</p>
          </section>
        ))}
        <div className="text-center pt-4">
          <Link to="/contact" className="text-[#a56f27] font-bold text-sm hover:underline">
            Questions? Contact our team →
          </Link>
        </div>
      </div>
    </div>
  );
}