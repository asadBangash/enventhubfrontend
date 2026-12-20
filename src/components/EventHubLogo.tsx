type Props = {
  /** Circular logo already includes “EventHub” ring text — wordmark is optional. */
  showWordmark?: boolean;
  wordmarkClass?: string;
  wordmarkSizeClass?: string;
  className?: string;
  iconClass?: string;
};

/** THE Event Hub brand mark (green + gold circular logo). */
export default function EventHubLogo({
  showWordmark = false,
  wordmarkClass = 'text-[#0f1f3d]',
  wordmarkSizeClass = 'text-[17px]',
  className = '',
  iconClass = 'h-14 w-14',
}: Props) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/eventhub-logo.jpg"
        alt="THE Event Hub"
        className={`${iconClass} shrink-0 object-contain`}
        width={120}
        height={120}
        decoding="async"
      />
      {showWordmark && (
        <span className={`${wordmarkSizeClass} font-bold tracking-tight ${wordmarkClass}`}>THE Event Hub</span>
      )}
    </div>
  );
}