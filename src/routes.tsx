import { createBrowserRouter } from 'react-router';
import PublicLayout from './layouts/PublicLayout';
import { lazyPage } from './lazyRoute';

import Home from './pages/public/Home';
import PublicServices from './pages/public/Services';
import Contact from './pages/public/Contact';
import HelpCenter from './pages/public/HelpCenter';
import HowItWorks from './pages/public/HowItWorks';
import { InfoPage } from './pages/public/InfoPages';

export const router = createBrowserRouter([
  {
    Component: PublicLayout,
    children: [
      { index: true, Component: Home },
      { path: 'services', Component: PublicServices },
      { path: 'how-it-works', Component: HowItWorks },
      { path: 'about', Component: () => <InfoPage type="about" /> },
      { path: 'contact', Component: Contact },
      { path: 'help', Component: HelpCenter },
      { path: 'privacy', Component: () => <InfoPage type="privacy" /> },
      { path: 'terms', Component: () => <InfoPage type="terms" /> },
    ],
  },
  { path: '/login', ...lazyPage(() => import('./pages/auth/Login')) },
  { path: '/signup', ...lazyPage(() => import('./pages/auth/SignupRole')) },
  { path: '/signup/organizer', ...lazyPage(() => import('./pages/auth/OrganizerSignup')) },
  { path: '/signup/provider', ...lazyPage(() => import('./pages/auth/ProviderSignup')) },
  { path: '/forgot-password', ...lazyPage(() => import('./pages/auth/ForgotPassword')) },
  { path: '/reset-password', ...lazyPage(() => import('./pages/auth/ResetPassword')) },
  { path: '/admin/login', ...lazyPage(() => import('./pages/admin/Login')) },
  {
    path: '/buyer',
    lazy: async () => {
      const [{ default: BuyerLayout }, { RequireRole }] = await Promise.all([
        import('./layouts/BuyerLayout'),
        import('./auth/AuthProvider'),
      ]);
      return {
        Component: () => (
          <RequireRole role="buyer">
            <BuyerLayout />
          </RequireRole>
        ),
      };
    },
    children: [
      { index: true, ...lazyPage(() => import('./pages/buyer/BuyerDashboard.jsx.tsx')) },
      { path: 'events', ...lazyPage(() => import('./pages/buyer/Events.jsx.tsx')) },
      { path: 'create-event', ...lazyPage(() => import('./pages/buyer/CreateEvent')) },
      { path: 'event-workspace', ...lazyPage(() => import('./pages/buyer/EventWorkspace.jsx.tsx')) },
      { path: 'find-services', ...lazyPage(() => import('./pages/buyer/FindServices.jsx.tsx')) },
      { path: 'provider/:id', ...lazyPage(() => import('./pages/buyer/ProviderProfile.jsx.tsx')) },
      { path: 'request-quote', ...lazyPage(() => import('./pages/buyer/RequestQuote.jsx.tsx')) },
      { path: 'book-service', ...lazyPage(() => import('./pages/buyer/BookService')) },
      { path: 'requests', ...lazyPage(() => import('./pages/buyer/RequestsOffers.jsx.tsx')) },
      { path: 'quote-details', ...lazyPage(() => import('./pages/buyer/QuoteDetails.jsx.tsx')) },
      { path: 'messages', ...lazyPage(() => import('./pages/buyer/Messages.jsx.tsx')) },
      { path: 'bookings', ...lazyPage(() => import('./pages/buyer/BuyerBookings')) },
      { path: 'booking', ...lazyPage(() => import('./pages/buyer/Booking.jsx.tsx')) },
      { path: 'payment', ...lazyPage(() => import('./pages/buyer/Payment.jsx.tsx')) },
      { path: 'payment/success', ...lazyPage(() => import('./pages/buyer/PaymentSuccess')) },
      { path: 'review', ...lazyPage(() => import('./pages/buyer/Review.jsx.tsx')) },
      {
        path: 'notifications',
        Component: () => <div className="text-center py-20 text-slate-400">Notifications — coming soon</div>,
      },
      { path: 'profile', ...lazyPage(() => import('./pages/buyer/Profile.jsx.tsx')) },
      { path: 'settings', ...lazyPage(() => import('./pages/buyer/Settings.jsx.tsx')) },
    ],
  },
  {
    path: '/seller',
    lazy: async () => {
      const [{ default: SellerLayout }, { RequireRole }] = await Promise.all([
        import('./layouts/SellerLayout'),
        import('./auth/AuthProvider'),
      ]);
      return {
        Component: () => (
          <RequireRole role="seller">
            <SellerLayout />
          </RequireRole>
        ),
      };
    },
    children: [
      { index: true, ...lazyPage(() => import('./pages/seller/Dashboard.jsx.tsx')) },
      { path: 'profile', ...lazyPage(() => import('./pages/seller/BusinessProfile.jsx.tsx')) },
      { path: 'services', ...lazyPage(() => import('./pages/seller/Services.jsx.tsx')) },
      { path: 'services/new', ...lazyPage(() => import('./pages/seller/ServiceForm.jsx.tsx')) },
      { path: 'services/:id/edit', ...lazyPage(() => import('./pages/seller/ServiceForm.jsx.tsx')) },
      { path: 'requests', ...lazyPage(() => import('./pages/seller/CustomerRequests.jsx.tsx')) },
      { path: 'create-quote', ...lazyPage(() => import('./pages/seller/CreateQuote.jsx.tsx')) },
      {
        path: 'quotations',
        Component: () => <div className="text-center py-20 text-slate-400">Quotations sent</div>,
      },
      { path: 'bookings', ...lazyPage(() => import('./pages/seller/Bookings.jsx.tsx')) },
      { path: 'messages', ...lazyPage(() => import('./pages/seller/Messages.jsx.tsx')) },
      { path: 'earnings', ...lazyPage(() => import('./pages/seller/Earnings.jsx.tsx')) },
      { path: 'analytics', ...lazyPage(() => import('./pages/seller/Analytics.jsx.tsx')) },
      { path: 'settings', ...lazyPage(() => import('./pages/seller/Settings.jsx.tsx')) },
      {
        path: 'notifications',
        Component: () => (
          <div className="bg-white rounded-2xl border border-slate-100 p-8">
            <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Notifications</h1>
            <p className="text-sm text-slate-500 mt-2">
              You are all caught up. New booking, message, and payment updates will appear here.
            </p>
          </div>
        ),
      },
    ],
  },
  {
    path: '/admin',
    lazy: async () => {
      const [{ default: AdminLayout }, { RequireRole }] = await Promise.all([
        import('./layouts/AdminLayout'),
        import('./auth/AuthProvider'),
      ]);
      return {
        Component: () => (
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        ),
      };
    },
    children: [
      { index: true, ...lazyPage(() => import('./pages/admin/AdminDashboard.jsx.tsx')) },
      { path: 'users', ...lazyPage(() => import('./pages/admin/Users.jsx.tsx')) },
      { path: 'sellers', ...lazyPage(() => import('./pages/admin/Sellers.jsx.tsx')) },
      { path: 'verification', ...lazyPage(() => import('./pages/admin/Verification.jsx.tsx')) },
      { path: 'services', ...lazyPage(() => import('./pages/admin/Services.jsx.tsx')) },
      { path: 'events', ...lazyPage(() => import('./pages/admin/Events.jsx.tsx')) },
      { path: 'bookings', ...lazyPage(() => import('./pages/admin/Bookings.jsx.tsx')) },
      { path: 'payments', ...lazyPage(() => import('./pages/admin/Payments.jsx.tsx')) },
      { path: 'commissions', ...lazyPage(() => import('./pages/admin/Commissions,jsx.tsx')) },
      { path: 'reviews', ...lazyPage(() => import('./pages/admin/Reviews.jsx.tsx')) },
      { path: 'disputes', ...lazyPage(() => import('./pages/admin/Disputes.jsx.tsx')) },
      { path: 'reports', ...lazyPage(() => import('./pages/admin/Reports.jsx.tsx')) },
      { path: 'settings', ...lazyPage(() => import('./pages/admin/Settings.jsx.tsx')) },
      { path: 'payment-settings', ...lazyPage(() => import('./pages/admin/AdminPaymentSettings')) },
    ],
  },
]);