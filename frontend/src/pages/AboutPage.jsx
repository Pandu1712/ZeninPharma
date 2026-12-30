import { Link } from 'react-router-dom';
import { Award, Building2, HeartHandshake, ShieldCheck } from 'lucide-react';
import zeninLogo from '../assets/zenin-logo.jpg';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageMeta
        title="About Us"
        description="Learn about Zenin Pharmaceuticals — our mission, quality standards, and patient-first care."
      />

      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Badge tone="mint">About Zenin Pharmaceuticals</Badge>
          <h1 className="text-3xl font-extrabold text-navy-950 sm:text-4xl">
            Your Health is our Priority...
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Established in <strong>2017</strong> in <strong>Visakhapatnam, Andhra Pradesh</strong>,
            Zenin Pharmaceuticals is an <strong>ISO 9001:2015 Certified</strong> pharmaceutical
            company backed by 25+ years of industry experience, 40+ WHO-GMP certified partner
            manufacturers, and our PCD division <strong>Inward Research Sciences</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/products">
              <Button variant="primary" size="md">
                Explore Products
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="md">
                Contact Our Team
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="rounded-3xl border border-paleblue-200 bg-paleblue-50/50 p-8 text-center">
            <img
              src={zeninLogo}
              alt="Zenin Pharmaceuticals"
              className="mx-auto h-28 w-auto object-contain"
            />
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        <div className="rounded-3xl border border-mint-200 bg-mint-50/60 p-6">
          <ShieldCheck className="h-6 w-6 text-pharma-600" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-navy-950">Quality Oversight</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Every SKU is tracked with batch numbers, expiry dates, and controlled storage.
          </p>
        </div>
        <div className="rounded-3xl border border-paleblue-200 bg-paleblue-50/60 p-6">
          <Building2 className="h-6 w-6 text-navy-900" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-navy-950">250+ Distributors</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Strong distribution network with an 8-hour processing mission for 85% of medicine orders.
          </p>
        </div>
        <div className="rounded-3xl border border-amber-200/70 bg-cream-50 p-6">
          <HeartHandshake className="h-6 w-6 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-navy-950">Transparent Care</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Accurate compositions and packaging details without exaggerated claims.
          </p>
        </div>
      </div>
    </div>
  );
}
