import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Home,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
  ShieldCheck,
  HeartPulse,
  Leaf,
  Pill,
} from 'lucide-react';
import zeninLogo from '../../assets/zenin-logo.jpg';
import navbarPharmaBg from '../../assets/navbar-pharma-bg.jpg';
import { useCart } from '../../hooks/useCartWishlist.js';
import { STAFF_ROLES, useAuthStore } from '../../store/useAuthStore.js';
import { useGuestCartStore } from '../../store/useGuestCartStore.js';
import { useUiStore } from '../../store/useUiStore.js';

const SEARCH_CATEGORIES = [
  'All Categories',
  'Wellness & Daily Care',
  'Specialty Care',
  'OTC Essentials',
];

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'All Products', to: '/products' },
  { label: 'Categories', to: '/categories', hasChevron: true },
  { label: 'Herbal Care', to: '/products?herbal=true' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'About Zenin', to: '/about' },
];

const CITIES = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai'];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [cityOpen, setCityOpen] = useState(false);
  const { selectedCity, setSelectedCity } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const { data: serverCart } = useCart();
  const guestItems = useGuestCartStore((s) => s.items);
  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = user
    ? (serverCart?.items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)
    : guestItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0);

  const isCustomer = user && !STAFF_ROLES.includes(user.role);
  const accountPath = isCustomer ? '/dashboard' : '/account';

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (selectedCategory !== 'All Categories') params.set('cat', selectedCategory);
    const qs = params.toString();
    navigate(qs ? `/catalogue?${qs}` : '/catalogue');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 lg:px-6">
      <div className="relative mx-auto max-w-[1920px] rounded-2xl border border-paleblue-200/80 bg-white/80 shadow-[0_8px_30px_rgba(12,35,64,0.08)] backdrop-blur-xl">
        {/* Soft Frosted Medicine Background Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        >
          <img
            src={navbarPharmaBg}
            alt=""
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-mint-50/75 via-white/70 to-paleblue-50/75 backdrop-blur-[2px]" />
        </div>

        {/* Main Header Row */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
            aria-label="Zenin Pharmaceuticals Home"
          >
            <img
              src={zeninLogo}
              alt="Zenin Pharmaceuticals"
              className="h-10 w-auto object-contain mix-blend-multiply sm:h-11"
            />
          </Link>

          {/* Center Pill Search Bar (Desktop) */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden flex-1 max-w-xl items-center rounded-full border border-white bg-white/95 py-1 pr-1.5 pl-3.5 shadow-[0_4px_16px_rgba(12,35,64,0.06)] transition-all focus-within:border-pharma-600 focus-within:ring-2 focus-within:ring-mint-100 lg:flex"
          >
            <div className="relative flex items-center">
              <select
                aria-label="Search category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none bg-transparent py-1 pr-6 pl-1 text-xs font-bold text-navy-950 focus:outline-none cursor-pointer"
              >
                {SEARCH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-navy-700"
                aria-hidden="true"
              />
            </div>

            <span className="mx-2.5 h-5 w-px bg-paleblue-200" aria-hidden="true" />

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for medicines, health products..."
              aria-label="Search for medicines and health products"
              className="w-full bg-transparent px-1 py-1 text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Submit search"
              className="ml-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pharma-600 text-white shadow-xs transition-colors hover:bg-navy-900 cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Right Unified Glass Capsule (Desktop) */}
          <div className="hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/65 px-3.5 py-1.5 shadow-xs backdrop-blur-md md:flex">
            {/* Location */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCityOpen((prev) => !prev)}
                className="flex items-center gap-1.5 text-left transition-opacity hover:opacity-80 cursor-pointer"
                aria-expanded={cityOpen}
                aria-label="Select delivery location"
              >
                <span className="leading-tight">
                  <span className="block text-[10px] font-medium text-slate-500">
                    Select location
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-950">
                    {selectedCity}
                    <ChevronDown className="h-3 w-3 text-navy-700" aria-hidden="true" />
                  </span>
                </span>
              </button>

              {cityOpen && (
                <div className="absolute right-0 mt-3 w-44 rounded-2xl border border-paleblue-200 bg-white/95 p-1.5 shadow-lg backdrop-blur-md z-50">
                  {CITIES.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCityOpen(false);
                      }}
                      className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        selectedCity === city
                          ? 'bg-mint-100 text-pharma-700'
                          : 'text-navy-900 hover:bg-paleblue-50'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="h-6 w-px bg-paleblue-200/90" aria-hidden="true" />

            {/* Cart Icon with Green Badge */}
            <Link
              to="/cart"
              aria-label="View Cart"
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-mint-100/70 hover:text-pharma-700"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-pharma-600 px-1 text-[10px] font-bold text-white shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Account */}
            <Link
              to={accountPath}
              className="flex items-center gap-2 rounded-full py-0.5 pr-1 transition-opacity hover:opacity-85"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white shadow-2xs">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[10px] font-medium text-slate-500">
                  {isCustomer ? 'Hello!' : 'Welcome!'}
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-navy-950">
                  {isCustomer ? user.fullName.split(' ')[0] : 'Sign In'}
                  <ChevronDown className="h-3 w-3 text-navy-700" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/80 text-navy-900 shadow-xs"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pharma-600 px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/80 text-navy-900 shadow-xs cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Bubble Navigation Strip (Desktop/Tablet) */}
        <div className="relative z-10 border-t border-paleblue-200/50">
          <div className="flex items-center justify-between gap-3 px-4 py-2 sm:px-6">
            <div className="hidden w-8 sm:block" aria-hidden="true" />
            <nav
              aria-label="Primary Navigation"
              className="flex flex-1 flex-wrap items-center justify-center gap-2 sm:gap-3"
            >
              {NAV_LINKS.map((item) => {
                const isHerbalActive =
                  item.to === '/products?herbal=true' &&
                  location.pathname === '/products' &&
                  location.search.includes('herbal=true');
                const isAllProductsActive =
                  item.to === '/products' &&
                  location.pathname === '/products' &&
                  !location.search.includes('herbal=true');

                return (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={Boolean(item.end)}
                    className={({ isActive }) => {
                      const active =
                        item.to === '/products?herbal=true'
                          ? isHerbalActive
                          : item.to === '/products'
                            ? isAllProductsActive
                            : isActive;

                      return `inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition-all sm:text-[13px] ${
                        active
                          ? 'border border-pharma-500/35 bg-mint-100/90 font-bold text-pharma-700 shadow-xs'
                          : 'border border-transparent font-semibold text-navy-900 hover:bg-white/75 hover:text-pharma-600'
                      }`;
                    }}
                  >
                    <span>{item.label}</span>
                    {item.hasChevron && (
                      <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <Link
              to="/catalogue"
              aria-label="Browse all categories"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-950 text-white shadow-xs transition-all hover:bg-pharma-600 hover:scale-105 sm:flex"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} role="search" className="relative mb-3">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for medicines, health products..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-navy-900 focus:border-pharma-600 focus:bg-white focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-paleblue-50"
            >
              Home
            </Link>
            <Link
              to="/catalogue"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-paleblue-50"
            >
              Catalogue
            </Link>
            <Link
              to="/quality"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-paleblue-50"
            >
              Quality &amp; Care
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-paleblue-50"
            >
              Contact Support
            </Link>
            <Link
              to="/account"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-full bg-navy-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Sign In / My Account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
