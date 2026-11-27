import SettingsPage from '../../components/SettingsPage';
import PaymentSettingsPanel from '../../components/PaymentSettingsPanel';

export default function BuyerSettings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <PaymentSettingsPanel role="buyer" />
      <SettingsPage
        title="Organizer Settings"
        groups={[
          { title: 'Account', fields: ['Name', 'Email', 'Phone', 'Profile Picture'] },
          { title: 'Security', fields: ['Change Password', 'Two-Factor Authentication'] },
          { title: 'Notifications', fields: ['Booking Notifications', 'Messages', 'Reviews', 'Email Notifications'] },
        ]}
      />
    </div>
  );
}