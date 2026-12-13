import { Link } from 'react-router';
import Icon from '../../components/Icon';

const STEPS = [
  {
    step: '01',
    icon: 'calendar' as const,
    title: 'Create Your Event',
    desc: 'Tell us about your event — type, date, location, budget, and the services you need. Your event workspace keeps everything organized in one place.',
  },
  {
    step: '02',
    icon: 'search' as const,
    title: 'Find Providers',
    desc: 'Browse verified photographers, caterers, decorators, and more. Filter by city, category, ratings, and budget to shortlist providers that fit your event.',
  },
  {
    step: '03',
    icon: 'clipboard' as const,
    title: 'Request Quotes',
    desc: 'Send quote requests to one or more providers. Compare responses, packages, and timelines side by side before you commit.',
  },
  {
    step: '04',
    icon: 'card' as const,
    title: 'Book & Pay Securely',
    desc: 'Accept the quote that works for you, confirm the booking, and pay safely through EventHub when your event is complete.',
  },
];

const HIGHLIGHTS = [
  { title: 'Verified professionals', body: 'Providers go through verification so you can book with confidence.' },
  { title: 'Transparent quotes', body: 'No guesswork — compare real offers tailored to your event details.' },
  { title: 'One workspace', body: 'Messages, requests, bookings, and payments stay linked to your event.' },
];

export default function HowItWorks() {
  return (
    <div className="bg-[#f7f5f0] min-h-screen">
      <section className="relative overflow-hidden bg-[#102c2a] py-16 sm:py-20 text-center">
        <div className="absolute right-0 top-0 size-96 rounded-full bg-[#c89445]/12 blur-3xl pointer-events-none" />
        <div className="absolute left-1/4 bottom-0 size-80 rounded-full bg-[#9ee8d7]/8 blur-3xl pointer-events-none" />
        <div className="eh-page relative">
          <p className="text-[#e0b66f] text-xs font-bold uppercase tracking-[0.14em] mb-3">Simple process</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">How EventHub Works</h1>
          <p className="text-[#c9ddd9] text-base sm:text-lg max-w-2xl mx-auto font-medium">
            From your first idea to a confirmed booking — four clear steps designed for organizers and providers across Pakistan.
          </p>
        </div>
      </section>

      <section className="eh-page py-14 sm:py-16">
        <div className="grid sm:grid-cols-2 gap-6 lg:gap-8">
          {STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-white rounded-2xl border border-[#ebe6de] p-6 sm:p-7 shadow-sm shadow-[#102c2a]/5"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#c89445]/15 border border-[#e0b66f]/35 flex items-center justify-center shrink-0">
                  <Icon name={item.icon} className="size-5 text-[#a56f27]" />
                </div>
                <div>
                  <p className="text-[#a56f27] text-xs font-bold uppercase tracking-wider mb-1">Step {item.step}</p>
                  <h2 className="text-xl font-bold text-[#0f1f3d] mb-2">{item.title}</h2>
                  <p className="text-[#64748b] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="eh-page pb-14 sm:pb-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0f1f3d] text-center mb-8">Why organizers choose EventHub</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {HIGHLIGHTS.map((h) => (
            <div key={h.title} className="bg-white rounded-2xl border border-[#ebe6de] p-6 text-center">
              <h3 className="font-bold text-[#0f1f3d] mb-2">{h.title}</h3>
              <p className="text-sm text-[#64748b] leading-relaxed">{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="eh-page pb-16 sm:pb-20">
        <div className="eh-gradient-hero rounded-3xl px-6 sm:px-10 py-12 text-center border border-[#c89445]/25 shadow-[0_28px_64px_-24px_rgb(8_27_26_/45%)]">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Ready to plan your event?</h2>
          <p className="text-[#c9ddd9] text-sm sm:text-base mb-8 max-w-lg mx-auto">
            Create your free account, set up your event, and start receiving quotes from trusted providers.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/signup" className="eh-btn-primary inline-flex items-center justify-center px-8 py-3.5 text-sm">
              Create Your Event — Free
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/18 text-white font-semibold px-8 py-3.5 rounded-xl text-sm border border-white/25"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}