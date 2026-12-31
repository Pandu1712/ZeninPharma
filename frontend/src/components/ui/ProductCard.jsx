import { Link } from 'react-router-dom';
import { Pill, ShoppingBag } from 'lucide-react';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

/**
 * Reusable pharmaceutical product card driven strictly by database product records.
 */
export default function ProductCard({ product, onAddToCart, adding = false }) {
  if (!product) return null;

  const inStock = Number(product.quantityAvailable ?? 0) > 0;
  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const hasDiscount = mrp > price && price > 0;

  return (
    <article className="flex flex-col justify-between rounded-3xl border border-paleblue-200 bg-white p-4 transition-shadow duration-150 hover:shadow-md">
      <div>
        {/* Product Image */}
        <Link
          to={`/products/${product.slug}`}
          className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-white"
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-1"
            />
          ) : (
            <Pill className="h-10 w-10 text-navy-700/40" aria-hidden="true" />
          )}

          {product.requiresPrescription && (
            <span className="absolute top-2.5 left-2.5">
              <Badge tone="blush">Rx Required</Badge>
            </span>
          )}
        </Link>

        {/* Metadata */}
        <div className="mt-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-pharma-700 uppercase">
              {product.dosageForm || 'Formulation'}
            </span>
            {product.packSize && (
              <span className="text-[11px] text-slate-500">{product.packSize}</span>
            )}
          </div>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="line-clamp-2 text-base font-bold text-navy-950 hover:text-pharma-700">
              {product.name}
            </h3>
          </Link>

          {product.composition && (
            <p className="line-clamp-1 text-xs text-slate-500">{product.composition}</p>
          )}
        </div>
      </div>

      {/* Price & Action */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-navy-950">₹{price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">₹{mrp.toFixed(2)}</span>
            )}
          </div>
          <span
            className={`text-[11px] font-semibold ${
              inStock ? 'text-pharma-600' : 'text-rose-600'
            }`}
          >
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
          <Button
            variant={inStock ? 'pharma' : 'outline'}
            size="sm"
            disabled={!inStock}
            loading={adding}
            onClick={() => onAddToCart?.(product)}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </Button>
        )}
      </div>
    </article>
  );
}
