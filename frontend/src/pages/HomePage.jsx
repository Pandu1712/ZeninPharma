import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Award,
  Brain,
  Building2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FlaskConical,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Info,
  Instagram,
  Layers,
  LayoutGrid,
  Leaf,
  Lock,
  Mail,
  MessageCircle,
  PackageCheck,
  Pill,
  ShieldCheck,
  ShieldPlus,
  Star,
  Truck,
  UserCheck,
  Wind,
} from 'lucide-react';
import heroDeliveryImg from '../assets/hero-delivery-16x9.jpg';
import heroAllergicImg from '../assets/hero-allergic-care.jpg';
import heroGynecologyImg from '../assets/hero-gynecology-care.jpg';
import whyBanyanTreeImg from '../assets/why-banyan-tree.jpg';
import whyHerbalMortarImg from '../assets/why-herbal-mortar.jpg';
import whyPackagingLineImg from '../assets/why-packaging-line.jpg';
import whyAuthenticBoxImg from '../assets/why-authentic-box.jpg';
import trustQuality3d from '../assets/trust-quality-3d.jpg';
import trustCheckout3d from '../assets/trust-checkout-3d.jpg';
import trustDispatch3d from '../assets/trust-dispatch-3d.jpg';
import trustCare3d from '../assets/trust-care-3d.jpg';
import aboutPharmaStudio from '../assets/about-pharma-studio.jpg';
import catPainKiller3d from '../assets/cat-pain-killer-3d.png';
import catAllergic3d from '../assets/cat-allergic-rhinitis-cold-3d.png';
import catAntibiotics3d from '../assets/cat-anti-biotics-3d.png';
import catAntiUlcerants3d from '../assets/cat-anti-ulcerants-3d.png';
import catHealthSupplements3d from '../assets/cat-health-supplements-3d.png';
import catCortizone3d from '../assets/cat-cortizone-3d.png';
import catGynecology3d from '../assets/cat-gynecology-3d.png';
import catNeuro3d from '../assets/cat-neuro-3d.png';
import zeninLogo from '../assets/zenin-logo.jpg';

const CATEGORY_VISUALS = {
  'pain-killer': { image: catPainKiller3d, icon: Pill },
  'allergic-rhinitis-cold': { image: catAllergic3d, icon: Wind },
  'anti-biotics': { image: catAntibiotics3d, icon: ShieldPlus },
  'anti-ulcerants': { image: catAntiUlcerants3d, icon: Activity },
  'health-supplements': { image: catHealthSupplements3d, icon: Leaf },
  cortizone: { image: catCortizone3d, icon: Droplets },
  gynecology: { image: catGynecology3d, icon: HeartHandshake },
  neuro: { image: catNeuro3d, icon: Brain },
};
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
    cardBg: 'bg-gradient-to-br from-[#effaf3] via-[#f5fcf7] to-[#d5f2df]',
    waveBg: 'bg-[#ccebd7]/55',
    accentBar: 'bg-pharma-600',
    iconColor: 'text-pharma-600',
    image: trustQuality3d,
    imageAlt: '3D quality-assured medicine bottle and shield',
    floatDelay: 0,
  },
  {
    icon: Lock,
    title: 'Secure Checkout',
    desc: 'Protected payments & encrypted customer sessions.',
    cardBg: 'bg-gradient-to-br from-[#f2f7fd] via-[#f7faff] to-[#d4e7fc]',
    waveBg: 'bg-[#c5def8]/55',
    accentBar: 'bg-[#1a56b0]',
    iconColor: 'text-[#1a56b0]',
    image: trustCheckout3d,
    imageAlt: '3D smartphone checkout and security padlock',
    floatDelay: 0.4,
  },
  {
    icon: Truck,
    title: 'Tracked Dispatch',
    desc: 'Reliable doorstep delivery with live shipment status.',
    cardBg: 'bg-gradient-to-br from-[#fffaf0] via-[#fffdf7] to-[#fae7be]',
    waveBg: 'bg-[#f4dca8]/55',
    accentBar: 'bg-amber-600',
    iconColor: 'text-amber-600',
    image: trustDispatch3d,
    imageAlt: '3D delivery parcels and live location pin',
    floatDelay: 0.8,
  },
  {
    icon: HeartPulse,
    title: 'Patient-First Care',
    desc: 'Thoughtful guidance and responsive support team.',
    cardBg: 'bg-gradient-to-br from-[#fdf3f6] via-[#fff7f9] to-[#f8d8e4]',
    waveBg: 'bg-[#f1cad9]/55',
    accentBar: 'bg-rose-500',
    iconColor: 'text-rose-500',
    image: trustCare3d,
    imageAlt: '3D stethoscope, heart and wellness plant',
    floatDelay: 1.2,
  },
];

