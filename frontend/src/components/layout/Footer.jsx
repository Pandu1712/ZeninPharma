import { Link } from 'react-router-dom';
import { HeartHandshake, Instagram, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import zeninLogo from '../../assets/zenin-logo.jpg';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-paleblue-200 bg-paleblue-50 text-slate-700">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-block rounded-xl bg-white p-2 shadow-xs">
              <img
                src={zeninLogo}
                alt="Zenin Pharmaceuticals"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="font-serif text-sm italic text-pharma-700">
              “Your Health is our Priority...”
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://instagram.com/zeninpharma"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zenin Pharmaceuticals Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-paleblue-200 bg-white text-rose-500 hover:bg-blush-50"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://wa.me/919000000000"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zenin Pharmaceuticals WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-mint-200 bg-white text-pharma-600 hover:bg-mint-50"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Store & Company */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-navy-900 uppercase">Explore</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-pharma-700 hover:underline">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-pharma-700 hover:underline">Product Categories</Link></li>
              <li><Link to="/about" className="hover:text-pharma-700 hover:underline">About Us</Link></li>
              <li><Link to="/quality" className="hover:text-pharma-700 hover:underline">Quality &amp; Care</Link></li>
              <li><Link to="/faq" className="hover:text-pharma-700 hover:underline">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-pharma-700 hover:underline">Contact Us</Link></li>
            </ul>
          </div>

          {/* Customer & Policies */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-navy-900 uppercase">Customer &amp; Policies</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/account" className="hover:text-pharma-700 hover:underline">My Account</Link></li>
              <li><Link to="/orders" className="hover:text-pharma-700 hover:underline">My Orders</Link></li>
              <li><Link to="/track-order" className="hover:text-pharma-700 hover:underline">Order Tracking</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-pharma-700 hover:underline">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-pharma-700 hover:underline">Terms &amp; Conditions</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-pharma-700 hover:underline">Shipping Policy</Link></li>
              <li><Link to="/return-policy" className="hover:text-pharma-700 hover:underline">Return Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-pharma-700 hover:underline">Refund Policy</Link></li>
              <li><Link to="/cancellation-policy" className="hover:text-pharma-700 hover:underline">Cancellation Policy</Link></li>
              <li><Link to="/grievance" className="hover:text-pharma-700 hover:underline">Contact &amp; Grievance</Link></li>
            </ul>
          </div>

          {/* Trust & Contact */}
          <div className="space-y-3 text-sm">
            <h3 className="text-sm font-bold tracking-wide text-navy-900 uppercase">Care &amp; Assurance</h3>
            <div className="flex items-start gap-2.5 rounded-2xl border border-mint-200 bg-white p-3.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-pharma-600" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-slate-600">
                All formulations and orders are managed with strict batch &amp; quality oversight.
              </p>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span>zeninpharmaceuticals5@gmail.com</span>
            </div>
            <div className="flex items-start gap-2 text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
              <span>31-35-41, Ground floor, Assam Gardens, Visakhapatnam - 530020</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-paleblue-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {year} Zenin Pharmaceuticals. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 text-navy-900 font-medium">
            <HeartHandshake className="h-4 w-4 text-pharma-600" aria-hidden="true" />
            Built for trusted healthcare delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
