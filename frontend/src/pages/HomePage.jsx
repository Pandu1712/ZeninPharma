import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  ChevronDown,
  HeartPulse,
  Instagram,
  Leaf,
  Lock,
  Mail,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
  UserCheck,
} from 'lucide-react';
import heroDeliveryImg from '../assets/hero-delivery.jpg';
import zeninLogo from '../assets/zenin-logo.jpg';
import api from '../services/api.js';
import { useCategories } from '../hooks/useCatalogue.js';
import { useToastStore } from '../store/useToastStore.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import ProductSection from '../components/store/ProductSection.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: 'Quality Assured',
    desc: 'Verified sourcing and batch-tracked care standards.',
    bg: 'bg-mint-50 border-mint-200',
    iconColor: 'text-pharma-600',
  },
  {
    icon: Lock,
    title: 'Secure Checkout',
    desc: 'Protected payments & encrypted customer sessions.',
    bg: 'bg-paleblue-50 border-paleblue-200',
    iconColor: 'text-navy-900',
  },
  {
    icon: Truck,
    title: 'Tracked Dispatch',
    desc: 'Reliable doorstep delivery with live shipment status.',
    bg: 'bg-cream-50 border-amber-200/70',
    iconColor: 'text-amber-700',
  },
  {
    icon: HeartPulse,
    title: 'Patient-First Care',
    desc: 'Thoughtful guidance and responsive support team.',
    bg: 'bg-blush-50 border-rose-200/70',
    iconColor: 'text-rose-600',
  },
];

