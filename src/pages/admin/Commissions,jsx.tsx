import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminCommission, type AdminCommissionDetail } from '../../api/client';

export default function AdminCommissions() {
  const [items, setItems] = useState<AdminCommission[]>([]);
  const [summary, setSummary] = useState<{ totalCommission: number; totalSellerNet: number } | null>(null);
  const [error, setError] = useState('');
  const [defaultRatePct, setDefaultRatePct] = useState(10);
  const [settingsSaved, setSettingsSaved] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminCommissionDetail | null>(null);
  const [editing, setEditing] = useState<AdminCommissionDetail | null>(null);
  const [editForm, setEditForm] = useState({ ratePct: '10', commission: '', sellerNet: '' });

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.commissions({ pageSize: 100 });
      setItems(page.items);
      setSummary(page.summary ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load commissions.');
    }
  }, []);

  useEffect(() => {
    void load();
    adminApi
      .commissionSettings()
      .then((s) => setDefaultRatePct(Math.round(s.defaultRate * 100)))
      .catch(() => undefined);
  }, [load]);

  const saveRate = async () => {
    setError('');
    setSettingsSaved('');
    try {
      const res = await adminApi.updateCommissionSettings({ defaultRate: defaultRatePct / 100 });
      setDefaultRatePct(Math.round(res.defaultRate * 100));
      setSettingsSaved('Commission rate saved.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save commission rate.');
    }
  };

  const visibleIds = useMemo(() => items.map((c) => c.id), [items]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openDetail = async (id: number, mode: 'view' | 'edit') => {
    setError('');
    try {
      const row = await adminApi.getCommission(id);
      if (mode === 'view') setViewing(row);
      else {
        setEditing(row);
        setEditForm({
          ratePct: String(Math.round(row.rate * 1000) / 10),
          commission: String(row.commission),
          sellerNet: String(row.sellerNet),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load row.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    try {
      await adminApi.updateCommission(editing.id, {
        rate: Number(editForm.ratePct) / 100,
        amount: Number(editForm.commission),
        sellerNet: Number(editForm.sellerNet),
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
    if (!window.confirm('Soft-delete this commission row?')) return;
    setBusyId(id);
    try {
      await adminApi.deleteCommission(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Soft-delete ${selectedIds.length} row(s)?`)) return;
    setBulkBusy(true);
    try {
      await adminApi.bulkDeleteCommissions(selectedIds);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk delete failed.');
    } finally {
      setBulkBusy(false);
    }
  };

  const totalBookingValue = items.reduce((sum, row) => sum + row.bookingAmount, 0);
  const ratePct = defaultRatePct;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Commission overview</h1>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {settingsSaved && <p className="text-sm text-emerald-600">{settingsSaved}</p>}

      <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="block text-xs font-bold text-slate-500 mb-1">Platform commission (%)</span>
          <input
            type="number"
            min={0}
            max={50}
            value={defaultRatePct}
            onChange={(e) => setDefaultRatePct(Number(e.target.value))}
            className="border border-slate-200 rounded-lg px-3 py-2 w-28"
          />
        </label>
        <button type="button" onClick={() => void saveRate()} className="text-sm font-bold bg-[#0f1f3d] text-white px-4 py-2 rounded-lg">
          Save rate
        </button>
        <p className="text-xs text-slate-500 w-full sm:w-auto">
          Applied when a customer confirms event completion and escrow is released.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Paid booking value', value: `Rs. ${totalBookingValue.toLocaleString()}` },
          { label: 'Commission rate', value: `${ratePct}%` },
          { label: 'Total commission', value: `Rs. ${(summary?.totalCommission ?? 0).toLocaleString()}` },
          { label: 'Seller net (paid)', value: `Rs. ${(summary?.totalSellerNet ?? 0).toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-xs font-bold text-slate-500 mb-2">{s.label}</div>
            <div className="text-2xl font-extrabold text-[#0f1f3d]">{s.value}</div>
          </div>
        ))}
      </div>

      <AdminBulkBar count={count} onBulkDelete={() => void bulkDelete()} busy={bulkBusy} />

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" />
                </th>
                {['Booking', 'Seller', 'Booking amount', 'Rate', 'Commission', 'Seller net', 'Recorded', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No commission rows yet. They appear when a booking is paid (held in escrow until the organizer confirms completion).
                  </td>
                </tr>
              )}
              {items.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-4">
                    <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} aria-label={`Select commission ${c.id}`} />
                  </td>
                  <td className="px-5 py-4 text-xs font-bold text-[#c89445]">#{c.bookingId}</td>
                  <td className="px-5 py-4 text-sm text-slate-700">{c.seller}</td>
                  <td className="px-5 py-4 text-sm font-semibold">Rs. {c.bookingAmount.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm">{Math.round(c.rate * 100)}%</td>
                  <td className="px-5 py-4 text-sm text-emerald-600 font-semibold">Rs. {c.commission.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm">Rs. {c.sellerNet.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{new Date(c.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openDetail(c.id, 'view')} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => void openDetail(c.id, 'edit')} className="text-xs font-semibold text-slate-600 hover:underline">
                        Edit
                      </button>
                      <button type="button" disabled={busyId === c.id} onClick={() => void removeOne(c.id)} className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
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

      <Modal open={Boolean(viewing)} title="Commission row" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Booking / seller</dt>
              <dd>
                #{viewing.bookingId} · {viewing.seller}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Amounts</dt>
              <dd>
                Booking Rs. {viewing.bookingAmount.toLocaleString()} · commission Rs. {viewing.commission.toLocaleString()} · seller net Rs.{' '}
                {viewing.sellerNet.toLocaleString()}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      <Modal open={Boolean(editing)} title="Edit commission" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Rate (%)</span>
            <input value={editForm.ratePct} onChange={(e) => setEditForm((f) => ({ ...f, ratePct: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Commission (Rs.)</span>
            <input value={editForm.commission} onChange={(e) => setEditForm((f) => ({ ...f, commission: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Seller net (Rs.)</span>
            <input value={editForm.sellerNet} onChange={(e) => setEditForm((f) => ({ ...f, sellerNet: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}