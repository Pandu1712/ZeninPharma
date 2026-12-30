import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Search, Truck } from 'lucide-react';
import api from '../services/api.js';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

const STATUS_OPTIONS = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PRESCRIPTION_REVIEW',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
  'REFUNDED',
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const [orderNumberFilter, setOrderNumberFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');

  const { data: orders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-orders', orderNumberFilter, paymentStatusFilter, startDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (orderNumberFilter.trim()) params.set('orderNumber', orderNumberFilter.trim());
      if (paymentStatusFilter) params.set('paymentStatus', paymentStatusFilter);
      if (startDate) params.set('startDate', startDate);
      const res = await api.get(`/admin/orders?${params.toString()}`);
      return res.data?.data?.orders || [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ orderNumber, status }) => {
      await api.patch(`/admin/orders/${orderNumber}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order status updated');
    },
    onError: (err) => toast.error('Update failed', err.response?.data?.message),
  });

  const verifyRx = useMutation({
    mutationFn: async ({ orderNumber, decision }) => {
      await api.patch(`/admin/orders/${orderNumber}/prescription`, { decision });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Prescription status updated');
    },
  });

  const createShipment = useMutation({
    mutationFn: async (orderNumber) => {
      await api.post(`/admin/orders/${orderNumber}/shiprocket/create`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Shiprocket shipment created');
    },
    onError: (err) => toast.error('Shipment blocked', err.response?.data?.message),
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="blue">Order &amp; Logistics Console</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">Orders &amp; Shiprocket</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={orderNumberFilter}
                onChange={(e) => setOrderNumberFilter(e.target.value)}
                placeholder="Order # (ZN-...)"
                aria-label="Search by order number"
                className="rounded-xl border border-paleblue-200 bg-white py-2 pr-3 pl-8 text-xs text-navy-900 focus:border-pharma-600 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by payment status"
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="rounded-xl border border-paleblue-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
            >
              <option value="">All Payments</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <input
              type="date"
              aria-label="Filter from date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-paleblue-200 bg-white px-3 py-2 text-xs text-navy-900"
            />
          </div>
        </div>

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title="Could not load orders" onRetry={refetch} />}
        {!isLoading && !isError && orders.length === 0 && (
          <EmptyState
            title="No matching orders"
            description="Orders placed by customers will appear here for fulfillment and Shiprocket dispatch."
          />
        )}

        {!isLoading && !isError && orders.length > 0 && (
          <div className="overflow-x-auto rounded-3xl border border-paleblue-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-paleblue-100 bg-paleblue-50/70 text-navy-900 uppercase">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Rx</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-bold text-navy-950">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">{o.customerName}</p>
                      <p className="text-[11px] text-slate-500">{o.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-bold">₹{Number(o.totalAmount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={o.paymentStatus === 'paid' ? 'mint' : 'cream'}>
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {o.prescriptionStatus === 'pending_review' ? (
                        <div className="flex gap-1">
                          <Button
                            variant="softMint"
                            size="sm"
                            onClick={() =>
                              verifyRx.mutate({ orderNumber: o.orderNumber, decision: 'approved' })
                            }
                          >
                            Approve Rx
                          </Button>
                        </div>
                      ) : (
                        <span>{o.prescriptionStatus}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${o.orderNumber}`}
                        value={o.orderStatus}
                        onChange={(e) =>
                          updateStatus.mutate({
                            orderNumber: o.orderNumber,
                            status: e.target.value,
                          })
                        }
                        className="rounded-lg border border-paleblue-200 bg-white px-2 py-1 text-xs font-semibold text-navy-900"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            window.open(
                              `/api/v1/admin/orders/${encodeURIComponent(o.orderNumber)}/invoice`,
                              '_blank'
                            )
                          }
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="softBlue"
                          size="sm"
                          onClick={() => createShipment.mutate(o.orderNumber)}
                        >
                          <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                          Ship
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
