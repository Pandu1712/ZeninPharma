import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

const MODULE_META = {
  categories: { title: 'Categories', endpoint: '/admin/categories', key: 'categories' },
  brands: { title: 'Brands', endpoint: '/admin/brands', key: 'brands' },
  customers: { title: 'Customers', endpoint: '/admin/customers', key: 'customers' },
  prescriptions: { title: 'Prescription Reviews', endpoint: '/admin/orders?orderStatus=PRESCRIPTION_REVIEW', key: 'orders' },
  payments: { title: 'Payments', endpoint: '/admin/payments', key: 'payments' },
  refunds: { title: 'Refunds', endpoint: '/admin/orders?paymentStatus=refunded', key: 'orders' },
  shipping: { title: 'Shipping & Delivery Zones', endpoint: '/admin/settings', key: 'settings' },
  coupons: { title: 'Coupons', endpoint: '/admin/coupons', key: 'coupons' },
  reviews: { title: 'Product Reviews', endpoint: '/admin/reviews', key: 'reviews' },
  banners: { title: 'Storefront Banners', endpoint: '/admin/banners', key: 'banners' },
  reports: { title: 'Reports', endpoint: '/admin/analytics', key: null },
  staff: { title: 'Staff Management', endpoint: '/admin/users', key: 'users' },
  'settings-website': { title: 'Website Settings', endpoint: '/admin/settings', key: 'settings' },
  'settings-seo': { title: 'SEO Settings', endpoint: '/admin/settings', key: 'settings' },
  'settings-privacy': { title: 'Privacy Settings', endpoint: '/admin/settings', key: 'settings' },
  'audit-logs': { title: 'Audit Logs', endpoint: '/admin/audit-logs', key: 'logs' },
};

export default function AdminModulePage({ module = 'categories' }) {
  const meta = MODULE_META[module] || MODULE_META.categories;
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const [nameInput, setNameInput] = useState('');
  const [settingKey, setSettingKey] = useState('');
  const [settingValue, setSettingValue] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-module', module],
    queryFn: async () => {
      const res = await api.get(meta.endpoint);
      return meta.key ? res.data?.data?.[meta.key] || [] : res.data?.data;
    },
  });

  const quickCreate = useMutation({
    mutationFn: async () => {
      if (module === 'categories') return api.post('/admin/categories', { name: nameInput });
      if (module === 'brands') return api.post('/admin/brands', { name: nameInput });
      if (module === 'banners') return api.post('/admin/banners', { title: nameInput });
      if (module === 'coupons') return api.post('/admin/coupons', { code: nameInput, discountValue: 10 });
      return null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-module', module] });
      toast.success('Saved', `${meta.title} updated.`);
      setNameInput('');
    },
    onError: (err) => toast.error('Save failed', err.response?.data?.message),
  });

  const updateSetting = useMutation({
    mutationFn: async () => api.patch('/admin/settings', { [settingKey]: settingValue }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-module', module] });
      toast.success('Setting saved');
      setSettingKey('');
      setSettingValue('');
    },
    onError: (err) => toast.error('Update failed', err.response?.data?.message),
  });

  const rows = Array.isArray(data) ? data : [];
  const supportsQuickCreate = ['categories', 'brands', 'banners', 'coupons'].includes(module);
  const supportsSettingsEdit = module.startsWith('settings-') || module === 'shipping';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="blue">Admin Module</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">{meta.title}</h2>
          </div>

          {supportsQuickCreate && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameInput.trim()) quickCreate.mutate();
              }}
              className="flex gap-2"
            >
              <Input
                id="quick-create-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={module === 'coupons' ? 'Coupon code (e.g. ZENIN10)' : 'Enter name/title'}
              />
              <Button type="submit" variant="primary" size="sm" loading={quickCreate.isPending}>
                Add
              </Button>
            </form>
          )}
        </div>

        {supportsSettingsEdit && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (settingKey.trim()) updateSetting.mutate();
            }}
            className="grid gap-3 rounded-3xl border border-paleblue-200 bg-white p-5 sm:grid-cols-3 sm:items-end"
          >
            <Input
              id="setting-key"
              label="Setting Key"
              value={settingKey}
              onChange={(e) => setSettingKey(e.target.value)}
              placeholder="e.g. permitted_pincode_prefixes"
              required
            />
            <Input
              id="setting-val"
              label="Setting Value"
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              placeholder="Value"
            />
            <Button type="submit" variant="pharma" loading={updateSetting.isPending}>
              Update Setting
            </Button>
          </form>
        )}

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title={`Could not load ${meta.title}`} onRetry={refetch} />}

        {!isLoading && !isError && Array.isArray(data) && rows.length === 0 && (
          <EmptyState
            title={`No ${meta.title.toLowerCase()} records yet`}
            description="Records stored in MySQL will appear here."
          />
        )}

        {!isLoading && !isError && rows.length > 0 && (
          <div className="overflow-x-auto rounded-3xl border border-paleblue-200 bg-white p-4">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-paleblue-100 text-navy-900 uppercase">
                <tr>
                  {Object.keys(rows[0]).slice(0, 6).map((col) => (
                    <th key={col} className="px-3 py-2.5">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={row.id || row.settingKey || idx}>
                    {Object.keys(rows[0]).slice(0, 6).map((col) => (
                      <td key={col} className="px-3 py-2.5 text-slate-700">
                        {typeof row[col] === 'object' && row[col] !== null
                          ? JSON.stringify(row[col])
                          : String(row[col] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !isError && !Array.isArray(data) && data && (
          <div className="rounded-3xl border border-paleblue-200 bg-white p-6 text-xs">
            <pre className="overflow-x-auto text-navy-900">{JSON.stringify(data, null, 2)}</pre>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