const CARE_PILLARS = [
  {
    icon: Leaf,
    badge: 'Purity & Science',
    tone: 'mint',
    title: 'Rooted in Trust & Nature',
    description:
      'Guided by our banyan-inspired heritage of strength and care, every formulation is handled with precision and integrity.',
  },
  {
    icon: PackageCheck,
    badge: 'Safe Handling',
    tone: 'blue',
    title: 'Controlled Storage & Packaging',
    description:
      'Clean, tamper-evident packaging designed to protect product stability from our facility to your home.',
  },
  {
    icon: Award,
    badge: 'Verified Catalogue',
    tone: 'cream',
    title: 'Authentic Product Information',
    description:
      'Accurate compositions, pack sizes, and transparent stock availability—never guesswork.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const toast = useToastStore();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [category, setCategory] = useState('');
  const [formulation, setFormulation] = useState('');
  const [skuOrName, setSkuOrName] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleQuickFilter = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (skuOrName.trim()) params.set('q', skuOrName.trim());
    if (category) params.set('category', category);
    if (formulation) params.set('form', formulation);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await api.post('/newsletter/subscribe', { email: newsletterEmail });
      toast.success('Subscribed!', 'Thank you for joining Zenin Pharmaceuticals updates.');
      setNewsletterEmail('');
    } catch (err) {
      toast.error('Subscription failed', err.response?.data?.message || 'Please enter a valid email.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      <PageMeta
        title="Home"
        description="Zenin Pharmaceuticals — Your Health is our Priority. Quality-assured formulations, wellness essentials, and tracked doorstep delivery."
      />

      {/* 1. Premium Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-4 pb-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0c2344] text-white shadow-sm">
          <div className="grid items-center gap-6 px-6 pt-8 pb-6 sm:px-10 sm:pt-12 lg:grid-cols-12 lg:px-12 lg:pb-4">
            <div className="relative z-10 space-y-5 lg:col-span-7 lg:pb-8">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0c2344] bg-mint-100 text-pharma-700">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0c2344] bg-paleblue-100 text-navy-900">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0c2344] bg-blush-50 text-rose-600">
                    <HeartPulse className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400" aria-hidden="true">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </div>
                  <p className="text-xs font-medium text-slate-200">
                    Quality-Assured Pharmaceutical Care
                  </p>
                </div>
              </div>

              <h1 className="text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-5xl">
                Healthcare
                <br />
                Delivered to Your
                <br />
                Doorstep
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
                Order authentic Zenin Pharmaceuticals formulations, wellness essentials, and get
                reliable tracked doorstep delivery.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center rounded-full bg-pharma-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pharma-600"
                >
                  Order Medicines
                </Link>
                <Link
                  to="/quality"
                  className="inline-flex items-center justify-center rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Quality Standards
                </Link>
              </div>
            </div>

            <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
              <img
                src={heroDeliveryImg}
                alt="Zenin Pharmaceuticals delivery specialist holding a care parcel"
                className="h-64 w-auto rounded-2xl object-cover object-top sm:h-80 lg:h-[360px]"
              />
            </div>
          </div>

          <div className="relative z-20 px-4 pb-5 sm:px-8 lg:px-12 lg:pb-7">
            <form
              onSubmit={handleQuickFilter}
              className="flex flex-col gap-3 rounded-2xl bg-white p-3.5 text-navy-900 shadow-lg lg:flex-row lg:items-center lg:rounded-full lg:px-5 lg:py-2.5"
            >
              <span className="shrink-0 pl-1 text-sm font-bold text-navy-950">
                Select a product
              </span>

              <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                <div className="relative flex-1">
                  <select
                    aria-label="Select product category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full appearance-none rounded-full border border-slate-200 bg-white py-2.5 pr-9 pl-4 text-xs font-medium text-slate-700 focus:border-pharma-600 focus:outline-none cursor-pointer"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                </div>

                <div className="relative flex-1">
                  <select
                    aria-label="Select formulation type"
                    value={formulation}
                    onChange={(e) => setFormulation(e.target.value)}
                    className="w-full appearance-none rounded-full border border-slate-200 bg-white py-2.5 pr-9 pl-4 text-xs font-medium text-slate-700 focus:border-pharma-600 focus:outline-none cursor-pointer"
                  >
                    <option value="">All Forms</option>
                    <option value="Tablet">Tablets &amp; Capsules</option>
                    <option value="Syrup">Syrups &amp; Suspensions</option>
                    <option value="Topical">Topicals &amp; Care</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                </div>

                <span className="hidden text-xs font-medium text-slate-400 lg:inline">or</span>

                <input
                  type="text"
                  value={skuOrName}
                  onChange={(e) => setSkuOrName(e.target.value)}
                  placeholder="Enter SKU or Name"
                  aria-label="Enter SKU or product name"
                  className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-pharma-600 focus:outline-none sm:col-span-2 lg:col-span-1"
                />
              </div>

              <button
                type="submit"
                className="shrink-0 rounded-full bg-navy-900 px-7 py-2.5 text-xs font-bold text-white transition-colors hover:bg-pharma-600 cursor-pointer sm:text-sm"
              >
                Shop Now
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Company Highlights Strip */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className={`rounded-2xl border p-5 ${card.bg}`}>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-xs">
                  <Icon className={`h-5 w-5 ${card.iconColor}`} aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-navy-900">{card.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Zenin Company Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-paleblue-200 bg-paleblue-50/50 p-6 sm:p-10 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-4">
            <div className="rounded-3xl border border-mint-200 bg-white p-6 text-center shadow-xs">
              <img
                src={zeninLogo}
                alt="Zenin Pharmaceuticals Logo"
                className="mx-auto h-24 w-auto object-contain"
              />
              <p className="mt-3 font-serif text-xs italic text-pharma-700">
                “Your Health is our Priority...”
              </p>
            </div>
          </div>
          <div className="space-y-3 lg:col-span-8">
            <Badge tone="blue">About Zenin Pharmaceuticals</Badge>
            <h2 className="text-2xl font-extrabold text-navy-950 sm:text-3xl">
              Committed to Accessible, Quality-First Healthcare
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Established in 2017 in Visakhapatnam, Andhra Pradesh, Zenin Pharmaceuticals is an
              ISO 9001:2015 Certified company with 150+ formulations across 16 therapeutic
              sections, 40+ WHO-GMP certified partner manufacturers, and our PCD division Inward
              Research Sciences.
            </p>
            <div className="pt-1">
              <Link to="/about">
                <Button variant="outline" size="sm">
                  Learn More About Zenin
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Categories (Real API) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Badge tone="mint">Browse by Category</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">Featured Categories</h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 text-sm font-bold text-pharma-700 hover:text-navy-900"
          >
            All Categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5">
          {categoriesLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-mint-200 bg-mint-50/50 p-6 text-center text-sm text-slate-600">
              Categories will appear here once imported from the Zenin Pharmaceuticals catalogue.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className="rounded-2xl border border-paleblue-200 bg-white p-5 transition-colors hover:border-pharma-600 hover:bg-mint-50/40"
                >
                  <h3 className="text-base font-bold text-navy-950">{cat.name}</h3>
                  {cat.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Featured Products, Best Sellers, New Arrivals, Herbal Products (Real APIs) */}
      <ProductSection
        badge="Curated Selection"
        title="Featured Products"
        subtitle="Highlighted formulations from the Zenin Pharmaceuticals range."
        filters={{ featured: true, limit: 4 }}
        viewAllTo="/products?featured=true"
      />

      <div className="bg-paleblue-50/40">
        <ProductSection
          badge="Popular Choices"
          badgeTone="blue"
          title="Best Sellers"
          subtitle="Most frequently ordered essentials."
          filters={{ bestseller: true, limit: 4 }}
          viewAllTo="/products?bestseller=true"
        />
      </div>

      <ProductSection
        badge="Latest Additions"
        badgeTone="cream"
        title="New Arrivals"
        subtitle="Recently added Zenin formulations."
        filters={{ newArrival: true, limit: 4 }}
        viewAllTo="/products?newArrival=true"
      />

      <div className="bg-mint-50/40">
        <ProductSection
          badge="Botanical & Herbal Care"
          badgeTone="mint"
          title="Herbal Products"
          subtitle="Plant-derived and herbal wellness formulations."
          filters={{ herbal: true, limit: 4 }}
          viewAllTo="/products?herbal=true"
        />
      </div>

      {/* 6. Why Choose Zenin */}
      <section className="border-t border-paleblue-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="blue">Why Choose Zenin</Badge>
            <h2 className="mt-3 text-2xl font-extrabold text-navy-950 sm:text-3xl">
              Designed Around Clarity, Safety &amp; Calm
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CARE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-3xl border border-paleblue-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paleblue-50">
                      <Icon className="h-5 w-5 text-pharma-600" aria-hidden="true" />
                    </div>
                    <Badge tone={pillar.tone}>{pillar.badge}</Badge>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy-900">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Distribution Information + Social (Instagram & WhatsApp) */}
      <section className="border-t border-paleblue-100 bg-paleblue-50/50 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-3xl border border-paleblue-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone="blue">Distribution &amp; Partnerships</Badge>
            </div>
            <h2 className="mt-3 text-xl font-extrabold text-navy-950 sm:text-2xl">
              Reliable Pan-India Distribution Network
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              We partner with licensed pharmacies, clinics, and regional distributors to ensure
              timely availability and temperature-conscious dispatch across India.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/contact">
                <Button variant="primary" size="sm">
                  Partner With Us
                </Button>
              </Link>
              <Link to="/shipping-policy">
                <Button variant="outline" size="sm">
                  Shipping Policy
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-mint-200 bg-mint-50/70 p-6 sm:p-8 lg:col-span-5">
            <div>
              <Badge tone="mint">Connect With Zenin</Badge>
              <h2 className="mt-3 text-xl font-extrabold text-navy-950">
                Quick Care &amp; Community
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Reach our support desk on WhatsApp or follow our wellness updates on Instagram.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919000000000'}?text=${encodeURIComponent('Hello Zenin Pharmaceuticals, I would like to connect with Care Support.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-pharma-600 px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-pharma-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp Care
              </a>
              <a
                href={import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com/zeninpharma'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-navy-200 bg-white px-4 py-3 text-xs font-bold text-navy-900 transition-colors hover:bg-paleblue-50"
              >
                <Instagram className="h-4 w-4 text-rose-500" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Newsletter Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-navy-900 px-6 py-8 text-white sm:px-10 lg:flex-row">
          <div className="max-w-lg text-center lg:text-left">
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Stay Updated with Zenin Pharmaceuticals
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              Receive new formulation announcements and health-care updates directly in your inbox.
            </p>
          </div>

          <form onSubmit={handleNewsletter} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Newsletter email address"
                className="w-full rounded-full bg-white py-2.5 pr-4 pl-10 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="pharma" size="md" loading={subscribing} className="rounded-full">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
