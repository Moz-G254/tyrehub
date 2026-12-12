import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';
import { Link } from '@/router';

export function Footer() {
  return (
    <footer className="bg-charcoal-950 text-charcoal-300">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center">
              <img
                src="/Australian_Tyre_Hub_Speed_Logo.png"
                alt="Australian Tyre Hub"
                className="h-12 w-auto max-w-[220px] object-contain"
              />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-400">
              Premium tyres and expert fitting advice for Australian roads. Stocking the
              world&apos;s leading brands at honest, everyday prices.
            </p>
            <div className="mt-5 flex gap-3">
              {[Facebook, Instagram, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#/"
                  onClick={(e) => e.preventDefault()}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-charcoal-900 text-charcoal-300 hover:bg-brand-600 hover:text-white transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Shop
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/shop" className="hover:text-white transition-colors">All Tyres</Link></li>
              <li><Link to="/shop?cat=Passenger" className="hover:text-white transition-colors">Passenger</Link></li>
              <li><Link to="/shop?cat=SUV+%26+4x4" className="hover:text-white transition-colors">SUV &amp; 4x4</Link></li>
              <li><Link to="/shop?cat=Performance" className="hover:text-white transition-colors">Performance</Link></li>
              <li><Link to="/shop?cat=Light+Truck" className="hover:text-white transition-colors">Light Truck</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Fitting Partners</a></li>
              <li><a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Shipping &amp; Returns</a></li>
              <li><a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Warranty</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-500" />
                <span>14 Workshop Lane, Preston VIC 3072</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4.5 w-4.5 shrink-0 text-brand-500" />
                <span>1300 894 737</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4.5 w-4.5 shrink-0 text-brand-500" />
                <span>support@tyrehub.com.au</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-charcoal-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-charcoal-500">
          <p>&copy; {new Date().getFullYear()} TyreHub Australia Pty Ltd. ABN 48 629 103 882.</p>
          <div className="flex gap-5">
            <a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white">Privacy</a>
            <a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white">Terms</a>
            <a href="#/" onClick={(e) => e.preventDefault()} className="hover:text-white">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
