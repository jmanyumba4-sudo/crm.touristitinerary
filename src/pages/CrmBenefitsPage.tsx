import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Laptop,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

const CRM_BENEFIT_PILLARS = [
  {
    badge: '1. Instant Pricing Calculator',
    title: 'Zero Manual Excel Mistakes — Auto Margin & Per-Person Split',
    detail:
      'Enter adults, children, rooms, nights, hotel category, vehicle type (Sedan, Innova, Crysta, Tempo Traveller), permits, meals, and markup. Total package cost and per-person pricing compute instantly.',
    image: '/images/features/feature-auto-pricing.svg',
    alt: 'Automatic tour package calculator UI',
  },
  {
    badge: '2. Your Logo on Every PDF',
    title: 'Send Branded A4 WhatsApp Quotations in Under 60 Seconds',
    detail:
      'Upload your company logo, custom colors, and agency terms once — every A4 PDF quotation displays your authentic brand with destination photos, building immediate client trust.',
    image: '/images/features/feature-branded-pdf.svg',
    alt: 'Branded A4 PDF quotation preview with custom company logo',
  },
  {
    badge: '3. 1-Month Free Trial (Full Access)',
    title: 'Beginner-Friendly Interface + 30 Days Full CRM Access Free',
    detail:
      'Start risk-free with a 1-Month Free Trial (full access). Test every feature freely for 30 days, then continue at ₹2,000/month or ₹6,000/year only.',
    image: '/images/features/feature-easy-trial.svg',
    alt: '1-Month Free Trial and easy 3-step agent interface',
  },
  {
    badge: '4. Company Google Drive Storage',
    title: 'Keep Client Records in Your Own Google Drive — Zero Lock-In',
    detail:
      'Platform D1 never holds external client lists or PDFs. Connect your Google Drive folder link and export Microsoft Excel (.xlsx) or CSV records anytime.',
    image: '/images/features/feature-drive-excel.svg',
    alt: 'Company Google Drive folder sync and Excel spreadsheet export',
  },
  {
    badge: '5. Duplicate Guard & Staff RBAC',
    title: 'Lead Pipeline Tracking & Admin Staff Permission Controls',
    detail:
      'Auto-generated Inquiry IDs, duplicate inquiry alerts, and role-based permissions keep every counselor accountable.',
    image: '/images/features/feature-lead-guard.svg',
    alt: 'Lead status tracking and staff permissions table',
  },
  {
    badge: '6. Chrome & Installable PWA',
    title: 'Free-Tier Cloudflare Ready — Run in Chrome or Desktop App',
    detail:
      'Built for speed on mobile and desktop browsers with OTP security, staff permissions, and zero permanent server PDF bloat.',
    image: '/images/features/feature-chrome-pwa.svg',
    alt: 'Chrome browser and mobile PWA installable travel CRM app',
  },
];

const CRM_FAQS = [
  {
    question: 'Does Super Travel Agency CRM include a 1-Month Free Trial & what does it cost later?',
    answer:
      'Yes! Indian travel agencies get a 1-Month Free Trial with full access to automated pricing, company logo A4 PDFs, all India destinations, staff logins, and Google Drive / Excel exports. After 1 month, choose ₹2,000/month or the Yearly Plan at ₹6,000/year only.',
  },
  {
    question: 'How fast can a travel agent create a branded PDF quotation?',
    answer:
      'Once your agency adds its hotel and cab tariff cards, creating a complete multi-day inquiry, calculating package pricing, and downloading a branded A4 PDF with your agency logo takes under one minute.',
  },
  {
    question: 'Where are our generated quotation PDFs and client spreadsheets stored?',
    answer:
      'PDF quotations are rendered locally inside your browser and never stored permanently on servers. External companies connect their own Google Drive workspace and export Excel (.xlsx) or CSV files directly.',
  },
];

