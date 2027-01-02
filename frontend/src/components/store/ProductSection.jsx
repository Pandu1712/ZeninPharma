import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, PackageOpen } from 'lucide-react';
import { useProducts } from '../../hooks/useCatalogue.js';
import { useAddToCart } from '../../hooks/useCartWishlist.js';
import ProductCard from '../ui/ProductCard.jsx';
import { ProductGridSkeleton } from '../ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../ui/StateFeedback.jsx';
import decoTablets from '../../assets/deco-tablets-cluster.png';

export default function ProductSection({
  badge,
  title,
  subtitle,
  filters = {},
  viewAllTo = '/products',
  emptyTitle = 'No products available yet',
  emptyDescription = 'Verified products from the Zenin Pharmaceuticals catalogue will appear here once published.',
}) {
  const { data, isLoading, isError, refetch } = useProducts(filters);
  const products = data?.items || [];
  const addToCart = useAddToCart();

  // Split title cleanly so the last word renders in pharma green (Concept 03)
  const words = String(title || '').trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : '';
  const leadTitle = words.join(' ');

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f4fbf6] via-[#f8fcf9] to-[#eef7f1] py-7">
      {/* Soft blurred botanical leaves background (Concept 03) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 140"
        className="pointer-events-none absolute -top-6 -left-10 z-0 h-36 w-52 -rotate-12 opacity-40 blur-[3px]"
      >
        <path
          d="M10 120 C20 35, 115 10, 200 22 C175 95, 95 130, 10 120 Z"
          fill="#5eb03f"
        />
        <path d="M18 118 C75 82, 130 58, 190 26" stroke="#dff5e5" strokeWidth="3" fill="none" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        className="pointer-events-none absolute -top-8 -right-8 z-0 h-44 w-64 rotate-12 opacity-50 blur-[2.5px]"
      >
        <path
          d="M225 10 C150 20, 60 65, 22 145 C110 140, 195 95, 225 10 Z"
          fill="#4c9d32"
        />
        <path d="M218 18 C155 62, 100 100, 32 140" stroke="#e3f7e8" strokeWidth="3" fill="none" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-0 h-14 w-full opacity-55"
      >
        <path
          fill="#c7ecd7"
          d="M0,45 C320,95 640,5 960,50 C1200,82 1350,35 1440,50 L1440,90 L0,90 Z"
        />
      </svg>

      {/* Bottom-right decorative tablets, green capsule & leaf cluster */}
      <img
        src={decoTablets}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-0 z-[2] hidden w-28 select-none object-contain drop-shadow-[0_6px_10px_rgba(12,35,64,0.14)] sm:block md:w-36 lg:right-8 lg:w-40"
      />

      <div className="relative z-10 mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pharma-200/80 bg-pharma-100/90 px-3.5 py-1 text-xs font-bold text-pharma-700">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              {badge}
            </span>
          )}
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            {leadTitle}{' '}
            {lastWord && <span className="text-pharma-700">{lastWord}</span>}
          </h2>
          <svg
            aria-hidden="true"
            viewBox="0 0 160 10"
            className="mt-0.5 h-2 w-28 text-pharma-600"
            fill="none"
          >
            <path
              d="M2 8 C48 2, 108 2, 158 6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-600 lg:whitespace-nowrap">{subtitle}</p>
          )}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pharma-600/40 bg-white px-5 py-2 text-xs font-bold text-navy-950 shadow-xs transition-colors hover:border-pharma-600 hover:bg-mint-50 hover:text-pharma-700"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6">
        {isLoading && <ProductGridSkeleton count={4} />}
        {isError && (
          <ErrorState
            title="Could not load products"
            message="Please check your connection and try again."
            onRetry={refetch}
          />
        )}
        {!isLoading && !isError && products.length === 0 && (
          <EmptyState icon={PackageOpen} title={emptyTitle} description={emptyDescription} />
        )}
        {!isLoading && !isError && products.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                adding={addToCart.isPending}
                onAddToCart={(p) =>
                  addToCart.mutate({
                    productId: p.id,
                    quantity: 1,
                    name: p.name,
                    price: p.price,
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
