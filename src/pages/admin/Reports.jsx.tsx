import { useEffect, useState } from 'react';
import { adminApi, type AdminReports } from '../../api/client';

export default function AdminReports() {
  const [months, setMonths] = useState(6);
  const [data, setData] = useState<AdminReports | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    adminApi
      .reports(months)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load reports.'));
  }, [months]);

  const latest = data?.monthly[data.monthly.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Reports</h1>
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="text-sm border border-slate-200 rounded-xl px-3 py-2">
          {[3, 6, 12].map((m) => (
            <option key={m} value={m}>
              Last {m} months
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {!data && !error && <p className="text-sm text-slate-500">Loading...</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Buyers', value: String(data.users.buyers) },
              { label: 'Sellers', value: String(data.users.sellers) },
              { label: 'Bookings (latest month)', value: String(latest?.bookings ?? 0) },
              { label: 'Commission (latest month)', value: `Rs. ${(latest?.commission ?? 0).toLocaleString()}` },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
                <div className="text-xl font-extrabold text-[#0f1f3d] mb-0.5">{s.value}</div>
                <div className="text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-[#0f1f3d] mb-5">Monthly commission</h2>
            <div className="flex items-end gap-2 h-40">
              {data.monthly.map((row) => (
                <div key={row.month} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  <span className="text-[10px] text-slate-400 truncate w-full text-center">{row.month}</span>
                  <div
                    className="w-full bg-violet-500 rounded-t-lg min-h-[4px]"
                    style={{
                      height: `${Math.max(4, (row.commission / Math.max(...data.monthly.map((m) => m.commission), 1)) * 100)}%`,
                    }}
                  />
                  <span className="text-[10px] text-slate-500">{row.commission}</span>
                </div>
              ))}
            </div>
          </div>

          {data.topSellers.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 className="font-bold text-[#0f1f3d] mb-4">Top sellers by completed revenue</h2>
              <ul className="space-y-2 text-sm">
                {data.topSellers.map((s) => (
                  <li key={s.sellerId} className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="font-semibold text-slate-700">{s.name}</span>
                    <span className="text-slate-500">
                      {s.completedBookings} bookings · Rs. {s.revenue.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}