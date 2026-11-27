import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { authApi } from '../../api/client';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!token) {
      setError('This reset link is missing its token. Request a new one.');
      return;
    }
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      setMessage('Your password has been reset. You can now sign in.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset the password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <Link to="/" className="text-sm font-bold text-[#4f8ef7]">EventHub</Link>
        <h1 className="mt-6 text-2xl font-extrabold text-[#0f1f3d]">Set a new password</h1>
        <p className="mt-2 text-sm text-slate-500">Choose a strong password for your account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-[#0f1f3d]">
            New password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-[#0f1f3d]">
            Confirm new password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          <button disabled={busy || Boolean(message)} className="w-full rounded-xl bg-[#4f8ef7] py-3 text-sm font-bold text-white disabled:opacity-60">
            {busy ? 'Updating…' : 'Reset password'}
          </button>
        </form>
        {message && <p className="mt-6 text-center text-sm text-slate-500"><Link to="/login" className="font-semibold text-[#4f8ef7]">Go to login</Link></p>}
      </section>
    </main>
  );
}
