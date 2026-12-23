import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  Edit3,
  Heart,
  Loader2,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch, formatCurrency, formatDate, uploadImageFile } from '../../lib/api';
import type { OrderDTO, PaginatedResponse, ProductDTO, ReviewDTO, UserProfile } from '../../../shared/types';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { ProductCard } from '../../components/ProductCard';
import {
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  SafeImage,
  SkeletonTable,
  StatusLabel,
  UserAvatar,
} from '../../components/ui/Primitives';

interface BuyerOverviewData {
  stats: {
    totalPurchases: number;
    totalSpent: number;
    downloadableProducts: number;
    totalReviews: number;
    wishlistCount: number;
  };
  recentPurchases: OrderDTO[];
  recentDownloads: {
    orderNumber: string;
    productId: string;
    productSlug?: string;
    title: string;
    thumbnailUrl: string;
    fileType: string;
    fileSize: string;
    downloadedAt: string;
  }[];
}

export function BuyerOverviewPage() {
  const { user, capabilities, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<BuyerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapping, setBootstrapping] = useState(false);

  useEffect(() => {
    apiFetch<BuyerOverviewData>('/api/buyer/overview')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleBootstrapAdmin = async () => {
    setBootstrapping(true);
    try {
      await apiFetch('/api/bootstrap-admin', { method: 'POST' });
      await refreshUser();
      toast.success('Administrator role initialized for your account.');
      navigate('/dashboard/admin');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to initialize admin role.');
    } finally {
      setBootstrapping(false);
    }
  };

  if (loading) return <SkeletonTable rows={6} />;

  const stats = data?.stats ?? {
    totalPurchases: 0,
    totalSpent: 0,
    downloadableProducts: 0,
    totalReviews: 0,
    wishlistCount: 0,
  };

  return (
    <div className="space-y-8">
      {capabilities.needsAdminSetup && user?.role !== 'admin' && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Initialize First Administrator Account</h2>
              <p className="mt-0.5 text-xs text-slate-600 max-w-xl">
                No marketplace administrator exists yet. Claim the one-time initial Admin role to access user
                management, seller approvals, product moderation, and platform analytics. This option locks permanently
                once an admin is assigned.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={bootstrapping}
            onClick={handleBootstrapAdmin}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {bootstrapping && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Claim Admin Role
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Purchases</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {stats.totalPurchases}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Amount Spent</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatCurrency(stats.totalSpent)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Downloadable Products</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {stats.downloadableProducts}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Reviews Written</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {stats.totalReviews}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Purchases */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Purchases</h2>
            <Link to="/dashboard/buyer/purchases" className="text-xs font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {!data || data.recentPurchases.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No verified purchases yet.{' '}
              <Link to="/explore" className="text-blue-600 font-medium hover:underline">
                Explore catalog
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentPurchases.map((order) => (
                <div key={order.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {order.items[0]?.title}
                      {order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {order.orderNumber} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(order.totalAmount)}
                    </p>
                    <StatusLabel status={order.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Downloads */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Downloads</h2>
            <Link to="/dashboard/buyer/purchases" className="text-xs font-medium text-blue-600 hover:underline">
              All files
            </Link>
          </div>
          {!data || data.recentDownloads.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Downloaded digital assets will appear here with timestamps.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentDownloads.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 font-mono">
                      {item.fileType} · Last downloaded {formatDate(item.downloadedAt)}
                    </p>
                  </div>
                  <a
                    href={`/api/buyer/downloads/${item.productId}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" /> Re-download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BuyerPurchasesPage() {
  const [data, setData] = useState<PaginatedResponse<OrderDTO> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<PaginatedResponse<OrderDTO>>(`/api/buyer/purchases?page=${page}&pageSize=6`)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <SkeletonTable rows={5} />;

  if (!data || data.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-8 w-8" />}
        title="No orders yet"
        description="Once you purchase a digital asset via Stripe checkout, your receipts and private downloads will appear here."
        action={
          <Link to="/explore" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
            Browse Products
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {data.items.map((order) => (
        <div key={order.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span>
                <span className="text-slate-500">Order: </span>
                <span className="font-mono font-semibold text-slate-900">{order.orderNumber}</span>
              </span>
              <span>
                <span className="text-slate-500">Date: </span>
                <span className="font-medium text-slate-800">{formatDate(order.createdAt)}</span>
              </span>
              {order.transactionId && (
                <span>
                  <span className="text-slate-500">Tx: </span>
                  <span className="font-mono text-slate-700">{order.transactionId}</span>
                </span>
              )}
              {order.couponCode && (
                <span className="font-mono text-emerald-700">
                  Coupon {order.couponCode} (−{formatCurrency(order.discountAmount)})
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <StatusLabel status={order.paymentStatus} />
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.productId} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-14 w-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/products/${item.productSlug || item.productId}`}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500 font-mono">
                      {item.fileType} · {item.fileSize} · {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                </div>

                {order.paymentStatus === 'paid' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/products/${item.productSlug || item.productId}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Write Review
                    </Link>
                    <a
                      href={`/api/buyer/downloads/${item.productId}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" /> Download File
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <PaginationBar
        currentPage={data.currentPage}
        totalPages={data.totalPages}
        totalCount={data.totalCount}
        pageSize={data.pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}

export function BuyerReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ reviews: ReviewDTO[] }>('/api/buyer/reviews');
      setReviews(res.reviews);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (reviewId: string) => {
    try {
      await apiFetch(`/api/buyer/reviews/${reviewId}`, {
        method: 'PATCH',
        body: JSON.stringify({ rating: editRating, comment: editComment }),
      });
      toast.success('Review updated.');
      setEditingId(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/api/buyer/reviews/${deleteId}`, { method: 'DELETE' });
      toast.success('Review removed.');
      setDeleteId(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  if (loading) return <SkeletonTable rows={4} />;

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-8 w-8" />}
        title="You have not written any reviews"
        description="After purchasing a digital product, visit its product page to publish a verified review."
        action={
          <Link to="/dashboard/buyer/purchases" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
            View My Purchases
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((rev) => (
        <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Link
                to={`/products/${rev.productSlug || rev.productId}`}
                className="text-sm font-semibold text-slate-900 hover:text-blue-600"
              >
                {rev.productTitle || 'Purchased Product'}
              </Link>
              <p className="text-xs text-slate-500 mt-0.5">Published {formatDate(rev.createdAt)}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingId(rev.id);
                  setEditRating(rev.rating);
                  setEditComment(rev.comment);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-600"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(rev.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>

          {editingId === rev.id ? (
            <div className="mt-4 space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setEditRating(s)}>
                    <Star className={`h-4 w-4 ${s <= editRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleSave(rev.id)}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <div className="flex items-center gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
            </div>
          )}
        </div>
      ))}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete this review?"
        description="Removing your review will also recalculate the product's overall rating."
        confirmLabel="Delete Review"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

export function BuyerWishlistPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ products: ProductDTO[] }>('/api/buyer/wishlist')
      .then((res) => setProducts(res.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable rows={3} />;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-8 w-8" />}
        title="Your wishlist is empty"
        description="Bookmark design systems, templates, and starter kits to revisit them anytime."
        action={
          <Link to="/explore" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
            Explore Products
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function BuyerProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [image, setImage] = useState(user?.image || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setImage(user.image || '');
    }
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImage(url);
      toast.success('Profile photo uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch<{ user: UserProfile }>('/api/buyer/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, image: image || null }),
      });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <UserAvatar name={name || user?.name || 'User'} image={image} size="lg" />
        <div>
          <h2 className="text-base font-semibold text-slate-900">{user?.name}</h2>
          <p className="text-xs text-slate-500">{user?.email}</p>
          <p className="text-xs font-medium text-blue-600 capitalize mt-0.5">{user?.role} account</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Profile Photo URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://... or upload an image"
              className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Upload
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Save Profile
        </button>
      </form>
    </div>
  );
}
