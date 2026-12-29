import { useState } from 'react';

export default function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="bg-[#f7f5f0] min-h-screen py-12 sm:py-16">
      <div className="eh-page grid lg:grid-cols-[0.85fr_1.15fr] gap-8 items-start">
        <div className="relative overflow-hidden eh-gradient-hero rounded-3xl p-8 sm:p-9 text-white border border-[#c89445]/20 shadow-[0_24px_48px_-20px_rgb(8_27_26_/35%)]">
          <div className="absolute inset-0 bg-[#c89445]/8 pointer-events-none" aria-hidden />
          <div className="relative">
            <p className="text-[#efd39f] font-bold text-xs uppercase tracking-widest mb-3">Contact us</p>
            <h1 className="text-3xl font-extrabold mb-4">We are here to help</h1>
            <p className="text-[#c9ddd9] text-sm leading-7 mb-8">
              Talk to our marketplace support team about your account, booking, payment, or provider profile.
            </p>
            <div className="space-y-5 text-sm">
              <p>
                <span className="block text-[#e0b66f] text-xs font-semibold mb-1">Email</span>
                <a href="mailto:support@ayelectronicss.com" className="hover:text-white transition-colors">
                  support@ayelectronicss.com
                </a>
              </p>
              <p>
                <span className="block text-[#e0b66f] text-xs font-semibold mb-1">Phone</span>
                <a href="tel:+923001234567" className="hover:text-white transition-colors">
                  +92 300 123 4567
                </a>
              </p>
              <p>
                <span className="block text-[#e0b66f] text-xs font-semibold mb-1">Location</span>
                Lahore, Pakistan
              </p>
              <p>
                <span className="block text-[#e0b66f] text-xs font-semibold mb-1">Support hours</span>
                Monday–Saturday, 9am–7pm
              </p>
            </div>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="bg-white border border-[#ebe6de] rounded-3xl p-8 shadow-sm shadow-[#102c2a]/5"
        >
          <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-6">Send a message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {['Name', 'Email', 'Phone', 'Subject'].map((field) => (
              <label key={field}>
                <span className="block text-xs font-bold text-[#64748b] mb-1.5">{field}</span>
                <input
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#ebe6de] bg-[#faf8f5] text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] focus:bg-white"
                />
              </label>
            ))}
            <label className="sm:col-span-2">
              <span className="block text-xs font-bold text-[#64748b] mb-1.5">Message</span>
              <textarea
                required
                rows={6}
                className="w-full px-4 py-3 rounded-xl border border-[#ebe6de] bg-[#faf8f5] text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] focus:bg-white resize-none"
              />
            </label>
          </div>
          <button type="submit" className="mt-5 eh-btn-primary px-6 py-3 text-sm">
            {sent ? 'Message Sent' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}