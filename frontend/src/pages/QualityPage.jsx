import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, ShieldCheck, ThermometerSnowflake } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Batch & Expiry Traceability',
    text: 'Every inventory unit is designed to track batch numbers, manufacturing dates, and expiry windows in our database.',
    tone: 'bg-mint-50 border-mint-200',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Careful Storage & Handling',
    text: 'Products are stored and packed following clean pharmaceutical handling protocols prior to dispatch.',
    tone: 'bg-paleblue-50 border-paleblue-200',
  },
  {
    icon: ClipboardCheck,
    title: 'Transparent Product Details',
    text: 'We only publish verified compositions, pack sizes, and usage notes directly from the official Zenin catalogue.',
    tone: 'bg-cream-50 border-amber-200/70',
  },
];

export default function QualityPage() {
  return (
    <div className="mx-auto max-w-[1920px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <Badge tone="mint">Quality &amp; Compliance</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-950 sm:text-4xl">
          Our Commitment to Pharmaceutical Integrity
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          At Zenin Pharmaceuticals, every step—from formulation sourcing to final doorstep
          delivery—is guided by our promise: <em>“Your Health is our Priority...”</em>
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {STANDARDS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className={`rounded-3xl border p-6 ${item.tone}`}>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-xs">
                <Icon className="h-5 w-5 text-pharma-600" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-navy-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-3xl border border-paleblue-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy-900">Platform Security &amp; Privacy</h2>
        <ul className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-pharma-600" aria-hidden="true" />
            HTTP-only cookie sessions with encrypted authentication
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-pharma-600" aria-hidden="true" />
            Server-side payment signature verification
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-pharma-600" aria-hidden="true" />
            Role-based access control for customers &amp; administrators
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-pharma-600" aria-hidden="true" />
            Real-time database-backed inventory &amp; order tracking
          </li>
        </ul>
        <div className="mt-6">
          <Link to="/contact">
            <Button variant="primary" size="md">
              Contact Our Care Team
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
