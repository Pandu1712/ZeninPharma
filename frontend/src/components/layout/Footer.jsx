import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import zeninLogo from '../../assets/zenin-logo.jpg';

function WhatsAppBrandIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
      <path
        fill="#FFFFFF"
        d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.74 6.52L3 29l6.66-1.71A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.02 0-4-.54-5.73-1.56l-.41-.24-3.95 1.01 1.05-3.85-.27-.4A10.56 10.56 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z"
      />
    </svg>
  );
}

function InstagramBrandIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="zenin-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FD5949" />
          <stop offset="50%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#zenin-ig-grad)" />
      <path
        fill="#FFFFFF"
        d="M16 9.6c2.08 0 2.33.01 3.15.05.76.03 1.17.16 1.45.27.36.14.62.31.9.59.28.28.45.54.59.9.11.28.24.69.27 1.45.04.82.05 1.07.05 3.15s-.01 2.33-.05 3.15c-.03.76-.16 1.17-.27 1.45a2.4 2.4 0 0 1-.59.9 2.4 2.4 0 0 1-.9.59c-.28.11-.69.24-1.45.27-.82.04-1.07.05-3.15.05s-2.33-.01-3.15-.05c-.76-.03-1.17-.16-1.45-.27a2.4 2.4 0 0 1-.9-.59 2.4 2.4 0 0 1-.59-.9c-.11-.28-.24-.69-.27-1.45-.04-.82-.05-1.07-.05-3.15s.01-2.33.05-3.15c.03-.76.16-1.17.27-1.45.14-.36.31-.62.59-.9.28-.28.54-.45.9-.59.28-.11.69-.24 1.45-.27.82-.04 1.07-.05 3.15-.05zm0-1.4c-2.12 0-2.38.01-3.22.05-.83.04-1.4.17-1.9.36a3.83 3.83 0 0 0-1.39.9 3.83 3.83 0 0 0-.9 1.39c-.19.5-.32 1.07-.36 1.9-.04.84-.05 1.1-.05 3.22s.01 2.38.05 3.22c.04.83.17 1.4.36 1.9.2.52.47.96.9 1.39.43.43.87.7 1.39.9.5.19 1.07.32 1.9.36.84.04 1.1.05 3.22.05s2.38-.01 3.22-.05c.83-.04 1.4-.17 1.9-.36a3.83 3.83 0 0 0 1.39-.9 3.83 3.83 0 0 0 .9-1.39c.19-.5.32-1.07.36-1.9.04-.84.05-1.1.05-3.22s-.01-2.38-.05-3.22c-.04-.83-.17-1.4-.36-1.9a3.83 3.83 0 0 0-.9-1.39 3.83 3.83 0 0 0-1.39-.9c-.5-.19-1.07-.32-1.9-.36-.84-.04-1.1-.05-3.22-.05z"
      />
      <path
        fill="#FFFFFF"
        d="M16 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 6.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
      />
      <circle cx="20.16" cy="11.84" r=".94" fill="#FFFFFF" />
    </svg>
  );
}

