import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminPayment, type AdminPaymentDetail } from '../../api/client';

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const;

export default function AdminPayments() {
  const [items, setItems] = useState<AdminPayment[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminPaymentDetail | null>(null);
  const [editing, setEditing] = useState<AdminPaymentDetail | null>(null);
  const [editForm, setEditForm] = useState({ status: 'PENDING', method: '' });

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.payments({ pageSize: 100 });
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load payments.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleIds = useMemo(() => items.map((p) => p.id), [items]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openDetail = async (id: number, mode: 'view' | 'edit') => {
    setError('');
    try {
      const row = await adminApi.getPayment(id);
      if (mode === 'view') setViewing(row);
      else {
        setEditing(row);
        setEditForm({ status: row.status, method: row.method });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load payment.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    try {
      await adminApi.updatePayment(editing.id, { status: editForm.status, method: editForm.method.trim() });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusyId(null);
    }
  };

  const removeOne = async (id: number) => {
    if (!window.confirm('Soft-delete this payment record?')) return;
    setBusyId(id);
    try {
      await adminApi.deletePayment(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Soft-delete ${selectedIds.length} payment(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeletePayments(selectedIds);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Payments</h1>
        <Link to="/admin/payment-settings" className="text-sm font-bold text-[#c89445] hover:underline">
          Configure gateways →
        </Link>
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
                {['ID', 'Booking', 'Buyer', 'Seller', 'Amount', 'Method', 'Status', 'Date', 'Actions'].map((h) => (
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
                    No payments recorded yet.
                  </td>
                </tr>
              )}
              {items.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-4">
                    <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Select payment ${p.id}`} />
                  </td>
                  <td className="px-5 py-4 text-xs font-bold text-slate-400">#{p.id}</td>
                  <td className="px-5 py-4 text-xs font-bold text-[#c89445]">#{p.bookingId}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-[#0f1f3d]">{p.buyer}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{p.seller}</td>
                  <td className="px-5 py-4 text-sm font-bold">Rs. {p.amount.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{p.method}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        p.status === 'PAID' ? 'bg-emerald-50 text-emerald-700' : p.status === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openDetail(p.id, 'view')} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => void openDetail(p.id, 'edit')} className="text-xs font-semibold text-slate-600 hover:underline">
                        Edit
                      </button>
                      <button type="button" disabled={busyId === p.id} onClick={() => void removeOne(p.id)} className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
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

      <Modal open={Boolean(viewing)} title="Payment details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Booking</dt>
              <dd>#{viewing.bookingId}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd>
                Rs. {viewing.amount.toLocaleString()} (fee Rs. {viewing.buyerFee.toLocaleString()})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Method / status</dt>
              <dd>
                {viewing.method} · {viewing.status}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      <Modal open={Boolean(editing)} title="Edit payment" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Status</span>
            <select value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2">
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Method</span>
            <input value={editForm.method} onChange={(e) => setEditForm((f) => ({ ...f, method: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}