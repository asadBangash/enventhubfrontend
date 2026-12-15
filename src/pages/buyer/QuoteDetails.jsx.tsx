import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import CheckBadge from '../../components/CheckBadge';
import Icon from '../../components/Icon';
import { requestApi, type Offer, type ServiceRequest } from '../../api/client';

export default function QuoteDetails() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const offerId = Number(params.get('offerId'));
  const [record, setRecord] = useState<{ offer: Offer; request: ServiceRequest } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    requestApi
      .list()
      .then((page) => {
        for (const request of page.items) {
          const offer = request.offers?.find((item) => item.id === offerId);
          if (offer) {
            setRecord({ request, offer });
            return;
          }
        }
        setError('Quote was not found.');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load quote.'));
  }, [offerId]);

  const accept = async () => {
    if (!record) return;
    setError('');
    setBusy(true);
    try {
      const booking = await requestApi.acceptOffer(record.offer.id);
      nav('/buyer/booking?bookingId=' + booking.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not accept quote.');
    } finally {
      setBusy(false);
    }
  };

  const decline = async () => {
    if (!record) return;
    setError('');
    setBusy(true);
    try {
      await requestApi.declineOffer(record.offer.id);
      nav('/buyer/requests');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decline quote.');
    } finally {
      setBusy(false);
    }
  };

  if (!record) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Quote Details</h1>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  const { offer, request } = record;
  const seller = offer.seller?.name || 'Service provider';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => nav('/buyer/requests')} className="text-slate-500 hover:text-[#0f1f3d] text-sm">
          Back
        </button>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">Quote Details</h1>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#0f1f3d] text-white flex items-center justify-center font-bold text-lg">{seller[0]}</div>
            <div>
              <div className="font-extrabold text-[#0f1f3d]">{seller}</div>
              <div className="text-xs text-slate-500">{request.title}</div>
            </div>
          </div>
          <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full">{offer.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ['Service', request.title],
            ['Event Date', request.eventDate ? new Date(request.eventDate).toLocaleDateString() : 'Not specified'],
            ['Location', request.location || 'Not specified'],
            ['Valid Until', offer.validUntil ? new Date(offer.validUntil).toLocaleDateString() : 'No expiry set'],
          ].map(([key, value]) => (
            <div key={key}>
              <div className="text-xs text-slate-400 mb-0.5">{key}</div>
              <div className="font-semibold text-[#0f1f3d] text-sm">{value}</div>
            </div>
          ))}
        </div>
        <hr className="border-slate-100" />
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#0f1f3d]">Quoted Amount</span>
          <span className="text-2xl font-extrabold text-[#0f1f3d]">
            {offer.currency} {Number(offer.amount).toLocaleString()}
          </span>
        </div>
        <div>
          <h3 className="font-bold text-[#0f1f3d] text-sm mb-3">Quote Details</h3>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{offer.description}</p>
        </div>
        <div className="flex gap-3 pt-2 flex-wrap">
          <button
            type="button"
            onClick={() => nav('/buyer/messages')}
            className="flex-1 min-w-[8rem] text-sm font-semibold border border-slate-200 text-[#0f1f3d] py-3 rounded-xl inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="message" className="size-4" />
            Message
          </button>
          {offer.status === 'SENT' && (
            <>
              <button type="button" disabled={busy} onClick={() => void decline()} className="flex-1 min-w-[8rem] text-sm font-semibold border border-red-200 text-red-500 py-3 rounded-xl">
                Decline
              </button>
              <button type="button" disabled={busy} onClick={() => setShowModal(true)} className="flex-1 min-w-[8rem] text-sm font-bold bg-[#c89445] text-white py-3 rounded-xl">
                Accept Quote
              </button>
            </>
          )}
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
            <CheckBadge size="md" />
            <h2 className="text-xl font-extrabold text-[#0f1f3d] mb-2">Accept this quotation?</h2>
            <p className="text-slate-500 text-sm mb-6">
              This will create a booking with {seller} for {offer.currency} {Number(offer.amount).toLocaleString()}.
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl text-sm">
                Cancel
              </button>
              <button type="button" disabled={busy} onClick={() => void accept()} className="flex-1 bg-[#c89445] text-white font-bold py-3 rounded-xl text-sm">
                Confirm & Book
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}