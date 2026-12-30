import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';

const FAQS = [
  {
    q: 'How do I place an order on Zenin Pharmaceuticals?',
    a: 'Sign in or create an account, add your required items from our verified catalogue to your cart, select your saved delivery address, and complete checkout.',
  },
  {
    q: 'How can I track my order?',
    a: 'Visit the Order Tracking page and enter your Zenin order number (ZN-...) to view your live order and courier dispatch status.',
  },
  {
    q: 'Are product details and compositions verified?',
    a: 'Yes. All product names, compositions, pack sizes, and availability are managed directly from our official Zenin Pharmaceuticals database.',
  },
  {
    q: 'How do I contact customer support?',
    a: 'You can reach our care desk via the Contact Us page, email support@zeninpharma.com, or message us through our official WhatsApp Care link.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageMeta title="FAQ" description="Frequently asked questions about Zenin Pharmaceuticals." />
      <Badge tone="blue">Help Center</Badge>
      <h1 className="mt-2.5 text-3xl font-extrabold text-navy-950">Frequently Asked Questions</h1>

      <div className="mt-8 space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-paleblue-200 bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-navy-950 hover:bg-paleblue-50/50 cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
