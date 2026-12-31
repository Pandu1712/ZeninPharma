import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileBarChart,
  FileCheck2,
  FolderTree,
  Globe,
  Image,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  RotateCcw,
  Search,
  ShieldAlert,
  Tag,
  Truck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import zeninLogo from '../../assets/zenin-logo.jpg';
import { useAuthStore } from '../../store/useAuthStore.js';
import { useToastStore } from '../../store/useToastStore.js';
import Badge from '../ui/Badge.jsx';
import ToastContainer from '../ui/ToastContainer.jsx';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/brands', label: 'Brands', icon: Award },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/batches', label: 'Product Batches', icon: ClipboardCheck },
  { to: '/admin/expiry', label: 'Expiry Management', icon: CalendarClock },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/prescriptions', label: 'Prescription Reviews', icon: FileCheck2 },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/refunds', label: 'Refunds', icon: RotateCcw },
  { to: '/admin/shipping', label: 'Shipping', icon: Truck },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/banners', label: 'Banners', icon: Image },
  { to: '/admin/reports', label: 'Reports', icon: FileBarChart },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/staff', label: 'Staff Management', icon: UserCog },
  { to: '/admin/settings/website', label: 'Website Settings', icon: Globe },
  { to: '/admin/settings/seo', label: 'SEO Settings', icon: Search },
  { to: '/admin/settings/privacy', label: 'Privacy Settings', icon: Lock },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
];

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const toast = useToastStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Admin signed out', 'Session closed cleanly.');
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-paleblue-50/50 text-slate-800">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-paleblue-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex items-center justify-between border-b border-paleblue-100 px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2">
            <img src={zeninLogo} alt="Zenin Pharmaceuticals" className="h-9 w-auto object-contain" />
          </Link>
        </div>

        <div className="border-b border-paleblue-100 px-5 py-3">
          <Badge tone="navy">{user?.role || 'STAFF'}</Badge>
          <p className="mt-2 truncate text-sm font-bold text-navy-950">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-navy-900 text-white'
                      : 'text-navy-900 hover:bg-paleblue-50'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-paleblue-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-blush-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-paleblue-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle admin navigation"
              className="rounded-xl border border-paleblue-200 p-2 text-navy-900 lg:hidden cursor-pointer"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="text-base font-extrabold text-navy-950 sm:text-lg">
              Zenin Admin Console
            </h1>
          </div>

          <Link
            to="/"
            className="rounded-full border border-paleblue-200 px-4 py-1.5 text-xs font-semibold text-navy-900 hover:bg-paleblue-50"
          >
            View Storefront
          </Link>
        </header>

        {/* Mobile Nav Drawer */}
        {sidebarOpen && (
          <nav
            aria-label="Mobile Admin Navigation"
            className="max-h-96 overflow-y-auto border-b border-paleblue-200 bg-white px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                        isActive ? 'bg-navy-900 text-white' : 'bg-paleblue-50 text-navy-900'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <ToastContainer />
    </div>
  );
}
