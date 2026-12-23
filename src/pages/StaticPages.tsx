import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BadgeCheck, Loader2, Mail, ShieldAlert } from 'lucide-react';
import { apiFetch, formatDate } from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import type { ProductDTO } from '../../shared/types';
import { AIProductFinder } from '../components/AIProductFinder';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, PageLoader, UserAvatar } from '../components/ui/Primitives';

export function AIFinderPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
      <AIProductFinder />
    </div>
  );
}

export function CreatorProfilePage() {
  const { sellerId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    seller: {
      id: string;
      name: string;
      image?: string | null;
      storeName: string;
      storeBio: string;
      isVerifiedSeller: boolean;
      publishedCount: number;
      totalSales: number;
      averageRating: number;
      joinedAt?: string | null;
    };
    products: ProductDTO[];
  } | null>(null);

  useEffect(() => {
    if (!sellerId) return;
    setLoading(true);
    apiFetch<NonNullable<typeof data>>(`/api/public/sellers/${sellerId}`)
      .then((res) => setData(res))
      .catch((err) => setError(err instanceof Error ? err.message : 'Creator not found.'))
      .finally(() => setLoading(false));
  }, [sellerId]);

  if (loading) return <PageLoader label="Loading creator storefront..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Creator storefront not found"
          description={error || 'This creator profile is unavailable.'}
          action={
            <Link to="/explore" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Back to Explore
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <UserAvatar name={data.seller.name} image={data.seller.image} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{data.seller.storeName}</h1>
              {data.seller.isVerifiedSeller && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Creator
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              Curated by {data.seller.name}
              {data.seller.joinedAt ? ` · Joined ${formatDate(data.seller.joinedAt)}` : ''}
            </p>
            {data.seller.storeBio && (
              <p className="mt-2.5 text-sm text-slate-700 max-w-2xl leading-relaxed">
                {data.seller.storeBio}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 font-mono tabular-nums shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-200">
          <div>
            <p className="text-xl font-bold text-slate-900">{data.seller.publishedCount}</p>
            <p className="text-xs font-sans text-slate-500">Products</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">{data.seller.totalSales}</p>
            <p className="text-xs font-sans text-slate-500">Sales</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">
              {data.seller.averageRating > 0 ? data.seller.averageRating.toFixed(1) : '—'}
            </p>
            <p className="text-xs font-sans text-slate-500">Avg Rating</p>
          </div>
        </div>
      </div>

      <h2 className="mt-10 text-xl font-bold text-slate-900 mb-6">Published Digital Products</h2>
      {data.products.length === 0 ? (
        <EmptyState
          title="No approved products yet"
          description="This creator has not published any approved products yet."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div>
        <p className="text-xs font-medium text-blue-600">About PixelMart</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
          Built for teams who ship serious software and design.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          PixelMart connects independent studios, interface designers, and full-stack engineers with
          product teams looking for vetted, commercial-ready digital assets. Every product is manually
          reviewed before listing and delivered through authenticated private storage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-200 pt-10">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Fair Creator Economics</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Sellers earn 90% of every verified paid order. Our flat 10% platform commission funds
            Stripe checkout processing, private vault hosting, and marketplace moderation.
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Zero Unverified Reviews</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Product ratings come strictly from buyers with confirmed paid transactions, giving teams
            signal they can trust before licensing an asset.
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">AI-Assisted Discovery</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Describe your tech stack, visual requirements, and budget in plain English to locate exact
            approved catalog items without endless scrolling.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ message: string }>('/api/public/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      toast.success(res.message);
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-xl">
        <p className="text-xs font-medium text-blue-600">Support & Inquiries</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Contact PixelMart</h1>
        <p className="mt-2 text-sm text-slate-600">
          Questions about licensing, creator onboarding, or order verification? Reach our team directly.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <Mail className="h-8 w-8 text-blue-600 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-900">Message received</h2>
            <p className="text-sm text-slate-600">
              Thank you for reaching out. Our support team will reply within one business day.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Send another inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message *</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Last updated: December 2026</p>
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>
          PixelMart collects only the account details required to authenticate your session, process
          verified Stripe transactions, and authorize private digital downloads.
        </p>
        <p>
          Payment card credentials are processed exclusively by Stripe and never touch or reside on
          PixelMart servers. We store transaction IDs, order totals, and verification timestamps to
          maintain accurate buyer receipts and seller 90% payout ledgers.
        </p>
        <p>
          AI Product Finder queries are transmitted server-side without retaining personal account
          profiles, and only match against publicly approved marketplace catalog metadata.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Terms & Conditions</h1>
      <p className="text-xs text-slate-500">Last updated: December 2026</p>
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>
          Every purchase on PixelMart grants the buyer a non-exclusive commercial license to use the
          downloaded digital assets in personal or client projects. Redistribution or resale of raw
          source packages as competing digital products is strictly prohibited.
        </p>
        <p>
          Approved Sellers retain ownership of their intellectual property while granting PixelMart
          permission to host private release files and display preview imagery. Platform commission
          is fixed at 10% per verified paid order, with 90% credited to the Seller ledger.
        </p>
        <p>
          Accounts violating licensing, submitting fraudulent listings, or posting abusive reviews may
          be suspended by PixelMart administrators.
        </p>
      </div>
    </div>
  );
}

export function UnauthorizedPage() {
  const [params] = useSearchParams();
  const isBlocked = params.get('reason') === 'blocked';

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <ShieldAlert className="h-10 w-10 text-red-600 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-slate-900">
        {isBlocked ? 'Account Suspended' : 'Access Restricted'}
      </h1>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        {isBlocked
          ? 'Your account has been blocked by an administrator and cannot access protected marketplace actions.'
          : 'You do not have the required role permissions to open this page.'}
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link to="/" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white">
          Return Home
        </Link>
        <Link
          to="/explore"
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700"
        >
          Explore Catalog
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-xs font-mono font-semibold text-blue-600">404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The marketplace page or product link you requested does not exist or has been archived.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link to="/" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white">
          Go to Homepage
        </Link>
        <Link
          to="/explore"
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700"
        >
          Explore Products
        </Link>
      </div>
    </div>
  );
}