const HERO_SLIDES = [
  {
    id: 'doorstep',
    badgeText: 'Quality-Assured Pharmaceutical Care',
    titleLine1: 'Healthcare',
    titleLine2: 'Delivered to Your',
    titleLine3: 'Doorstep',
    description:
      'Order authentic Zenin Pharmaceuticals formulations, wellness essentials, and get reliable tracked doorstep delivery.',
    primaryCta: { label: 'Order Medicines', to: '/products' },
    secondaryCta: { label: 'Quality Standards', to: '/quality' },
    type: 'photo',
    photo: heroDeliveryImg,
    photoAlt: 'Zenin Pharmaceuticals delivery specialist holding a care parcel',
    accentGlow: 'from-pharma-500/40 via-sky-400/25 to-emerald-400/35',
    topPill: { label: 'Live Order Tracking', tone: 'text-pharma-700', dot: 'bg-pharma-500' },
    bottomPill: { label: 'Tamper-Evident Packaging', tone: 'text-navy-900', icon: ShieldCheck },
  },
  {
    id: 'range',
    badgeText: 'ISO 9001:2015 Certified • Since 2017',
    titleLine1: '150+ Trusted',
    titleLine2: 'Pharmaceutical',
    titleLine3: 'Formulations',
    description:
      'Explore 16 therapeutic categories manufactured across 40+ WHO-GMP certified partner plants with transparent MRP & batch tracking.',
    primaryCta: { label: 'Browse All Products', to: '/products' },
    secondaryCta: { label: 'About Zenin', to: '/about' },
    type: 'showcase',
    showcaseImages: [
      { src: '/products/zn-pk-16.jpg', alt: 'ZPAR 650', label: 'ZPAR 650' },
      { src: '/products/zn-hs-01.jpg', alt: 'Zencical D3 60K', label: 'Zencical D3' },
      { src: '/products/zn-pp-01.jpg', alt: 'Zenin Protein Badam Pista', label: 'Zenin Protein' },
    ],
  },
  {
    id: 'herbal',
    badgeText: 'Allergic Rhinitis, Cold & Wellness Care',
    titleLine1: 'Targeted Relief,',
    titleLine2: 'Trusted Daily',
    titleLine3: 'Care Range',
    description:
      'Explore Zenin formulations for allergic rhinitis, sneezing, nasal congestion, cough, and seasonal wellness.',
    primaryCta: { label: 'Explore Cold & Allergy', to: '/categories/allergic-rhinitis-cold' },
    secondaryCta: { label: 'All Categories', to: '/categories' },
    type: 'photo',
    photo: heroAllergicImg,
    photoAlt: 'Zenin Pharmaceuticals Allergic Rhinitis, Sneezing and Congestion Care',
    accentGlow: 'from-sky-400/40 via-teal-300/25 to-pharma-500/35',
    topPill: { label: 'Allergy & Cold Relief', tone: 'text-sky-700', dot: 'bg-sky-500' },
    bottomPill: { label: 'Trusted Daily Formulations', tone: 'text-navy-900', icon: Wind },
  },
  {
    id: 'gynecology',
    badgeText: 'Gynecology & Maternal Wellness',
    titleLine1: 'Dedicated Women’s',
    titleLine2: 'Health & Prenatal',
    titleLine3: 'Care Range',
    description:
      'Explore Zenin Pharmaceuticals Gynecology formulations including iron, folic acid, and prenatal care essentials.',
    primaryCta: { label: 'Explore Gynecology', to: '/categories/gynecology' },
    secondaryCta: { label: 'All Categories', to: '/categories' },
    type: 'photo',
    photo: heroGynecologyImg,
    photoAlt: 'Zenin Pharmaceuticals Gynecology and Maternal Care',
    accentGlow: 'from-rose-400/45 via-pink-300/30 to-amber-300/30',
    topPill: { label: "Women's Health Care", tone: 'text-rose-700', dot: 'bg-rose-500' },
    bottomPill: { label: 'Prenatal & Maternal Wellness', tone: 'text-navy-900', icon: HeartPulse },
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const toast = useToastStore();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [category, setCategory] = useState('');
  const [formulation, setFormulation] = useState('');
  const [skuOrName, setSkuOrName] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    if (heroPaused) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused]);

  const currentSlide = HERO_SLIDES[activeSlide];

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

      {/* 1. Premium Hero Carousel Section */}
      <section className="px-2 pt-2 pb-2 sm:px-4 lg:px-6">
        <div
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="relative mx-auto max-w-[1920px] overflow-hidden rounded-[24px] bg-[#0c2344] text-white shadow-sm lg:flex lg:h-[calc(100dvh-172px)] lg:min-h-[390px] lg:max-h-[600px] lg:flex-col lg:justify-between"
        >
          <div className="relative my-auto flex flex-1 items-center px-6 pt-4 pb-2 sm:px-10 lg:px-12 lg:py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-8"
              >
                <div className="relative z-10 space-y-3 lg:col-span-6">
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
                        {currentSlide.badgeText}
                      </p>
                    </div>
                  </div>

                  <h1 className="text-3xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
                    {currentSlide.titleLine1}
                    <br />
                    {currentSlide.titleLine2}
                    <br />
                    {currentSlide.titleLine3}
                  </h1>

                  <p className="max-w-md text-sm leading-relaxed text-slate-200">
                    {currentSlide.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-0.5">
                    <Link
                      to={currentSlide.primaryCta.to}
                      className="inline-flex items-center justify-center rounded-full bg-pharma-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pharma-600"
                    >
                      {currentSlide.primaryCta.label}
                    </Link>
                    <Link
                      to={currentSlide.secondaryCta.to}
                      className="inline-flex items-center justify-center rounded-full border border-white/35 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      {currentSlide.secondaryCta.label}
                    </Link>
                  </div>
                </div>

                <div className="relative flex justify-center lg:col-span-6 lg:justify-end">
                  {currentSlide.type === 'photo' ? (
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative w-full max-w-[560px]"
                    >
                      {/* Soft luminous ambient halo behind the hero showcase card */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-4 rounded-[34px] bg-gradient-to-tr opacity-75 blur-2xl ${
                          currentSlide.accentGlow || 'from-pharma-500/35 via-sky-400/20 to-emerald-400/30'
                        }`}
                      />

                      {/* Frosted Glass Premium Frame */}
                      <div className="relative w-full rounded-[26px] border border-white/30 bg-white/12 p-2 shadow-[0_24px_56px_-14px_rgba(0,0,0,0.58)] backdrop-blur-md">
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] bg-[#0c2344] ring-1 ring-white/40">
                          <img
                            src={currentSlide.photo}
                            alt={currentSlide.photoAlt}
                            className="h-full w-full object-cover object-center"
                          />
                          {/* Subtle glossy diagonal rim sheen */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/15"
                          />
                        </div>

                        {/* Floating Top-Left Glass Pill Badge */}
                        {currentSlide.topPill && (
                          <div className="hidden items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1 text-[11px] font-bold shadow-lg backdrop-blur-sm sm:flex sm:absolute sm:-top-3 sm:-left-4">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${currentSlide.topPill.dot} animate-pulse`}
                            />
                            <span className={currentSlide.topPill.tone}>
                              {currentSlide.topPill.label}
                            </span>
                          </div>
                        )}

                        {/* Floating Bottom-Right Glass Pill Badge */}
                        {currentSlide.bottomPill && (() => {
                          const PillIcon = currentSlide.bottomPill.icon;
                          return (
                            <div className="hidden items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1 text-[11px] font-bold shadow-lg backdrop-blur-sm sm:flex sm:absolute sm:-right-3 sm:-bottom-3">
                              <PillIcon
                                className="h-3.5 w-3.5 text-pharma-600"
                                aria-hidden="true"
                              />
                              <span className={currentSlide.bottomPill.tone}>
                                {currentSlide.bottomPill.label}
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="grid w-full max-w-xl grid-cols-3 gap-3.5">
                      {currentSlide.showcaseImages.map((item) => (
                        <div
                          key={item.label}
                          className="flex flex-col items-center rounded-2xl border border-white/15 bg-white p-2 text-center shadow-lg"
                        >
                          <img
                            src={item.src}
                            alt={item.alt}
                            className="h-28 w-full rounded-xl object-contain sm:h-36 lg:h-40"
                          />
                          <span className="mt-1.5 w-full truncate text-[11px] font-bold text-navy-950">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Carousel Controls & Indicators */}
          <div className="relative z-20 flex items-center justify-between px-4 pb-2 sm:px-8 lg:px-12">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    activeSlide === idx
                      ? 'w-7 bg-pharma-500'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative z-20 px-4 pb-2.5 sm:px-8 lg:px-12 lg:pb-3">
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

      {/* 2. Company Highlights Strip (Animated 3D Showcase Cards) */}
      <section className="mx-auto max-w-[1920px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: 'easeOut' }}
                whileHover={{ y: -4 }}
                className={`group relative flex min-h-[205px] flex-col justify-between overflow-hidden rounded-3xl border-2 border-white p-5 shadow-[0_10px_28px_-10px_rgba(12,35,64,0.12)] ${card.cardBg}`}
              >
                {/* Soft pastel decorative corner wave */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full blur-2xl ${card.waveBg}`}
                />

                {/* Top Icon & Copy */}
                <div className="relative z-10 max-w-[60%]">
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <Icon className={`h-5 w-5 ${card.iconColor}`} aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-extrabold tracking-tight text-navy-950">
                    {card.title}
                  </h2>
                  <div className={`my-2 h-[3px] w-10 rounded-full ${card.accentBar}`} />
                  <p className="text-xs leading-relaxed font-medium text-slate-700 sm:text-[13px]">
                    {card.desc}
                  </p>
                </div>

                {/* Animated 3D Illustration */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    y: [0, -6, 0],
                    rotate: [0, 0.9, 0, -0.7, 0],
                    scale: [1, 1.025, 1],
                  }}
                  transition={{
                    duration: 4.6,
                    delay: card.floatDelay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute right-1 bottom-1 w-[46%] max-w-[165px]"
                >
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="h-auto w-full rounded-2xl object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </motion.div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 3. Zenin Company Introduction */}
      <section className="mx-auto max-w-[1920px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-mint-200/80 bg-gradient-to-r from-[#f4fbf6] via-white to-[#eef7f1] shadow-[0_10px_32px_-12px_rgba(12,35,64,0.08)]">
          {/* Decorative soft green wave background */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-0 h-14 w-full opacity-55"
          >
            <path
              fill="#c7ecd7"
              d="M0,64 C240,120 480,10 720,64 C960,118 1200,20 1440,72 L1440,120 L0,120 Z"
            />
          </svg>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-mint-100/75 blur-2xl"
          />

          {/* Right studio photograph backdrop on desktop */}
          <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[36%]">
            <img
              src={aboutPharmaStudio}
              alt="Zenin Pharmaceuticals mortar, amber medicine bottles and capsules"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/35 to-transparent" />
          </div>

          <div className="relative z-10 grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-6">
            {/* Left Logo & Tagline */}
            <div className="flex flex-col items-center justify-center lg:col-span-3 lg:border-r lg:border-pharma-200/80 lg:pr-5">
              <div className="rounded-2xl border border-mint-100 bg-white px-5 py-3 shadow-sm">
                <img
                  src={zeninLogo}
                  alt="Zenin Pharmaceuticals Logo"
                  className="mx-auto h-16 w-auto object-contain sm:h-18"
                />
              </div>
              <p className="mt-2.5 font-serif text-xs font-semibold italic text-pharma-700 sm:text-[13px]">
                “Your Health is our Priority...”
              </p>
              <svg
                aria-hidden="true"
                viewBox="0 0 180 12"
                className="mt-1 h-2 w-32 text-pharma-600"
                fill="none"
              >
                <path
                  d="M2 9 C55 2, 125 2, 178 7"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Middle Content & 6-Column Highlights Strip */}
            <div className="space-y-3 lg:col-span-7 xl:col-span-6">
              <div className="flex items-center gap-2.5 text-xs font-bold sm:text-[13px]">
                <span>
                  <span className="text-navy-950">About </span>
                  <span className="text-pharma-700">Zenin Pharmaceuticals</span>
                </span>
                <span className="h-[1.5px] w-10 rounded-full bg-pharma-600/60" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-xl leading-tight font-extrabold tracking-tight text-navy-950 sm:text-2xl lg:text-[28px]">
                  Committed to Accessible,
                  <span className="block text-pharma-700">Quality-First Healthcare</span>
                </h2>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  className="mt-0.5 h-2 w-36 text-pharma-600"
                  fill="none"
                >
                  <path
                    d="M2 9 C65 2, 155 2, 218 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="max-w-2xl text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                Established in 2017 in Visakhapatnam, Andhra Pradesh, Zenin Pharmaceuticals is an
                ISO 9001:2015 Certified company with 150+ formulations across 16 therapeutic
                sections, 40+ WHO-GMP certified partner manufacturers, and our PCD division Inward
                Research Sciences.
              </p>

              {/* 6-Item Trust Metrics Strip */}
              <div className="grid grid-cols-2 divide-mint-200/80 rounded-2xl border border-mint-200/90 bg-white/85 px-1.5 py-2 shadow-xs backdrop-blur-xs sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
                {[
                  { icon: Calendar, value: '2017', label: 'Established' },
                  { icon: Award, value: 'ISO 9001:2015', label: 'Certified' },
                  { icon: Pill, value: '150+', label: 'Formulations' },
                  { icon: Layers, value: '16', label: 'Therapeutic Sections' },
                  { icon: Handshake, value: '40+', label: 'WHO-GMP Partners' },
                  { icon: FlaskConical, value: 'PCD Division', label: 'Inward Research Sciences' },
                ].map((stat) => {
                  const StatIcon = stat.icon;
                  return (
                    <div
                      key={stat.value}
                      className="flex flex-col items-center px-1.5 py-1 text-center"
                    >
                      <StatIcon className="h-4 w-4 text-pharma-600" aria-hidden="true" />
                      <span className="mt-1 text-[11px] font-extrabold leading-tight text-navy-950">
                        {stat.value}
                      </span>
                      <span className="mt-0.5 text-[9.5px] leading-tight font-medium text-slate-600">
                        {stat.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-0.5">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-pharma-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-navy-900 sm:text-[13px]"
                >
                  Learn More About Zenin
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Mobile/Tablet Studio Image */}
            <div className="overflow-hidden rounded-2xl border border-mint-200 lg:hidden">
              <img
                src={aboutPharmaStudio}
                alt="Zenin Pharmaceuticals mortar, amber medicine bottles and capsules"
                className="h-56 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Categories (Animated 3D Showcase Grid - Real API) */}
      <section className="relative overflow-hidden py-6">
        {/* Soft mint decorative wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-0 h-16 w-full opacity-50"
        >
          <path
            fill="#d4f2df"
            d="M0,45 C320,95 640,5 960,50 C1200,82 1350,35 1440,50 L1440,90 L0,90 Z"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-pharma-200/80 bg-pharma-100/90 px-3.5 py-1 text-xs font-bold text-pharma-700">
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Browse by Category
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
                Featured Categories
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 160 10"
                className="mt-0.5 h-2 w-28 text-pharma-600"
                fill="none"
              >
                <path
                  d="M2 8 C48 2, 108 2, 158 6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <p className="mt-1 text-sm text-slate-600 lg:whitespace-nowrap">
                Explore therapeutic sections curated from our 2025 pharmaceutical catalogue.
              </p>
            </div>
            <Link
              to="/categories"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pharma-600/40 bg-white px-5 py-2 text-xs font-bold text-navy-950 shadow-xs transition-colors hover:border-pharma-600 hover:bg-mint-50 hover:text-pharma-700"
            >
              All Categories <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5">
            {categoriesLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <Skeleton key={n} className="h-32 w-full rounded-3xl" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-mint-200 bg-mint-50/50 p-6 text-center text-sm text-slate-600">
                Categories will appear here once imported from the Zenin Pharmaceuticals catalogue.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {categories.slice(0, 8).map((cat, idx) => {
                  const visual = CATEGORY_VISUALS[cat.slug];
                  const CatIcon = visual?.icon || Pill;
                  return (
                    <motion.div
                      key={cat.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: idx * 0.05, ease: 'easeOut' }}
                      whileHover={{ y: -4 }}
                    >
                      <Link
                        to={`/categories/${cat.slug}`}
                        className="group relative flex h-28 items-center justify-between overflow-hidden rounded-3xl border border-paleblue-200/80 bg-white p-4 shadow-[0_6px_20px_-8px_rgba(12,35,64,0.08)] transition-all hover:border-pharma-500/60 hover:shadow-[0_12px_28px_-10px_rgba(12,35,64,0.14)]"
                      >
                        {/* Soft curved mint accent in bottom-right */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-6 -bottom-10 h-28 w-44 rounded-tl-[80px] bg-gradient-to-tr from-mint-100/90 to-mint-50/30"
                        />

                        {/* Left Icon & Category Title */}
                        <div className="relative z-10 flex max-w-[56%] flex-col justify-between gap-2.5">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-mint-200 bg-mint-50/80 text-pharma-600 shadow-2xs">
                            <CatIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <h3 className="text-[15px] leading-snug font-extrabold text-navy-950 group-hover:text-pharma-700">
                            {cat.name}
                          </h3>
                        </div>

                        {/* Right Animated 3D Illustration */}
                        {visual?.image && (
                          <motion.div
                            aria-hidden="true"
                            animate={{
                              y: [0, -5, 0],
                              rotate: [0, 1.2, 0, -1, 0],
                              scale: [1, 1.03, 1],
                            }}
                            transition={{
                              duration: 4.2 + (idx % 3) * 0.4,
                              delay: idx * 0.25,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            className="relative z-10 flex h-20 w-24 shrink-0 items-center justify-center"
                          >
                            <img
                              src={visual.image}
                              alt={cat.name}
                              loading="lazy"
                              className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(12,35,64,0.14)] transition-transform duration-300 group-hover:scale-108"
                            />
                          </motion.div>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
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
      <section className="border-t border-paleblue-100 bg-gradient-to-br from-mint-50/90 via-[#f4faf5] to-mint-100/70 py-5">
        <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-4 lg:grid-cols-12">
            {/* Left Intro + Herbal Mortar */}
            <div className="flex flex-col justify-between lg:col-span-4">
              <div className="space-y-2 text-left">
                <img
                  src={zeninLogo}
                  alt="Zenin Pharmaceuticals"
                  className="h-10 w-auto object-contain mix-blend-multiply"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pharma-100 px-3 py-0.5 text-[11px] font-bold text-pharma-700">
                    <Leaf className="h-3 w-3" aria-hidden="true" />
                    Why Choose Zenin
                  </span>
                </div>
                <h2 className="text-xl leading-tight font-extrabold tracking-tight text-navy-950 sm:text-2xl">
                  Designed Around Clarity, Safety &amp; Calm
                </h2>
                <div className="h-[3px] w-9 rounded-full bg-pharma-600" />
                <p className="text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  Quality-assured formulations, controlled packaging, and transparent product
                  details.
                </p>
              </div>

              <div className="mt-3 overflow-hidden rounded-2xl">
                <img
                  src={whyHerbalMortarImg}
                  alt="Herbal mortar and pestle with tablet and capsule"
                  className="h-36 w-full object-cover mix-blend-multiply sm:h-40"
                />
              </div>
            </div>

            {/* Right Visual Grid */}
            <div className="flex flex-col gap-3 lg:col-span-8">
              {/* Top Wide Banyan Card */}
              <article className="relative overflow-hidden rounded-3xl border border-pharma-200/70 shadow-sm">
                <img
                  src={whyBanyanTreeImg}
                  alt="Ancient banyan tree representing Zenin strength and care"
                  className="h-44 w-full object-cover object-center sm:h-48"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#2c6b1f]/75 to-[#1f591a]/95" />
                <div className="bg-[#235d1c] p-5 text-white sm:absolute sm:inset-y-0 sm:right-0 sm:flex sm:w-[46%] sm:flex-col sm:justify-center sm:bg-transparent sm:p-5">
                  <Leaf className="h-5 w-5 text-mint-100" aria-hidden="true" />
                  <h3 className="mt-2 text-lg font-extrabold leading-snug text-white sm:text-xl">
                    Rooted in Trust &amp; Nature
                  </h3>
                  <div className="my-2 h-0.5 w-9 rounded-full bg-white/70" />
                  <p className="text-xs leading-relaxed text-white/90">
                    Guided by our banyan-inspired heritage of strength and care, every formulation
                    is handled with precision and integrity.
                  </p>
                </div>
              </article>

              {/* Bottom Two Split Photo Cards */}
              <div className="grid flex-1 gap-3 md:grid-cols-2">
                <article className="grid overflow-hidden rounded-3xl border border-paleblue-200 bg-white shadow-xs sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <img
                      src={whyPackagingLineImg}
                      alt="Controlled pharmaceutical packaging line"
                      className="h-36 w-full object-cover sm:h-full"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-4 sm:col-span-7">
                    <PackageCheck className="h-5 w-5 text-navy-900" aria-hidden="true" />
                    <h3 className="mt-2 text-[15px] font-extrabold leading-snug text-navy-950">
                      Controlled Storage &amp; Packaging
                    </h3>
                    <div className="my-1.5 h-0.5 w-8 rounded-full bg-pharma-600" />
                    <p className="text-xs leading-relaxed text-slate-600">
                      Clean, tamper-evident packaging designed to protect product stability from our
                      facility to your home.
                    </p>
                  </div>
                </article>

                <article className="grid overflow-hidden rounded-3xl border border-paleblue-200 bg-white shadow-xs sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <img
                      src={whyAuthenticBoxImg}
                      alt="Pharmacist inspecting authentic medicine box"
                      className="h-36 w-full object-cover sm:h-full"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-4 sm:col-span-7">
                    <Info className="h-5 w-5 text-navy-900" aria-hidden="true" />
                    <h3 className="mt-2 text-[15px] font-extrabold leading-snug text-navy-950">
                      Authentic Product Information
                    </h3>
                    <div className="my-1.5 h-0.5 w-8 rounded-full bg-pharma-600" />
                    <p className="text-xs leading-relaxed text-slate-600">
                      Accurate compositions, pack sizes, and transparent stock availability—never
                      guesswork.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Distribution Information + Social (Instagram & WhatsApp) */}
      <section className="border-t border-paleblue-100 bg-paleblue-50/50 py-6">
        <div className="mx-auto grid max-w-[1920px] gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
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

          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-navy-800/60 bg-gradient-to-br from-[#0c1d33] via-[#102642] to-[#0a1a2e] p-6 text-white shadow-[0_18px_40px_-14px_rgba(12,35,64,0.38)] sm:p-8 lg:col-span-5">
            {/* Soft ambient corner glows */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-[#25D366]/18 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-pink-500/18 blur-3xl"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3.5 py-1 text-xs font-bold text-emerald-300">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#25D366] animate-pulse" />
                Connect With Zenin
              </span>
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Quick Care &amp; Community
              </h2>
              <div className="my-2.5 h-[3px] w-10 rounded-full bg-[#25D366]" />
              <p className="text-sm leading-relaxed text-slate-300">
                Reach our support desk on WhatsApp or follow our wellness updates on Instagram.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
              {/* Official WhatsApp Pill Button */}
              <a
                href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919000000000'}?text=${encodeURIComponent('Hello Zenin Pharmaceuticals, I would like to connect with Care Support.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 min-w-[148px] items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(37,211,102,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d] hover:shadow-[0_12px_24px_-6px_rgba(37,211,102,0.65)]"
              >
                <svg
                  viewBox="0 0 32 32"
                  className="h-5 w-5 shrink-0 fill-white"
                  aria-hidden="true"
                >
                  <path d="M16.002 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.59 4.46 1.71 6.4L3.2 28.8l6.58-1.724a12.74 12.74 0 0 0 6.222 1.61h.005c7.068 0 12.793-5.73 12.793-12.8 0-3.418-1.33-6.632-3.748-9.05A12.71 12.71 0 0 0 16.002 3.2zm0 23.33h-.004a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-3.904 1.024 1.042-3.806-.252-.4a10.58 10.58 0 0 1-1.622-5.638c0-5.85 4.762-10.61 10.617-10.61 2.835 0 5.5 1.104 7.503 3.11a10.54 10.54 0 0 1 3.106 7.505c0 5.85-4.762 10.61-10.61 10.61zm5.82-7.95c-.32-.16-1.89-.93-2.182-1.038-.293-.106-.506-.16-.72.16-.213.32-.825 1.038-1.01 1.25-.187.213-.373.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.847-1.592-1.893-1.78-2.213-.186-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.186.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.73-.986-2.37-.26-.623-.523-.538-.72-.548-.186-.01-.4-.012-.613-.012-.213 0-.56.08-.853.4-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.256 3.445 5.465 4.83.763.33 1.359.527 1.823.675.766.244 1.464.21 2.015.127.615-.092 1.89-.773 2.156-1.52.266-.747.266-1.387.186-1.52-.08-.133-.293-.213-.613-.373z" />
                </svg>
                <span>WhatsApp</span>
              </a>

              {/* Official Instagram Pill Button */}
              <a
                href={import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com/zeninpharma'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 min-w-[148px] items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/15 px-5 py-3 text-sm font-extrabold text-white shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/22"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-none stroke-white stroke-[2.2]"
                    aria-hidden="true"
                  >
                    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
                    <circle cx="12" cy="12" r="3.8" />
                    <circle cx="17.2" cy="6.8" r="1" className="fill-white stroke-none" />
                  </svg>
                </span>
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Newsletter Section */}
      <section className="mx-auto max-w-[1920px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy-900 px-6 py-8 text-white sm:px-10 lg:flex-row lg:items-center">
          <div className="text-left">
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Stay Updated with Zenin Pharmaceuticals
            </h2>
            <p className="mt-1 text-sm text-slate-200 lg:whitespace-nowrap">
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
