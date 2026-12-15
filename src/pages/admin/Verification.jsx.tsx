import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminApi, type AdminSeller } from '../../api/client';

export default function AdminVerification() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.sellers({ verification: 'submitted', pageSize: 100 });
      setSellers(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load pending sellers.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const approve = async (seller: AdminSeller) => {
    setBusyId(seller.id);
    setError('');
    try {
      await adminApi.decideSeller(seller.id, { decision: 'approved' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve seller.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Seller verification</h1>
        <p className="text-slate-500 text-sm mt-1">
          New provider accounts require your approval before they can publish services. Document-based verification requests are listed on{' '}
          <Link to="/admin/sellers" className="text-[#0a5c3e] font-semibold hover:underline">
            Sellers
          </Link>
          .
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="space-y-4">
        {sellers.length === 0 && !error && (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-sm text-slate-500">No sellers waiting for approval.</div>
        )}
        {sellers.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-extrabold text-[#0f1f3d]">{r.businessName || r.owner}</h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Pending</span>
                </div>
                <p className="text-slate-500 text-sm">
                  Owner: {r.owner} · {r.email}
                </p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Registered: {new Date(r.joined).toLocaleString()} · ID: #{r.id}
                  {r.location ? ` · ${r.location}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  to="/admin/sellers"
                  className="text-sm font-semibold border border-slate-200 text-slate-600 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Open sellers
                </Link>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void approve(r)}
                  className="text-sm font-bold bg-emerald-500 text-white px-4 py-2 rounded-xl hover:bg-emerald-600 transition-colors disabled:opacity-50"
                >
                  Approve account
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}