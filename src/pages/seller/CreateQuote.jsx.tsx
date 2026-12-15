import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { requestApi, type ServiceRequest } from '../../api/client';
import CheckBadge from '../../components/CheckBadge';

export default function CreateQuote() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const requestId = Number(params.get('requestId'));
  const [record, setRecord] = useState<ServiceRequest | null>(null);
  const [sent, setSent] = useState(false);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { requestApi.list().then((page) => setRecord(page.items.find((item) => item.id === requestId) || null)).catch((err) => setError(err instanceof Error ? err.message : 'Could not load request.')); }, [requestId]);
  const submit = async () => { if (!requestId) { setError('Choose a customer request first.'); return; } setBusy(true); setError(''); try { await requestApi.offer(requestId, { amount: Number(price), description, ...(validUntil ? { validUntil: new Date(validUntil + 'T23:59:59').toISOString() } : {}) }); setSent(true); } catch (err) { setError(err instanceof Error ? err.message : 'Could not send quote.'); } finally { setBusy(false); } };
  if (sent)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl p-10 text-center shadow-xl max-w-md w-full">
          <CheckBadge />
          <h2 className="text-2xl font-extrabold text-[#0f1f3d] mb-2">Quote Sent!</h2>
          <p className="text-slate-500 text-sm mb-6">The customer will be notified of your quotation.</p>
          <button type="button" onClick={() => nav('/seller/requests')} className="w-full eh-btn-provider text-white font-bold py-3 rounded-xl">
            Back to Requests
          </button>
        </div>
      </div>
    );
  return <div className="max-w-2xl mx-auto space-y-6"><h1 className="text-2xl font-extrabold text-[#0f1f3d]">Create Quote</h1><p className="text-slate-500 text-sm -mt-4">For: <span className="font-semibold text-[#0f1f3d]">{record?.title || 'Select a customer request'}</span></p><div className="grid sm:grid-cols-2 gap-6"><div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4"><h2 className="font-bold text-[#0f1f3d]">Quote Details</h2><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Price (PKR)</label><input type="number" min="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Inclusions</label><textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the services and inclusions" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] resize-none"/></div><div><label className="block text-sm font-semibold text-[#0f1f3d] mb-1.5">Valid Until</label><input type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"/></div></div><div className="bg-[#0f1f3d] rounded-2xl p-6 text-white space-y-4"><h2 className="font-bold text-blue-200 text-sm">Live Preview</h2><div><div className="text-blue-300 text-xs mb-1">For</div><div className="font-semibold text-sm">{record?.title || 'Customer request'}</div></div><hr className="border-white/10"/><div className="flex items-center justify-between"><span className="text-blue-300 text-sm">Quoted Amount</span><span className="text-2xl font-extrabold">Rs. {Number(price || 0).toLocaleString()}</span></div><button disabled={busy || !record} onClick={() => void submit()} className="w-full eh-btn-provider hover:brightness-110 text-white font-bold py-3 rounded-xl text-sm transition-colors disabled:opacity-60">Send Quote →</button></div></div>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}</div>;
}