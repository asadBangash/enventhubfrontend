import { useCallback, useEffect, useState } from 'react';
import { adminApi, type AdminReview } from '../../api/client';

export default function AdminReviews() {
  const [items, setItems] = useState<AdminReview[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Reviews</h1>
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
                {['Customer', 'Seller', 'Service', 'Rating', 'Review', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No reviews yet.
                  </td>
                </tr>
              )}
              {items.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-4 text-sm font-semibold">{r.buyer}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{r.seller}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{r.service || '—'}</td>
                  <td className="px-5 py-4 text-sm font-bold">{r.rating} / 5</td>
                  <td className="px-5 py-4 text-sm text-slate-600 max-w-xs truncate">{r.comment}</td>
                  <td className="px-5 py-4 text-xs font-bold">{r.status}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {r.status !== 'PUBLISHED' && (
                        <button type="button" disabled={busyId === r.id} onClick={() => void moderate(r.id, 'PUBLISHED')} className="text-xs text-emerald-600 font-semibold">
                          Publish
                        </button>
                      )}
                      {r.status !== 'REMOVED' && (
                        <button type="button" disabled={busyId === r.id} onClick={() => void moderate(r.id, 'REMOVED')} className="text-xs text-red-500 font-semibold">
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}