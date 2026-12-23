import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Heart, ShoppingBag, Star } from 'lucide-react';
import type { ProductDTO } from '../../shared/types';
import { formatCurrency } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { SafeImage } from './ui/Primitives';

export function ProductCard({ product }: { product: ProductDTO }) {
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { addToCart, isInCart, setDrawerOpen } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const saved = isWishlisted(product.id);
  const inCart = isInCart(product.id);
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.regularPrice;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Sign in to save items to your wishlist.');
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    try {
      const nextSaved = await toggleWishlist(product.id);
      toast.success(nextSaved ? 'Saved to your wishlist.' : 'Removed from wishlist.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update wishlist.');
    }
  };

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) {
      setDrawerOpen(true);
      return;
    }
    addToCart(product);
    toast.success(`Added "${product.title}" to cart.`);
  };

  return (
    <article className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] bg-slate-100 overflow-hidden">
        <SafeImage
          src={product.thumbnailUrl}
          alt={product.title}
          fallbackTitle={product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`h-8 w-8 rounded-lg flex items-center justify-center backdrop-blur-sm transition-colors ${
              saved
                ? 'bg-slate-900 text-white'
                : 'bg-white/90 text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleCart}
            aria-label={inCart ? 'View in cart' : 'Add to cart'}
            className={`h-8 w-8 rounded-lg flex items-center justify-center backdrop-blur-sm transition-colors ${
              inCart
                ? 'bg-blue-600 text-white'
                : 'bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="font-medium text-slate-600 truncate">{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] shrink-0">{product.fileType}</span>
          {product.averageRating > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 text-slate-700 font-medium tabular-nums shrink-0">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {product.averageRating.toFixed(1)}
              </span>
            </>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 text-base font-semibold text-slate-900 leading-snug line-clamp-1 group-hover:text-blue-600 transition-colors"
        >
          {product.title}
        </Link>

        <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-100 mt-4">
          <Link
            to={`/creators/${product.sellerId}`}
            className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 truncate"
          >
            <span className="truncate">{product.seller?.storeName || product.seller?.name || 'Creator'}</span>
            {product.seller?.isVerifiedSeller && (
              <BadgeCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-label="Verified Seller" />
            )}
          </Link>

          <div className="flex items-baseline gap-1.5 shrink-0 font-mono tabular-nums">
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.regularPrice)}
              </span>
            )}
            <span className="text-sm font-semibold text-slate-900">
              {formatCurrency(product.effectivePrice)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
