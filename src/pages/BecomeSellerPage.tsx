import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { apiFetch, formatDate } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { SellerApplicationDTO } from '../../shared/types';
import { StatusLabel } from '../components/ui/Primitives';

const SPECIALTY_OPTIONS = [
  'UI Kits',
  'Design Systems',
  'Website Templates',
  '3D & Icon Packs',
  'Code Starters',
  'Typography & Fonts',
];

export function BecomeSellerPage() {
  const { user, isLoading: authLoading } = useAuth();
  const toast = useToast();
  const [application, setApplication] = useState<SellerApplicationDTO | null>(null);
  const [loadingApp, setLoadingApp] = useState(false);

  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [experienceYears, setExperienceYears] = useState('2');
  const [specialties, setSpecialties] = useState<string[]>(['UI Kits']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'buyer') return;
    setLoadingApp(true);
    apiFetch<{ application: SellerApplicationDTO | null }>('/api/buyer/seller-application')
      .then((res) => setApplication(res.application))
      .catch(() => {})
      .finally(() => setLoadingApp(false));
  }, [user]);

  const toggleSpecialty = (item: string) => {
    setSpecialties((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (specialties.length === 0) {
      setError('Please choose at least one product specialty.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ application: SellerApplicationDTO }>('/api/buyer/seller-application', {
        method: 'POST',
        body: JSON.stringify({
          storeName,
          storeDescription,
          portfolioUrl,
          specialties,
          experienceYears: Number(experienceYears) || 0,
        }),
      });
      setApplication(res.application);
      toast.success('Seller application submitted for Admin review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit seller application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-blue-600">Creator Program</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
          Open your digital studio on PixelMart
        </h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          Reach product teams, founders, and developers worldwide. PixelMart handles Stripe checkout,
          private file delivery, and verified review moderation while you keep 90% of every sale.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-slate-200">
        <div>
          <p className="text-xl font-bold font-mono text-slate-900">90% / 10%</p>
          <p className="mt-1 text-sm text-slate-600">
            Transparent revenue split with real-time net earnings tracked from verified paid orders.
          </p>
        </div>
        <div>
          <p className="text-xl font-bold font-mono text-slate-900">Private Vault</p>
          <p className="mt-1 text-sm text-slate-600">
            Your digital files are stored outside public web paths and streamed only to verified buyers.
          </p>
        </div>
        <div>
          <p className="text-xl font-bold font-mono text-slate-900">Verified Badge</p>
          <p className="mt-1 text-sm text-slate-600">
            Stand out across search and product pages once reviewed and approved by our curation team.
          </p>
        </div>
      </div>

      <div className="mt-10">
        {authLoading || loadingApp ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 flex items-center gap-3 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            Checking your creator eligibility...
          </div>
        ) : !user ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Sign in to apply as a Seller</h2>
              <p className="mt-1 text-sm text-slate-600">
                Create a free Buyer account or sign in to submit your creator store application.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/login?redirect=%2Fbecome-a-seller"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Sign In to Apply
              </Link>
              <Link
                to="/register?redirect=%2Fbecome-a-seller"
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : user.role === 'seller' ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Your Seller Studio is active</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Manage products, upload private archives, and track your 90% net earnings from your Seller Dashboard.
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/seller"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              Open Seller Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : user.role === 'admin' ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Administrator Account</h2>
              <p className="mt-1 text-sm text-slate-600">
                Review incoming creator applications directly in the Admin Console.
              </p>
            </div>
            <Link
              to="/dashboard/admin/sellers"
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              Review Applications
            </Link>
          </div>
        ) : application && application.status === 'pending' ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-8 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-600" />
                <h2 className="text-lg font-semibold text-slate-900">Application Under Review</h2>
              </div>
              <StatusLabel status={application.status} />
            </div>
            <p className="text-sm text-slate-700">
              Store <span className="font-semibold">{application.storeName}</span> was submitted on{' '}
              {formatDate(application.createdAt)}. Once approved by an Admin, your account will automatically
              upgrade to the Seller role and unlock the Seller Dashboard.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {application && application.status === 'rejected' && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="font-semibold">Previous application was not approved</p>
                  {application.adminNote && <p className="mt-1 text-xs">{application.adminNote}</p>}
                  <p className="mt-1 text-xs text-red-700">
                    You may update your store details and submit a new application below.
                  </p>
                </div>
              </div>
            )}

            <h2 className="text-xl font-semibold text-slate-900">Seller Application</h2>
            <p className="mt-1 text-sm text-slate-600">
              Tell our curation team about the digital products you plan to publish on PixelMart.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="store-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Store Name *
                  </label>
                  <input
                    id="store-name"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Studio Meridian"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="portfolio-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Portfolio or Website URL
                  </label>
                  <input
                    id="portfolio-url"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://yourstudio.design"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Primary Product Specialties *
                </label>
                <div className="flex flex-wrap gap-2">
                  {SPECIALTY_OPTIONS.map((item) => {
                    const active = specialties.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleSpecialty(item)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="exp-years" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Years of Design / Engineering Experience
                </label>
                <input
                  id="exp-years"
                  type="number"
                  min={0}
                  max={50}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-32 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="store-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Store Description & Sample Work *
                </label>
                <textarea
                  id="store-desc"
                  rows={4}
                  required
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Describe the assets you build, tools/frameworks you support, and how you maintain documentation..."
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Seller Application
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
