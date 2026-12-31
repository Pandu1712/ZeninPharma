import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, Shield, User } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { useToastStore } from '../../store/useToastStore.js';
import Badge from '../ui/Badge.jsx';

const CUSTOMER_NAV = [
  { to: '/dashboard', label: 'Profile & Account', icon: User, end: true },
  { to: '/dashboard/addresses', label: 'Saved Addresses', icon: MapPin },
  { to: '/dashboard/orders', label: 'My Orders', icon: Package },
  { to: '/dashboard/sessions', label: 'Active Sessions', icon: Shield },
];

export default function CustomerLayout({ children }) {
  const { user, logout } = useAuthStore();
  const toast = useToastStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out', 'You have been logged out securely.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-[1920px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-3xl border border-paleblue-200 bg-paleblue-50/60 p-5">
            <div className="border-b border-paleblue-200 pb-4">
              <Badge tone="mint">Customer Account</Badge>
              <h2 className="mt-2.5 text-lg font-bold text-navy-950">
                {user?.fullName || 'Customer'}
              </h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>

            <nav aria-label="Customer Account Navigation" className="mt-4 space-y-1">
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-navy-900 text-white'
                          : 'text-navy-900 hover:bg-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-paleblue-200 pt-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-blush-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
              <Link
                to="/catalogue"
                className="mt-2 block text-center text-xs font-semibold text-pharma-700 hover:underline"
              >
                Continue Shopping →
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
