import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { CategoryDTO, PaginatedResponse, ProductDTO } from '../../shared/types';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, PaginationBar, SkeletonCard } from '../components/ui/Primitives';

interface ExploreResponse extends PaginatedResponse<ProductDTO> {
  availableFileTypes: string[];
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [data, setData] = useState<ExploreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Synced URL query parameters (Challenge 1 & Challenge 2)
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const fileType = searchParams.get('fileType') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'best_selling';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    apiFetch<{ categories: CategoryDTO[] }>('/api/public/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category && category !== 'all') qs.set('category', category);
    if (fileType && fileType !== 'all') qs.set('fileType', fileType);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (minRating) qs.set('minRating', minRating);
    qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('pageSize', '9');

    apiFetch<ExploreResponse>(`/api/public/products?${qs.toString()}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, fileType, minPrice, maxPrice, minRating, sort, page]);

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === 'all') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (!('page' in updates)) {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam({ q: searchInput.trim() || null });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Explore Digital Products</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Search, filter, and sort across approved commercial assets directly from our live catalog.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-96">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, tag, or format..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-slate-500" />
              Filters
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Category Filter */}
          <div className="border-t border-slate-200 pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Category</label>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => updateParam({ category: null })}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                  category === 'all'
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => updateParam({ category: c.slug })}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                    category === c.slug
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{c.name}</span>
                  <span className="text-xs font-mono opacity-70 tabular-nums">{c.productCount}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="border-t border-slate-200 pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Price Range (USD)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => updateParam({ minPrice: e.target.value || null })}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-mono text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => updateParam({ maxPrice: e.target.value || null })}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-mono text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div className="border-t border-slate-200 pt-4">
            <label htmlFor="rating-filter" className="block text-xs font-semibold text-slate-700 mb-2">
              Minimum Rating
            </label>
            <select
              id="rating-filter"
              value={minRating}
              onChange={(e) => updateParam({ minRating: e.target.value || null })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Any rating</option>
              <option value="4.5">4.5 stars & up</option>
              <option value="4">4.0 stars & up</option>
              <option value="3">3.0 stars & up</option>
            </select>
          </div>

          {/* File Type Filter */}
          <div className="border-t border-slate-200 pt-4">
            <label htmlFor="filetype-filter" className="block text-xs font-semibold text-slate-700 mb-2">
              File Format
            </label>
            <select
              id="filetype-filter"
              value={fileType}
              onChange={(e) => updateParam({ fileType: e.target.value || null })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All file types</option>
              {(data?.availableFileTypes ?? []).map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <p className="text-sm text-slate-600 tabular-nums">
              {loading
                ? 'Searching catalog...'
                : `${data?.totalCount ?? 0} approved ${data?.totalCount === 1 ? 'product' : 'products'} found`}
              {q ? ` for "${q}"` : ''}
            </p>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="best_selling">Best Selling</option>
                <option value="newest">Recently Added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {error ? (
            <EmptyState title="Could not load products" description={error} />
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="mt-8">
                <PaginationBar
                  currentPage={data.currentPage}
                  totalPages={data.totalPages}
                  totalCount={data.totalCount}
                  pageSize={data.pageSize}
                  onPageChange={(nextPage) => updateParam({ page: String(nextPage) })}
                />
              </div>
            </>
          ) : (
            <EmptyState
              title="No matching digital products"
              description="Try adjusting your search keywords, price bounds, or file format filters."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Clear all filters
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
