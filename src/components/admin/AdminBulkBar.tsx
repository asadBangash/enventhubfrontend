type Props = {
  count: number;
  onBulkDelete: () => void;
  busy?: boolean;
};

export default function AdminBulkBar({ count, onBulkDelete, busy }: Props) {
  if (count < 1) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
      <span className="text-sm font-semibold text-amber-900">{count} selected</span>
      <button
        type="button"
        disabled={busy}
        onClick={onBulkDelete}
        className="text-sm font-bold text-red-600 hover:underline disabled:opacity-50"
      >
        Delete selected
      </button>
    </div>
  );
}