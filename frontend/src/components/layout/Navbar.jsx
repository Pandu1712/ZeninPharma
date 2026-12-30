import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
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
import { STAFF_ROLES, useAuthStore } from '../../store/useAuthStore.js';
import { useUiStore } from '../../store/useUiStore.js';

const SEARCH_CATEGORIES = [
  'All Categories',
  'Wellness & Daily Care',
  'Specialty Care',
  'OTC Essentials',
];

const QUICK_PILLS = [
  { label: 'All Products', to: '/products', icon: Pill, tone: 'text-pharma-600' },
  { label: 'Categories', to: '/categories', icon: HeartPulse, tone: 'text-rose-500' },
  { label: 'Herbal Care', to: '/products?herbal=true', icon: Leaf, tone: 'text-pharma-600' },
  { label: 'Track Order', to: '/track-order', icon: ShieldCheck, tone: 'text-navy-700' },
  { label: 'About Zenin', to: '/about', icon: Sparkles, tone: 'text-amber-500' },
];

const CITIES = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai'];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [cityOpen, setCityOpen] = useState(false);
  const { selectedCity, setSelectedCity } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const accountPath = user
    ? STAFF_ROLES.includes(user.role)
      ? '/admin'
      : '/dashboard'
    : '/account';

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
    <header className="sticky top-0 z-40 border-b border-paleblue-100 bg-white">
      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
          aria-label="Zenin Pharmaceuticals Home"
        >
          <img
            src={zeninLogo}
            alt="Zenin Pharmaceuticals"
            className="h-10 w-auto object-contain sm:h-11"
          />
        </Link>

        {/* Center Pill Search Bar (Desktop) */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden flex-1 max-w-xl items-center rounded-full border border-slate-200 bg-slate-50/70 px-3 py-1.5 transition-colors focus-within:border-pharma-600 focus-within:bg-white lg:flex"
        >
          <div className="relative flex items-center">
            <select
              aria-label="Search category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-transparent py-1 pr-6 pl-2 text-xs font-semibold text-navy-900 focus:outline-none cursor-pointer"
            >
              {SEARCH_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-slate-500"
              aria-hidden="true"
            />
          </div>

          <span className="mx-2 h-5 w-px bg-slate-200" aria-hidden="true" />

          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for medicines, health products..."
            aria-label="Search for medicines and health products"
            className="w-full bg-transparent px-2 py-1 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Submit search"
            className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-mint-100 hover:text-pharma-700 cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Right Controls (Desktop) */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Location Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCityOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-left transition-colors hover:bg-paleblue-50 cursor-pointer"
              aria-expanded={cityOpen}
              aria-label="Select delivery location"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-50 text-rose-500 border border-rose-100">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] text-slate-500">Select location</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-900">
                  {selectedCity}
                  <ChevronDown className="h-3 w-3 text-slate-500" aria-hidden="true" />
                </span>
              </span>
            </button>

            {cityOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-paleblue-200 bg-white p-1.5 shadow-lg z-50">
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

          {/* Cart Circle Button */}
          <Link
            to="/cart"
            aria-label="View Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 transition-colors hover:border-pharma-600 hover:bg-mint-50"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </Link>

          {/* Account Pill */}
          <Link
            to={accountPath}
            className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pr-4 pl-1.5 transition-colors hover:border-navy-700 hover:bg-paleblue-50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] text-slate-500">
                {user ? 'Hello!' : 'Welcome!'}
              </span>
              <span className="block text-xs font-bold text-navy-900">
                {user ? user.fullName.split(' ')[0] : 'Sign In'}
              </span>
            </span>
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/catalogue"
            aria-label="Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-navy-900"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-navy-900 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Category Pill Strip (Desktop/Tablet) */}
      <div className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Quick Category Links"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar"
          >
            {QUICK_PILLS.map((pill) => {
              const Icon = pill.icon;
              return (
                <NavLink
                  key={pill.label}
                  to={pill.to}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50/70 px-3.5 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:border-pharma-600 hover:bg-mint-50"
                >
                  <Icon className={`h-3.5 w-3.5 ${pill.tone}`} aria-hidden="true" />
                  <span>{pill.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <Link
            to="/catalogue"
            aria-label="Browse all categories"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-950 text-white transition-colors hover:bg-pharma-600 sm:flex"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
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
