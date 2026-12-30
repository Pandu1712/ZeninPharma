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
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          {badge && <Badge tone={badgeTone}>{badge}</Badge>}
          <h2 className="mt-2 text-2xl font-extrabold text-navy-950 sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-pharma-700 hover:text-navy-900"
        >
          View All
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
                onAddToCart={(p) => addToCart.mutate({ productId: p.id, quantity: 1 })}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
