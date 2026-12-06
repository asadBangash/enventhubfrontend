import { useId } from 'react';

type Props = {
  showWordmark?: boolean;
  wordmarkClass?: string;
  wordmarkSizeClass?: string;
  className?: string;
  iconClass?: string;
};

/** EventHub mark: geometric white "E" inside a rounded blue gradient square. */
export default function EventHubLogo({
  showWordmark = true,
  wordmarkClass = 'text-white',
  wordmarkSizeClass = 'text-[17px]',
  className = '',
  iconClass = 'w-9 h-9',
}: Props) {
  const uid = useId().replace(/:/g, '');
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg className={`${iconClass} shrink-0`} viewBox="0 0 40 40" fill="none" aria-hidden>
        <rect width="40" height="40" rx="10" fill={`url(#eh-bg-${uid})`} />
        <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="white" strokeOpacity="0.18" />
        <rect x="12" y="10" width="5" height="20" rx="1.5" fill="white" />
        <rect x="12" y="10" width="16" height="5" rx="1.5" fill="white" />
        <rect x="12" y="17.5" width="12" height="5" rx="1.5" fill="white" fillOpacity="0.85" />
        <rect x="12" y="25" width="16" height="5" rx="1.5" fill="white" />
        <defs>
          <linearGradient id={`eh-bg-${uid}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#168BFF" />
            <stop offset="1" stopColor="#0757E0" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <span className={`${wordmarkSizeClass} font-bold tracking-tight ${wordmarkClass}`}>EventHub</span>
      )}
    </div>
  );
}
