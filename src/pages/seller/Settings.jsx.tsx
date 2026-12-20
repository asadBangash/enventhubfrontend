import { Link } from 'react-router';
import PaymentSettingsPanel from '../../components/PaymentSettingsPanel';
import SellerAccountSettings from './SellerAccountSettings';

export default function SellerSettings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <header>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Provider settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Photos, payouts, and account details. Business fields live on{' '}
          <Link to="/seller/profile" className="font-bold text-[#0a5c3e] hover:underline">
            Business profile
          </Link>
          .
        </p>
      </header>
      <SellerAccountSettings />
      <PaymentSettingsPanel role="seller" />
    </div>
  );
}