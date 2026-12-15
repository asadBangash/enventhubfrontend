import { CheckCircle } from 'lucide-react';

/** Success marker (Lucide CheckCircle — no emoji / encoding issues). */
export default function CheckBadge({ size = 'lg' }: { size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'w-16 h-16 mb-4' : 'w-12 h-12 mb-3';
  const iconClass = size === 'lg' ? 'size-9' : 'size-7';
  return (
    <div className={`rounded-full bg-emerald-50 flex items-center justify-center mx-auto ${box}`}>
      <CheckCircle className={`${iconClass} text-emerald-600`} strokeWidth={2} aria-hidden />
    </div>
  );
}