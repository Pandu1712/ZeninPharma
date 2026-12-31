import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Filter, PackageOpen, Search } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import { EmptyState } from '../components/ui/StateFeedback.jsx';

const FILTER_TABS = ['All Formulations', 'Wellness & Daily Care', 'Specialty Care', 'OTC Essentials'];

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState('All Formulations');

  const handleSearchChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-[1920px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-paleblue-100 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="blue">Zenin Product Catalogue</Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">
            Pharmaceutical &amp; Wellness Catalogue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse verified formulations once the official Zenin product catalogue is connected.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={handleSearchChange}
            placeholder="Filter by name or composition..."
            aria-label="Filter catalogue"
            className="w-full rounded-xl border border-paleblue-200 bg-paleblue-50/50 py-2.5 pr-4 pl-10 text-sm text-navy-900 placeholder:text-slate-400 focus:border-pharma-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          Category:
        </span>
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-navy-900 text-white'
                  : 'border border-paleblue-200 bg-white text-navy-900 hover:bg-paleblue-50'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Honest Empty State (no invented products) */}
      <div className="mt-8">
        <EmptyState
          icon={PackageOpen}
          title={
            query
              ? `No catalogue items match "${query}" yet`
              : `No products loaded in "${activeTab}" yet`
          }
          description="To keep all medical and product data 100% accurate, no placeholder medicines are fabricated. Once the official Zenin Pharmaceuticals catalogue is imported in Phase 4, verified products will appear here."
          actionLabel="Return to Home"
          onAction={() => navigate('/')}
        />
      </div>
    </div>
  );
}
