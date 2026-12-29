import { useNavigate, useParams } from 'react-router';
import { useEffect, useRef, useState } from 'react';
import ServiceImageUpload, { uploadPendingListingImages, type PendingServiceImage } from '../../components/ServiceImageUpload';
import { categoryApi, listingApi, type Listing, type ListingImage } from '../../api/client';
import { filterAvailableServiceCategories } from '../../constants/serviceCategories';

const FIELDS = ['Service Name', 'Starting Price', 'Location', 'Service Area', 'Availability'];

export default function ServiceForm() {
  const nav = useNavigate();
  const { id } = useParams();
  const editing = Boolean(id);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [values, setValues] = useState<Record<string, string>>({
    'Service Name': '',
    'Starting Price': '',
    Location: '',
    'Service Area': '',
    Availability: '',
  });
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState('');
  const [terms, setTerms] = useState('');
  const [images, setImages] = useState<ListingImage[]>([]);
  const [pendingImages, setPendingImages] = useState<PendingServiceImage[]>([]);
  const pendingRef = useRef(pendingImages);
  pendingRef.current = pendingImages;
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    categoryApi
      .list()
      .then((items) => setCategories(filterAvailableServiceCategories(items)))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load categories.'));
  }, []);

  useEffect(() => {
    if (!id) {
      setImages([]);
      setPendingImages([]);
      return;
    }
    listingApi
      .get(Number(id))
      .then((listing: Listing) => {
        setValues((current) => ({
          ...current,
          'Service Name': listing.title,
          'Starting Price': String(listing.price),
          Location: listing.location || '',
        }));
        setCategoryId(String(listing.category.id));
        setDescription(listing.description);
        setFeatures(String(listing.features || ''));
        setTerms(String(listing.terms || ''));
        setImages(listing.images || []);
        setPendingImages([]);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load service.'));
  }, [id]);

  useEffect(() => {
    return () => {
      pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview));
    };
  }, []);

  const submit = async (status: 'PENDING' | 'DRAFT') => {
    setError('');
    setBusy(true);
    try {
      const input = {
        title: values['Service Name'],
        price: Number(values['Starting Price']),
        location: values.Location || null,
        categoryId: Number(categoryId),
        description,
        features: features.trim() || null,
        terms: terms.trim() || null,
        status,
      };

      let listingId: number;
      if (editing && id) {
        await listingApi.update(Number(id), input);
        listingId = Number(id);
      } else {
        const created = await listingApi.create(input);
        listingId = created.id;
      }

      if (pendingImages.length > 0) {
        const uploaded = await uploadPendingListingImages(listingId, pendingImages);
        setPendingImages([]);
        setImages((current) => [...current, ...uploaded]);
      }

      nav('/seller/services');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save service.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <button onClick={() => nav('/seller/services')} className="text-sm text-slate-500 hover:text-[#0a5c3e] mb-3">
          ← Back to services
        </button>
        <h1 className="text-2xl font-extrabold text-[#0f1f3d]">{editing ? 'Edit Service' : 'Add New Service'}</h1>
        <p className="text-sm text-slate-500 mt-1">Create a clear, compelling listing that helps customers book confidently.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit('PENDING');
        }}
        className="space-y-5"
      >
        <section className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-extrabold text-[#0f1f3d] mb-5">Service details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FIELDS.map((field) => (
              <label key={field}>
                <span className="block text-xs font-bold text-slate-500 mb-1.5">{field}</span>
                <input
                  value={values[field] || ''}
                  onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445]"
                />
              </label>
            ))}
            <label>
              <span className="block text-xs font-bold text-slate-500 mb-1.5">Category</span>
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="block text-xs font-bold text-slate-500 mb-1.5">Pricing Type</span>
              <select className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm">
                <option>Fixed price</option>
                <option>Starting from</option>
                <option>Custom quote</option>
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="block text-xs font-bold text-slate-500 mb-1.5">Description</span>
              <textarea
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
                minLength={20}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none"
              />
            </label>
          </div>
        </section>
        <section className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h2 className="font-extrabold text-[#0f1f3d]">Media, packages & features</h2>
          <ServiceImageUpload
            listingId={editing && id ? Number(id) : undefined}
            saved={images}
            pending={pendingImages}
            onSavedChange={setImages}
            onPendingChange={setPendingImages}
            disabled={busy}
          />
          <label>
            <span className="block text-xs font-bold text-slate-500 mb-1.5">Package Options</span>
            <textarea
              rows={3}
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              placeholder="Add package options"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none"
            />
          </label>
          <label>
            <span className="block text-xs font-bold text-slate-500 mb-1.5">Features</span>
            <textarea
              rows={3}
              placeholder="Add features (one per line)"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none"
            />
          </label>
          <label>
            <span className="block text-xs font-bold text-slate-500 mb-1.5">Terms & Conditions</span>
            <textarea
              rows={3}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Add terms & conditions"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none"
            />
          </label>
        </section>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => nav('/seller/services')} className="border border-slate-200 px-5 py-3 rounded-xl text-sm font-bold text-slate-600">
            Cancel
          </button>
          {!editing && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit('DRAFT')}
              className="border border-[#c89445]/25 px-5 py-3 rounded-xl text-sm font-bold text-[#0a5c3e]"
            >
              Save Draft
            </button>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-600 mr-auto">
              {error}
            </p>
          )}
          <button disabled={busy} className="eh-btn-provider hover:brightness-110 px-5 py-3 rounded-xl text-sm font-bold text-white">
            {editing ? 'Save Changes' : 'Publish Service'}
          </button>
        </div>
      </form>
    </div>
  );
}