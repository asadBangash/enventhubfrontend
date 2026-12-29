import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import StarRating from '../../components/StarRating';
import { apiAssetUrl, categoryApi, listingApi, type Listing } from '../../api/client';
import { filterAvailableServiceCategories, isAvailableServiceCategory } from '../../constants/serviceCategories';

export default function PublicServices() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All Services');
  const [categories, setCategories] = useState<Array<{ id: number; name: string; slug: string }>>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState('');
  const load = () => {
    setError('');
    const category = categories.find(
      (item) =>
        item.name.toLowerCase() === selectedCategory.toLowerCase() || item.slug === selectedCategory.toLowerCase(),
    );
    listingApi
      .list({
        pageSize: 100,
        q: query || undefined,
        location: location || undefined,
        categoryId: selectedCategory === 'All Services' ? undefined : category?.id,
      })
      .then((page) => setListings(page.items.filter((item) => isAvailableServiceCategory(item.category))))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load services.'));
  };
  useEffect(() => {
    categoryApi
      .list()
      .then((items) => setCategories(filterAvailableServiceCategories(items)))
      .catch(() => setCategories([]));
  }, []);
  useEffect(() => {
    load();
  }, [categories, selectedCategory]);
  const categoriesList = ['All Services', ...categories.map((item) => item.name)];

  return (
    <div className="bg-[#f7f5f0] min-h-screen">
      <section className="relative overflow-hidden bg-[#102c2a] py-14 sm:py-16">
        <div className="absolute right-0 top-0 size-96 rounded-full bg-[#c89445]/12 blur-3xl pointer-events-none" aria-hidden />
        <div className="eh-page relative">
          <p className="text-[#e0b66f] text-xs font-bold uppercase tracking-widest mb-3">Event marketplace</p>
          <h1 className="text-4xl font-extrabold text-white mb-4">Find services for every event</h1>
          <p className="text-[#c9ddd9]/90 max-w-2xl">
            Compare verified providers, transparent starting prices, portfolios, and customer ratings.
          </p>
          <div className="mt-8 bg-white rounded-2xl p-2 max-w-3xl flex flex-col sm:flex-row gap-2 shadow-lg shadow-black/15">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') load();
              }}
              placeholder="What service do you need?"
              className="flex-1 px-4 py-3 text-sm focus:outline-none rounded-xl"
            />
            <select
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="px-4 py-3 text-sm text-[#64748b] focus:outline-none rounded-xl"
            >
              <option value="">All locations</option>
              {['Lahore', 'Karachi', 'Islamabad', 'Peshawar', 'Quetta'].map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
            <button type="button" onClick={load} className="eh-btn-primary font-bold px-6 py-3 rounded-xl text-sm shrink-0">
              Search
            </button>
          </div>
        </div>
      </section>
      <div className="eh-page py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          {categoriesList.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={
                'px-4 py-2 rounded-full text-xs font-bold transition-colors ' +
                (selectedCategory === category
                  ? 'bg-[#c89445] text-white shadow-md shadow-[#c89445]/25'
                  : 'bg-white border border-[#ebe6de] text-[#64748b] hover:border-[#c89445]/35')
              }
            >
              {category}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600 mb-4">
            {error}
          </p>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-[#ebe6de] overflow-hidden hover:shadow-xl transition-shadow"
            >
              <img
                src={apiAssetUrl(
                  item.images[0]?.url ||
                    'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=700&h=440&fit=crop',
                )}
                alt={item.title}
                className="w-full h-52 object-cover"
              />
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#a56f27]">{item.category.name}</span>
                  <span className="text-xs text-[#64748b]">{item.location || item.seller.sellerProfile?.location || ''}</span>
                </div>
                <h2 className="font-extrabold text-[#0f1f3d]">{item.title}</h2>
                <p className="text-xs text-[#64748b] mt-1">{item.seller.sellerProfile?.businessName || item.seller.name}</p>
                <div className="flex items-center gap-2 mt-3">
                  <StarRating rating={0} />
                  <span className="text-xs font-bold text-[#64748b]">No reviews yet</span>
                </div>
                <div className="mt-5 pt-4 border-t border-[#ebe6de] flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#64748b]">Starting from</p>
                    <p className="font-extrabold text-[#0f1f3d]">
                      {item.currency} {Number(item.price).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    to={`/buyer/provider/${item.id}`}
                    className="bg-[#f7f5f0] text-[#a56f27] font-bold px-4 py-2 rounded-xl text-xs border border-[#ebe6de] hover:bg-[#efe9de]"
                  >
                    View provider
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!listings.length && !error && <p className="py-10 text-center text-sm text-[#64748b]">No services found.</p>}
      </div>
    </div>
  );
}