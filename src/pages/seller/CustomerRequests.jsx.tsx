import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Icon from '../../components/Icon';
import { requestApi, type ServiceRequest } from '../../api/client';

export default function CustomerRequests() {
  const nav = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [active, setActive] = useState<ServiceRequest | null>(null);
  const [error, setError] = useState('');

  const load = () =>
    requestApi
      .list()
      .then((page) => {
        setRequests(page.items);
        setActive((current) =>
          current ? page.items.find((item) => item.id === current.id) || null : page.items[0] || null,
        );
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load requests.'));

  useEffect(() => {
    void load();
  }, []);

  const decline = async () => {
    if (!active) return;
    try {
      await requestApi.decline(active.id);
      setError('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decline request.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Customer Requests</h1>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {requests.map((request) => (
            <div
              key={request.id}
              onClick={() => setActive(request)}
              className={
                'bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all ' +
                (active?.id === request.id ? 'border-[#0a5c3e]' : 'border-slate-100 hover:border-slate-200')
              }
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-[#0f1f3d] text-sm">{request.title}</h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{request.status}</span>
              </div>
              <div className="text-xs text-slate-500 space-y-1">
                <div className="flex items-center gap-1.5">
                  <Icon name="user" className="size-3.5 shrink-0" />
                  {request.buyer?.name || 'Customer'}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Icon name="calendar" className="size-3.5 shrink-0" />
                  {request.eventDate ? new Date(request.eventDate).toLocaleDateString() : 'Date not set'}
                  <span className="text-slate-300">·</span>
                  <Icon name="location" className="size-3.5 shrink-0" />
                  {request.location || 'Location not specified'}
                </div>
                <div>Request #{request.id}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-3">
          {active ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-extrabold text-[#0f1f3d] text-lg">{active.title}</h2>
                  <p className="text-slate-500 text-sm mt-0.5">by {active.buyer?.name || 'Customer'}</p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full">{active.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ['Event Date', active.eventDate ? new Date(active.eventDate).toLocaleDateString() : 'Not specified'],
                  ['Location', active.location || 'Not specified'],
                  ['Budget', active.maxBudget ? 'Up to Rs. ' + Number(active.maxBudget).toLocaleString() : 'Not specified'],
                  ['Request ID', String(active.id)],
                ].map(([key, value]) => (
                  <div key={key}>
                    <div className="text-xs text-slate-400 mb-0.5">{key}</div>
                    <div className="font-semibold text-[#0f1f3d]">{value}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1.5">Requirements</div>
                <div className="bg-slate-50 rounded-xl p-3 text-sm text-slate-600 whitespace-pre-wrap">{active.details}</div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => nav(`/seller/messages?to=${active.buyerId}&name=${encodeURIComponent(active.buyer?.name || 'Organizer')}`)}
                  className="flex-1 min-w-[8rem] text-sm font-semibold border border-slate-200 text-slate-700 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5"
                >
                  <Icon name="message" className="size-4" />
                  Message
                </button>
                <button
                  type="button"
                  disabled={!active.sellerId || !['PENDING', 'RESPONDED'].includes(active.status)}
                  onClick={() => void decline()}
                  className="flex-1 min-w-[8rem] text-sm font-semibold border border-red-200 text-red-500 py-2.5 rounded-xl disabled:opacity-50"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => nav('/seller/create-quote?requestId=' + active.id)}
                  className="flex-1 min-w-[8rem] text-sm font-bold eh-btn-provider text-white py-2.5 rounded-xl"
                >
                  Send Quote
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center h-full flex flex-col items-center justify-center">
              <Icon name="inbox" className="size-10 text-slate-300 mb-3" />
              <p className="font-bold text-[#0f1f3d] mb-1">No requests</p>
              <p className="text-slate-400 text-sm">New customer requests will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}