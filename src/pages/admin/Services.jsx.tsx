import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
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
  const [editing, setEditing] = useState<Listing | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', price: '', location: '', status: 'PENDING' });
  const [bulkBusy, setBulkBusy] = useState(false);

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

  const visibleIds = useMemo(() => services.map((s) => s.id), [services]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openView = async (id: number) => {
    setError('');
    try {
      setViewing(await adminApi.getListing(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load service.');
    }
  };

  const openEdit = async (id: number) => {
    setError('');
    try {
      const row = await adminApi.getListing(id);
      setEditing(row);
      setEditForm({
        title: row.title,
        description: row.description,
        price: String(Number(row.price)),
        location: row.location || '',
        status: row.status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load service.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    setError('');
    try {
      await adminApi.updateListing(editing.id, {
        title: editForm.title.trim(),
        description: editForm.description,
        price: Number(editForm.price),
        location: editForm.location.trim() || null,
        status: editForm.status,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusyId(null);
    }
  };

  const removeOne = async (id: number) => {
    if (!window.confirm('Soft-delete this service?')) return;
    setBusyId(id);
    try {
      await adminApi.deleteListing(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Soft-delete ${selectedIds.length} service(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteListings(selectedIds);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk delete failed.');
    } finally {
      setBulkBusy(false);
    }
  };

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
                <th className="px-4 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" />
                </th>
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
                  <td colSpan={9} className="px-5 py-8 text-sm text-slate-500 text-center">
                    No services in this view.
                  </td>
                </tr>
              )}
              {services.map((s) => {
                const provider = s.seller.sellerProfile?.businessName || s.seller.name;
                const pending = s.status === 'PENDING';
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4">
                      <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggle(s.id)} aria-label={`Select ${s.title}`} />
                    </td>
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
                        <button type="button" onClick={() => void openView(s.id)} className="text-xs text-[#c89445] hover:underline font-semibold">
                          View
                        </button>
                        <button type="button" onClick={() => void openEdit(s.id)} className="text-xs text-slate-600 hover:underline font-semibold">
                          Edit
                        </button>
                        <button type="button" disabled={busyId === s.id} onClick={() => void removeOne(s.id)} className="text-xs text-red-500 hover:underline font-semibold disabled:opacity-50">
                          Delete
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

      <Modal open={Boolean(editing)} title="Edit service" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm max-h-[70vh] overflow-y-auto">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Title</span>
            <input value={editForm.title} onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Price</span>
            <input value={editForm.price} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Location</span>
            <input value={editForm.location} onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Status</span>
            <select value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2">
              {['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'ARCHIVED'].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Description</span>
            <textarea value={editForm.description} onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))} rows={5} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}