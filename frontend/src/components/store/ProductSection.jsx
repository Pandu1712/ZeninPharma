import { Link } from 'react-router-dom';
import { ArrowRight, PackageOpen } from 'lucide-react';
import { useProducts } from '../../hooks/useCatalogue.js';
import { useAddToCart } from '../../hooks/useCartWishlist.js';
import Badge from '../ui/Badge.jsx';
import ProductCard from '../ui/ProductCard.jsx';
import { ProductGridSkeleton } from '../ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../ui/StateFeedback.jsx';

export default function ProductSection({
  badge,
  badgeTone = 'mint',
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

  return (
    <section className="mx-auto max-w-[1920px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="border-l-4 border-pharma-600 pl-4">
          {badge && <Badge tone={badgeTone}>{badge}</Badge>}
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-600 lg:whitespace-nowrap">{subtitle}</p>
          )}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paleblue-200 bg-white px-4 py-2 text-xs font-bold text-navy-900 shadow-2xs transition-colors hover:border-pharma-600 hover:bg-mint-50 hover:text-pharma-700"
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
    </section>
  );
}
