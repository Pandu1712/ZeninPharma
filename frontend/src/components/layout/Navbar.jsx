import { useId, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Heart,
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
import { useCart, useWishlist } from '../../hooks/useCartWishlist.js';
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

function Cart3DIcon({ className = 'h-6 w-6' }) {
  const uid = useId();
  const bodyId = `${uid}-body`;
  const rimId = `${uid}-rim`;
  const handleId = `${uid}-handle`;
  const wheelId = `${uid}-wheel`;
  const glossId = `${uid}-gloss`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={bodyId} x1="14" y1="16" x2="54" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22a957" />
          <stop offset="48%" stopColor="#158a43" />
          <stop offset="100%" stopColor="#0c5e2c" />
        </linearGradient>
        <linearGradient id={rimId} x1="12" y1="12" x2="56" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2edf7" />
          <stop offset="50%" stopColor="#94abc4" />
          <stop offset="100%" stopColor="#486382" />
        </linearGradient>
        <linearGradient id={handleId} x1="4" y1="10" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1a3b68" />
          <stop offset="55%" stopColor="#0c2344" />
          <stop offset="100%" stopColor="#07162c" />
        </linearGradient>
        <radialGradient id={wheelId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#5b789b" />
          <stop offset="60%" stopColor="#122b4d" />
          <stop offset="100%" stopColor="#061224" />
        </radialGradient>
        <linearGradient id={glossId} x1="18" y1="19" x2="48" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft grounding shadow under wheels */}
      <ellipse cx="34" cy="57" rx="18" ry="3.2" fill="#0c2344" opacity="0.22" />

      {/* Handle & rear stem */}
      <path
        d="M8 14.5H13.5L21 43.5H49.5"
        stroke={`url(#${handleId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Handle grip highlight */}
      <rect x="5" y="11.8" width="9.5" height="5.4" rx="2.7" fill="#158a43" />
      <rect x="6.5" y="12.7" width="6.5" height="1.5" rx="0.75" fill="#7be3a3" opacity="0.75" />

      {/* 3D emerald basket body */}
      <path
        d="M16.5 19H55.5L51.2 38.2C50.7 40.3 48.9 41.8 46.7 41.8H21.2L16.5 19Z"
        fill={`url(#${bodyId})`}
        stroke="#0a4a23"
        strokeWidth="1.2"
      />
      {/* Metallic top basket rim */}
      <path
        d="M15 19H57"
        stroke={`url(#${rimId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Glossy top sheen inside basket */}
      <path
        d="M18.8 21H52.5L51.1 27.8H20.3L18.8 21Z"
        fill={`url(#${glossId})`}
      />
      {/* 3D basket ribs */}
      <path d="M27.5 21.5L29 39.2" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M36 21.5V39.2" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M44.5 21.5L43 39.2" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19.8 31.5H52.2" stroke="#083d1d" strokeOpacity="0.28" strokeWidth="1.4" />

      {/* Front wheel */}
      <circle cx="46" cy="51.5" r="5.3" fill={`url(#${wheelId})`} stroke="#dce8f5" strokeWidth="1.2" />
      <circle cx="46" cy="51.5" r="2" fill="#e6f0fa" />
      {/* Rear wheel */}
      <circle cx="24" cy="51.5" r="5.3" fill={`url(#${wheelId})`} stroke="#dce8f5" strokeWidth="1.2" />
      <circle cx="24" cy="51.5" r="2" fill="#e6f0fa" />
    </svg>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [cityOpen, setCityOpen] = useState(false);
  const { selectedCity, setSelectedCity } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const { data: serverCart } = useCart();
  const { data: wishlist = [] } = useWishlist();
  const guestItems = useGuestCartStore((s) => s.items);
  const savedCount = user ? wishlist.length : 0;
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
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 lg:px-6">
      <div className="relative w-full rounded-2xl border border-paleblue-200/80 bg-white/80 shadow-[0_8px_30px_rgba(12,35,64,0.08)] backdrop-blur-sm">
        {/* Soft Frosted Medicine Background Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        >
          <img
            src={navbarPharmaBg}
            alt=""
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-mint-50/40 via-white/30 to-paleblue-50/40 backdrop-blur-[1px]" />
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

          {/* Right Saved & Cart Pill (Desktop) */}
          <div className="hidden items-center gap-1 rounded-full border border-white/90 bg-white/85 p-1 shadow-[0_6px_18px_-6px_rgba(12,35,64,0.18)] backdrop-blur-md md:flex">
            {/* Saved / Wishlist Heart Button */}
            <Link
              to="/wishlist"
              aria-label="Saved Items"
              title="Saved Items"
              className="group relative flex h-11 w-11 items-center justify-center rounded-full text-navy-900 transition-all duration-200 hover:scale-105 hover:bg-rose-50 hover:text-rose-600"
            >
              <Heart className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[10px] font-extrabold text-white shadow-sm">
                  {savedCount}
                </span>
              )}
            </Link>

            <span className="h-5 w-px bg-paleblue-200" aria-hidden="true" />

            {/* Realistic 3D Cart Icon with Count Badge */}
            <Link
              to="/cart"
              aria-label="View Cart"
              title="View Cart"
              className="group relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-108 hover:bg-mint-50"
            >
              <Cart3DIcon className="h-8 w-8 drop-shadow-[0_3px_4px_rgba(12,35,64,0.22)] transition-transform duration-200 group-hover:-rotate-3" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-navy-950 px-1 text-[10px] font-extrabold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Action Icons: Search, Cart & Menu */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              aria-expanded={mobileSearchOpen}
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition-colors cursor-pointer ${
                mobileSearchOpen
                  ? 'border-pharma-500 bg-pharma-600 text-white'
                  : 'border-white/80 bg-white/85 text-navy-900 hover:text-pharma-700'
              }`}
            >
              {mobileSearchOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <Link
              to="/wishlist"
              aria-label="Saved Items"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/85 text-navy-900 shadow-xs hover:text-rose-600"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                  {savedCount}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/90 shadow-xs"
            >
              <Cart3DIcon className="h-6 w-6 drop-shadow-[0_2px_3px_rgba(12,35,64,0.18)]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-navy-950 px-1 text-[9px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/85 text-navy-900 shadow-xs cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Inline Mobile Search Bar (toggled from Search icon next to Cart) */}
        {mobileSearchOpen && (
          <div className="relative z-10 border-t border-paleblue-200/50 px-3 py-2.5 md:hidden">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex items-center rounded-full border border-white bg-white/95 py-1 pr-1 pl-3.5 shadow-sm focus-within:border-pharma-600"
            >
              <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search medicines, products..."
                aria-label="Search medicines and health products"
                className="w-full bg-transparent py-1 text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pharma-600 text-white cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        )}

        {/* Clean Bubble Navigation Strip (Desktop/Tablet only — keeps mobile thin!) */}
        <div className="relative z-10 hidden border-t border-paleblue-200/50 md:block">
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

          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-paleblue-50"
              >
                {item.label}
              </Link>
            ))}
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
