import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminEvent, type AdminEventDetail } from '../../api/client';

const STATUS_OPTIONS = ['', 'DRAFT', 'UPCOMING', 'CANCELLED'] as const;

export default function AdminEvents() {
  const [items, setItems] = useState<AdminEvent[]>([]);
  const [filter, setFilter] = useState<(typeof STATUS_OPTIONS)[number]>('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminEventDetail | null>(null);
  const [editing, setEditing] = useState<AdminEventDetail | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    status: 'UPCOMING',
    category: '',
    location: '',
    guests: '',
    budget: '',
    description: '',
  });

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.events({ pageSize: 100, ...(filter ? { status: filter } : {}) });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.');
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleIds = useMemo(() => items.map((e) => e.id), [items]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openDetail = async (id: number, mode: 'view' | 'edit') => {
    setError('');
    try {
      const row = await adminApi.getEvent(id);
      if (mode === 'view') setViewing(row);
      else {
        setEditing(row);
        setEditForm({
          name: row.name,
          status: row.status,
          category: row.category || '',
          location: row.location || '',
          guests: row.guests != null ? String(row.guests) : '',
          budget: row.budget != null ? String(row.budget) : '',
          description: row.description || '',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load event.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    try {
      await adminApi.updateEvent(editing.id, {
        name: editForm.name.trim(),
        status: editForm.status,
        category: editForm.category.trim() || null,
        location: editForm.location.trim() || null,
        guests: editForm.guests ? Number(editForm.guests) : null,
        budget: editForm.budget ? Number(editForm.budget) : null,
        description: editForm.description.trim() || null,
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
    if (!window.confirm('Remove this event? It will be hidden from organizers and marked cancelled.')) return;
    setBusyId(id);
    try {
      await adminApi.deleteEvent(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Remove ${selectedIds.length} event(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteEvents(selectedIds);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Events</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as (typeof STATUS_OPTIONS)[number])}
          className="text-sm border border-slate-200 rounded-xl px-3 py-2"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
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
                <th className="px-3 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" />
                </th>
                {['ID', 'Event', 'Organizer', 'Category', 'Date', 'Location', 'Budget', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No events yet.
                  </td>
                </tr>
              )}
              {items.map((e) => (
                <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-4">
                    <input type="checkbox" checked={selected.has(e.id)} onChange={() => toggle(e.id)} aria-label={`Select event ${e.id}`} />
                  </td>
                  <td className="px-5 py-4 text-xs font-bold text-slate-400">#{e.id}</td>
                  <td className="px-5 py-4 font-semibold text-sm text-[#0f1f3d]">{e.name}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{e.organizer}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{e.category}</td>
                  <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(e.eventDate).toLocaleDateString()}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{e.location}</td>
                  <td className="px-5 py-4 text-sm font-semibold">Rs. {Number(e.budget).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">{e.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openDetail(e.id, 'view')} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => void openDetail(e.id, 'edit')} className="text-xs font-semibold text-slate-600 hover:underline">
                        Edit
                      </button>
                      <button type="button" disabled={busyId === e.id} onClick={() => void removeOne(e.id)} className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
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

      <Modal open={Boolean(viewing)} title="Event details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Organizer</dt>
              <dd>{viewing.organizer}</dd>
            </div>
            <div>
              <dt className="text-slate-500">When / where</dt>
              <dd>
                {new Date(viewing.eventDate).toLocaleDateString()} {viewing.eventTime} · {viewing.location || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Budget / guests / status</dt>
              <dd>
                Rs. {Number(viewing.budget).toLocaleString()} · {viewing.guests} guests · {viewing.status}
              </dd>
            </div>
            {viewing.description && (
              <div>
                <dt className="text-slate-500">Description</dt>
                <dd className="whitespace-pre-wrap">{viewing.description}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <Modal open={Boolean(editing)} title="Edit event" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Name</span>
            <input value={editForm.name} onChange={(ev) => setEditForm((f) => ({ ...f, name: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Status</span>
            <select value={editForm.status} onChange={(ev) => setEditForm((f) => ({ ...f, status: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2">
              {STATUS_OPTIONS.filter(Boolean).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Category</span>
            <input value={editForm.category} onChange={(ev) => setEditForm((f) => ({ ...f, category: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Location</span>
            <input value={editForm.location} onChange={(ev) => setEditForm((f) => ({ ...f, location: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-500">Guests</span>
              <input value={editForm.guests} onChange={(ev) => setEditForm((f) => ({ ...f, guests: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-500">Budget</span>
              <input value={editForm.budget} onChange={(ev) => setEditForm((f) => ({ ...f, budget: ev.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Description</span>
            <textarea value={editForm.description} onChange={(ev) => setEditForm((f) => ({ ...f, description: ev.target.value }))} rows={3} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}