import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Search, Sparkles } from 'lucide-react';
import { apiFetch, formatCurrency } from '../lib/api';
import type { AIRecommendationResponse } from '../../shared/types';
import { SafeImage } from './ui/Primitives';

const EXAMPLE_PROMPTS = [
  'I need an enterprise SaaS analytics dashboard UI kit in Figma under $70',
  'Full-stack React and MongoDB starter kit with Stripe checkout already structured',
  'Matte 3D interface icons for a clean fintech landing page',
  'Editorial agency portfolio website template with fast typography',
];

export function AIProductFinder({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIRecommendationResponse | null>(null);

  const runQuery = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 4) {
      setError('Please describe the digital asset you need in at least a few words.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AIRecommendationResponse>('/api/ai/recommendations', {
        method: 'POST',
        body: JSON.stringify({
          query: trimmed,
          maxBudget: maxBudget ? Number(maxBudget) : undefined,
        }),
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate recommendations right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runQuery(query);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-blue-600 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Marketplace Recommendations
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900">
            Describe what you are building
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Matches your brief exclusively against verified, approved assets currently in PixelMart.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Figma design system with tokens for a B2B SaaS app under $100..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="w-full md:w-36">
          <input
            type="number"
            min={5}
            max={5000}
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max $ (opt)"
            aria-label="Maximum budget in USD"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none tabular-nums"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? 'Analyzing catalog...' : 'Find Matches'}
        </button>
      </form>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">Try asking:</span>
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setQuery(prompt);
                void runQuery(prompt);
              }}
              className="text-left text-slate-600 hover:text-blue-600 underline decoration-slate-300 underline-offset-4 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-4 flex gap-4">
              <div className="h-24 w-32 rounded-lg bg-slate-100 shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-2/3 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {result && !loading && (
        <div className="mt-6 pt-6 border-t border-slate-200 space-y-5">
          <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>

          {result.recommendations.length === 0 ? (
            <p className="text-sm text-slate-500">
              No exact matches found in the live catalog for this filter. Try removing the budget cap or browsing{' '}
              <Link to="/explore" className="text-blue-600 font-medium hover:underline">
                all approved products
              </Link>
              .
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.recommendations.map(({ product, matchReason, fitScoreLabel }) => (
                <Link
                  key={product.id}
                  to={`/products/${product.slug}`}
                  className="group flex flex-col sm:flex-row gap-4 rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:bg-slate-50/50 transition-all"
                >
                  <div className="sm:w-36 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <SafeImage
                      src={product.thumbnailUrl}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-blue-600">{fitScoreLabel}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(product.effectivePrice)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-blue-600 line-clamp-1">
                      {product.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {matchReason}
                    </p>
                    <span className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-700 group-hover:text-blue-600">
                      Inspect product <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
