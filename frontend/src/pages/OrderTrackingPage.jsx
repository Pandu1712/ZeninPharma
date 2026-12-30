import { useState } from 'react';
import { PackageSearch, Truck } from 'lucide-react';
import api from '../services/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';

export default function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setTracking(null);
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(orderNumber.trim())}`);
      setTracking(res.data?.data?.tracking);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No order found with that order number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <PageMeta title="Order Tracking" description="Track your Zenin Pharmaceuticals shipment." />
      <Badge tone="blue">Live Dispatch Status</Badge>
      <h1 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">Track Your Order</h1>
      <p className="mt-1 text-sm text-slate-600">
        Enter your Zenin order number (e.g. ZN-...) to view live order and shipment status.
      </p>

      <form onSubmit={handleTrack} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="track-order-number"
            label="Order Number"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="ZN-..."
            required
          />
        </div>
        <Button type="submit" variant="primary" size="md" loading={loading}>
          <PackageSearch className="h-4 w-4" aria-hidden="true" />
          Track Order
        </Button>
      </form>

      {errorMsg && (
        <div className="mt-6">
          <ErrorState title="Order Not Found" message={errorMsg} />
        </div>
      )}

      {tracking && (
        <div className="mt-6 rounded-3xl border border-mint-200 bg-mint-50/50 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-950">{tracking.orderNumber}</h2>
            <Badge tone="mint">{tracking.orderStatus}</Badge>
          </div>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">Payment Status</span>
              <p className="font-semibold text-navy-900">{tracking.paymentStatus}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Courier</span>
              <p className="font-semibold text-navy-900">
                {tracking.courierName || 'Awaiting Dispatch'}
              </p>
            </div>
          </div>
          {tracking.trackingUrl && (
            <a
              href={tracking.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-pharma-700 hover:underline"
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              Open Courier Tracking Link
            </a>
          )}
        </div>
      )}
    </div>
  );
}
