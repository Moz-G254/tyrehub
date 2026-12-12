import { Award, Users, MapPin, Heart, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from '@/router';
import { SectionHeader } from '@/components/SectionHeader';
import { TyreIcon } from '@/components/TyreIcon';

const stats = [
  { icon: Users, value: '50,000+', label: 'Happy customers' },
  { icon: MapPin, value: '120+', label: 'Fitting partners' },
  { icon: Award, value: '8', label: 'Premium brands stocked' },
  { icon: Heart, value: '15 yrs', label: 'Serving Australians' },
];

const values = [
  {
    title: 'Honest pricing, always',
    text: 'No hidden fees, no inflated RRP. Just fair, transparent prices on every tyre we sell.',
  },
  {
    title: 'Genuine products only',
    text: 'We are an authorised stockist. Every tyre is genuine and backed by full manufacturer warranty.',
  },
  {
    title: 'Real expertise',
    text: 'Our team are qualified tyre specialists, not commission-driven salespeople. We recommend what fits you.',
  },
  {
    title: 'Built for Australian roads',
    text: 'From city commutes to outback touring, we understand the conditions you actually drive in.',
  },
];

const milestones = [
  { year: '2011', text: 'TyreHub Australia opens its first workshop in Preston, Victoria.' },
  { year: '2015', text: 'Launched online store with nationwide delivery across all states.' },
  { year: '2019', text: 'Partnered with 120+ fitting centres around the country.' },
  { year: '2024', text: 'Served over 50,000 Australian drivers and counting.' },
];

export function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-charcoal-950">
        <div className="absolute inset-0 opacity-[0.07]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />

        <div className="container relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-500">
              Our Story
            </span>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl text-balance">
              Australian-owned, built on trust and expertise
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal-300">
              For over a decade, TyreHub Australia has helped drivers find the right
              tyres at honest prices &mdash; backed by genuine advice from people who know
              the road.
            </p>
            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
            >
              Browse Tyres <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="hidden lg:flex justify-center animate-fade-up" style={{ animationDelay: '120ms' }}>
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-brand-600/20 blur-3xl" />
              <TyreIcon size={300} spin className="relative" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-charcoal-100 bg-white">
        <div className="container py-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-charcoal-950 text-brand-500">
                <s.icon className="h-6 w-6" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-charcoal-900">
                {s.value}
              </p>
              <p className="mt-1 text-sm text-charcoal-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="bg-charcoal-50 py-16 sm:py-20">
        <div className="container grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeader
              eyebrow="Our Mission"
              title="Safer journeys on every Australian road"
              subtitle="We believe buying tyres shouldn't be confusing or overpriced. Our mission is simple: make premium, genuine tyres accessible to every Australian driver, with straightforward advice you can trust."
            />
            <ul className="mt-6 space-y-3">
              {[
                'Demystify tyre buying with clear, honest guidance',
                'Stock only genuine products from trusted global brands',
                'Support customers before and after the sale',
                'Deliver anywhere in Australia, fast',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-charcoal-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-xl border border-charcoal-100 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <h3 className="font-display text-base font-bold text-charcoal-900">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-16 sm:py-20">
        <div className="container">
          <SectionHeader
            center
            eyebrow="Our Journey"
            title="From a single workshop to nationwide"
            subtitle="A short history of how we grew to serve Australian drivers across the country."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {milestones.map((m) => (
              <div key={m.year} className="relative rounded-xl border border-charcoal-100 bg-charcoal-50 p-6">
                <span className="font-display text-2xl font-extrabold text-brand-600">
                  {m.year}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 py-14">
        <div className="container flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Ready to find your perfect tyres?
            </h2>
            <p className="mt-1 text-brand-100">
              Browse our range or talk to one of our specialists today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-brand-700 hover:bg-charcoal-50 transition-colors"
            >
              Shop Tyres <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
