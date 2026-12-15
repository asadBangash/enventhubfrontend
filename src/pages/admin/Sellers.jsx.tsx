import { useCallback, useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import { adminApi, type AdminSeller } from '../../api/client';

const verificationLabel: Record<string, string> = {
  submitted: 'Pending approval',
  approved: 'Verified',
  rejected: 'Rejected',
  not_submitted: 'Not submitted',
};

export default function AdminSellers() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [filter, setFilter] = useState<'submitted' | 'approved' | 'all'>('submitted');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<AdminSeller | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const params = filter === 'all' ? {} : { verification: filter };
      const page = await adminApi.sellers({ ...params, pageSize: 100 });
      setSellers(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load sellers.');
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (seller: AdminSeller, decision: 'approved' | 'rejected', reviewNote?: string) => {
    setBusyId(seller.id);
    setError('');
    try {
      await adminApi.decideSeller(seller.id, { decision, reviewNote });
      setRejecting(null);
      setRejectNote('');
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
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Sellers Management</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="text-sm border border-slate-200 rounded-xl px-3 py-2"
        >
          <option value="submitted">Pending approval</option>
          <option value="approved">Verified</option>
          <option value="all">All sellers</option>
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
                {['ID', 'Business', 'Owner', 'Email', 'City', 'Joined', 'Bookings', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sellers.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-8 text-sm text-slate-500 text-center">
                    No sellers in this view.
                  </td>
                </tr>
              )}
              {sellers.map((s) => {
                const v = s.verificationStatus || 'not_submitted';
                const pending = v === 'submitted';
                const canApprove = !s.isVerified;
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-xs font-bold text-slate-400">#{s.id}</td>
                    <td className="px-5 py-4 font-semibold text-sm text-[#0f1f3d]">{s.businessName || '—'}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{s.owner}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{s.email}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{s.location || '—'}</td>
                    <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(s.joined).toLocaleDateString()}</td>
                    <td className="px-5 py-4 text-sm">{s.bookings}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          v === 'approved' ? 'bg-emerald-50 text-emerald-700' : pending ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {verificationLabel[v] || v}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {canApprove || pending ? (
                        <div className="flex gap-2">
                          {canApprove && (
                            <button
                              type="button"
                              disabled={busyId === s.id}
                              onClick={() => void decide(s, 'approved')}
                              className="text-xs text-emerald-600 hover:underline font-semibold disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {pending && (
                            <button
                              type="button"
                              disabled={busyId === s.id}
                              onClick={() => setRejecting(s)}
                              className="text-xs text-red-500 hover:underline font-semibold disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(rejecting)}
        title="Reject seller registration"
        confirmLabel="Confirm reject"
        tone="danger"
        onClose={() => {
          setRejecting(null);
          setRejectNote('');
        }}
        onConfirm={() => {
          if (!rejecting) return;
          const note = rejectNote.trim();
          if (note.length < 3) {
            setError('Please enter a rejection reason (at least 3 characters).');
            return;
          }
          void decide(rejecting, 'rejected', note);
        }}
      >
        <p className="text-sm text-slate-600 mb-3">
          Reject <strong>{rejecting?.businessName}</strong>? The seller will be notified.
        </p>
        <label>
          <span className="block text-xs font-bold text-slate-500 mb-1.5">Reason (required)</span>
          <textarea
            rows={4}
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            className="w-full border border-slate-200 rounded-xl p-3 text-sm resize-none"
            placeholder="Explain why this account cannot be approved…"
          />
        </label>
      </Modal>
    </div>
  );
}