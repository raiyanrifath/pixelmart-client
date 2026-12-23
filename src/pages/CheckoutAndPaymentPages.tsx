import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  XCircle,
} from 'lucide-react';
import { apiFetch, formatCurrency, formatDate } from '../lib/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { OrderDTO } from '../../shared/types';
import { EmptyState, SafeImage } from '../components/ui/Primitives';

export function CheckoutPage() {
  const { items, subtotal, removeFromCart } = useCart();
  const { user, capabilities } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    discountLabel: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalAmount = Number(Math.max(0.5, subtotal - discountAmount).toFixed(2));
  const isSandbox = !capabilities.stripeConfigured;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError(null);
    try {
      const res = await apiFetch<{
        valid: boolean;
        code: string;
        discountAmount: number;
        discountLabel: string;
      }>('/api/payments/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      setAppliedCoupon({
        code: res.code,
        discountAmount: res.discountAmount,
        discountLabel: res.discountLabel,
      });
      toast.success(`Coupon ${res.code} applied (${res.discountLabel}).`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon code.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = async () => {
    setSubmitting(true);
    setCheckoutError(null);
    try {
      const res = await apiFetch<{
        checkoutUrl: string;
        sessionId: string;
        orderId: string;
        orderNumber: string;
        mode?: 'stripe' | 'sandbox';
      }>('/api/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({
          productIds: items.map((i) => i.productId),
          couponCode: appliedCoupon?.code ?? null,
        }),
      });
      if (!res.checkoutUrl) {
        throw new Error('Payment gateway did not return a checkout URL.');
      }
      if (res.checkoutUrl.startsWith('/')) {
        navigate(res.checkoutUrl);
      } else {
        window.location.href = res.checkoutUrl;
      }
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Unable to start checkout.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="h-9 w-9" />}
          title="Your checkout cart is empty"
          description="Add digital products from the marketplace catalog before proceeding to checkout."
          action={
            <Link to="/explore" className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white">
              Explore Catalog
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Secure Checkout</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Orders are verified server-side before unlocking instant private downloads for{' '}
          <span className="font-medium text-slate-900">{user?.email}</span>.
        </p>
      </div>

      {isSandbox && (
        <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-slate-800 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-900">Built-In Stripe Sandbox Checkout Active</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Complete test payments end-to-end right now with server-side HMAC verification, order fulfillment, and
              instant private downloads. Adding <code className="font-mono font-semibold text-slate-800">STRIPE_SECRET_KEY</code>{' '}
              later automatically switches to live Stripe Checkout.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Itemized Cart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          <div className="px-6 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Order Items ({items.length})
            </h2>
          </div>
          {items.map((item) => (
            <div key={item.productId} className="p-6 flex gap-4">
              <div className="h-18 w-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.slug}`}
                  className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                >
                  {item.title}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.sellerName} · {item.fileType}
                </p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Payment Trigger */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Payment Summary</h2>

          {/* Promo Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label htmlFor="coupon-code" className="block text-xs font-medium text-slate-600">
              Promo / Discount Code
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="coupon-code"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="PIXEL20 or LAUNCH10"
                  className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-2 text-xs font-mono uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={validatingCoupon || !couponInput.trim()}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                {validatingCoupon ? 'Checking...' : 'Apply'}
              </button>
            </div>
            {couponError && <p className="text-xs text-red-600">{couponError}</p>}
            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-emerald-700">
                <span>
                  Applied <span className="font-mono font-semibold">{appliedCoupon.code}</span> (
                  {appliedCoupon.discountLabel})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput('');
                  }}
                  className="text-slate-500 hover:text-slate-900 underline"
                >
                  Remove
                </button>
              </div>
            )}
          </form>

          <dl className="pt-4 border-t border-slate-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-mono tabular-nums text-slate-900">{formatCurrency(subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Coupon Discount</dt>
                <dd className="font-mono tabular-nums">−{formatCurrency(discountAmount)}</dd>
              </div>
            )}
            <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-bold text-slate-900">
              <dt>Total Due</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totalAmount)}</dd>
            </div>
          </dl>

          {checkoutError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {checkoutError}
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleCheckout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
            {submitting
              ? 'Opening Payment Gateway...'
              : isSandbox
              ? `Pay ${formatCurrency(totalAmount)} (Test Checkout)`
              : `Pay ${formatCurrency(totalAmount)} with Stripe`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            Prices & payment settlement verified exclusively on our Express backend.
          </p>
        </div>
      </div>
    </div>
  );
}

interface SandboxSessionPayload {
  sessionId: string;
  orderId: string;
  orderNumber: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  totalAmount: number;
  buyerEmail: string;
  items: {
    productId: string;
    title: string;
    fileType: string;
    fileSize: string;
    unitPrice: number;
  }[];
}

export function SandboxCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const sessionId = searchParams.get('session_id');

  const [session, setSession] = useState<SandboxSessionPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<'succeed' | 'fail' | null>(null);

  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12 / 28');
  const [cardCvc, setCardCvc] = useState('424');
  const [cardName, setCardName] = useState(user?.name || 'Alex Morgan');

  useEffect(() => {
    if (user?.name) {
      setCardName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    if (!sessionId) {
      setError('Missing checkout session identifier.');
      setLoading(false);
      return;
    }

    let active = true;
    apiFetch<SandboxSessionPayload>(`/api/payments/sandbox/session/${encodeURIComponent(sessionId)}`)
      .then((res) => {
        if (active) setSession(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load payment session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  const handleComplete = async (outcome: 'succeed' | 'fail') => {
    if (!session) return;
    setProcessing(outcome);
    setError(null);
    try {
      const res = await apiFetch<{ status: string; redirectUrl: string }>('/api/payments/sandbox/complete', {
        method: 'POST',
        body: JSON.stringify({ sessionId: session.sessionId, outcome }),
      });
      navigate(res.redirectUrl, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed.');
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-sm text-slate-600">Loading secure checkout session...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <XCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h1 className="text-2xl font-bold text-slate-900">Checkout Session Unavailable</h1>
        <p className="text-sm text-slate-600">{error || 'This payment session could not be loaded.'}</p>
        <Link
          to="/checkout"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
        >
          Return to Checkout
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to={`/payment/cancelled?order_id=${encodeURIComponent(session.orderId)}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Cancel & return to PixelMart
        </Link>
        <span className="text-xs font-mono text-slate-500">TEST MODE · {session.orderNumber}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Merchant Order Breakdown */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">PixelMart Checkout</p>
            <p className="mt-2 text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {formatCurrency(session.totalAmount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Instant digital license delivery to {session.buyerEmail}</p>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            {session.items.map((item) => (
              <div key={item.productId} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.fileType} · {item.fileSize}
                  </p>
                </div>
                <span className="font-mono text-slate-900 tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <dl className="border-t border-slate-200 pt-4 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(session.subtotal)}</dd>
            </div>
            {session.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Coupon {session.couponCode ? `(${session.couponCode})` : ''}</dt>
                <dd className="font-mono tabular-nums">−{formatCurrency(session.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between font-semibold text-sm text-slate-900 pt-2 border-t border-slate-200">
              <dt>Total due</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(session.totalAmount)}</dd>
            </div>
          </dl>
        </div>

        {/* Right: Hosted Card Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Pay with card</h1>
            <p className="mt-1 text-xs text-slate-500">
              Prefilled with Stripe test card credentials. No real charge will be made.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleComplete('succeed');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                readOnly
                value={session.buyerEmail}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Card information</label>
              <div className="rounded-lg border border-slate-200 overflow-hidden focus-within:border-blue-600">
                <div className="flex items-center px-3.5 py-2.5 border-b border-slate-200">
                  <CreditCard className="h-4 w-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    aria-label="Card number"
                    className="w-full text-sm font-mono text-slate-900 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 divide-x divide-slate-200">
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    aria-label="Expiration date"
                    className="px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    aria-label="CVC"
                    className="px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cardholder name</label>
              <input
                type="text"
                required
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={processing !== null}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {processing === 'succeed' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {processing === 'succeed'
                  ? 'Authorizing & Verifying...'
                  : `Pay ${formatCurrency(session.totalAmount)}`}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={processing !== null}
                  onClick={() => void handleComplete('fail')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                >
                  {processing === 'fail' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Simulate Declined Card
                </button>
                <Link
                  to={`/payment/cancelled?order_id=${encodeURIComponent(session.orderId)}`}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel Checkout
                </Link>
              </div>
            </div>
          </form>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            HMAC-signed sandbox session · Server-verified before unlocking files
          </p>
        </div>
      </div>
    </div>
  );
}

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const sessionId = searchParams.get('session_id');
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Missing payment verification session identifier.');
      setVerifying(false);
      return;
    }

    let active = true;
    apiFetch<{ verified: boolean; order: OrderDTO }>('/api/payments/verify-session', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        clearCart();
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Payment could not be verified.');
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, clearCart]);

  if (verifying) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Verifying payment settlement...</h1>
        <p className="text-sm text-slate-600">
          Confirming settlement on the backend before unlocking your private digital files.
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <XCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h1 className="text-2xl font-bold text-slate-900">Payment Verification Failed</h1>
        <p className="text-sm text-slate-600">{error || 'Unable to verify this transaction.'}</p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/checkout" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white">
            Return to Checkout
          </Link>
          <Link to="/dashboard/buyer/purchases" className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700">
            Check My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-medium text-emerald-700">Server-Verified Payment</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Order {order.orderNumber} Confirmed
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your private digital downloads are unlocked and saved permanently in your Buyer Dashboard.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs">
          <div>
            <dt className="text-slate-500">Transaction ID</dt>
            <dd className="mt-1 font-mono font-medium text-slate-900 truncate">{order.transactionId}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Date</dt>
            <dd className="mt-1 font-medium text-slate-900">{formatDate(order.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Amount Paid</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
              {formatCurrency(order.totalAmount)}
            </dd>
          </div>
        </dl>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Your Private Downloads</h2>
          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                <p className="text-xs text-slate-500 font-mono">
                  {item.fileType} · {item.fileSize}
                </p>
              </div>
              <a
                href={`/api/buyer/downloads/${item.productId}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </a>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <Link to="/explore" className="text-xs font-medium text-slate-600 hover:text-slate-900">
            Continue exploring
          </Link>
          <Link
            to="/dashboard/buyer/purchases"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Go to Buyer Purchases
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
      <XCircle className="h-10 w-10 text-red-600 mx-auto" />
      <h1 className="text-2xl font-bold text-slate-900">Payment Failed</h1>
      <p className="text-sm text-slate-600">
        Your payment could not be completed by Stripe. No digital licenses were issued and your cart remains intact.
      </p>
      <div className="pt-2 flex items-center justify-center gap-3">
        <Link to="/checkout" className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white">
          Try Checkout Again
        </Link>
        <Link to="/explore" className="rounded-lg border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700">
          Back to Catalog
        </Link>
      </div>
    </div>
  );
}

export function PaymentCancelledPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (!orderId) return;
    apiFetch('/api/payments/cancel-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }).catch(() => {});
  }, [orderId]);

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
      <AlertCircle className="h-10 w-10 text-amber-600 mx-auto" />
      <h1 className="text-2xl font-bold text-slate-900">Checkout Cancelled</h1>
      <p className="text-sm text-slate-600">
        You cancelled the Stripe checkout session before paying. Your selected items are still saved in your cart.
      </p>
      <div className="pt-2 flex items-center justify-center gap-3">
        <Link to="/checkout" className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white">
          Return to Checkout
        </Link>
        <Link to="/explore" className="rounded-lg border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700">
          Explore Products
        </Link>
      </div>
    </div>
  );
}
