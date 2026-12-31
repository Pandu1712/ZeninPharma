import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Pencil, Plus, Upload } from 'lucide-react';
import api from '../services/api.js';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Input.jsx';
import Modal from '../components/ui/Modal.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const toast = useToastStore();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const emptyForm = {
    name: '',
    sku: '',
    composition: '',
    packingInfo: '',
    mrp: '',
    sellingPrice: '',
    quantityAvailable: '0',
    drugSchedule: 'OTC',
    prescriptionRequired: false,
    saleEnabled: false,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: false,
    isHerbal: false,
    status: 'draft',
  };
  const [form, setForm] = useState(emptyForm);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setCreateOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      composition: p.composition || '',
      packingInfo: p.packingInfo || '',
      mrp: p.mrp ?? '',
      sellingPrice: p.sellingPrice ?? '',
      quantityAvailable: String(p.quantityAvailable ?? 0),
      drugSchedule: p.drugSchedule || 'OTC',
      prescriptionRequired: Boolean(p.prescriptionRequired),
      saleEnabled: Boolean(p.saleEnabled),
      isFeatured: Boolean(p.isFeatured),
      isBestseller: Boolean(p.isBestseller),
      isNewArrival: Boolean(p.isNewArrival),
      isHerbal: Boolean(p.isHerbal),
      status: p.status || 'draft',
    });
    setCreateOpen(true);
  };

  const { data: products = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const res = await api.get('/admin/products');
      return res.data?.data?.products || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingId) {
        const res = await api.patch(`/admin/products/${editingId}`, payload);
        return res.data;
      }
      const res = await api.post('/admin/products', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(editingId ? 'Product updated' : 'Product created', 'Saved to database.');
      setCreateOpen(false);
      setEditingId(null);
    },
    onError: (err) => {
      toast.error('Save failed', err.response?.data?.message || 'Check product fields.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.patch(`/admin/products/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Status updated');
    },
  });

  const importMutation = useMutation({
    mutationFn: async (csv) => {
      const res = await api.post('/admin/products/import', { csv });
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('CSV Imported', res.message);
      setImportOpen(false);
      setCsvText('');
    },
    onError: (err) => {
      toast.error('Import failed', err.response?.data?.message || 'Invalid CSV format.');
    },
  });

  const handleExportCsv = () => {
    window.open('/api/v1/admin/products/export', '_blank');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="mint">Product Management</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">Catalogue &amp; Drafts</h2>
            <p className="text-xs text-slate-500">
              Imported catalogue items remain in draft until verified with selling price &amp; sale status.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Export CSV
            </Button>
            <Button variant="softBlue" size="sm" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Bulk CSV Import
            </Button>
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Product
            </Button>
          </div>
        </div>

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title="Could not load products" onRetry={refetch} />}
        {!isLoading && !isError && products.length === 0 && (
          <EmptyState
            title="No products in database yet"
            description="Create a product or import your Zenin 2025 catalogue CSV as draft records."
            actionLabel="Import CSV"
            onAction={() => setImportOpen(true)}
          />
        )}

        {!isLoading && !isError && products.length > 0 && (
          <div className="overflow-x-auto rounded-3xl border border-paleblue-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-paleblue-100 bg-paleblue-50/70 text-navy-900 uppercase">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">MRP</th>
                  <th className="px-4 py-3">Selling Price</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-navy-900">{p.sku}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-950">{p.name}</p>
                      <p className="text-[11px] text-slate-500">{p.composition}</p>
                    </td>
                    <td className="px-4 py-3">₹{Number(p.mrp).toFixed(2)}</td>
                    <td className="px-4 py-3 font-bold">
                      {p.sellingPrice !== null ? `₹${Number(p.sellingPrice).toFixed(2)}` : 'Unset'}
                    </td>
                    <td className="px-4 py-3">{p.drugSchedule}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          p.status === 'active'
                            ? 'mint'
                            : p.status === 'draft'
                              ? 'cream'
                              : 'blush'
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(p)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        {p.status !== 'active' ? (
                          <Button
                            variant="softMint"
                            size="sm"
                            onClick={() => statusMutation.mutate({ id: p.id, status: 'active' })}
                          >
                            Activate
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => statusMutation.mutate({ id: p.id, status: 'inactive' })}
                          >
                            Deactivate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create / Edit Modal */}
        <Modal
          isOpen={createOpen}
          onClose={() => {
            setCreateOpen(false);
            setEditingId(null);
          }}
          title={editingId ? 'Edit Product' : 'Create Product'}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate({
                ...form,
                mrp: Number(form.mrp || 0),
                sellingPrice: form.sellingPrice !== '' ? Number(form.sellingPrice) : null,
                quantityAvailable: Number(form.quantityAvailable || 0),
              });
            }}
            className="space-y-3"
          >
            <Input
              id="p-name"
              label="Product Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="p-sku"
                label="SKU"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
              <Input
                id="p-mrp"
                type="number"
                step="0.01"
                label="Catalogue MRP (₹)"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              />
            </div>
            <Input
              id="p-comp"
              label="Composition"
              value={form.composition}
              onChange={(e) => setForm({ ...form, composition: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="p-sell"
                type="number"
                step="0.01"
                label="Selling Price (₹)"
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              />
              <Input
                id="p-qty"
                type="number"
                label="Initial Stock"
                value={form.quantityAvailable}
                onChange={(e) => setForm({ ...form, quantityAvailable: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Featured Product
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isBestseller}
                  onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                />
                Best Seller
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isNewArrival}
                  onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isHerbal}
                  onChange={(e) => setForm({ ...form, isHerbal: e.target.checked })}
                />
                Herbal Product
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.saleEnabled}
                  onChange={(e) => setForm({ ...form, saleEnabled: e.target.checked })}
                />
                Online Sale Enabled
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.prescriptionRequired}
                  onChange={(e) => setForm({ ...form, prescriptionRequired: e.target.checked })}
                />
                Prescription Required
              </label>
            </div>
            <Button type="submit" variant="primary" loading={saveMutation.isPending} className="w-full">
              {editingId ? 'Update Product' : 'Save Product'}
            </Button>
          </form>
        </Modal>

        {/* CSV Import Modal */}
        <Modal isOpen={importOpen} onClose={() => setImportOpen(false)} title="Bulk CSV Import (Draft)">
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Columns: <code>sku,name,composition,packing,mrp,drug_schedule,prescription_required</code>.
              All imported rows are saved as <strong>draft</strong> with <code>selling_price = NULL</code>.
            </p>
            <Textarea
              id="csv-input"
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="sku,name,composition,packing,mrp,drug_schedule,prescription_required"
            />
            <Button
              variant="pharma"
              loading={importMutation.isPending}
              onClick={() => importMutation.mutate(csvText)}
              className="w-full"
            >
              Import Draft Products
            </Button>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
}
