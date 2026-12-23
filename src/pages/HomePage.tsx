import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Download,
  Lock,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { CategoryDTO, ProductDTO, ReviewDTO } from '../../shared/types';
import { ProductCard } from '../components/ProductCard';
import { AIProductFinder } from '../components/AIProductFinder';
import { EmptyState, SafeImage, SkeletonCard, UserAvatar } from '../components/ui/Primitives';

interface FeaturedCreator {
  id: string;
  name: string;
  image?: string | null;
  storeName: string;
  storeBio: string;
  isVerifiedSeller: boolean;
  publishedCount: number;
  totalSales: number;
  averageRating: number;
}

interface HomePayload {
  featuredProducts: ProductDTO[];
  trendingProducts: ProductDTO[];
  recentProducts: ProductDTO[];
  featuredCreators: FeaturedCreator[];
  reviews: ReviewDTO[];
  categories: CategoryDTO[];
  stats: {
    totalProducts: number;
    totalSales: number;
    averageRating: number;
    totalCreators: number;
  };
}

const HERO_IMAGE = '/src/assets/images/hero_marketplace_showcase_1797525489014.jpg';

export function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<HomePayload>('/api/public/home')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load marketplace data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div>
      {/* 1. Hero Section & Marketplace Search */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-medium text-blue-600">
                Multi-Vendor Digital Product Marketplace
              </p>
              <h1
                className="mt-3 font-bold tracking-tight text-slate-900 leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Production-ready digital assets built by independent studios.
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Discover vetted Figma UI kits, tokenized design systems, website templates, 3D icons,
                and full-stack TypeScript starters with instant private downloads.
              </p>

              {/* Marketplace Search Bar */}
              <form onSubmit={handleSearch} className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-xl">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search UI kits, Figma, React, 3D icons..."
                    aria-label="Search marketplace products"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Search Catalog
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                >
                  Explore all products <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span aria-hidden="true">·</span>
                <Link to="/ai-finder" className="hover:text-slate-900 transition-colors">
                  Try AI Product Finder
                </Link>
                <span aria-hidden="true">·</span>
                <Link to="/become-a-seller" className="hover:text-slate-900 transition-colors">
                  Keep 90% as a Seller
                </Link>
              </div>
            </motion.div>

            {/* Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="h-full min-h-[280px] rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden shadow-sm">
                <SafeImage
                  src={HERO_IMAGE}
                  alt="PixelMart digital design systems and UI kits showcase"
                  fallbackTitle="PixelMart Studio Showcase"
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>
          </div>

          {/* Full-width Quantitative Strip + Category Links */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {data ? data.stats.totalProducts : '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Approved digital products</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {data ? data.stats.totalSales.toLocaleString() : '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Verified commercial licenses</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {data && data.stats.averageRating > 0 ? `${data.stats.averageRating.toFixed(1)} / 5` : '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Average verified buyer rating</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">90%</p>
              <p className="mt-0.5 text-xs text-slate-500">Net earnings paid to creators</p>
            </div>
          </div>

          {data && data.categories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-2">Browse by category:</span>
              {data.categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/explore?category=${encodeURIComponent(cat.slug)}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap"
                >
                  {cat.name}{' '}
                  <span className="text-slate-400 font-mono tabular-nums ml-1">{cat.productCount}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {error && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <EmptyState
            title="Live catalog waiting for database connection"
            description={error}
            action={
              <Link
                to="/explore"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Open Explore Catalog
              </Link>
            }
          />
        </section>
      )}

      {/* 2. Featured Products (6 approved products from MongoDB) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Products</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Top-rated approved releases vetted for architecture, documentation, and commercial readiness.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : data && data.featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : !error ? (
          <EmptyState
            title="No featured products yet"
            description="Approved digital products submitted by creators will appear here automatically."
          />
        ) : null}
      </section>

      {/* 3. Trending Products (Sorted by totalSales) */}
      <section className="border-y border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Trending Now</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Ranked dynamically by verified sales volume across the PixelMart catalog.
              </p>
            </div>
            <Link
              to="/explore?sort=best_selling"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-600 whitespace-nowrap"
            >
              Browse best sellers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : data && data.trendingProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {data.trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* 4. AI Product Finder Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <AIProductFinder compact />
      </section>

      {/* 5. Featured Creators */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Creators</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Independent design studios and engineers publishing commercial-grade digital toolkits.
              </p>
            </div>
            <Link
              to="/become-a-seller"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              Apply as a creator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.featuredCreators ?? []).map((creator) => (
              <Link
                key={creator.id}
                to={`/creators/${creator.id}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-sm transition-all flex flex-col"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar name={creator.name} image={creator.image} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 truncate">
                        {creator.storeName}
                      </h3>
                      {creator.isVerifiedSeller && (
                        <BadgeCheck className="h-4 w-4 text-blue-600 shrink-0" aria-label="Verified Seller" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">by {creator.name}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {creator.storeBio || 'Independent digital asset creator on PixelMart.'}
                </p>
                <div className="mt-auto pt-4 flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums">
                  <span>{creator.publishedCount} products</span>
                  <span aria-hidden="true">·</span>
                  <span>{creator.totalSales} sales</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose PixelMart */}
      <section className="border-y border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Why teams choose PixelMart</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every listing goes through manual moderation, private vault hosting, and verified purchase reviews.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">Curated Quality Review</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every submitted product starts in moderation review so buyers never waste time on broken templates or unlicensed files.
              </p>
            </div>
            <div className="space-y-2.5">
              <Lock className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">Private Download Authorization</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Source archives live outside public directories and stream strictly after server-verified Stripe settlement.
              </p>
            </div>
            <div className="space-y-2.5">
              <CheckCircle2 className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">Verified Buyer Reviews Only</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Only accounts with a confirmed paid order can publish ratings, preventing synthetic reviews and self-promotion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews (4+ genuine reviews from MongoDB) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Verified Customer Reviews</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Real feedback written by confirmed PixelMart buyers directly from their purchase history.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(data?.reviews ?? []).slice(0, 6).map((review) => (
            <div key={review.id} className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                  />
                ))}
                <span className="ml-2 text-xs font-mono text-slate-500 tabular-nums">
                  {review.rating}.0
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed flex-1">“{review.comment}”</p>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar name={review.buyerName} image={review.buyerImage} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{review.buyerName}</p>
                    {review.productSlug && (
                      <Link
                        to={`/products/${review.productSlug}`}
                        className="text-[11px] text-blue-600 hover:underline truncate block"
                      >
                        {review.productTitle}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Recently Added Products */}
      <section className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Recently Added</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                The latest newly approved digital releases published to the catalog.
              </p>
            </div>
            <Link
              to="/explore?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-600 whitespace-nowrap"
            >
              See newest releases <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.recentProducts ?? []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How PixelMart Works</h2>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border-t border-slate-200 pt-5">
            <p className="text-xs font-mono font-semibold text-blue-600">01</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">Discover & Compare</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Filter by software format, category, rating, and price—or describe your project to our AI Finder to surface exact catalog matches.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-5">
            <p className="text-xs font-mono font-semibold text-blue-600">02</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">Verified Stripe Checkout</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Apply valid promo codes like <span className="font-mono font-medium text-slate-800">PIXEL20</span> and settle securely through Stripe with backend payment confirmation.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-5">
            <p className="text-xs font-mono font-semibold text-blue-600">03</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">Instant Private Download</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Access your purchased digital files anytime from your Buyer Dashboard and share verified reviews with the community.
            </p>
          </div>
        </div>
      </section>

      {/* 10. Become a Seller CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl bg-slate-900 px-8 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 text-white">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-300">For Designers, Studios & Engineers</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
              Sell your digital products and keep 90% of every verified sale.
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Launch your creator storefront on PixelMart with private file delivery, automated Stripe
              checkout, real-time sales analytics, and verified creator badges.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/become-a-seller"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Become a Seller
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Explore Catalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
