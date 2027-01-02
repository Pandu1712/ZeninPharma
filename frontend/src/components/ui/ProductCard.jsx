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
    <article className="group flex flex-col justify-between rounded-2xl border border-mint-200/90 bg-white p-3 shadow-[0_8px_28px_-10px_rgba(12,35,64,0.10)] transition-all duration-200 hover:-translate-y-1 hover:border-pharma-500/70 hover:shadow-[0_16px_36px_-12px_rgba(21,138,67,0.20)] sm:rounded-3xl sm:p-5">
      <div>
        {/* Top Row: Dosage Pill & Pack Size */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <span className="inline-flex max-w-[68%] truncate items-center rounded-full bg-mint-100 px-2 py-0.5 text-[9px] font-bold tracking-wide text-pharma-700 uppercase sm:max-w-none sm:px-3 sm:py-1 sm:text-[10px]">
            {product.dosageForm || 'Formulation'}
          </span>
          {product.packSize && (
            <span className="truncate text-[9.5px] font-semibold text-navy-900/75 sm:text-[11px]">
              {product.packSize}
            </span>
          )}
        </div>

        {/* Floating Product Display over 3D marble podium stage with fresh leaves */}
        <Link
          to={`/products/${product.slug}`}
          className="relative mt-1.5 flex h-36 items-end justify-center overflow-visible rounded-xl pb-6 sm:mt-2 sm:h-52 sm:rounded-2xl sm:pb-10"
        >
          {/* Fresh botanical green leaves peeking from behind left edge of stage */}
          <img
            src={leavesLeft}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 -left-1 z-0 h-11 w-auto select-none object-contain opacity-95 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 sm:bottom-10 sm:h-16"
          />

          {/* 3D White Carrara Marble Cylindrical Podium Stage */}
          <img
            src={marblePodium}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-[1] mx-auto w-[98%] select-none object-contain sm:w-[96%]"
          />

          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="relative z-10 max-h-[108px] w-auto max-w-[92%] object-contain transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105 sm:max-h-[154px] sm:max-w-[90%]"
            />
          ) : (
            <Pill className="relative z-10 mb-5 h-8 w-8 text-navy-700/40 sm:mb-8 sm:h-10 sm:w-10" aria-hidden="true" />
          )}

          {product.requiresPrescription && (
            <span className="absolute top-0.5 left-0.5 z-20 scale-90 origin-top-left sm:top-1 sm:left-1 sm:scale-100">
              <Badge tone="blush">Rx Required</Badge>
            </span>
          )}
        </Link>

        {/* Product Title & Composition */}
        <div className="mt-2.5 space-y-1 sm:mt-4">
          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="line-clamp-2 text-[13px] leading-snug font-extrabold tracking-tight text-navy-950 transition-colors group-hover:text-pharma-700 sm:text-[17px]">
              {product.name}
            </h3>
          </Link>

          {product.composition && (
            <p className="line-clamp-2 min-h-[2rem] text-[10.5px] leading-relaxed text-slate-600 sm:min-h-[2.25rem] sm:text-xs">
              {product.composition}
            </p>
          )}
        </div>
      </div>

      {/* Price, Stock & Action Row */}
      <div className="mt-3 flex flex-col gap-2 border-t border-mint-100 pt-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-start sm:gap-2">
          <div className="flex items-baseline gap-1 sm:gap-1.5">
            <span className="text-sm font-extrabold text-navy-950 sm:text-lg">
              ₹{price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] text-slate-400 line-through sm:text-[11px]">
                ₹{mrp.toFixed(2)}
              </span>
            )}
          </div>
          <span className="hidden h-4 w-px bg-mint-200 sm:inline-block" aria-hidden="true" />
          <span
            className={`inline-flex items-center gap-0.5 text-[10px] font-bold sm:gap-1 sm:text-[11px] ${
              inStock ? 'text-pharma-700' : 'text-rose-600'
            }`}
          >
            {inStock && <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />}
            {inStock ? 'In Stock' : 'Out'}
          </span>
        </div>

        {product.requiresPrescription ? (
          <Link to={`/products/${product.slug}`} className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              Rx Details
            </Button>
          </Link>
        ) : (
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={() => onAddToCart?.(product)}
            className={`inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold text-white shadow-xs transition-colors cursor-pointer sm:w-auto sm:px-3.5 sm:text-xs ${
              inStock
                ? 'bg-pharma-700 hover:bg-navy-900'
                : 'cursor-not-allowed bg-slate-300 text-slate-500'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {adding ? '...' : (
              <>
                <span className="sm:hidden">Add to Cart</span>
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
