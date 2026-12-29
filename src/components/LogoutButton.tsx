import Icon from './Icon';

type LogoutButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'sidebar' | 'header';
  className?: string;
};

export default function LogoutButton({
  onClick,
  disabled = false,
  loading = false,
  variant = 'header',
  className = '',
}: LogoutButtonProps) {
  const label = loading ? 'Signing out…' : 'Logout';

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        disabled={disabled || loading}
        onClick={onClick}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/45 bg-red-500/20 px-3 py-2.5 text-sm font-semibold text-red-100 shadow-sm transition-colors hover:bg-red-500/35 disabled:opacity-50 ${className}`}
      >
        <Icon name="logout" className="size-4 shrink-0" />
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 shadow-sm transition-colors hover:border-red-400 hover:bg-red-100 disabled:opacity-50 ${className}`}
    >
      <Icon name="logout" className="size-3.5 shrink-0" />
      {label}
    </button>
  );
}