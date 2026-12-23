import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../lib/api';
import { SafeImage } from './ui/Primitives';

export function CartDrawer() {
  const { items, isDrawerOpen, setDrawerOpen, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  const handleProceed = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-slate-700" />
                <h2 className="text-base font-semibold text-slate-900">
                  Your Cart <span className="text-slate-400 font-mono text-sm">({items.length})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close cart"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-9 w-9 text-slate-300 mb-3" />
                  <p className="text-sm font-semibold text-slate-900">Your cart is empty</p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    Explore verified UI kits, templates, and code starters to add them to your cart.
                  </p>
                  <Link
                    to="/explore"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
                  >
                    Explore Products
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <li key={item.productId} className="flex gap-3.5 py-4">
                      <Link
                        to={`/products/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="h-16 w-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200"
                      >
                        <SafeImage
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500 truncate">
                          {item.sellerName} · {item.fileType}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                            {formatCurrency(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-slate-200 px-6 py-5 bg-slate-50/70 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Promo codes and verified instant downloads are applied during Stripe checkout.
                </p>
                <button
                  type="button"
                  onClick={handleProceed}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
