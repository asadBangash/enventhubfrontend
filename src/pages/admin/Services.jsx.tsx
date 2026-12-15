import { useCallback, useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import { adminApi, type Listing } from '../../api/client';

const statusLabel: Record<string, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DRAFT: 'Draft',
};

export default function AdminServices() {
  const [services, setServices] = useState<Listing[]>([]);
  const [filter, setFilter] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [viewing, setViewing] = useState<Listing | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.listings({ status: filter, pageSize: 100 });
      setServices(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load services.');
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const moderate = async (listing: Listing, status: 'APPROVED' | 'REJECTED') => {
    setBusyId(listing.id);
    setError('');
    try {
      await adminApi.moderateListing(listing.id, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Service Moderation</h1>
          <p className="text-slate-500 text-sm">Approve services from verified sellers for the marketplace.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="text-sm border border-slate-200 rounded-xl px-3 py-2"
        >
          <option value="PENDING">Pending review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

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
                {['ID', 'Service', 'Provider', 'Category', 'Price', 'Submitted', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {services.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-sm text-slate-500 text-center">
                    No services in this view.
                  </td>
                </tr>
              )}
              {services.map((s) => {
                const provider = s.seller.sellerProfile?.businessName || s.seller.name;
                const pending = s.status === 'PENDING';
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-xs font-bold text-slate-400">#{s.id}</td>
                    <td className="px-5 py-4 font-semibold text-sm text-[#0f1f3d]">{s.title}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{provider}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{s.category.name}</td>
                    <td className="px-5 py-4 text-sm font-semibold">
                      {s.currency} {Number(s.price).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                      {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          s.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : pending ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {statusLabel[s.status] || s.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2 flex-wrap">
                        <button type="button" onClick={() => setViewing(s)} className="text-xs text-[#c89445] hover:underline font-semibold">
                          View
                        </button>
                        {pending && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === s.id}
                              onClick={() => void moderate(s, 'APPROVED')}
                              className="text-xs text-emerald-500 hover:underline font-semibold disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === s.id}
                              onClick={() => void moderate(s, 'REJECTED')}
                              className="text-xs text-red-400 hover:underline font-semibold disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(viewing)} title="Service details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-3 text-sm">
            <p className="text-lg font-extrabold text-[#0f1f3d]">{viewing.title}</p>
            <p className="text-slate-600">
              {viewing.seller.sellerProfile?.businessName || viewing.seller.name} · {viewing.category.name}
            </p>
            <div className="rounded-xl bg-slate-50 p-4 space-y-1">
              <p>
                Price: <strong>
                  {viewing.currency} {Number(viewing.price).toLocaleString()}
                </strong>
              </p>
              <p>
                Status: <strong>{viewing.status}</strong>
              </p>
            </div>
            <p className="text-slate-600 whitespace-pre-wrap">{viewing.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}