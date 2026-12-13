import { Link, useNavigate } from 'react-router';
import EventHubLogo from '../../components/EventHubLogo';

export default function SignupRole() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-[#f7f5f0] flex flex-col items-center justify-center px-4 py-12">
      <Link to="/" className="mb-10" aria-label="EventHub home">
        <EventHubLogo iconClass="w-14 h-14" />
      </Link>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-[#0f1f3d] mb-2">How will you use EventHub?</h1>
        <p className="text-[#64748b]">Choose your role to get started. You can always switch later.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 w-full max-w-2xl">
        <button
          type="button"
          onClick={() => nav('/signup/organizer')}
          className="bg-white border-2 border-[#ebe6de] hover:border-[#c89445] rounded-2xl p-8 text-left group transition-all hover:shadow-lg"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#f7f5f0] group-hover:bg-[#c89445]/10 flex items-center justify-center text-3xl mb-5 transition-colors">
            🎪
          </div>
          <h2 className="text-xl font-extrabold text-[#0f1f3d] mb-2">Event Organizer</h2>
          <p className="text-[#64748b] text-sm mb-6 leading-relaxed">
            Create events, find service providers, compare quotes, and manage your bookings all in one place.
          </p>
          <span className="inline-flex items-center gap-2 eh-btn-primary text-sm font-bold px-5 py-2.5 rounded-xl">
            Continue as Organizer →
          </span>
        </button>

        <button
          type="button"
          onClick={() => nav('/signup/provider')}
          className="bg-white border-2 border-[#ebe6de] hover:border-[#0a5c3e] rounded-2xl p-8 text-left group transition-all hover:shadow-lg"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#edf5f0] group-hover:bg-[#0a5c3e]/10 flex items-center justify-center text-3xl mb-5 transition-colors">
            🏢
          </div>
          <h2 className="text-xl font-extrabold text-[#0f1f3d] mb-2">Service Provider</h2>
          <p className="text-[#64748b] text-sm mb-6 leading-relaxed">
            Offer your services to event organizers, showcase your portfolio, receive bookings, and grow your business.
          </p>
          <span className="inline-flex items-center gap-2 eh-btn-provider text-sm font-bold px-5 py-2.5 rounded-xl">
            Continue as Provider →
          </span>
        </button>
      </div>

      <p className="text-center text-sm text-[#64748b] mt-8">
        Already have an account?{' '}
        <Link to="/login" className="text-[#a56f27] font-semibold hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}