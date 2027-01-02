import { Link } from 'react-router-dom';
import { CheckCircle2, Pill, ShoppingBag } from 'lucide-react';
import Badge from './Badge.jsx';
import Button from './Button.jsx';
import marblePodium from '../../assets/stage-marble-podium.png';
import leavesLeft from '../../assets/stage-leaves-left.png';

/**
 * Floating pharmaceutical product card (Concept 03) driven strictly by database records.
 * Uses transparent PNG versions of the existing authentic product images without replacing them.
 */
export default function ProductCard({ product, onAddToCart, adding = false }) {
  if (!product) return null;

  const inStock = Number(product.quantityAvailable ?? 0) > 0;
  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const hasDiscount = mrp > price && price > 0;
  const imageSrc = product.imageUrl ? product.imageUrl.replace(/\.jpg$/i, '.png') : null;

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-mint-200/90 bg-white p-5 shadow-[0_8px_28px_-10px_rgba(12,35,64,0.10)] transition-all duration-200 hover:-translate-y-1 hover:border-pharma-500/70 hover:shadow-[0_16px_36px_-12px_rgba(21,138,67,0.20)]">
      <div>
        {/* Top Row: Dosage Pill & Pack Size */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-mint-100 px-3 py-1 text-[10px] font-bold tracking-wide text-pharma-700 uppercase">
            {product.dosageForm || 'Formulation'}
          </span>
          {product.packSize && (
            <span className="text-[11px] font-semibold text-navy-900/75">{product.packSize}</span>
          )}
        </div>

        {/* Floating Product Display over 3D marble podium stage with fresh leaves */}
        <Link
          to={`/products/${product.slug}`}
          className="relative mt-2 flex h-52 items-end justify-center overflow-visible rounded-2xl pb-10"
        >
          {/* Fresh botanical green leaves peeking from behind left edge of stage */}
          <img
            src={leavesLeft}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 -left-1 z-0 h-16 w-auto select-none object-contain opacity-95 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
          />

          {/* 3D White Carrara Marble Cylindrical Podium Stage */}
          <img
            src={marblePodium}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-[1] mx-auto w-[96%] select-none object-contain"
          />

          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="relative z-10 max-h-[154px] w-auto max-w-[90%] object-contain transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105"
            />
          ) : (
            <Pill className="relative z-10 mb-8 h-10 w-10 text-navy-700/40" aria-hidden="true" />
          )}

          {product.requiresPrescription && (
            <span className="absolute top-1 left-1 z-20">
              <Badge tone="blush">Rx Required</Badge>
            </span>
          )}
        </Link>

        {/* Product Title & Composition */}
        <div className="mt-4 space-y-1">
          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="line-clamp-2 text-[17px] leading-snug font-extrabold tracking-tight text-navy-950 transition-colors group-hover:text-pharma-700">
              {product.name}
            </h3>
          </Link>

          {product.composition && (
            <p className="line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-slate-600">
              {product.composition}
            </p>
          )}
        </div>
      </div>

      {/* Price, Stock & Action Row */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-mint-100 pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-navy-950">₹{price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-[11px] text-slate-400 line-through">₹{mrp.toFixed(2)}</span>
            )}
          </div>
          <span className="hidden h-4 w-px bg-mint-200 sm:inline-block" aria-hidden="true" />
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold ${
              inStock ? 'text-pharma-700' : 'text-rose-600'
            }`}
          >
            {inStock && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        {product.requiresPrescription ? (
          <Link to={`/products/${product.slug}`}>
            <Button variant="outline" size="sm">
              Rx Details
            </Button>
          </Link>
        ) : (
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={() => onAddToCart?.(product)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer ${
              inStock
                ? 'bg-pharma-700 hover:bg-navy-900'
                : 'cursor-not-allowed bg-slate-300 text-slate-500'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {adding ? '...' : 'Add'}
          </button>
        )}
      </div>
    </article>
  );
}
