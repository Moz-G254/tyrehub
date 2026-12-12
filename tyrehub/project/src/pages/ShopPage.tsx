import { useMemo, useState } from 'react';
import { SlidersHorizontal, Search, X, Loader2 } from 'lucide-react';
import {
  parseTyreSize,
  type TyreCategory,
  type TyreCondition,
  type Tyre,
} from '@/data/tyres';
import { useRouter } from '@/router';
import { TyreCard } from '@/components/TyreCard';
import { useProducts } from '@/hooks/useProducts';

const categories: (TyreCategory | 'All')[] = [
  'All',
  'Passenger',
  'SUV & 4x4',
  'Performance',
  'Light Truck',
];

const conditions: (TyreCondition | 'All')[] = ['All', 'New', 'Used'];

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const selectClass =
  'mt-3 w-full rounded-lg border border-charcoal-200 bg-white px-3 py-2.5 text-sm text-charcoal-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

export function ShopPage() {
  const { route } = useRouter();
  const { products } = useProducts();
  const availableBrands = useMemo(
    () => Array.from(new Set(products.map((product) => product.brand))).sort(),
    [products]
  );
  const widthOptions = useMemo(
    () => Array.from(new Set(products.map((product) => parseTyreSize(product.size).width).filter(Boolean)))
      .sort((a, b) => Number(a) - Number(b)),
    [products]
  );
  const aspectOptions = useMemo(
    () => Array.from(new Set(products.map((product) => parseTyreSize(product.size).aspect).filter(Boolean)))
      .sort((a, b) => Number(a) - Number(b)),
    [products]
  );
  const rimOptions = useMemo(
    () => Array.from(new Set(products.map((product) => parseTyreSize(product.size).rim).filter(Boolean)))
      .sort((a, b) => Number(a) - Number(b)),
    [products]
  );

  const initialParams = new URLSearchParams(
    route.path.includes('?') ? route.path.split('?')[1] : ''
  );
  const initialCat = initialParams.get('cat') || 'All';
  const initialBrand = initialParams.get('brand') || '';
  const initialQuery = initialParams.get('q') || '';
  const initialCondition = initialParams.get('cond') || 'All';
  const initialSize = initialParams.get('size') || '';
  const initialWidth = initialParams.get('width') || '';
  const initialAspect = initialParams.get('aspect') || '';
  const initialRim = initialParams.get('rim') || '';

  // If a full size (e.g. "205/55 R16") was passed, decompose it.
  let widthInit = initialWidth;
  let aspectInit = initialAspect;
  let rimInit = initialRim;
  if (initialSize && !widthInit) {
    const p = parseTyreSize(initialSize);
    if (p.width) widthInit = p.width;
    if (p.aspect) aspectInit = p.aspect;
    if (p.rim) rimInit = p.rim;
  }

  const [condition, setCondition] = useState<string>(initialCondition);
  const [category, setCategory] = useState<string>(initialCat);
  const [brand, setBrand] = useState<string>(initialBrand);
  const [query, setQuery] = useState<string>(initialQuery);
  const [width, setWidth] = useState<string>(widthInit);
  const [aspect, setAspect] = useState<string>(aspectInit);
  const [rim, setRim] = useState<string>(rimInit);
  const [sort, setSort] = useState<SortKey>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo<Tyre[]>(() => {
    let list = products.filter((t) => {
      if (condition !== 'All' && t.condition !== condition) return false;
      if (category !== 'All' && t.category !== category) return false;
      if (brand && t.brand !== brand) return false;
      const parsed = parseTyreSize(t.size);
      if (width && parsed.width !== width) return false;
      if (aspect && parsed.aspect !== aspect) return false;
      if (rim && parsed.rim !== rim) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !t.name.toLowerCase().includes(q) &&
          !t.brand.toLowerCase().includes(q) &&
          !t.size.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
    }
    return list;
  }, [products, condition, category, brand, query, width, aspect, rim, sort]);

  const clearFilters = () => {
    setCondition('All');
    setCategory('All');
    setBrand('');
    setQuery('');
    setWidth('');
    setAspect('');
    setRim('');
  };

  const hasFilters =
    condition !== 'All' ||
    category !== 'All' ||
    brand !== '' ||
    query !== '' ||
    width !== '' ||
    aspect !== '' ||
    rim !== '';

  const filterPanel = (
    <div className="space-y-6">
      {/* Condition */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
          Condition
        </label>
        <div className="mt-3 flex gap-2">
          {conditions.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCondition(c)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                condition === c
                  ? 'bg-charcoal-950 text-white'
                  : 'text-charcoal-600 hover:bg-charcoal-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
          Category
        </label>
        <div className="mt-3 flex flex-col gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-charcoal-950 text-white'
                  : 'text-charcoal-600 hover:bg-charcoal-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
          Brand
        </label>
        <select value={brand} onChange={(e) => setBrand(e.target.value)} className={selectClass}>
          <option value="">All brands</option>
          {availableBrands.map((availableBrand) => (
            <option key={availableBrand} value={availableBrand}>
              {availableBrand}
            </option>
          ))}
        </select>
      </div>

      {/* Tyre size: width / aspect / rim */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
          Tyre Size
        </label>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <select value={width} onChange={(e) => setWidth(e.target.value)} className={selectClass}>
            <option value="">Width</option>
            {widthOptions.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
          <select value={aspect} onChange={(e) => setAspect(e.target.value)} className={selectClass}>
            <option value="">Profile</option>
            {aspectOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select value={rim} onChange={(e) => setRim(e.target.value)} className={selectClass}>
            <option value="">Rim</option>
            {rimOptions.map((r) => (
              <option key={r} value={r}>
                R{r}
              </option>
            ))}
          </select>
        </div>
        {(width || aspect || rim) && (
          <p className="mt-2 text-xs text-charcoal-500">
            Matching: {width || '—'}/{aspect || '—'} R{rim || '—'}
          </p>
        )}
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          <X className="h-4 w-4" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-charcoal-50 min-h-screen">
      {/* Page header */}
      <div className="border-b border-charcoal-100 bg-white">
        <div className="container py-8">
          <nav className="text-xs text-charcoal-400">
            <span>Home</span> <span className="mx-1">/</span>{' '}
            <span className="text-charcoal-700">Shop Tyres</span>
          </nav>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">
            Shop Tyres
          </h1>
          <p className="mt-2 text-charcoal-500">
            {filtered.length} {filtered.length === 1 ? 'tyre' : 'tyres'} available
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-xl border border-charcoal-100 bg-white p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-900">
                Filters
              </h2>
              <div className="mt-5">{filterPanel}</div>
            </div>
          </aside>

          {/* Main */}
          <div>
            {/* Search + sort bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search brand, model or size..."
                  className="w-full rounded-lg border border-charcoal-200 bg-white py-2.5 pl-9 pr-3 text-sm text-charcoal-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-charcoal-200 bg-white px-3 py-2.5 text-sm font-medium text-charcoal-700 lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" /> Filters
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="rounded-lg border border-charcoal-200 bg-white px-3 py-2.5 text-sm font-medium text-charcoal-700 focus:border-brand-500 focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Mobile filters */}
            {showFilters && (
              <div className="mt-4 rounded-xl border border-charcoal-100 bg-white p-6 lg:hidden">
                {filterPanel}
              </div>
            )}

            {/* Results */}
            {filtered.length > 0 ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((tyre) => (
                  <TyreCard key={tyre.id} tyre={tyre} />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-xl border border-dashed border-charcoal-200 bg-white py-16 text-center">
                <p className="font-display text-lg font-bold text-charcoal-800">
                  No tyres match your filters
                </p>
                <p className="mt-2 text-sm text-charcoal-500">
                  Try clearing some filters to see more results.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 inline-flex rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
