import { useEffect, useState } from 'react';
import { sellerApi } from '../api/client';
import { useAuth } from '../auth/AuthProvider';

export function useSellerBranding() {
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [initial, setInitial] = useState('E');

  useEffect(() => {
    if (!user) {
      setBusinessName('');
      setInitial('E');
      return;
    }
    const fallback = user.sellerProfile?.businessName || user.name;
    setBusinessName(fallback);
    setInitial(fallback.charAt(0).toUpperCase() || 'E');

    sellerApi
      .profile()
      .then((profile) => {
        const name = String(profile.businessName || user.name);
        setBusinessName(name);
        setInitial(name.charAt(0).toUpperCase() || 'E');
      })
      .catch(() => {
        setBusinessName(fallback);
        setInitial(fallback.charAt(0).toUpperCase() || 'E');
      });
  }, [user]);

  return { businessName, initial, ownerName: user?.name ?? '' };
}