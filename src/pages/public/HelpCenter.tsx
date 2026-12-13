import { Link } from 'react-router';

const TOPICS = ['Account Help', 'Booking Help', 'Payment Help', 'Service Provider Help'];
const FAQS = ['How do I request a quote?', 'Are providers verified?', 'How are payments protected?', 'Can I cancel a booking?'];

export default function HelpCenter() {
  return (
    <div className="bg-[#f7f5f0] min-h-screen">
      <section className="relative overflow-hidden bg-[#102c2a] py-16 sm:py-20 text-center px-4">
        <div className="absolute right-0 top-0 size-96 rounded-full bg-[#c89445]/12 blur-3xl pointer-events-none" aria-hidden />
        <div className="relative max-w-3xl mx-auto">
          <p className="text-[#e0b66f] text-xs font-bold uppercase tracking-widest mb-3">Support</p>
          <h1 className="text-4xl font-extrabold text-white mb-6">How can we help?</h1>
          <div className="bg-white rounded-2xl p-2 flex shadow-lg shadow-black/20">
            <input placeholder="Search help articles..." className="flex-1 px-4 py-3 text-sm focus:outline-none rounded-xl" />
            <button type="button" className="eh-btn-primary font-bold px-6 rounded-xl text-sm shrink-0">
              Search
            </button>
          </div>
        </div>
      </section>
      <div className="eh-page py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {TOPICS.map((topic, i) => (
            <div key={topic} className="bg-white border border-[#ebe6de] rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="size-10 rounded-xl bg-[#c89445]/15 text-[#a56f27] flex items-center justify-center font-extrabold mb-4">
                0{i + 1}
              </div>
              <h2 className="font-extrabold text-[#0f1f3d]">{topic}</h2>
              <p className="text-xs text-[#64748b] mt-2">Guides and answers for common questions.</p>
            </div>
          ))}
        </div>
        <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-5">Frequently asked questions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {FAQS.map((faq) => (
            <details key={faq} className="bg-white rounded-2xl border border-[#ebe6de] p-5">
              <summary className="font-bold text-sm text-[#0f1f3d] cursor-pointer">{faq}</summary>
              <p className="text-sm text-[#64748b] mt-3 leading-6">
                Our support team and marketplace tools are designed to make this simple. Follow the guided steps in your dashboard or contact us for personal help.
              </p>
            </details>
          ))}
        </div>
        <div className="mt-12 bg-white border border-[#ebe6de] rounded-2xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-extrabold text-[#0f1f3d]">Still need help?</h2>
            <p className="text-sm text-[#64748b] mt-1">Our support specialists are ready to assist.</p>
          </div>
          <Link to="/contact" className="eh-btn-primary font-bold px-5 py-3 rounded-xl text-sm text-center">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}