export const CrmBenefitsPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Travel Agency CRM Benefits & 1-Month Free Trial | Super Travel Agency CRM',
      description:
        'Why Indian travel agencies choose Super Travel Agency CRM: 1-Month Free Trial (Full Access), ₹2,000/month or ₹6,000/year plans, instant tour package calculation, custom agency logo on A4 PDFs, and Google Drive backup.',
      keywords:
        'travel agency CRM benefits, best CRM for travel agency India, tour quotation generator software, travel agent CRM 1 month free trial, ₹6000 yearly travel CRM, PDF itinerary maker India',
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'crm-benefits-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'CRM Benefits for Indian Travel Agencies',
          description:
            'How Super Travel Agency CRM helps Indian travel operators automate tour quotes, display their agency logo on A4 PDFs, store data in Google Drive, and try full access free for 1 month (₹2,000/mo or ₹6,000/yr after trial).',
        },
        {
          '@type': 'FAQPage',
          mainEntity: CRM_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('crm-benefits-jsonld')?.remove();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white lg:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
                <TrendingUp className="h-3.5 w-3.5" />
                1-Month Free Trial (Full Access) &middot; &#8377;2,000/mo or &#8377;6,000/yr
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Turn Every WhatsApp Inquiry Into a Fast, Branded Tour Booking
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                Built by <strong>Tafazzul Aman</strong> for real Indian travel companies. Automate
                hotel &amp; cab costing, display your own company logo on A4 PDFs, store client leads in
                your Google Drive, and enjoy full access free for your first month (<strong>1-Month Free Trial</strong>).
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400"
                >
                  <Building2 className="h-4 w-4" />
                  Start 1-Month Free Trial
                </Link>
                <Link
                  to="/supertravelagency/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  CRM Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
                <img
                  src="/images/features/hero-crm-benefits.svg"
                  alt="Super Travel Agency CRM workflow showing WhatsApp inquiry auto-pricing, branded A4 PDF generation, and Google Drive sync"
                  className="aspect-[3/2] w-full object-contain"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {CRM_BENEFIT_PILLARS.map((item) => (
              <article
                key={item.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="inline-block w-fit rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
                    {item.badge}
                  </span>
                  <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-2xl font-bold text-slate-900">
              Everything Built Into One Easy Interface
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: Calculator, label: 'Auto Rooms, Nights & Cab Calculator' },
                { icon: FileText, label: 'Branded A4 PDF With Your Company Logo' },
                { icon: HardDrive, label: 'Company-Owned Google Drive Sync' },
                { icon: FileSpreadsheet, label: 'One-Click Excel (.xlsx) & CSV Export' },
                { icon: ShieldCheck, label: '1-Month Free Trial (Full Access)' },
                { icon: Laptop, label: 'Installable Desktop & Mobile PWA' },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.label}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-800"
                  >
                    <Icon className="h-5 w-5 shrink-0 text-teal-700" />
                    <span>{feat.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                Explore All 124+ Indian Destination Pages &rarr;
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
              In-Depth Comparison For Indian Tour Operators
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Why Manual Word &amp; Excel Quoting Loses Bookings — And How This CRM Fixes It
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              In Indian domestic tourism, travellers frequently message 3–5 agencies on WhatsApp at the same time. The agency that replies first with clear transparent costing, realistic sightseeing flow, and a crisp branded A4 PDF wins trust immediately.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6">
              <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                Before CRM &middot; Manual Copy-Paste Workflow
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                Slow Excel Math, Formatting Breaks &amp; Missed Follow-Ups
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
                <li>&bull; <strong>Delayed WhatsApp Replies:</strong> Spending 25–40 minutes editing old Word files and re-checking hotel rooms, extra beds, and Innova Crysta day rates.</li>
                <li>&bull; <strong>Frequent Margin Mistakes:</strong> Forgetting permit charges, driver allowances, or child pricing breaks profit on confirmed trips.</li>
                <li>&bull; <strong>Plain Text Look:</strong> Copy-pasted WhatsApp bullet messages look identical to unverified agents, making your brand easy to forget.</li>
                <li>&bull; <strong>Scattered Client Records:</strong> Customer phone numbers and quoted package totals remain buried inside personal chats or unorganized local folders.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-6">
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                With Super Travel Agency CRM &middot; Under 60 Seconds
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                Instant Auto Pricing, Your Logo A4 PDF &amp; Clean Lead Ownership
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
                <li>&bull; <strong>Consistent Admin Rate Cards:</strong> Save Budget/Standard/Deluxe/Premium hotel prices and Hatchback-to-Tempo Traveller tariffs once for your whole team.</li>
                <li>&bull; <strong>Editable Day-Wise Itinerary + Photos:</strong> Customize every day&rsquo;s sightseeing flow and download clean multi-page A4 PDFs ready for WhatsApp.</li>
                <li>&bull; <strong>100% White-Label Brand Identity:</strong> Your agency logo, contact details, primary brand color, and booking terms appear cleanly on every quotation.</li>
                <li>&bull; <strong>Own Google Drive + Excel Export:</strong> External companies attach their own Google Drive folder and download Microsoft Excel (<code>.xlsx</code>) or CSV logs anytime.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                Step-By-Step Reading Guide
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Inside the 60-Second Quotation Workflow &amp; Who Benefits Most
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Designed so even first-time counselors can calculate complex Sikkim, Darjeeling, Kashmir, Himachal, Kerala, or Rajasthan multi-destination itineraries cleanly without calculator confusion.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
              {[
                { step: '01', title: 'Capture Client Inquiry', text: 'Enter client name, mobile, WhatsApp, adults, children ages, dates, and pickup/drop location. An automatic Inquiry ID & duplicate check prevent lost leads.' },
                { step: '02', title: 'Pick Circuits & Hotels', text: 'Select Indian tourist places along with your saved hotel room categories (EP/CP/MAP/AP) and preferred vehicle option.' },
                { step: '03', title: 'Auto Pricing Breakdown', text: 'Room nights, cab days, permits, tolls, agency markup, custom discounts, total package rate, and per-person split update live.' },
                { step: '04', title: 'Customize Itinerary', text: 'Review and edit every day-wise tour activity freely so seasonal advisories or client special requests stay accurate.' },
                { step: '05', title: 'Download Branded PDF', text: 'Generate A4 PDFs directly in your browser with your company logo, share via WhatsApp, and export client records to Excel or Google Drive.' },
              ].map((stage) => (
                <div key={stage.step} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <span className="inline-block rounded-md bg-teal-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    Stage {stage.step}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{stage.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{stage.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="text-base font-bold text-slate-900">For Travel Agency Owners</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Keep centralized control over hotel &amp; cab pricing slabs, customize your brand colors/logo globally, approve staff accounts with granular permissions, and monitor Pending vs. Confirmed inquiries in one view.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="text-base font-bold text-slate-900">For Sales &amp; Tour Counselors</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Stop switching between calculator apps and messy Word documents. Build clean multi-option quotations in Chrome on desktop or mobile, apply custom adjustments cleanly, and reply on WhatsApp faster than competitors.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="text-base font-bold text-slate-900">For Operations &amp; Accounts</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Export structured Microsoft Excel (<code>.xlsx</code>) and CSV client histories filtered by date, status, or destination anytime, while keeping bulky PDF storage completely off servers.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            CRM Benefits &mdash; Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {CRM_FAQS.map((faq, idx) => {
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
