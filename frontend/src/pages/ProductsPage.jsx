import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Filter, PackageOpen, Search } from 'lucide-react';
import { useCategories, useProducts } from '../hooks/useCatalogue.js';
import { useAddToCart } from '../hooks/useCartWishlist.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import ProductCard from '../components/ui/ProductCard.jsx';
import { ProductGridSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';

export default function ProductsPage({ mode = 'all' }) {
  const { slug: categorySlugParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    categorySlugParam || searchParams.get('category') || ''
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const { data: categories = [] } = useCategories();
  const { data, isLoading, isError, refetch } = useProducts({
    q: query,
    category: selectedCategory,
    form: searchParams.get('form') || '',
    minPrice,
    maxPrice,
    featured: searchParams.get('featured') === 'true',
    bestseller: searchParams.get('bestseller') === 'true',
    newArrival: searchParams.get('newArrival') === 'true',
    herbal: searchParams.get('herbal') === 'true',
    sort,
    page,
    limit: 12,
  });

  const products = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };
  const addToCart = useAddToCart();

  const handleQueryChange = (val) => {
    setQuery(val);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (val.trim()) next.set('q', val);
    else next.delete('q');
    setSearchParams(next);
  };

  const pageTitle =
    mode === 'search'
      ? 'Search Results'
      : categorySlugParam
        ? `Category: ${categorySlugParam}`
        : 'All Products';

  return (
    <div className="mx-auto max-w-[1920px] px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta
        title={pageTitle}
        description="Browse quality-assured pharmaceutical and wellness products from Zenin Pharmaceuticals."
      />

      <div className="flex flex-col justify-between gap-4 border-b border-paleblue-100 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="blue">Zenin Product Catalogue</Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">{pageTitle}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time inventory and verified product specifications from our database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search name, composition, SKU..."
              aria-label="Search products"
              className="w-full rounded-xl border border-paleblue-200 bg-paleblue-50/50 py-2.5 pr-4 pl-10 text-sm text-navy-900 focus:border-pharma-600 focus:bg-white focus:outline-none"
            />
          </div>

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Min ₹"
            aria-label="Minimum price"
            className="w-24 rounded-xl border border-paleblue-200 bg-white px-3 py-2.5 text-xs font-medium text-navy-900 focus:border-pharma-600 focus:outline-none"
          />

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max ₹"
            aria-label="Maximum price"
            className="w-24 rounded-xl border border-paleblue-200 bg-white px-3 py-2.5 text-xs font-medium text-navy-900 focus:border-pharma-600 focus:outline-none"
          />

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-paleblue-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 focus:border-pharma-600 focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          Category:
        </span>
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('');
            setPage(1);
          }}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
            selectedCategory === ''
              ? 'bg-navy-900 text-white'
              : 'border border-paleblue-200 bg-white text-navy-900 hover:bg-paleblue-50'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.slug);
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-navy-900 text-white'
                : 'border border-paleblue-200 bg-white text-navy-900 hover:bg-paleblue-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {isLoading && <ProductGridSkeleton count={8} />}
        {isError && (
          <ErrorState
            title="Could not load catalogue"
            message="Please ensure the backend server and database are reachable."
            onRetry={refetch}
          />
        )}
        {!isLoading && !isError && products.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title={query ? `No products match "${query}"` : 'No products in catalogue yet'}
            description="Products imported from the official Zenin Pharmaceuticals catalogue will appear here once verified by an administrator."
          />
        )}
        {!isLoading && !isError && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  adding={addToCart.isPending}
                  onAddToCart={(p) => addToCart.mutate({ productId: p.id, quantity: 1 })}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-between border-t border-paleblue-100 pt-6">
              <p className="text-xs text-slate-500">
                Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> (
                {pagination.total} items)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
