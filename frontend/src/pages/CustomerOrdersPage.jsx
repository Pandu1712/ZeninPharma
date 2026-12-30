import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, PackageOpen, RotateCcw, Truck, XCircle } from 'lucide-react';
import api from '../services/api.js';
import CustomerLayout from '../components/layout/CustomerLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

export default function CustomerOrdersPage() {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(null);

  const { data: orders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const res = await api.get('/orders');
      return res.data?.data?.orders || [];
    },
  });

  const { data: orderDetail } = useQuery({
    queryKey: ['my-order-detail', selectedOrderNumber],
    enabled: Boolean(selectedOrderNumber),
    queryFn: async () => {
      const res = await api.get(`/orders/${selectedOrderNumber}`);
      return res.data?.data?.order || null;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderNumber) => {
      const res = await api.post(`/orders/${orderNumber}/cancel`, {
        reason: 'Customer requested cancellation',
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      toast.success('Cancellation requested');
    },
    onError: (err) => toast.error('Cannot cancel', err.response?.data?.message),
  });

  const returnMutation = useMutation({
    mutationFn: async (orderNumber) => {
      const res = await api.post(`/orders/${orderNumber}/return`, {
        reason: 'Customer requested return',
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      toast.success('Return requested');
    },
    onError: (err) => toast.error('Cannot request return', err.response?.data?.message),
  });

  const handleDownloadInvoice = (orderNumber) => {
    window.open(`/api/v1/orders/${encodeURIComponent(orderNumber)}/invoice`, '_blank');
  };

  return (
    <CustomerLayout>
      <PageMeta title="My Orders" description="View your Zenin Pharmaceuticals order history." />

      <div className="space-y-6">
        <div>
          <Badge tone="blue">Order History</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-navy-950">My Orders</h1>
          <p className="text-xs text-slate-500">
            Track shipments, download invoices, and manage cancellations or returns.
          </p>
        </div>

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title="Could not load orders" onRetry={refetch} />}
        {!isLoading && !isError && orders.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title="No orders placed yet"
            description="Your confirmed Zenin Pharmaceuticals orders and tracking details will appear here."
          />
        )}

        {!isLoading && !isError && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-paleblue-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-sm font-extrabold text-navy-950">{order.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="mint">{order.orderStatus}</Badge>
                    <Badge tone={order.paymentStatus === 'paid' ? 'blue' : 'cream'}>
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-base font-extrabold text-navy-950">
                    Total: ₹{Number(order.totalAmount).toFixed(2)}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrderNumber(order.orderNumber)}
                    >
                      <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                      Details
                    </Button>
                    <Button
                      variant="softBlue"
                      size="sm"
                      onClick={() => handleDownloadInvoice(order.orderNumber)}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Invoice
                    </Button>
                    {['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.orderStatus) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelMutation.mutate(order.orderNumber)}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Cancel
                      </Button>
                    )}
                    {order.orderStatus === 'DELIVERED' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => returnMutation.mutate(order.orderNumber)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Return
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={Boolean(selectedOrderNumber)}
          onClose={() => setSelectedOrderNumber(null)}
          title={`Order ${selectedOrderNumber || ''}`}
        >
          {!orderDetail ? (
            <ProfileSkeleton />
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Status</span>
                <strong className="text-navy-950">{orderDetail.orderStatus}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment / Refund Status</span>
                <strong className="text-navy-950">{orderDetail.paymentStatus}</strong>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-navy-900 uppercase">Items</p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {(orderDetail.items || []).map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>₹{Number(item.lineTotal).toFixed(2)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </CustomerLayout>
  );
}
