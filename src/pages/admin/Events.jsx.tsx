import { useCallback, useEffect, useState } from 'react';
import { adminApi, type AdminEvent } from '../../api/client';

export default function AdminEvents() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.events({ pageSize: 100 });
      setEvents(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Events</h1>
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
                {['ID', 'Event', 'Organizer', 'Category', 'Date', 'Location', 'Budget', 'Status'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No events yet.
                  </td>
                </tr>
              )}
              {events.map((e) => (
                <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}