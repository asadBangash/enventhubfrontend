import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Modal from '../../components/Modal';
import { apiAssetUrl, listingApi, type Listing } from '../../api/client';

export default function SellerServices() {
  const nav = useNavigate();
  const [services, setServices] = useState<Listing[]>([]);
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      const page = await listingApi.list({ mine: 'true', pageSize: 100 });
      setServices(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load services.');
    }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const remove = async () => { if (!deleting) return; try { await listingApi.archive(deleting.id); setDeleting(null); await load(); } catch (err) { setError(err instanceof Error ? err.message : 'Could not archive service.'); } }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">My Services</h1>
        <button onClick={() => nav('/seller/services/new')} className="text-sm font-bold eh-btn-provider text-white px-4 py-2 rounded-xl hover:brightness-110 transition-colors">+ Add Service</button>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((svc) => (
          <div key={svc.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
            {svc.images?.[0] ? (
              <img src={apiAssetUrl(svc.images[0].url)} alt="" className="w-full h-36 object-cover" />
            ) : (
              <div className="w-full h-36 bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-semibold">No image</div>
            )}
            <div className="p-6">
            <div className="flex items-start justify-between mb-3">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${svc.status === 'APPROVED' ? 'bg-[#edf5f0] text-[#0a5c3e]' : 'bg-slate-100 text-slate-500'}`}>{svc.status === 'APPROVED' ? 'Active' : svc.status === 'DRAFT' ? 'Draft' : 'Pending review'}</span>
              <div className="flex gap-1">
                <button onClick={() => nav(`/seller/services/${svc.id}/edit`)} className="text-xs text-[#c89445] hover:underline font-semibold">Edit</button>
                <span className="text-slate-200">·</span>
                <button onClick={() => setDeleting(svc)} className="text-xs text-red-400 hover:underline font-semibold">Delete</button>
              </div>
            </div>
            <h3 className="font-bold text-[#0f1f3d] text-sm mb-1">{svc.title}</h3>
            <p className="text-xs text-slate-500 mb-3">{svc.category.name}</p>
            <div className="flex items-center justify-between">
              <div className="font-extrabold text-[#0f1f3d]">{svc.currency} {Number(svc.price).toLocaleString()}</div>
              <div className="text-xs text-slate-400">0 bookings</div>
            </div>
            </div>
          </div>
        ))}

        {/* Add service CTA */}
        <div onClick={() => nav('/seller/services/new')} className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center text-center hover:border-[#c89445]/45 transition-colors cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-[#edf5f0] flex items-center justify-center text-2xl mb-3 transition-colors">+</div>
          <div className="font-bold text-slate-500 group-hover:text-[#0a5c3e] text-sm transition-colors">Add New Service</div>
        </div>
      </div>
      <Modal open={Boolean(deleting)} title="Delete service" confirmLabel="Delete Service" tone="danger" onClose={() => setDeleting(null)} onConfirm={() => void remove()}>
        <p className="font-semibold text-slate-800 mb-2">Are you sure you want to delete this service?</p>
        <p>This will remove &ldquo;{deleting?.title}&rdquo; from your profile and the marketplace.</p>
      </Modal>
    </div>
  );
}

