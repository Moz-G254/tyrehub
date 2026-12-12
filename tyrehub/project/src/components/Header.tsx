import { useState, useEffect } from 'react';
import { Menu, X, Phone, Search, ShoppingCart, MapPin } from 'lucide-react';
import { Link, useRouter } from '@/router';
import { useCart } from '@/cart';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop Tyres', to: '/shop' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { route } = useRouter();
  const { itemCount } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (to: string) =>
    to === '/' ? route.path === '/' : route.path.startsWith(to);

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-charcoal-950 text-charcoal-200 text-xs">
        <div className="container flex h-9 items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand-500" />
              Delivering across Australia
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-brand-500" />
              1300 894 737
            </span>
          </div>
          <span className="hidden sm:block">Free shipping on orders over $300</span>
        </div>
      </div>

      {/* Main nav */}
      <div className={`border-b bg-white/95 backdrop-blur transition-all duration-300 ${
        scrolled ? 'border-charcoal-200 shadow-sm' : 'border-charcoal-100'
      }`}>
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 shrink-0 items-center">
            <img
              src="/Australian_Tyre_Hub_Speed_Logo.png"
              alt="Australian Tyre Hub"
              className="h-11 w-auto max-w-[170px] object-contain sm:h-12 sm:max-w-[220px]"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive(link.to)
                    ? 'text-brand-600'
                    : 'text-charcoal-700 hover:text-charcoal-950 hover:bg-charcoal-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              to="/shop"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-md text-charcoal-700 hover:bg-charcoal-50"
              aria-label="Search tyres"
            >
              <Search className="h-5 w-5" />
            </Link>
            <Link
              to="/cart"
              className="flex h-10 w-10 items-center justify-center rounded-md text-charcoal-700 hover:bg-charcoal-50 relative"
              aria-label={`Cart with ${itemCount} item${itemCount === 1 ? '' : 's'}`}
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white ring-2 ring-white">
                  {itemCount}
                </span>
              )}
            </Link>
            <Link
              to="/shop"
              className="hidden md:inline-flex ml-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
            >
              Find Tyres
            </Link>

            <button
              type="button"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-md text-charcoal-800"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-charcoal-100 bg-white">
            <nav className="container py-3 flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-3 text-sm font-medium rounded-md ${
                    isActive(link.to)
                      ? 'text-brand-600 bg-brand-50'
                      : 'text-charcoal-800 hover:bg-charcoal-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/shop"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-md bg-brand-600 px-3 py-3 text-center text-sm font-semibold text-white"
              >
                Find Tyres
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-md border border-charcoal-200 px-3 py-3 text-center text-sm font-semibold text-charcoal-800"
              >
                <ShoppingCart className="h-4 w-4" /> Cart{itemCount > 0 ? ` (${itemCount})` : ''}
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
