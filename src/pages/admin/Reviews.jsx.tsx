import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminReview, type AdminReviewDetail } from '../../api/client';

export default function AdminReviews() {
  const [items, setItems] = useState<AdminReview[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminReviewDetail | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.reviews({ pageSize: 100 });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load reviews.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleIds = useMemo(() => items.map((r) => r.id), [items]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const moderate = async (id: number, status: 'PUBLISHED' | 'REMOVED') => {
    setBusyId(id);
    setError('');
    try {
      await adminApi.moderateReview(id, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update review.');
    } finally {
      setBusyId(null);
    }
  };

  const openView = async (id: number) => {
    setError('');
    try {
      setViewing(await adminApi.getReview(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load review.');
    }
  };

  const removeOne = async (id: number) => {
    if (!window.confirm('Remove this review from the platform?')) return;
    setBusyId(id);
    try {
      await adminApi.deleteReview(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Remove ${selectedIds.length} review(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteReviews(selectedIds);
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
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Reviews</h1>
      <AdminBulkBar count={count} onBulkDelete={() => void bulkDelete()} busy={bulkBusy} />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" />
                </th>
                {['ID', 'Customer', 'Seller', 'Service', 'Rating', 'Review', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No reviews yet.
                  </td>
                </tr>
              )}
              {items.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-4">
                    <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select review ${r.id}`} />
                  </td>
                  <td className="px-5 py-4 text-xs font-bold text-slate-400">#{r.id}</td>
                  <td className="px-5 py-4 text-sm font-semibold">{r.buyer}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{r.seller}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{r.service || '—'}</td>
                  <td className="px-5 py-4 text-sm font-bold">{r.rating} / 5</td>
                  <td className="px-5 py-4 text-sm text-slate-600 max-w-xs truncate">{r.comment}</td>
                  <td className="px-5 py-4 text-xs font-bold">{r.status}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openView(r.id)} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      {r.status !== 'PUBLISHED' && (
                        <button type="button" disabled={busyId === r.id} onClick={() => void moderate(r.id, 'PUBLISHED')} className="text-xs text-emerald-600 font-semibold">
                          Publish
                        </button>
                      )}
                      {r.status !== 'REMOVED' && (
                        <button type="button" disabled={busyId === r.id} onClick={() => void moderate(r.id, 'REMOVED')} className="text-xs text-amber-600 font-semibold">
                          Remove
                        </button>
                      )}
                      <button type="button" disabled={busyId === r.id} onClick={() => void removeOne(r.id)} className="text-xs text-red-500 font-semibold hover:underline disabled:opacity-50">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(viewing)} title="Review details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Booking</dt>
              <dd>#{viewing.bookingId}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Parties</dt>
              <dd>
                {viewing.buyer} → {viewing.seller}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Rating</dt>
              <dd>
                {viewing.rating} / 5 · {viewing.status}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Comment</dt>
              <dd className="whitespace-pre-wrap">{viewing.comment}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}