const EXPLORE_LINKS = [
  { label: 'All Products', to: '/products' },
  { label: 'Product Categories', to: '/categories' },
  { label: 'Herbal Care', to: '/products?herbal=true' },
  { label: 'About Us', to: '/about' },
  { label: 'Quality & Care', to: '/quality' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact Us', to: '/contact' },
];

const POLICY_LINKS = [
  { label: 'My Account', to: '/account' },
  { label: 'My Orders', to: '/orders' },
  { label: 'Order Tracking', to: '/track-order' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Return Policy', to: '/return-policy' },
  { label: 'Refund Policy', to: '/refund-policy' },
  { label: 'Cancellation Policy', to: '/cancellation-policy' },
  { label: 'Contact & Grievance', to: '/grievance' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-4 border-pharma-500 bg-[#0c2344] text-slate-200">
      <div className="mx-auto max-w-[1920px] px-4 pt-8 pb-6 sm:px-6 lg:px-10">
        {/* Top Trust Assurance Strip */}
        <div className="grid gap-3 border-b border-white/10 pb-7 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pharma-500/20 text-mint-200">
              <Award className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">ISO 9001:2015 Certified</p>
              <p className="text-[11px] text-slate-300">Established 2017 • Visakhapatnam</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pharma-500/20 text-mint-200">
              <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">150+ Verified Formulations</p>
              <p className="text-[11px] text-slate-300">Across 16 therapeutic sections</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pharma-500/20 text-mint-200">
              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">40+ WHO-GMP Partner Plants</p>
              <p className="text-[11px] text-slate-300">Batch &amp; expiry tracked dispatch</p>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid gap-8 py-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" className="inline-block rounded-2xl bg-white px-4 py-2.5 shadow-sm">
              <img
                src={zeninLogo}
                alt="Zenin Pharmaceuticals"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="font-serif text-sm italic text-mint-200">
              “Your Health is our Priority...”
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-300">
              Zenin Pharmaceuticals &amp; Inward Research Sciences — committed to accessible,
              quality-assured healthcare formulations and reliable pan-India distribution.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919000000000'}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zenin Pharmaceuticals WhatsApp"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90"
              >
                <WhatsAppBrandIcon />
                WhatsApp
              </a>
              <a
                href={import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com/zeninpharma'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zenin Pharmaceuticals Instagram"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <InstagramBrandIcon />
                Instagram
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="flex items-center gap-2 border-b border-white/10 pb-2.5 text-xs font-extrabold tracking-widest text-white uppercase">
              <span className="h-2 w-2 rounded-full bg-pharma-500" aria-hidden="true" />
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs sm:text-[13px]">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 whitespace-nowrap text-slate-300 transition-colors hover:text-mint-200"
                  >
                    <ChevronRight
                      className="h-3.5 w-3.5 shrink-0 text-pharma-500 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer & Policies */}
          <div className="lg:col-span-3">
            <h3 className="flex items-center gap-2 border-b border-white/10 pb-2.5 text-xs font-extrabold tracking-widest text-white uppercase">
              <span className="h-2 w-2 rounded-full bg-pharma-500" aria-hidden="true" />
              Customer &amp; Policies
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5 text-xs sm:text-[13px] lg:grid-cols-1 xl:grid-cols-2">
              {POLICY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 whitespace-nowrap text-slate-300 transition-colors hover:text-mint-200"
                  >
                    <ChevronRight
                      className="h-3.5 w-3.5 shrink-0 text-pharma-500 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Care & Contact */}
          <div className="space-y-3.5 text-xs sm:text-sm lg:col-span-3">
            <h3 className="flex items-center gap-2 border-b border-white/10 pb-2.5 text-xs font-extrabold tracking-widest text-white uppercase">
              <span className="h-2 w-2 rounded-full bg-pharma-500" aria-hidden="true" />
              Care &amp; Contact
            </h3>
            <div className="rounded-2xl border border-pharma-500/25 bg-white/[0.05] p-3.5">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-200" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-slate-200">
                  All formulations and orders are managed with strict batch &amp; quality oversight.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <a
                href="mailto:zeninpharmaceuticals5@gmail.com"
                className="flex items-center gap-2.5 transition-colors hover:text-mint-200"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-mint-200">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>zeninpharmaceuticals5@gmail.com</span>
              </a>
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-mint-200">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>+91 96760 97609 • +91 81213 38338</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-mint-200">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="leading-relaxed">
                  31-35-41, Ground floor, Assam Gardens, Visakhapatnam - 530020
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>© {year} Zenin Pharmaceuticals. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 font-medium text-slate-200">
            <HeartHandshake className="h-4 w-4 text-pharma-400" aria-hidden="true" />
            Built for trusted healthcare delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
