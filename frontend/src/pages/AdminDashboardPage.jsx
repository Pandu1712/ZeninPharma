import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  Users,
  XCircle,
} from 'lucide-react';
import api from '../services/api.js';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';

export default function AdminDashboardPage({ section = 'Dashboard' }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const res = await api.get('/admin/analytics');
      return res.data?.data;
    },
  });

  const kpis = data?.kpis || {};
  const kpiCards = [
    { label: 'Total Revenue', value: `₹${Number(kpis.totalRevenue || 0).toFixed(2)}`, icon: IndianRupee, tone: 'bg-mint-50 border-mint-200' },
    { label: 'Total Orders', value: kpis.totalOrders ?? 0, icon: ShoppingBag, tone: 'bg-paleblue-50 border-paleblue-200' },
    { label: 'Pending Orders', value: kpis.pendingOrders ?? 0, icon: Clock, tone: 'bg-cream-50 border-amber-200/70' },
    { label: 'Completed Orders', value: kpis.completedOrders ?? 0, icon: CheckCircle2, tone: 'bg-mint-50 border-mint-200' },
    { label: 'Cancelled Orders', value: kpis.cancelledOrders ?? 0, icon: XCircle, tone: 'bg-blush-50 border-rose-200/70' },
    { label: 'Total Customers', value: kpis.totalCustomers ?? 0, icon: Users, tone: 'bg-paleblue-50 border-paleblue-200' },
    { label: 'Total Products', value: kpis.totalProducts ?? 0, icon: Package, tone: 'bg-white border-paleblue-200' },
    { label: 'Low Stock Alerts', value: kpis.lowStockCount ?? 0, icon: AlertTriangle, tone: 'bg-blush-50 border-rose-200/70' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <Badge tone="blue">Live MySQL Analytics • {section}</Badge>
          <h2 className="mt-2 text-2xl font-extrabold text-navy-950">
            Zenin Pharmaceuticals Overview
          </h2>
        </div>

        {isLoading && <ProfileSkeleton />}
        {isError && <ErrorState title="Could not load analytics" onRetry={refetch} />}

        {!isLoading && !isError && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {kpiCards.map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.label} className={`rounded-2xl border p-5 ${c.tone}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">{c.label}</span>
                      <Icon className="h-4 w-4 text-navy-900" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-navy-950">{c.value}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Orders */}
              <div className="rounded-3xl border border-paleblue-200 bg-white p-5">
                <h3 className="text-base font-bold text-navy-950">Recent Orders</h3>
                {(data?.recentOrders || []).length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No orders recorded yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 text-xs">
                    {data.recentOrders.map((o) => (
                      <li key={o.orderNumber} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="font-bold text-navy-950">{o.orderNumber}</p>
                          <p className="text-slate-500">{o.customerName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{Number(o.totalAmount).toFixed(2)}</p>
                          <Badge tone="mint">{o.orderStatus}</Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Low Stock & Expiring Alerts */}
              <div className="space-y-4">
                <div className="rounded-3xl border border-paleblue-200 bg-white p-5">
                  <h3 className="text-base font-bold text-navy-950">Low Stock Products</h3>
                  {(data?.lowStockProducts || []).length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">All products above reorder level.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {data.lowStockProducts.map((p) => (
                        <li key={p.id} className="flex justify-between">
                          <span>{p.name} ({p.sku})</span>
                          <strong className="text-rose-600">{p.quantityAvailable} left</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-3xl border border-paleblue-200 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-950">Expiring Within 90 Days</h3>
                  </div>
                  {(data?.expiringProducts || []).length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">No batches expiring within 90 days.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {data.expiringProducts.map((p) => (
                        <li key={p.id} className="flex justify-between">
                          <span>{p.name} ({p.batchNumber || 'No Batch'})</span>
                          <strong className="text-amber-700">
                            {new Date(p.expiryDate).toLocaleDateString()}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
