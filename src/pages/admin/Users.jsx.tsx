import { useCallback, useEffect, useState } from 'react';
import { adminApi, type AdminUser } from '../../api/client';

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const page = await adminApi.users({ pageSize: 100, ...(search.trim() ? { q: search.trim() } : {}) });
      setUsers(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users.');
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  const toggleStatus = async (user: AdminUser) => {
    const next = user.status === 'active' ? 'suspended' : 'active';
    setBusyId(user.id);
    setError('');
    try {
      await adminApi.setUserStatus(user.id, next);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update user.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Users</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email..."
          className="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] w-full sm:w-64"
        />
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
                {['ID', 'Name', 'Role', 'Email', 'City', 'Status', 'Joined', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-slate-500 px-5 py-3 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No users found.
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 text-xs font-bold text-slate-400">#{u.id}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-xs">
                        {u.name[0]}
                      </div>
                      <span className="font-semibold text-sm text-[#0f1f3d]">{u.businessName || u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm capitalize text-slate-600">{u.role}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{u.email}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{u.city || '—'}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">{new Date(u.joined).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => void toggleStatus(u)}
                      className="text-xs font-semibold text-[#c89445] hover:underline disabled:opacity-50"
                    >
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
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