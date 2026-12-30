import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, MapPin, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import api from '../services/api.js';
import { useCart } from '../hooks/useCartWishlist.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useToastStore } from '../store/useToastStore.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';

export default function CheckoutPage() {
  const user = useAuthStore((s) => s.user);
  const { data: cart } = useCart();
  const items = cart?.items || [];
  const summary = cart?.summary || {
    subtotal: 0,
    couponDiscount: 0,
    taxAmount: 0,
    deliveryCharge: 0,
    grandTotal: 0,
  };

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const res = await api.get('/users/addresses');
      return res.data?.data?.addresses || [];
    },
  });

  const [shippingId, setShippingId] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [billingId, setBillingId] = useState('');
  const [prescriptionRef, setPrescriptionRef] = useState('');
  const [serviceability, setServiceability] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const queryClient = useQueryClient();
  const toast = useToastStore();
  const navigate = useNavigate();

  const activeShippingId = shippingId || addresses[0]?.id || '';
  const activeShippingAddr = addresses.find((a) => String(a.id) === String(activeShippingId));
  const activeBillingId = sameBilling ? activeShippingId : billingId || addresses[0]?.id || '';
  const hasPrescriptionItems = items.some((i) => i.requiresPrescription);

  const handleCheckDelivery = async () => {
    if (!activeShippingAddr?.pincode) return;
    setCheckingPin(true);
    try {
      const res = await api.get(`/orders/serviceability/${activeShippingAddr.pincode}`);
      setServiceability(res.data?.data);
      toast.success('Delivery available', `Estimated: ${res.data?.data?.estimatedDays}`);
    } catch (err) {
      setServiceability(null);
      toast.error('Delivery check failed', err.response?.data?.message || 'Invalid pincode.');
    } finally {
      setCheckingPin(false);
    }
  };

  const launchRazorpay = async (orderNumber, isRetry = false) => {
    setPaymentFailed(false);
    const endpoint = isRetry ? '/payments/retry' : '/payments/create-order';
    const res = await api.post(endpoint, { orderNumber });
    const payData = res.data?.data;

    if (typeof window === 'undefined' || !window.Razorpay) {
      toast.error('Razorpay script not loaded', 'Please refresh and retry payment.');
      setPaymentFailed(true);
      return;
    }

    const rzp = new window.Razorpay({
      key: payData.keyId,
      amount: payData.amountPaise,
      currency: payData.currency,
      name: 'Zenin Pharmaceuticals',
      description: `Order ${payData.orderNumber}`,
      order_id: payData.razorpayOrderId,
      prefill: {
        name: user?.fullName || '',
        email: user?.email || '',
        contact: user?.phone || activeShippingAddr?.phone || '',
      },
      theme: { color: '#133a6e' },
      handler: async (response) => {
        try {
          await api.post('/payments/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          setConfirmedOrder(orderNumber);
          toast.success('Payment verified!', `Order ${orderNumber} is confirmed.`);
        } catch (err) {
          setPaymentFailed(true);
          toast.error('Verification failed', err.response?.data?.message || 'Please retry.');
        }
      },
      modal: {
        ondismiss: () => {
          setPaymentFailed(true);
          toast.info('Payment incomplete', 'You can retry payment safely below.');
        },
      },
    });

    rzp.on('payment.failed', () => {
      setPaymentFailed(true);
      toast.error('Payment failed', 'Please retry using UPI, Card, or another method.');
    });

    rzp.open();
  };

  const handleCheckoutSubmit = async () => {
    if (!activeShippingId) {
      toast.error('Address required', 'Please add a shipping address first.');
      return;
    }
    setPlacing(true);
    try {
      const orderRes = await api.post('/orders', {
        addressId: activeShippingId,
        billingAddressId: activeBillingId,
        prescriptionReference: prescriptionRef || null,
      });
      const order = orderRes.data?.data?.order;
      setCreatedOrder(order);
      queryClient.invalidateQueries({ queryKey: ['cart'] });

      if (order.prescriptionStatus === 'pending_review') {
        toast.info('Prescription review required', 'Order saved for pharmacist verification.');
        return;
      }

      await launchRazorpay(order.orderNumber, false);
    } catch (err) {
      toast.error('Checkout failed', err.response?.data?.message || 'Unable to place order.');
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <PageMeta title="Order Confirmed" />
        <div className="rounded-3xl border border-mint-200 bg-mint-50 p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-pharma-600" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-extrabold text-navy-950">Order Confirmed!</h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you for ordering with Zenin Pharmaceuticals. Order{' '}
            <strong>{confirmedOrder}</strong> has been verified and confirmed.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="primary" onClick={() => navigate('/orders')}>
              View My Orders
            </Button>
            <Button variant="outline" onClick={() => navigate('/track-order')}>
              Track Order
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta title="Checkout" description="Secure Razorpay checkout for Zenin Pharmaceuticals." />
      <Badge tone="mint">Secure Checkout</Badge>
      <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">Checkout</h1>

      {createdOrder && paymentFailed && (
        <div className="mt-6 space-y-4">
          <ErrorState
            title="Payment Not Completed"
            message={`Order ${createdOrder.orderNumber} is saved. Retry payment securely via Razorpay (UPI, Cards, Netbanking).`}
          />
          <Button variant="pharma" onClick={() => launchRazorpay(createdOrder.orderNumber, true)}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry Payment for {createdOrder.orderNumber}
          </Button>
        </div>
      )}

      {!createdOrder && items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            description="Add products to your cart before proceeding to checkout."
            actionLabel="Browse Products"
            onAction={() => navigate('/products')}
          />
        </div>
      ) : null}

      {!createdOrder && items.length > 0 && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* Customer Details */}
            <div className="rounded-3xl border border-paleblue-200 bg-white p-5">
              <h2 className="text-base font-bold text-navy-950">1. Customer Details</h2>
              <p className="mt-1 text-sm text-slate-600">
                {user?.fullName} • {user?.email} {user?.phone ? `• ${user.phone}` : ''}
              </p>
            </div>

            {/* Shipping Address */}
            <div className="space-y-3 rounded-3xl border border-paleblue-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-navy-950">2. Shipping Address</h2>
                {activeShippingAddr && (
                  <Button
                    type="button"
                    variant="softBlue"
                    size="sm"
                    loading={checkingPin}
                    onClick={handleCheckDelivery}
                  >
                    <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                    Check Delivery
                  </Button>
                )}
              </div>

              {serviceability && (
                <p className="rounded-xl bg-mint-50 px-3 py-2 text-xs font-semibold text-pharma-700">
                  Serviceable Pincode {serviceability.pincode} • Estimated delivery:{' '}
                  {serviceability.estimatedDays}
                </p>
              )}

              {addresses.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No saved addresses"
                  description="Add a delivery address in your account dashboard to continue."
                  actionLabel="Add Address"
                  onAction={() => navigate('/dashboard/addresses')}
                />
              ) : (
                <div className="space-y-2.5">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 ${
                        String(activeShippingId) === String(addr.id)
                          ? 'border-pharma-600 bg-mint-50/50'
                          : 'border-paleblue-200 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingAddress"
                        checked={String(activeShippingId) === String(addr.id)}
                        onChange={() => {
                          setShippingId(addr.id);
                          setServiceability(null);
                        }}
                        className="mt-1"
                      />
                      <div className="text-xs sm:text-sm">
                        <p className="font-bold text-navy-950">
                          {addr.recipientName} ({addr.label})
                        </p>
                        <p className="text-slate-600">
                          {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Billing Address */}
            <div className="space-y-3 rounded-3xl border border-paleblue-200 bg-white p-5">
              <h2 className="text-base font-bold text-navy-950">3. Billing Address</h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                />
                Billing address is the same as shipping address
              </label>

              {!sameBilling && addresses.length > 0 && (
                <select
                  aria-label="Select billing address"
                  value={activeBillingId}
                  onChange={(e) => setBillingId(e.target.value)}
                  className="w-full rounded-xl border border-paleblue-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900"
                >
                  {addresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.recipientName} — {addr.line1}, {addr.city} ({addr.pincode})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {hasPrescriptionItems && (
              <div className="rounded-3xl border border-rose-200 bg-blush-50 p-5">
                <h2 className="text-sm font-bold text-navy-950">
                  Prescription Verification Required
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Your order includes prescription-controlled items and will require pharmacist
                  verification before payment capture.
                </p>
                <div className="mt-3">
                  <Input
                    id="rx-ref"
                    label="Prescription Reference / Note"
                    value={prescriptionRef}
                    onChange={(e) => setPrescriptionRef(e.target.value)}
                    placeholder="Doctor / Clinic reference number"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Order Summary & Pay */}
          <div className="rounded-3xl border border-paleblue-200 bg-paleblue-50/60 p-6 lg:col-span-5 h-fit">
            <h2 className="text-lg font-bold text-navy-950">Order Summary</h2>
            <div className="mt-4 space-y-2 border-b border-paleblue-200 pb-4 text-sm">
              <div className="flex justify-between">
                <span>Items ({items.length})</span>
                <span className="font-semibold">₹{Number(summary.subtotal || 0).toFixed(2)}</span>
              </div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-pharma-700">
                  <span>Coupon Discount</span>
                  <span>-₹{Number(summary.couponDiscount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Applicable Tax (GST)</span>
                <span className="font-semibold">₹{Number(summary.taxAmount || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold">
                  {summary.deliveryCharge === 0 ? 'Free' : `₹${summary.deliveryCharge}`}
                </span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-base font-extrabold text-navy-950">
              <span>Grand Total</span>
              <span>₹{Number(summary.grandTotal || 0).toFixed(2)}</span>
            </div>

            <Button
              variant="pharma"
              size="lg"
              className="mt-6 w-full"
              loading={placing}
              disabled={!activeShippingId}
              onClick={handleCheckoutSubmit}
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Pay with Razorpay (UPI / Cards)
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-pharma-600" aria-hidden="true" />
              Server-verified pricing &amp; HMAC signature protection
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
