import { useEffect, useMemo, useState } from 'react';
import { listingApi, sellerApi } from '../../api/client';

type Stats = Awaited<ReturnType<typeof sellerApi.stats>>;

export default function Analytics() {
  const [period, setPeriod] = useState('30 Days');
  const [stats, setStats] = useState<Stats | null>(null);
  const [serviceRows, setServiceRows] = useState<Array<{ title: string; views: number }>>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [s, listings] = await Promise.all([
          sellerApi.stats(),
          listingApi.list({ mine: 'true', pageSize: 100 }),
        ]);
        if (cancelled) return;
        setStats(s);
        const rows = listings.items
          .map((l) => ({ title: l.title, views: Number(l.views) || 0 }))
          .sort((a, b) => b.views - a.views)
          .slice(0, 6);
        setServiceRows(rows);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load analytics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [period]);

  const metrics = useMemo(() => {
    if (!stats) return [];
    return [
      ['Total revenue', stats.netEarnings ? `Rs. ${stats.netEarnings.toLocaleString()}` : 'Rs. 0'],
      ['Total bookings', String(stats.totalBookings ?? 0)],
      ['Active services', String(stats.activeServices ?? 0)],
      ['Profile views', String(stats.profileViews ?? 0)],
      ['Service views', String(stats.serviceViews ?? 0)],
      ['New inquiries', String(stats.newRequests ?? 0)],
      ['Average rating', stats.reviewCount ? `${stats.averageRating} / 5` : '—'],
    ] as const;
  }, [stats]);

  const totalViews = serviceRows.reduce((n, r) => n + r.views, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Live stats from your bookings, services, and profile.</p>
        </div>
        <div className="flex bg-white border border-slate-200 p-1 rounded-xl">
          {['7 Days', '30 Days', '3 Months', '1 Year'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`px-3 py-2 rounded-lg text-xs font-bold ${period === item ? 'eh-btn-provider text-white' : 'text-slate-500'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {loading && <p className="text-sm text-slate-500">Loading analytics…</p>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(([label, value]) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-100 p-5">
            <p className="text-xs font-bold text-slate-400">{label}</p>
            <p className="text-2xl font-extrabold text-[#0f1f3d] mt-3">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d]">Revenue &amp; bookings</h2>
          <p className="text-xs text-slate-400 mt-1">{period} — summary from completed paid work</p>
          <dl className="mt-6 grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs text-slate-500">Gross (paid)</dt>
              <dd className="text-lg font-bold text-[#0f1f3d]">Rs. {(stats?.totalRevenue ?? 0).toLocaleString()}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs text-slate-500">Your net</dt>
              <dd className="text-lg font-bold text-emerald-700">Rs. {(stats?.netEarnings ?? 0).toLocaleString()}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs text-slate-500">Completed bookings</dt>
              <dd className="text-lg font-bold text-[#0f1f3d]">{stats?.completedBookings ?? 0}</dd>
            </div>
          </dl>
          <p className="text-xs text-slate-500 mt-6">Detailed monthly charts will appear as more bookings are recorded.</p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d] mb-6">Service views</h2>
          {serviceRows.length === 0 ? (
            <p className="text-sm text-slate-500">No services yet. List a service to see view breakdown here.</p>
          ) : (
            serviceRows.map((row) => {
              const pct = totalViews ? Math.round((row.views / totalViews) * 100) : 0;
              return (
                <div key={row.title} className="mb-5 last:mb-0">
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-2">
                    <span className="truncate pr-2">{row.title}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 eh-btn-provider rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}

type Listing = { title: string; views?: number };