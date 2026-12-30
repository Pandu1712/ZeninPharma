import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Ban, CheckCircle2, Plus } from 'lucide-react';
import api from '../services/api.js';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import Modal from '../components/ui/Modal.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

export default function AdminInventoryPage({ mode = 'inventory' }) {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [form, setForm] = useState({
    supplierId: '',
    productId: '',
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
    quantity: '',
    unitCost: '',
    invoiceNumber: '',
  });

  const { data: batches = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-batches'],
    queryFn: async () => {
      const res = await api.get('/admin/batches');
      return res.data?.data?.batches || [];
    },
  });

  const { data: alerts } = useQuery({
    queryKey: ['admin-inventory-alerts'],
    queryFn: async () => {
      const res = await api.get('/admin/inventory/alerts');
      return res.data?.data;
    },
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: ['admin-suppliers'],
    queryFn: async () => {
      const res = await api.get('/admin/suppliers');
      return res.data?.data?.suppliers || [];
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products-list'],
    queryFn: async () => {
      const res = await api.get('/admin/products');
      return res.data?.data?.products || [];
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (payload) => api.post('/admin/purchases', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-batches'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-alerts'] });
      toast.success('Purchase recorded', 'Batch stock updated via transaction.');
      setPurchaseOpen(false);
    },
    onError: (err) => toast.error('Purchase failed', err.response?.data?.message),
  });

  const adjustMutation = useMutation({
    mutationFn: async ({ batchId, type, reason }) =>
      api.post(`/admin/batches/${batchId}/adjust`, { type, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-batches'] });
      toast.success('Batch updated');
    },
    onError: (err) => toast.error('Action failed', err.response?.data?.message),
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="mint">FEFO Batch Inventory</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">
              {mode === 'batches'
                ? 'Product Batches'
                : mode === 'expiry'
                  ? 'Expiry Management'
                  : 'Advanced Inventory Control'}
            </h2>
          </div>

          <Button variant="primary" size="sm" onClick={() => setPurchaseOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record Purchase Entry
          </Button>
        </div>

        {/* Configurable Alert Summary */}
        {alerts && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-amber-200/70 bg-cream-50 p-4 text-xs">
              <p className="font-bold text-navy-950">
                Low Stock (≤ {alerts.thresholds?.lowStockThreshold})
              </p>
              <p className="mt-1 text-xl font-extrabold text-amber-700">
                {alerts.lowStock?.length || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-paleblue-200 bg-paleblue-50 p-4 text-xs">
              <p className="font-bold text-navy-950">
                Near Expiry (≤ {alerts.thresholds?.nearExpiryDays}d)
              </p>
              <p className="mt-1 text-xl font-extrabold text-navy-900">
                {alerts.nearExpiry?.length || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-blush-50 p-4 text-xs">
              <p className="font-bold text-navy-950">Expired Batches (Blocked)</p>
              <p className="mt-1 text-xl font-extrabold text-rose-700">
                {alerts.expired?.length || 0}
              </p>
            </div>
          </div>
        )}

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title="Could not load batches" onRetry={refetch} />}
        {!isLoading && !isError && batches.length === 0 && (
          <EmptyState
            title="No product batches recorded yet"
            description="Record a supplier purchase entry to add batch-level stock with manufacturing & expiry dates."
            actionLabel="Record Purchase Entry"
            onAction={() => setPurchaseOpen(true)}
          />
        )}

        {!isLoading && !isError && batches.length > 0 && (
          <div className="overflow-x-auto rounded-3xl border border-paleblue-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-paleblue-100 bg-paleblue-50/70 text-navy-900 uppercase">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Batch #</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3">Avail / Res / Dmg / Ret</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((b) => {
                  const isExpired = new Date(b.expiryDate) <= new Date();
                  return (
                    <tr key={b.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-navy-950">{b.productName}</p>
                        <p className="text-[11px] text-slate-500">{b.sku}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold">{b.batchNumber}</td>
                      <td className="px-4 py-3">
                        {new Date(b.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {b.availableQuantity} / {b.reservedQuantity} / {b.damagedQuantity} /{' '}
                        {b.returnedQuantity}
                      </td>
                      <td className="px-4 py-3">
                        {isExpired ? (
                          <Badge tone="blush">
                            <AlertTriangle className="h-3 w-3" /> Expired
                          </Badge>
                        ) : b.isBlocked ? (
                          <Badge tone="blush">Blocked</Badge>
                        ) : (
                          <Badge tone="mint">
                            <CheckCircle2 className="h-3 w-3" /> Sellable
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            adjustMutation.mutate({
                              batchId: b.id,
                              type: b.isBlocked ? 'UNBLOCK' : 'BLOCK',
                              reason: 'Admin toggle',
                            })
                          }
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          {b.isBlocked ? 'Unblock' : 'Block'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          isOpen={purchaseOpen}
          onClose={() => setPurchaseOpen(false)}
          title="Record Supplier Purchase Entry"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              purchaseMutation.mutate({
                ...form,
                quantity: Number(form.quantity),
                unitCost: Number(form.unitCost || 0),
              });
            }}
            className="space-y-3"
          >
            <Select
              id="pe-sup"
              label="Supplier"
              required
              value={form.supplierId}
              onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
            >
              <option value="">Select supplier...</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <Select
              id="pe-prod"
              label="Product"
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="pe-batch"
                label="Batch Number"
                required
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
              />
              <Input
                id="pe-qty"
                type="number"
                min="1"
                label="Quantity"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="pe-mfg"
                type="date"
                label="Manufacturing Date"
                value={form.manufacturingDate}
                onChange={(e) => setForm({ ...form, manufacturingDate: e.target.value })}
              />
              <Input
                id="pe-exp"
                type="date"
                label="Expiry Date"
                required
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              />
            </div>
            <Button type="submit" variant="primary" loading={purchaseMutation.isPending} className="w-full">
              Save Purchase Entry
            </Button>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}
