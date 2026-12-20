import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import AdminBulkBar from '../../components/admin/AdminBulkBar';
import { useAdminSelection } from '../../hooks/useAdminSelection';
import { adminApi, type AdminUser, type AdminUserDetail } from '../../api/client';

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewing, setViewing] = useState<AdminUserDetail | null>(null);
  const [editing, setEditing] = useState<AdminUserDetail | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', city: '', status: 'active' as 'active' | 'suspended' });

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

  const visibleIds = useMemo(() => users.map((u) => u.id), [users]);
  const { selected, selectedIds, allSelected, toggle, toggleAll, clear, count } = useAdminSelection(visibleIds);

  const openView = async (id: number) => {
    setError('');
    try {
      setViewing(await adminApi.getUser(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load user.');
    }
  };

  const openEdit = async (id: number) => {
    setError('');
    try {
      const u = await adminApi.getUser(id);
      setEditing(u);
      setEditForm({
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        city: u.city || '',
        status: u.status === 'suspended' ? 'suspended' : 'active',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load user.');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    setError('');
    try {
      await adminApi.updateUser(editing.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim() || null,
        city: editForm.city.trim() || null,
        status: editForm.status,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update user.');
    } finally {
      setBusyId(null);
    }
  };

  const removeOne = async (id: number) => {
    if (!window.confirm('Soft-delete this user? They will no longer appear in admin or be able to sign in.')) return;
    setBusyId(id);
    setError('');
    try {
      await adminApi.deleteUser(id);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete user.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Soft-delete ${selectedIds.length} user(s)?`)) return;
    setBulkBusy(true);
    setError('');
    try {
      await adminApi.bulkDeleteUsers(selectedIds);
      clear();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk delete failed.');
    } finally {
      setBulkBusy(false);
    }
  };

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
                  <td colSpan={9} className="px-5 py-10 text-sm text-slate-500 text-center">
                    No users found.
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-4">
                    <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggle(u.id)} aria-label={`Select ${u.name}`} />
                  </td>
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
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void openView(u.id)} className="text-xs font-semibold text-[#c89445] hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => void openEdit(u.id)} className="text-xs font-semibold text-slate-600 hover:underline">
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void removeOne(u.id)}
                        className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-50"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void toggleStatus(u)}
                        className="text-xs font-semibold text-slate-500 hover:underline disabled:opacity-50"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(viewing)} title="User details" tone="primary" onClose={() => setViewing(null)}>
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Name</dt>
              <dd className="font-semibold">{viewing.name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email</dt>
              <dd>{viewing.email}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Role / status</dt>
              <dd>
                {viewing.role} · {viewing.status}
              </dd>
            </div>
            {viewing.businessName && (
              <div>
                <dt className="text-slate-500">Business</dt>
                <dd>{viewing.businessName}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <Modal open={Boolean(editing)} title="Edit user" tone="primary" onClose={() => setEditing(null)}>
        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Name</span>
            <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Email</span>
            <input value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Phone</span>
            <input value={editForm.phone} onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">City</span>
            <input value={editForm.city} onChange={(e) => setEditForm((f) => ({ ...f, city: e.target.value }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-500">Status</span>
            <select value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as 'active' | 'suspended' }))} className="mt-1 w-full border rounded-lg px-3 py-2">
              <option value="active">active</option>
              <option value="suspended">suspended</option>
            </select>
          </label>
          <button type="button" disabled={busyId === editing?.id} onClick={() => void saveEdit()} className="w-full bg-[#0f1f3d] text-white font-bold py-2 rounded-lg disabled:opacity-50">
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}