import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  Globe2,
  HardDrive,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

const FOUNDER_PILLARS = [
  {
    icon: Compass,
    title: 'Rooted in Sikkim & Darjeeling — Scaled Across All India',
    detail:
      'Started with deep ground-level travel requirements for Sikkim and Darjeeling circuits before expanding the destination engine across 124+ Indian locations spanning North, South, East, West, Central India & Islands.',
  },
  {
    icon: FileText,
    title: 'Instant Branded A4 PDFs Without Server Bloat',
    detail:
      'Designed so every travel company displays its own agency logo, colors, and contact details on every A4 PDF quote rendered cleanly inside the browser — with zero server PDF storage costs.',
  },
  {
    icon: HardDrive,
    title: 'Agency Data Ownership via Google Drive & Excel',
    detail:
      'External registered agencies retain ownership of their client leads and quotation summaries via their own Google Drive workspace and one-click Excel (.xlsx) / CSV exports.',
  },
  {
    icon: ShieldCheck,
    title: '1-Month Free Trial (Full Access) & OTP Trust',
    detail:
      'Built an accessible, easy-to-learn CRM interface paired with dual Email & Mobile OTP verification and a 1-Month Free Trial (full access) so Indian travel agencies can test risk-free before choosing ₹2,000/month or ₹6,000/year.',
  },
];

const FOUNDER_FAQS = [
  {
    question: 'Who is the founder of Super Tourist Place & Super Travel Agency CRM?',
    answer:
      'Tafazzul Aman is the Founder of Super Tourist Place ("Discover More. Travel Better.") and Super Travel Agency CRM, built specifically for Indian travel agencies and tour operators.',
  },
  {
    question: 'Why did Tafazzul Aman build Super Travel Agency CRM?',
    answer:
      'To give Indian travel agencies an ultra-easy, zero-bloat quotation CRM that replaces slow manual Word/Excel quotes with automatic pricing, custom company logo branding, and instant A4 WhatsApp-ready PDFs.',
  },
  {
    question: 'How does the platform support agencies across India?',
    answer:
      'Every agency starts with a 1-Month Free Trial (full access), selects its preferred Indian states or circuits (from Sikkim, Darjeeling, Kashmir, and Himachal to Kerala, Rajasthan, Goa, and Andaman), connects its Google Drive folder, and can continue on ₹2,000/month or ₹6,000/year only.',
  },
];

export const FounderPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Tafazzul Aman — Founder | Super Tourist Place & Travel Agency CRM India',
      description:
        'Meet Tafazzul Aman, Founder of Super Tourist Place & Super Travel Agency CRM. Learn how this easy-to-use Pan-India travel agency software simplifies tour quotations, logo branding & Google Drive client storage.',
      keywords:
        'Tafazzul Aman, Super Tourist Place founder, Super Travel Agency CRM founder, Indian travel agency software creator, Sikkim Darjeeling Pan India travel CRM',
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'founder-page-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          name: 'Tafazzul Aman',
          jobTitle: 'Founder',
          worksFor: {
            '@type': 'Organization',
            name: 'Super Tourist Place',
            alternateName: 'Super Travel Agency CRM',
          },
          nationality: 'Indian',
          knowsAbout: [
            'Indian Travel Agency Operations',
            'Automated Tour Package Pricing',
            'Pan-India Destination Itineraries',
            'Travel Agency CRM Architecture',
          ],
          image: '/images/founder-tafazzul-aman.jpg',
        },
        {
          '@type': 'FAQPage',
          mainEntity: FOUNDER_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('founder-page-jsonld')?.remove();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        {/* Founder Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-16 text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border-2 border-teal-400/40 bg-slate-900 shadow-2xl">
                <img
                  src="/images/founder-tafazzul-aman.jpg"
                  alt="Tafazzul Aman — Founder of Super Tourist Place and Super Travel Agency CRM"
                  className="h-[420px] w-full object-cover object-top"
                  decoding="async"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
                <Sparkles className="h-3.5 w-3.5" />
                Founder &amp; Creator &middot; India Travel Technology
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Tafazzul Aman
              </h1>
              <p className="mt-2 text-base font-semibold text-teal-300">
                Founder &mdash; Super Tourist Place &amp; Super Travel Agency CRM
              </p>

              <p className="mt-5 text-base leading-relaxed text-slate-300">
                Dedicated to empowering Indian travel agencies with clean, fast, and accessible
                technology. Starting from ground-level tour operations in{' '}
                <strong>Sikkim &amp; Darjeeling</strong> and expanding across{' '}
                <strong>all Indian tourist destinations</strong>, Tafazzul Aman created{' '}
                <strong>Super Travel Agency CRM</strong> so tour operators can quote packages,
                preserve their own company logo branding, and store client data in their own Google
                Drive without costly enterprise subscriptions.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-lg font-bold text-white">Super Tourist Place</p>
                  <p className="text-slate-400">All-India Travel Portal</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-teal-300">Super Travel Agency</p>
                  <p className="text-slate-400">Easy Quotation CRM</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">1-Month Free Trial</p>
                  <p className="text-slate-400">Full Access &middot; &#8377;2,000/mo or &#8377;6,000/yr</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400"
                >
                  <Building2 className="h-4 w-4" />
                  Start 1-Month Free Trial
                </Link>
                <Link
                  to="/crm-benefits"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Why Agencies Love This CRM
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Platform Architecture */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <Award className="h-3.5 w-3.5" />
              Founder&rsquo;s Vision &amp; Mission
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Why Tafazzul Aman Built a Simple, Agency-First Platform
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Travel counselors across India often lose high-intent WhatsApp bookings simply because
              calculating hotel nights, cab tariffs, permits, and formatting PDFs takes too long.
              This platform solves that in under one minute.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {FOUNDER_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            <img
              src="/images/destinations/darjeeling.jpg"
              alt="Darjeeling Himalayan destination network"
              loading="lazy"
              decoding="async"
              className="h-48 w-full rounded-2xl object-cover shadow-sm"
            />
            <img
              src="/images/destinations/gangtok.jpg"
              alt="Gangtok Sikkim tour coverage"
              loading="lazy"
              decoding="async"
              className="h-48 w-full rounded-2xl object-cover shadow-sm"
            />
            <img
              src="/images/destinations/kashmir.jpg"
              alt="Kashmir Pan-India destination showcase"
              loading="lazy"
              decoding="async"
              className="h-48 w-full rounded-2xl object-cover shadow-sm"
            />
          </div>
        </section>

        {/* Core Commitments */}
        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-2xl font-bold text-slate-900">
              Platform Principles Established by the Founder
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                'No fake prices — agencies quote strictly from their own verified hotel & vehicle tariffs.',
                'Your company logo and identity sit front and center on every exported A4 PDF.',
                'Zero permanent server PDF storage — clean browser-side generation.',
                'Easy user interface so any team member can operate it from day one.',
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-medium text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                <Globe2 className="h-4 w-4" />
                Explore All 124+ Indian Destination Pages &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* AEO FAQ Section */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            About the Founder &mdash; Quick Answers
          </h2>
          <div className="mt-8 space-y-3">
            {FOUNDER_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-teal-700" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-4 text-xs leading-relaxed text-slate-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
