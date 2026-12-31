import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen } from 'lucide-react';
import { useCategories } from '../hooks/useCatalogue.js';
import Badge from '../components/ui/Badge.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';

export default function CategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch } = useCategories();

  return (
    <div className="mx-auto max-w-[1920px] px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta
        title="Product Categories"
        description="Explore Zenin Pharmaceuticals product categories."
      />
      <Badge tone="mint">Catalogue Directory</Badge>
      <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">
        Product Categories
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Browse formulations organized by therapeutic and wellness categories.
      </p>

      <div className="mt-8">
        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Skeleton key={n} className="h-32 w-full rounded-3xl" />
            ))}
          </div>
        )}
        {isError && (
          <ErrorState
            title="Could not load categories"
            message="Please try again."
            onRetry={refetch}
          />
        )}
        {!isLoading && !isError && categories.length === 0 && (
          <EmptyState
            icon={FolderOpen}
            title="No categories published yet"
            description="Categories from the Zenin Pharmaceuticals catalogue will appear here."
          />
        )}
        {!isLoading && !isError && categories.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categories/${cat.slug}`}
                className="flex flex-col justify-between rounded-3xl border border-paleblue-200 bg-white p-6 transition-colors hover:border-pharma-600 hover:bg-mint-50/40"
              >
                <div>
                  <h2 className="text-lg font-bold text-navy-950">{cat.name}</h2>
                  {cat.description && (
                    <p className="mt-2 text-sm text-slate-600">{cat.description}</p>
                  )}
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-pharma-700">
                  View Products <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
