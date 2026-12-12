import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { SectionHeader } from '@/components/SectionHeader';

const contactCards = [
  {
    icon: Phone,
    title: 'Call us',
    lines: ['1300 894 737', 'Mon–Fri, 8am–6pm AEST'],
  },
  {
    icon: Mail,
    title: 'Email us',
    lines: ['support@tyrehub.com.au', 'We reply within 1 business day'],
  },
  {
    icon: MapPin,
    title: 'Visit us',
    lines: ['14 Workshop Lane', 'Preston VIC 3072'],
  },
  {
    icon: Clock,
    title: 'Opening hours',
    lines: ['Mon–Fri: 8am–6pm', 'Sat: 9am–2pm'],
  },
];

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General enquiry',
    message: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputClass =
    'w-full rounded-lg border border-charcoal-200 bg-white px-4 py-3 text-sm text-charcoal-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

  return (
    <div className="bg-charcoal-50 min-h-screen">
      {/* Header */}
      <div className="border-b border-charcoal-100 bg-charcoal-950">
        <div className="container py-14 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-500">
            Get in touch
          </span>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            We&apos;re here to help
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-charcoal-300">
            Questions about fitting, sizing, or an order? Our tyre specialists are ready
            to give you straight, honest answers.
          </p>
        </div>
      </div>

      {/* Contact cards */}
      <div className="container -mt-10 relative z-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactCards.map((c) => (
            <div
              key={c.title}
              className="rounded-xl border border-charcoal-100 bg-white p-5 text-center shadow-sm"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-charcoal-950 text-brand-500">
                <c.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-sm font-bold text-charcoal-900">
                {c.title}
              </h2>
              {c.lines.map((line) => (
                <p key={line} className="mt-1 text-sm text-charcoal-500">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Form + info */}
      <div className="container py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* Info side */}
          <div>
            <SectionHeader
              eyebrow="Why reach out"
              title="Expert advice, no pressure"
              subtitle="Whether you need help choosing the right tyre or have a question about an existing order, our team will get back to you with clear, helpful answers."
            />
            <div className="mt-8 space-y-4">
              {[
                'Help choosing the right tyre for your vehicle',
                'Tyre sizing and fitment questions',
                'Order, delivery and warranty support',
                'Fitting partner referrals near you',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <span className="text-sm text-charcoal-700">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-charcoal-100 bg-white p-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-brand-600" />
                <h3 className="font-display text-base font-bold text-charcoal-900">
                  Prefer to talk in person?
                </h3>
              </div>
              <p className="mt-2 text-sm text-charcoal-500">
                Call <span className="font-semibold text-charcoal-800">1300 894 737</span>{' '}
                and speak directly with a tyre specialist.
              </p>
            </div>
          </div>

          {/* Form side */}
          <div className="rounded-2xl border border-charcoal-100 bg-white p-6 sm:p-8">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-extrabold text-charcoal-900">
                  Message sent!
                </h2>
                <p className="mt-2 max-w-sm text-sm text-charcoal-500">
                  Thanks for getting in touch, {form.name || 'there'}. One of our tyre
                  specialists will reply within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: '',
                      email: '',
                      phone: '',
                      subject: 'General enquiry',
                      message: '',
                    });
                  }}
                  className="mt-6 rounded-lg border border-charcoal-200 px-5 py-2.5 text-sm font-semibold text-charcoal-800 hover:border-charcoal-400 transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-xl font-bold text-charcoal-900">
                  Send us a message
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
                      Full name <span className="text-brand-600">*</span>
                    </label>
                    <input
                      required
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className={`mt-2 ${inputClass}`}
                      placeholder="Jane Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
                      Phone
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      className={`mt-2 ${inputClass}`}
                      placeholder="04xx xxx xxx"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
                    Email <span className="text-brand-600">*</span>
                  </label>
                  <input
                    required
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                    placeholder="jane@example.com.au"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
                    Subject
                  </label>
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                  >
                    <option>General enquiry</option>
                    <option>Tyre sizing advice</option>
                    <option>Order support</option>
                    <option>Warranty claim</option>
                    <option>Fitting partner referral</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-500">
                    Message <span className="text-brand-600">*</span>
                  </label>
                  <textarea
                    required
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    className={`mt-2 ${inputClass} resize-none`}
                    placeholder="Tell us how we can help..."
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
                >
                  <Send className="h-4 w-4" /> Send Message
                </button>
                <p className="text-center text-xs text-charcoal-400">
                  This is a demo form &mdash; no message is actually sent.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
