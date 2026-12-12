import { useState } from 'react';
import {
  Search,
  Truck,
  ShieldCheck,
  Wrench,
  Tag,
  ArrowRight,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { Link, useRouter } from '@/router';
import { brands, formatAud, tyreSizes, vehicleMakes } from '@/data/tyres';
import { TyreCard } from '@/components/TyreCard';
import { SectionHeader } from '@/components/SectionHeader';
import { TyreIcon } from '@/components/TyreIcon';
import { useProducts } from '@/hooks/useProducts';

const perks = [
  {
    icon: Truck,
    title: 'Fast Nationwide Delivery',
    text: 'Free shipping on orders over $300 to any address in Australia.',
  },
  {
    icon: ShieldCheck,
    title: 'Manufacturer Warranty',
    text: 'Every tyre backed by full manufacturer warranty and our fitment guarantee.',
  },
  {
    icon: Wrench,
    title: 'Expert Fitting Advice',
    text: 'Talk to real tyre specialists who know Australian road conditions.',
  },
  {
    icon: Tag,
    title: 'Honest Everyday Prices',
    text: 'Premium brands at competitive prices, with regular deals and bundles.',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const { products } = useProducts();
  const featuredTyres = products.slice(0, 4);
  const [make, setMake] = useState('');
  const [size, setSize] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (condition) params.set('cond', condition);
    if (size) params.set('size', size);
    if (category) params.set('cat', category);
    if (make) params.set('make', make);
    const query = params.toString();
    navigate(`/shop${query ? `?${query}` : ''}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-charcoal-950">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.07]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>
        <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-brand-700/10 blur-3xl" />

        <div className="container relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          {/* Copy */}
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-charcoal-700 bg-charcoal-900/60 px-4 py-1.5 text-xs font-medium text-charcoal-200">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Trusted by 50,000+ Australian drivers
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
              Premium tyres for{' '}
              <span className="text-brand-500">Australian roads</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal-300">
              Shop the world&apos;s leading tyre brands with honest pricing, fast
              nationwide delivery, and expert fitting advice from real specialists.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
              >
                Shop All Tyres <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-charcoal-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-charcoal-800 transition-colors"
              >
                Why Choose Us
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-charcoal-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-500" /> 60-day fitment guarantee
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-500" /> Authorised stockist
              </span>
            </div>
          </div>

          {/* Search panel */}
          <div className="lg:pl-8 animate-fade-up" style={{ animationDelay: '120ms' }}>
            <div className="relative rounded-2xl border border-charcoal-800 bg-charcoal-900/80 p-6 sm:p-8 backdrop-blur shadow-2xl">
              <div className="absolute -top-8 right-6 hidden sm:block">
                <TyreIcon size={96} spin />
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                Find your tyres
              </h2>
              <p className="mt-1 text-sm text-charcoal-400">
                Search by vehicle or tyre size to get started.
              </p>

              <form onSubmit={handleSearch} className="mt-6 space-y-4">
                {/* Condition toggle */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                    Condition
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {['', 'New', 'Used'].map((c) => (
                      <button
                        key={c || 'all'}
                        type="button"
                        onClick={() => setCondition(c)}
                        className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          condition === c
                            ? 'bg-brand-600 text-white'
                            : 'border border-charcoal-700 bg-charcoal-950 text-charcoal-200 hover:border-charcoal-500'
                        }`}
                      >
                        {c === '' ? 'All' : c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                    Vehicle Make
                  </label>
                  <select
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-charcoal-700 bg-charcoal-950 px-4 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="">Any make</option>
                    {vehicleMakes.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                      Tyre Size
                    </label>
                    <select
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="">Any size</option>
                      {tyreSizes.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="">All</option>
                      <option value="Passenger">Passenger</option>
                      <option value="SUV & 4x4">SUV &amp; 4x4</option>
                      <option value="Performance">Performance</option>
                      <option value="Light Truck">Light Truck</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
                >
                  <Search className="h-4.5 w-4.5" /> Search Tyres
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-charcoal-100 bg-white">
        <div className="container py-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((p) => (
            <div key={p.title} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-charcoal-950 text-brand-500">
                <p.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-charcoal-900">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-charcoal-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured tyres */}
      <section className="bg-charcoal-50 py-16 sm:py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Featured Range"
              title="Popular tyres this month"
              subtitle="Hand-picked favourites from Australia's most trusted brands, all in stock and ready to ship."
            />
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-lg border border-charcoal-200 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-800 hover:border-charcoal-400 transition-colors"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTyres.map((tyre) => (
              <TyreCard key={tyre.id} tyre={tyre} />
            ))}
          </div>
        </div>
      </section>

      {/* Promo banner */}
      <section className="bg-brand-600">
        <div className="container py-12 flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-4">
            <Star className="hidden h-10 w-10 fill-white text-white sm:block" />
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Buy 4 tyres, get 15% off fitting
              </h2>
              <p className="mt-1 text-brand-100">
                Limited time offer across our nationwide partner network.
              </p>
            </div>
          </div>
          <Link
            to="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-brand-700 hover:bg-charcoal-50 transition-colors"
          >
            Shop the deal <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Brands */}
      <BrandsSection />

      {/* CTA */}
      <section className="bg-charcoal-950 py-16 sm:py-20">
        <div className="container text-center">
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl text-balance">
            Not sure which tyre is right for your vehicle?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-charcoal-400">
            Our tyre specialists are ready to help you choose the perfect set for your
            driving needs and budget.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
            >
              Talk to an Expert <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-lg border border-charcoal-700 px-6 py-3.5 text-sm font-bold text-white hover:bg-charcoal-800 transition-colors"
            >
              Browse the Range
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function BrandsSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container">
        <SectionHeader
          center
          eyebrow="Our Brands"
          title="Stocking the world's leading tyre brands"
          subtitle="As an authorised stockist, every tyre we sell is genuine and backed by full manufacturer warranty."
        />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="group flex flex-col items-center justify-center rounded-xl border border-charcoal-100 bg-charcoal-50 px-6 py-8 transition-all hover:border-charcoal-300 hover:bg-white hover:shadow-md"
            >
              <span className="font-display text-lg font-extrabold tracking-tight text-charcoal-800 transition-colors group-hover:text-brand-600">
                {brand.name}
              </span>
              <span className="mt-1 text-xs text-charcoal-400">
                Est. {brand.established} &middot; {brand.country}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
