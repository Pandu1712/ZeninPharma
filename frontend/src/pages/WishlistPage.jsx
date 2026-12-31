import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useMoveWishlistToCart, useWishlist } from '../hooks/useCartWishlist.js';
import { useAuthStore } from '../store/useAuthStore.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import ProductCard from '../components/ui/ProductCard.jsx';
import { ProductGridSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/StateFeedback.jsx';

export default function WishlistPage() {
  const user = useAuthStore((s) => s.user);
  const { data: items = [], isLoading } = useWishlist();
  const moveToCart = useMoveWishlistToCart();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[1920px] px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta title="Wishlist" description="Your saved Zenin Pharmaceuticals products." />
      <Badge tone="blush">Saved Items</Badge>
      <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">My Wishlist</h1>

      <div className="mt-8">
        {!user && (
          <EmptyState
            icon={Heart}
            title="Sign in to access your wishlist"
            description="Save your frequently ordered products for quick reordering."
            actionLabel="Sign In"
            onAction={() => navigate('/account')}
          />
        )}

        {user && isLoading && <ProductGridSkeleton count={4} />}

        {user && !isLoading && items.length === 0 && (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save it here."
            actionLabel="Browse Catalogue"
            onAction={() => navigate('/products')}
          />
        )}

        {user && !isLoading && items.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((product) => (
              <div key={product.id} className="space-y-2">
                <ProductCard
                  product={product}
                  adding={moveToCart.isPending}
                  onAddToCart={(p) => moveToCart.mutate({ productId: p.id })}
                />
                <Button
                  variant="softMint"
                  size="sm"
                  className="w-full"
                  loading={moveToCart.isPending}
                  onClick={() => moveToCart.mutate({ productId: product.id })}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Move to Cart
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
