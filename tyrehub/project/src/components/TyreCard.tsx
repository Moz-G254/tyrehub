import { Star, Check, ShoppingCart } from 'lucide-react';
import type { Tyre } from '@/data/tyres';
import { formatAud } from '@/data/tyres';
import { Link } from '@/router';
import { useCart } from '@/cart';
import { TyreIcon } from './TyreIcon';

interface TyreCardProps {
  tyre: Tyre;
}

export function TyreCard({ tyre }: TyreCardProps) {
  const { addItem } = useCart();
  const discount = tyre.originalPrice
    ? Math.round(((tyre.originalPrice - tyre.price) / tyre.originalPrice) * 100)
    : 0;

  return (
    <div className="group flex flex-col rounded-xl border border-charcoal-100 bg-white overflow-hidden transition-all duration-300 hover:border-charcoal-300 hover:shadow-xl hover:-translate-y-1">
      <Link to={`/product/${tyre.id}`} className="block">
        {/* Image area */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-charcoal-50 to-charcoal-100 flex items-center justify-center overflow-hidden">
          {(tyre.imageUrls && tyre.imageUrls.length > 0) ? (
            <img
              src={tyre.imageUrls[0]}
              alt={`${tyre.brand} ${tyre.name}`}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <TyreIcon
              size={150}
              className="transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-12"
            />
          )}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <span className="rounded-md bg-charcoal-950/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              {tyre.category}
            </span>
            <span
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold text-white ${
                tyre.condition === 'Used' ? 'bg-charcoal-700' : 'bg-emerald-600'
              }`}
            >
              {tyre.condition}
            </span>
            {discount > 0 && (
              <span className="rounded-md bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">
                {discount}% OFF
              </span>
            )}
          </div>
          {!tyre.inStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="rounded-md bg-charcoal-800 px-3 py-1.5 text-xs font-semibold text-white">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            {tyre.brand}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-charcoal-500">
            <Star className="h-3.5 w-3.5 fill-brand-500 text-brand-500" />
            {tyre.rating}
            <span className="text-charcoal-400">({tyre.reviews})</span>
          </span>
        </div>

        <Link to={`/product/${tyre.id}`}>
          <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-charcoal-900 hover:text-brand-700 transition-colors">
            {tyre.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-charcoal-500">{tyre.size}</p>

        <div className="mt-3 flex items-center gap-2 text-xs text-charcoal-500">
          <span className="rounded bg-charcoal-50 px-2 py-0.5 font-medium">{tyre.terrain}</span>
          {tyre.inStock && (
            <span className="flex items-center gap-1 text-emerald-600">
              <Check className="h-3.5 w-3.5" /> In stock
            </span>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            {tyre.originalPrice && (
              <span className="block text-xs text-charcoal-400 line-through">
                {formatAud(tyre.originalPrice)}
              </span>
            )}
            <span className="font-display text-xl font-extrabold text-charcoal-900">
              {formatAud(tyre.price)}
            </span>
            <span className="text-xs text-charcoal-500"> / tyre</span>
          </div>
          <button
            type="button"
            disabled={!tyre.inStock}
            onClick={() => addItem(tyre, 1)}
            className="flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
