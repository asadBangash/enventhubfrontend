import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminBooking, type AdminBookingDetail } from '../../api/client';

const STATUS_OPTIONS = ['', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function statusClass(status: string) {
  if (status === 'COMPLETED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'CANCELLED') return 'bg-slate-100 text-slate-600';
  if (status === 'IN_PROGRESS') return 'bg-violet-50 text-violet-700';
  if (status === 'CONFIRMED') return 'bg-blue-50 text-blue-700';
  return 'bg-amber-50 text-amber-700';
}

function paymentClass(status: string) {
  if (status === 'PAID') return 'text-emerald-600';
  if (status === 'FAILED' || status === 'REFUNDED') return 'text-red-500';
  if (status === 'PENDING') return 'text-amber-600';
  return 'text-slate-400';
}

export default function AdminBookings() {
  const [items, setItems] = useState<AdminBooking[]>([]);
  const [filter, setFilter] = useState<(typeof STATUS_OPTIONS)[number]>('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminBookingDetail | null>(null);
  const [editing, setEditing] = useState<AdminBookingDetail | null>(null);
  const [editForm, setEditForm] = useState({ status: 'PENDING', amount: '', note: '' });

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.bookings({ pageSize: 100, ...(filter ? { status: filter } : {}) });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load bookings.');
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleIds = useMemo(() => items.map((b) => b.id), [items]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openDetail = async (id: number, mode: 'view' | 'edit') => {
    setError('');
    try {
      const row = await adminApi.getBooking(id);
      if (mode === 'view') setViewing(row);
      else {
        setEditing(row);
        setEditForm({ status: row.status, amount: String(row.amount), note: row.note || '' });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load booking.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    try {
      await adminApi.updateBooking(editing.id, {
        status: editForm.status,
        amount: Number(editForm.amount),
        note: editForm.note.trim() || null,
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
    if (!window.confirm('Soft-delete this booking and linked payment/commission rows?')) return;
    setBusyId(id);
    try {
      await adminApi.deleteBooking(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Soft-delete ${selectedIds.length} booking(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteBookings(selectedIds);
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
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Bookings</h1>
          <p className="text-slate-500 text-sm mt-1">Track deals from confirmation through completion, payment, and commission.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as (typeof STATUS_OPTIONS)[number])}
          className="text-sm border border-slate-200 rounded-xl px-3 py-2"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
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
                {['ID', 'Buyer', 'Seller', 'Service', 'Amount', 'Commission', 'Payment', 'Event date', 'Status', 'Created', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-4 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={12} className="px-4 py-10 text-sm text-slate-500 text-center">
                    No bookings yet. They appear here when an organizer accepts a provider quote.
                  </td>
                </tr>
              )}
              {items.map((b) => (
                <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-4">
                    <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggle(b.id)} aria-label={`Select booking ${b.id}`} />
                  </td>
                  <td className="px-4 py-4 text-xs font-bold text-slate-400">#{b.id}</td>
                  <td className="px-4 py-4 text-sm font-semibold text-[#0f1f3d]">{b.buyer}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{b.seller}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{b.service || b.event || '—'}</td>
                  <td className="px-4 py-4 text-sm font-semibold whitespace-nowrap">Rs. {b.amount.toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm whitespace-nowrap">
                    {b.commission !== null ? (
                      <span className="text-emerald-600 font-semibold">Rs. {b.commission.toLocaleString()}</span>
                    ) : b.commissionExpected !== null ? (
                      <span className="text-slate-500" title="Recorded after organizer payment">
                        Est. Rs. {b.commissionExpected.toLocaleString()} ({Math.round(b.commissionRate * 100)}%)
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={`px-4 py-4 text-xs font-bold ${paymentClass(b.paymentStatus)}`}>{b.paymentStatus}</td>
                  <td className="px-4 py-4 text-sm text-slate-500 whitespace-nowrap">{b.date ? new Date(b.date).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${statusClass(b.status)}`}>{b.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(b.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openDetail(b.id, 'view')} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => void openDetail(b.id, 'edit')} className="text-xs font-semibold text-slate-600 hover:underline">
                        Edit
                      </button>
                      <button type="button" disabled={busyId === b.id} onClick={() => void removeOne(b.id)} className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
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

      <Modal open={Boolean(viewing)} title="Booking details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Parties</dt>
              <dd>
                {viewing.buyer} → {viewing.seller}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount / status</dt>
              <dd>
                Rs. {viewing.amount.toLocaleString()} · {viewing.status} · payment {viewing.paymentStatus}
              </dd>
            </div>
            {viewing.note && (
              <div>
                <dt className="text-slate-500">Note</dt>
                <dd className="whitespace-pre-wrap">{viewing.note}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <Modal open={Boolean(editing)} title="Edit booking" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Status</span>
            <select value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2">
              {STATUS_OPTIONS.filter(Boolean).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Amount</span>
            <input value={editForm.amount} onChange={(e) => setEditForm((f) => ({ ...f, amount: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Note</span>
            <textarea value={editForm.note} onChange={(e) => setEditForm((f) => ({ ...f, note: e.target.value }))} rows={3} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}