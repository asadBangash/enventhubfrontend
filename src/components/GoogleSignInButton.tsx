import { useEffect, useRef, useState } from 'react';
import { authApi } from '../api/client';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
        };
      };
    };
  }
}

type Props = {
  onCredential: (credential: string) => void;
  disabled?: boolean;
};

export default function GoogleSignInButton({ onCredential, disabled }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'off'>('loading');

  useEffect(() => {
    let cancelled = false;

    const mount = (clientId: string) => {
      if (cancelled || !hostRef.current || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) onCredential(response.credential);
        },
      });
      const width = Math.min(hostRef.current.offsetWidth || 360, 400);
      hostRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(hostRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        width,
      });
      setPhase('ready');
    };

    authApi
      .config()
      .then((cfg) => {
        if (cancelled) return;
        if (!cfg.googleEnabled || !cfg.googleClientId) {
          setPhase('off');
          return;
        }
        if (window.google?.accounts?.id) {
          mount(cfg.googleClientId);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.onload = () => mount(cfg.googleClientId);
        script.onerror = () => setPhase('off');
        document.body.appendChild(script);
      })
      .catch(() => {
        if (!cancelled) setPhase('off');
      });

    return () => {
      cancelled = true;
    };
  }, [onCredential]);

  if (phase === 'off') {
    return (
      <button type="button" disabled className="lp-btn-google flex w-full items-center justify-center gap-3 opacity-60">
        Continue with Google (not configured)
      </button>
    );
  }

  return (
    <div className={disabled ? 'pointer-events-none opacity-60' : 'w-full'}>
      {phase === 'loading' && (
        <button type="button" disabled className="lp-btn-google flex w-full items-center justify-center gap-3">
          Loading Google sign-in…
        </button>
      )}
      <div ref={hostRef} className={`flex w-full justify-center ${phase === 'loading' ? 'hidden' : ''}`} />
    </div>
  );
}