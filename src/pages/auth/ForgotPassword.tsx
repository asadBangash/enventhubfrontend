import { useState } from 'react';
import { Link } from 'react-router';
import { authApi } from '../../api/client';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await authApi.forgotPassword(email);
      setMessage('If this email is registered, a password reset link has been sent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request a password reset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <Link to="/" className="text-sm font-bold text-[#4f8ef7]">EventHub</Link>
        <h1 className="mt-6 text-2xl font-extrabold text-[#0f1f3d]">Forgot password?</h1>
        <p className="mt-2 text-sm text-slate-500">Enter your account email and we’ll send you a reset link.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-[#0f1f3d]">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#4f8ef7] py-3 text-sm font-bold text-white disabled:opacity-60">
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500"><Link to="/login" className="font-semibold text-[#4f8ef7]">Back to login</Link></p>
      </section>
    </main>
  );
}
