import SettingsPage from '../../components/SettingsPage';
import PaymentSettingsPanel from '../../components/PaymentSettingsPanel';

export default function SellerSettings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <PaymentSettingsPanel role="seller" />
      <SettingsPage
        title="Provider Settings"
        accent="emerald"
        groups={[
          { title: 'Business Settings', fields: ['Business Information', 'Business Category', 'Location', 'Business Hours'] },
          { title: 'Account', fields: ['Name', 'Email', 'Phone', 'Password'] },
          { title: 'Notifications', fields: ['Booking Notifications', 'Customer Messages', 'Reviews', 'Payment Notifications'] },
        ]}
      />
    </div>
  );
}