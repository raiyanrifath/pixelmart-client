import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  Edit3,
  FileArchive,
  Heart,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import { apiFetch, formatCurrency, formatDate } from '../lib/api';
import type { ProductDTO, ReviewDTO } from '../../shared/types';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { ProductCard } from '../components/ProductCard';
import {
  ConfirmDialog,
  EmptyState,
  PageLoader,
  SafeImage,
  UserAvatar,
} from '../components/ui/Primitives';

interface ProductDetailsPayload {
  product: ProductDTO;
  reviews: ReviewDTO[];
  relatedProducts: ProductDTO[];
  viewerContext: {
    hasPurchased: boolean;
    canReview: boolean;
    userReview: ReviewDTO | null;
  };
}

export function ProductDetailsPage() {
  const { slug } = useParams();
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { addToCart, isInCart, setDrawerOpen } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState<ProductDetailsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState('');

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [deleteReviewId, setDeleteReviewId] = useState<string | null>(null);

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ProductDetailsPayload>(`/api/public/products/${slug}`);
      setData(res);
      setActiveImage(res.product.thumbnailUrl);
      if (res.viewerContext.userReview) {
        setRating(res.viewerContext.userReview.rating);
        setComment(res.viewerContext.userReview.comment);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Product not found.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  if (loading) return <PageLoader label="Loading product details..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Product unavailable"
          description={error || 'The requested digital product could not be found.'}
          action={
            <Link to="/explore" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Browse Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  const { product, reviews, relatedProducts, viewerContext } = data;
  const gallery = Array.from(new Set([product.thumbnailUrl, ...product.previewImages].filter(Boolean)));
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.regularPrice;
  const saved = isWishlisted(product.id);
  const inCart = isInCart(product.id);
  const isOwner = user?.id === product.sellerId;

  const handleAddToCart = () => {
    if (inCart) {
      setDrawerOpen(true);
      return;
    }
    addToCart(product);
    toast.success(`Added "${product.title}" to your cart.`);
    setDrawerOpen(true);
  };

  const handleBuyNow = () => {
    if (!inCart) {
      addToCart(product);
    }
    if (!user) {
      toast.info('Please sign in to complete your purchase.');
      navigate('/login?redirect=%2Fcheckout');
      return;
    }
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    try {
      const next = await toggleWishlist(product.id);
      toast.success(next ? 'Added to wishlist.' : 'Removed from wishlist.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update wishlist.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      if (editingReviewId) {
        await apiFetch(`/api/buyer/reviews/${editingReviewId}`, {
          method: 'PATCH',
          body: JSON.stringify({ rating, comment }),
        });
        toast.success('Review updated.');
        setEditingReviewId(null);
      } else {
        await apiFetch(`/api/buyer/reviews/${product.id}`, {
          method: 'POST',
          body: JSON.stringify({ rating, comment }),
        });
        toast.success('Verified review published.');
      }
      await loadProduct();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!deleteReviewId) return;
    try {
      await apiFetch(`/api/buyer/reviews/${deleteReviewId}`, { method: 'DELETE' });
      toast.success('Review deleted.');
      setDeleteReviewId(null);
      setComment('');
      setRating(5);
      await loadProduct();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete review.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2 mb-6">
        <Link to="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link to={`/explore?category=${encodeURIComponent(product.categorySlug)}`} className="hover:text-slate-900">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate">{product.title}</span>
      </nav>

      {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden">
            <SafeImage
              src={activeImage || product.thumbnailUrl}
              alt={product.title}
              fallbackTitle={product.title}
              className="h-full w-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all ${
                    activeImage === imgUrl
                      ? 'border-blue-600 ring-2 ring-blue-100'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={imgUrl} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description & Tags */}
          <div className="pt-6 border-t border-slate-200 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Overview & Included Assets</h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {product.fullDescription}
              </p>
            </div>

            {product.tags.length > 0 && (
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Tags:</span>
                {product.tags.map((tag, i) => (
                  <React.Fragment key={tag}>
                    <Link
                      to={`/explore?q=${encodeURIComponent(tag)}`}
                      className="hover:text-blue-600 transition-colors"
                    >
                      #{tag}
                    </Link>
                    {i < product.tags.length - 1 && <span aria-hidden="true">·</span>}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Contiguous Purchase Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-blue-600">{product.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.fileType}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{product.totalSales} sales</span>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 leading-snug">{product.title}</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{product.shortDescription}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-3xl font-bold text-slate-900">
                  {formatCurrency(product.effectivePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-base text-slate-400 line-through">
                    {formatCurrency(product.regularPrice)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold font-mono tabular-nums text-slate-900">
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">({product.reviewCount})</span>
              </div>
            </div>

            {/* Action Buttons */}
            {viewerContext.hasPurchased ? (
              <div className="space-y-2.5">
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  You own a verified license for this product.
                </div>
                <a
                  href={`/api/buyer/downloads/${product.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Private Archive
                </a>
              </div>
            ) : isOwner ? (
              <div className="rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-600">
                This is your listed product. Manage pricing or files from your{' '}
                <Link to="/dashboard/seller/products" className="font-semibold text-blue-600 hover:underline">
                  Seller Dashboard
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Buy Now — {formatCurrency(product.effectivePrice)}
                </button>
                <div className="grid grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="col-span-4 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {inCart ? 'View in Cart' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={handleWishlist}
                    aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`col-span-1 inline-flex items-center justify-center rounded-lg border transition-colors ${
                      saved
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            )}

            {/* Technical Specs */}
            <dl className="pt-4 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <FileArchive className="h-3.5 w-3.5 text-slate-400" /> Format
                </dt>
                <dd className="font-mono font-medium text-slate-900">{product.fileType}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Package Size</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">{product.fileSize}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-medium text-slate-900">{formatDate(product.updatedAt)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Delivery
                </dt>
                <dd className="font-medium text-slate-900">Instant Private Download</dd>
              </div>
            </dl>
          </div>

          {/* Seller Profile Card */}
          {product.seller && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center gap-3">
                <UserAvatar name={product.seller.name} image={product.seller.image} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/creators/${product.seller.id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate"
                    >
                      {product.seller.storeName || product.seller.name}
                    </Link>
                    {product.seller.isVerifiedSeller && (
                      <BadgeCheck className="h-4 w-4 text-blue-600 shrink-0" aria-label="Verified Creator" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {product.seller.publishedCount ?? 1} published assets
                  </p>
                </div>
                <Link
                  to={`/creators/${product.seller.id}`}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  View Store
                </Link>
              </div>
              {product.seller.storeBio && (
                <p className="mt-3 text-xs text-slate-600 leading-relaxed">{product.seller.storeBio}</p>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Verified Customer Reviews Section */}
      <section className="mt-16 pt-12 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Verified Reviews <span className="font-mono text-slate-400 text-lg">({reviews.length})</span>
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Only verified buyers with confirmed paid purchases can review this product.
            </p>
          </div>
        </div>

        {/* Review Submission / Edit Form */}
        {viewerContext.canReview && (!viewerContext.userReview || editingReviewId) && (
          <form
            onSubmit={handleReviewSubmit}
            className="mb-8 rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-4 max-w-2xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              {editingReviewId ? 'Edit your verified review' : 'Write a verified buyer review'}
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    className="p-1"
                    aria-label={`Rate ${starVal} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        starVal <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Your Review</label>
              <textarea
                rows={3}
                required
                minLength={8}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how this asset performed in your real project..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                disabled={submittingReview}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {submittingReview && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingReviewId ? 'Update Review' : 'Publish Review'}
              </button>
              {editingReviewId && (
                <button
                  type="button"
                  onClick={() => setEditingReviewId(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Be the first verified purchaser to share feedback on this release."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.map((rev) => {
              const isMine = user?.id === rev.buyerId;
              return (
                <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={rev.buyerName} image={rev.buyerImage} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{rev.buyerName}</p>
                        <p className="text-xs text-slate-500">
                          Verified Purchase · {formatDate(rev.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                  {isMine && (
                    <div className="pt-2 flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReviewId(rev.id);
                          setRating(rev.rating);
                          setComment(rev.comment);
                        }}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-600 font-medium"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteReviewId(rev.id)}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-red-600 font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-6">More in {product.categoryName}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteReviewId)}
        title="Delete your review?"
        description="This permanently removes your rating and updates the product's average score."
        confirmLabel="Delete Review"
        onCancel={() => setDeleteReviewId(null)}
        onConfirm={() => void handleDeleteReview()}
      />
    </div>
  );
}
