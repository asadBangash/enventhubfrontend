import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminDispute } from '../../api/client';

export default function AdminDisputes() {
  const [items, setItems] = useState<AdminDispute[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [resolution, setResolution] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.disputes({ pageSize: 100 });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load disputes.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleIds = useMemo(() => items.map((d) => d.id), [items]);
  const { selected, selectedIds, toggle, clear, count } = useAdminSelection(visibleIds);

  const resolve = async (id: number, status: 'RESOLVED' | 'REJECTED') => {
    const text = (resolution[id] || '').trim();
    if (text.length < 5) {
      setError('Please enter a resolution note (at least 5 characters).');
      return;
    }
    setBusyId(id);
    setError('');
    try {
      await adminApi.resolveDispute(id, { status, resolution: text });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update dispute.');
    } finally {
      setBusyId(null);
    }
  };

  const removeOne = async (id: number) => {
    if (!window.confirm('Remove this dispute record from admin?')) return;
    setBusyId(id);
    try {
      await adminApi.deleteDispute(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Remove ${selectedIds.length} dispute(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteDisputes(selectedIds);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk delete failed.');
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Disputes</h1>
      <AdminBulkBar count={count} onBulkDelete={() => void bulkDelete()} busy={bulkBusy} />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="space-y-4">
        {items.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-sm text-slate-500">No disputes.</div>
        )}
        {items.map((d) => (
          <div key={d.id} className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <input
                type="checkbox"
                checked={selected.has(d.id)}
                onChange={() => toggle(d.id)}
                aria-label={`Select dispute ${d.id}`}
                className="shrink-0"
              />
              <span className="text-xs font-bold text-slate-400">#{d.id}</span>
              <span className="text-xs font-bold text-slate-500">Booking #{d.bookingId}</span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  d.status === 'OPEN' ? 'bg-red-50 text-red-700' : d.status === 'RESOLVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {d.status}
              </span>
              <button
                type="button"
                disabled={busyId === d.id}
                onClick={() => void removeOne(d.id)}
                className="ml-auto text-xs font-semibold text-red-500 hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-1">
              {d.buyer} vs {d.seller} · Raised by {d.raisedBy}
            </p>
            <p className="text-sm font-semibold text-[#0f1f3d]">{d.reason}</p>
            <p className="text-xs text-slate-400 mt-1">{new Date(d.createdAt).toLocaleString()}</p>
            {d.status === 'OPEN' && (
              <div className="mt-4 space-y-2">
                <textarea
                  rows={2}
                  value={resolution[d.id] || ''}
                  onChange={(e) => setResolution((p) => ({ ...p, [d.id]: e.target.value }))}
                  placeholder="Resolution note..."
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm resize-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => void resolve(d.id, 'RESOLVED')}
                    className="text-sm font-bold bg-emerald-500 text-white px-4 py-2 rounded-xl disabled:opacity-50"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => void resolve(d.id, 'REJECTED')}
                    className="text-sm font-semibold border border-red-200 text-red-500 px-4 py-2 rounded-xl disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
            {d.resolution && <p className="text-xs text-slate-500 mt-2">Note: {d.resolution}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}