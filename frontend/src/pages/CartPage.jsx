import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import api from '../services/api.js';
import { useCart } from '../hooks/useCartWishlist.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useGuestCartStore } from '../store/useGuestCartStore.js';
import { useToastStore } from '../store/useToastStore.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/StateFeedback.jsx';

export default function CartPage() {
  const user = useAuthStore((s) => s.user);
  const guestItems = useGuestCartStore((s) => s.items);
  const removeGuestItem = useGuestCartStore((s) => s.removeItem);
  const { data: cart, isLoading } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const navigate = useNavigate();

  const updateQty = useMutation({
    mutationFn: async ({ productId, variantId, quantity }) => {
      const res = await api.patch(`/cart/items/${productId}`, { variantId, quantity });
      return res.data?.data;
    },
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
    onError: (err) => toast.error('Could not update cart', err.response?.data?.message),
  });

  const removeItem = useMutation({
    mutationFn: async ({ productId, variantId }) => {
      const qs = variantId ? `?variantId=${variantId}` : '';
      const res = await api.delete(`/cart/items/${productId}${qs}`);
      return res.data?.data;
    },
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
  });

  const applyCoupon = useMutation({
    mutationFn: async (code) => {
      const res = await api.post('/cart/coupon', { code });
      return res.data?.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      toast.success('Coupon applied');
      setCouponCode('');
    },
    onError: (err) => toast.error('Invalid coupon', err.response?.data?.message),
  });

  const removeCoupon = useMutation({
    mutationFn: async () => {
      const res = await api.delete('/cart/coupon');
      return res.data?.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      toast.info('Coupon removed');
    },
  });

  const items = cart?.items || [];
  const summary = cart?.summary || {};
  const stockIssues = cart?.stockIssues || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta title="Shopping Cart" description="Review your Zenin Pharmaceuticals cart." />
      <Badge tone="mint">Your Bag</Badge>
      <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">Shopping Cart</h1>

      <div className="mt-8">
        {!user && guestItems.length === 0 && (
          <EmptyState
            icon={ShoppingBag}
            title="Sign in to view your saved cart"
            description="Your cart is securely persisted in MySQL so it stays synced across devices."
            actionLabel="Sign In"
            onAction={() => navigate('/account')}
          />
        )}

        {!user && guestItems.length > 0 && (
          <div className="space-y-4 rounded-3xl border border-paleblue-200 bg-paleblue-50/50 p-6">
            <h2 className="text-lg font-bold text-navy-950">
              Guest Bag ({guestItems.length} item{guestItems.length > 1 ? 's' : ''})
            </h2>
            <p className="text-xs text-slate-600">
              Sign in to validate live stock, calculate taxes/discounts, and merge these items into
              your account cart.
            </p>
            <div className="space-y-2">
              {guestItems.map((g) => (
                <div
                  key={`${g.productId}-${g.variantId || 'base'}`}
                  className="flex items-center justify-between rounded-2xl bg-white p-3.5 text-sm"
                >
                  <div>
                    <p className="font-bold text-navy-950">{g.name || `Product #${g.productId}`}</p>
                    <p className="text-xs text-slate-500">Qty: {g.quantity}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGuestItem(g.productId, g.variantId)}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <Button variant="primary" size="md" onClick={() => navigate('/account')}>
              Sign In &amp; Merge Cart
            </Button>
          </div>
        )}

        {user && isLoading && <ProfileSkeleton />}

        {user && !isLoading && items.length === 0 && (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Explore the Zenin Pharmaceuticals catalogue to add wellness and healthcare products."
            actionLabel="Browse Products"
            onAction={() => navigate('/products')}
          />
        )}

        {user && !isLoading && items.length > 0 && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {stockIssues.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-blush-50 p-4 text-xs text-rose-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Stock adjustment needed before checkout</p>
                    <p>
                      {stockIssues.map((s) => `${s.name} (available: ${s.available})`).join(', ')}
                    </p>
                  </div>
                </div>
              )}

              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || 'base'}`}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-paleblue-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <Link
                      to={`/products/${item.slug}`}
                      className="text-base font-bold text-navy-950 hover:text-pharma-700"
                    >
                      {item.name}
                    </Link>
                    {(item.variantName || item.packSize || item.variantStrength) && (
                      <p className="mt-0.5 text-xs font-medium text-pharma-700">
                        {[item.variantName, item.variantStrength, item.variantPackaging, item.packSize]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      SKU: {item.sku} • ₹{item.price.toFixed(2)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center rounded-xl border border-paleblue-200">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQty.mutate({
                            productId: item.productId,
                            variantId: item.variantId,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="p-2 text-navy-900 hover:bg-paleblue-50 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold text-navy-950">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateQty.mutate({
                            productId: item.productId,
                            variantId: item.variantId,
                            quantity: item.quantity + 1,
                          })
                        }
                        className="p-2 text-navy-900 hover:bg-paleblue-50 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="w-20 text-right text-sm font-extrabold text-navy-950">
                      ₹{item.lineTotal.toFixed(2)}
                    </span>

                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() =>
                        removeItem.mutate({ productId: item.productId, variantId: item.variantId })
                      }
                      className="rounded-xl p-2 text-rose-600 hover:bg-blush-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 rounded-3xl border border-paleblue-200 bg-paleblue-50/50 p-6 lg:col-span-4 h-fit">
              <h2 className="text-lg font-bold text-navy-950">Order Summary</h2>

              {/* Coupon Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (couponCode.trim()) applyCoupon.mutate(couponCode.trim());
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Tag
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                    aria-label="Coupon code"
                    className="w-full rounded-xl border border-paleblue-200 bg-white py-2 pr-3 pl-8 text-xs text-navy-900 focus:border-pharma-600 focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="outline" size="sm" loading={applyCoupon.isPending}>
                  Apply
                </Button>
              </form>

              {summary.appliedCoupon && (
                <div className="flex items-center justify-between rounded-xl bg-mint-100 px-3 py-2 text-xs text-pharma-700">
                  <span>
                    Applied: <strong>{summary.appliedCoupon.code}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCoupon.mutate()}
                    className="font-bold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="space-y-2 border-t border-paleblue-200 pt-4 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-navy-950">
                    ₹{Number(summary.subtotal || 0).toFixed(2)}
                  </span>
                </div>
                {summary.productDiscount > 0 && (
                  <div className="flex justify-between text-pharma-700">
                    <span>MRP Savings</span>
                    <span>-₹{Number(summary.productDiscount).toFixed(2)}</span>
                  </div>
                )}
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between text-pharma-700">
                    <span>Coupon Discount</span>
                    <span>-₹{Number(summary.couponDiscount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Applicable Tax ({summary.gstPercent ?? 12}% GST)</span>
                  <span>₹{Number(summary.taxAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-pharma-700">
                    {summary.deliveryCharge === 0 ? 'Free' : `₹${summary.deliveryCharge}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-paleblue-200 pt-2.5 text-base font-extrabold text-navy-950">
                  <span>Grand Total</span>
                  <span>₹{Number(summary.grandTotal || 0).toFixed(2)}</span>
                </div>
              </div>

              <Button
                variant="pharma"
                size="lg"
                disabled={!cart?.isValidForCheckout}
                className="w-full"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
