type Props = {
  /** Circular logo already includes “EventHub” ring text — wordmark is optional. */
  showWordmark?: boolean;
  wordmarkClass?: string;
  wordmarkSizeClass?: string;
  className?: string;
  iconClass?: string;
};

/** EventHub brand mark (green + gold circular logo). */
export default function EventHubLogo({
  showWordmark = false,
  wordmarkClass = 'text-[#0f1f3d]',
  wordmarkSizeClass = 'text-[17px]',
  className = '',
  iconClass = 'w-9 h-9',
}: Props) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/eventhub-logo.jpg"
        alt="EventHub"
        className={`${iconClass} shrink-0 rounded-full object-cover`}
        width={96}
        height={96}
        decoding="async"
      />
      {showWordmark && (
        <span className={`${wordmarkSizeClass} font-bold tracking-tight ${wordmarkClass}`}>EventHub</span>
      )}
    </div>
  );
}