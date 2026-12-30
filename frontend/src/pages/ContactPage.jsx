import { useState } from 'react';
import { Mail, MessageSquare, PhoneCall } from 'lucide-react';
import api from '../services/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Input.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { SuccessBanner } from '../components/ui/StateFeedback.jsx';
import { useToastStore } from '../store/useToastStore.js';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const toast = useToastStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      toast.success('Message sent', 'Our care team will respond shortly.');
    } catch (err) {
      toast.error('Submission failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageMeta title="Contact Us" description="Contact Zenin Pharmaceuticals support team." />
      <div className="max-w-xl">
        <Badge tone="blue">Customer &amp; Partner Support</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-950">Get in Touch</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Have a question about Zenin Pharmaceuticals, distribution, or order support? Send us a
          note below.
        </p>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <div className="rounded-2xl border border-mint-200 bg-mint-50 p-5">
            <Mail className="h-5 w-5 text-pharma-600" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-bold text-navy-900">Email Support</h2>
            <p className="mt-1 text-sm text-slate-600">zeninpharmaceuticals5@gmail.com</p>
          </div>
          <div className="rounded-2xl border border-paleblue-200 bg-paleblue-50 p-5">
            <PhoneCall className="h-5 w-5 text-navy-900" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-bold text-navy-900">Contact &amp; Office</h2>
            <p className="mt-1 text-sm text-slate-600">96 7609 7609 • 8121 338 338</p>
            <p className="mt-1 text-xs text-slate-500">
              31-35-41, Ground floor, Assam Gardens, VSP-530020
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-paleblue-200 bg-white p-6 shadow-xs md:col-span-3"
        >
          {submitted && (
            <SuccessBanner
              title="Inquiry received"
              message="Thank you for reaching out to Zenin Pharmaceuticals."
              onDismiss={() => setSubmitted(false)}
            />
          )}

          <Input
            id="contact-name"
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
          />
          <Input
            id="contact-email"
            type="email"
            label="Email Address"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
          <Input
            id="contact-subject"
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Order support / Distribution inquiry"
          />
          <Textarea
            id="contact-message"
            label="Message"
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help you?"
          />

          <Button type="submit" variant="primary" size="md" loading={sending} className="w-full">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Send Message
          </Button>
        </form>
      </div>
    </div>
  );
}
