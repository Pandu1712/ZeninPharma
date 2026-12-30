import Badge from '../components/ui/Badge.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';

const POLICIES = {
  privacy: {
    badge: 'Legal & Privacy',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the account, shipping address, and order details necessary to fulfill your pharmaceutical orders and provide customer support.',
      },
      {
        heading: 'Security & Cookies',
        body: 'Authentication sessions are stored in secure HTTP-only cookies with CSRF protection. Passwords are hashed using bcrypt and never stored in plain text.',
      },
    ],
  },
  terms: {
    badge: 'Legal Terms',
    title: 'Terms and Conditions',
    sections: [
      {
        heading: 'Use of Platform',
        body: 'By placing an order on Zenin Pharmaceuticals, you confirm that all account and delivery information provided is accurate and lawful.',
      },
      {
        heading: 'Prescription & Regulatory Rules',
        body: 'Products marked as requiring a prescription are subject to pharmacist verification and applicable regulatory rules before dispatch.',
      },
    ],
  },
  shipping: {
    badge: 'Delivery Information',
    title: 'Shipping Policy',
    sections: [
      {
        heading: 'Dispatch & Permitted Territories',
        body: 'Orders are packed under clean storage protocols and dispatched to serviceable territories via verified courier partners with live tracking.',
      },
      {
        heading: 'Shipping Fees',
        body: 'Orders meeting the free-shipping threshold qualify for complimentary delivery; standard shipping fees apply below the threshold.',
      },
    ],
  },
  returns: {
    badge: 'Customer Care',
    title: 'Return Policy',
    sections: [
      {
        heading: 'Eligible Returns',
        body: 'If you receive a damaged, expired, or incorrect item, submit a return request from My Orders within 48 hours of delivery.',
      },
      {
        heading: 'Verification',
        body: 'All returned pharmaceutical items undergo batch and seal inspection upon receipt.',
      },
    ],
  },
  refunds: {
    badge: 'Customer Care',
    title: 'Refund Policy',
    sections: [
      {
        heading: 'Refund Eligibility',
        body: 'Approved cancellations and verified returns are eligible for refund back to the original payment method.',
      },
      {
        heading: 'Processing Timeline',
        body: 'Refunds are initiated via Razorpay after admin verification and typically reflect within 5–7 business days depending on your bank.',
      },
    ],
  },
  cancellation: {
    badge: 'Order Policy',
    title: 'Cancellation Policy',
    sections: [
      {
        heading: 'Before Dispatch',
        body: 'Customers may request cancellation from My Orders while an order is in PENDING, CONFIRMED, or PROCESSING status.',
      },
      {
        heading: 'After Dispatch',
        body: 'Orders that have already been SHIPPED or OUT_FOR_DELIVERY cannot be cancelled and must follow the Return Policy after delivery.',
      },
    ],
  },
  grievance: {
    badge: 'Compliance & Support',
    title: 'Contact & Grievance Information',
    sections: [
      {
        heading: 'Customer Support & Grievance Desk',
        body: 'For order concerns, regulatory questions, or grievance redressal, please contact our support desk at support@zeninpharma.com (Mon – Sat, 9:00 AM – 6:00 PM IST).',
      },
      {
        heading: 'Licensed Seller & Regulatory Disclosures',
        body: 'Licensed seller details and regulatory approvals are published only after verification by authorized Zenin Pharmaceuticals administrators.',
      },
    ],
  },
};

export default function PolicyPage({ type = 'privacy' }) {
  const doc = POLICIES[type] || POLICIES.privacy;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageMeta title={doc.title} description={`${doc.title} for Zenin Pharmaceuticals.`} />
      <Badge tone="blue">{doc.badge}</Badge>
      <h1 className="mt-2.5 text-3xl font-extrabold text-navy-950">{doc.title}</h1>

      <div className="mt-8 space-y-6">
        {doc.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-3xl border border-paleblue-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-navy-950">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
