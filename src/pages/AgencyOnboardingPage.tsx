import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

const ONBOARDING_STEPS = [
  {
    step: 'STEP 01',
    title: 'Start Your 1-Month Free Trial',
    desc: 'Submit your agency name, owner full name, Indian city, destination niche, official email, mobile number, and password to unlock full access free for 30 days.',
    image: '/images/features/feature-easy-trial.svg',
    alt: '1-Month Free Trial registration form graphic',
  },
  {
    step: 'STEP 02',
    title: 'Verify Email & Mobile OTP',
    desc: 'Complete quick OTP verification for both email and phone so every listed travel agency remains authentic.',
    image: '/images/destinations/otp-onboarding-preview.svg',
    alt: 'OTP verified travel agency onboarding workflow',
  },
  {
    step: 'STEP 03',
    title: 'Quick Admin Listing Approval',
    desc: 'Review completes cleanly — once approved, your entire agency team can log in immediately on desktop or Chrome mobile.',
    image: '/images/features/feature-lead-guard.svg',
    alt: 'Admin approval and staff role control dashboard',
  },
  {
    step: 'STEP 04',
    title: 'Upload Logo & Link Google Drive',
    desc: 'Upload your agency logo for custom A4 PDF headers, attach your Google Drive folder link, and quote Pan-India circuits effortlessly.',
    image: '/images/features/feature-drive-excel.svg',
    alt: 'Connect Google Drive folder and export Excel sheets',
  },
];

const ONBOARDING_FAQS = [
  {
    question: 'Do we get a 1-Month Free Trial with full access before paying?',
    answer:
      'Yes! New travel agencies registering on Super Travel Agency CRM get a 1-Month Free Trial with full access to pricing, logo branding, itinerary generation, staff logins, and PDF downloads. Afterward, continue on ₹2,000/month or ₹6,000/year only.',
  },
  {
    question: 'Why does Super Travel Agency require Email & Mobile OTP plus Admin Approval?',
    answer:
      'Verification ensures only genuine Indian travel operators enter the CRM portal, protecting directory quality and preventing spam registrations.',
  },
  {
    question: 'What happens to our client details after our company listing is approved?',
    answer:
      'External registered agencies store client leads and quotations inside their own company workspace and linked Google Drive folder while central D1 holds only your verified agency profile.',
  },
];

export const AgencyOnboardingPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: '1-Month Free Trial (Full Access) & Agency Onboarding | Super Travel Agency',
      description:
        'Register your Indian travel agency for a 1-Month Free Trial (full access), then ₹2,000/month or ₹6,000/year only. Dual OTP verification, custom logo branding, and Google Drive storage.',
      keywords:
        'travel agency CRM 1 month free trial, register travel agency CRM India, travel operator software onboarding, B2B travel software ₹6000 yearly, Google Drive travel CRM, Super Travel Agency',
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'agency-onboarding-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'HowTo',
          name: 'How to Register Your Travel Agency on Super Travel Agency CRM (1-Month Free Trial)',
          step: ONBOARDING_STEPS.map((s, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            name: s.title,
            text: s.desc,
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: ONBOARDING_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('agency-onboarding-jsonld')?.remove();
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
                <Building2 className="h-3.5 w-3.5" />
                1-Month Free Trial (Full Access) &middot; &#8377;2,000/mo or &#8377;6,000/yr
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Onboard Your Travel Agency in 4 Easy Steps
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                Register your company profile, verify email &amp; phone OTPs, upload your agency logo
                for A4 PDFs, and enjoy 30 days of full CRM access free before choosing monthly (&#8377;2,000) or yearly (&#8377;6,000).
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400"
                >
                  Start 1-Month Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/supertravelagency/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Already Approved? Login
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
                <img
                  src="/images/features/hero-agency-onboarding.svg"
                  alt="4-step travel agency onboarding portal showing registration, dual OTP verification, admin approval, and Google Drive linking"
                  className="aspect-[3/2] w-full object-contain"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ONBOARDING_STEPS.map((step) => (
              <article
                key={step.step}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={step.image}
                    alt={step.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-extrabold tracking-wider text-teal-700">
                    {step.step}
                  </span>
                  <h2 className="mt-2 text-base font-bold text-slate-900">{step.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <KeyRound className="h-6 w-6 text-teal-700" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">Dual OTP Trust Layer</h3>
              <p className="mt-1.5 text-xs text-slate-600">
                Both business email and phone OTPs validate ownership before approval.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <ShieldCheck className="h-6 w-6 text-teal-700" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">Your Own Agency Logo &amp; Brand</h3>
              <p className="mt-1.5 text-xs text-slate-600">
                Upload your logo once so every PDF quote showcases your brand professionally.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <FolderGit2 className="h-6 w-6 text-teal-700" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">Company Drive Ownership</h3>
              <p className="mt-1.5 text-xs text-slate-600">
                Attach your Google Drive link so client records stay solely under your company’s control.
              </p>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                <span className="inline-block rounded-md bg-teal-100 px-2.5 py-1 text-[11px] font-extrabold text-teal-900">
                  3-Minute Pre-Registration Checklist
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                  What to Keep Ready Before Starting Your 1-Month Free Trial
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Onboarding is built for busy travel owners. Keep these five quick details ready so your listing passes OTP verification and gets approved smoothly:
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-700">
                  <li>&bull; <strong>Registered Agency Name &amp; City:</strong> Your official tour company name and operating city in India (e.g., Siliguri, Gangtok, Srinagar, Shimla, Kochi, Jaipur).</li>
                  <li>&bull; <strong>Active Email &amp; Mobile Number:</strong> Used for Dual OTP identity confirmation so only real travel operators receive dashboard access.</li>
                  <li>&bull; <strong>Company Logo Image (PNG/JPG):</strong> Used automatically on top of every A4 quotation PDF you generate and share on WhatsApp.</li>
                  <li>&bull; <strong>Your Company Google Drive Folder URL:</strong> Optional link attached to your profile so client inquiry exports remain cleanly organized inside your own company workspace.</li>
                  <li>&bull; <strong>Primary Indian Tourist Circuits:</strong> Pick your focus destinations — from Sikkim, Darjeeling, Meghalaya, and Arunachal to Kashmir, Himachal, Rajasthan, Goa, Kerala, and Andaman.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                <span className="inline-block rounded-md bg-teal-100 px-2.5 py-1 text-[11px] font-extrabold text-teal-900">
                  30-Day Full-Access Trial Roadmap
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                  How Agencies Use Their 1-Month Free Trial (Week 1 to Week 4)
                </h2>
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">Week 1 &middot; Verification, Logo Branding &amp; Tariffs</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Complete registration + dual OTP verification, upload your company logo, set your brand color, and enter hotel/vehicle tariffs across India.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">Week 2 &middot; Live WhatsApp Branded A4 PDF Quoting</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Quote real client inquiries with instant package &amp; per-person pricing breakdowns and customize day-wise itineraries cleanly.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">Week 3 &middot; Multi-Staff Accounts &amp; Lead Follow-Ups</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Onboard sales counselors with custom permissions, monitor Pending/Confirmed/Cancelled inquiries, and export Excel (<code>.xlsx</code>) into Google Drive.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">Week 4 &amp; Beyond &middot; Pick Monthly (&#8377;2,000) or Yearly (&#8377;6,000 Only)</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Review booking speed gains across your entire first free month, then continue flexibly at &#8377;2,000/month or save &#8377;18,000 with the Yearly Plan at &#8377;6,000/year.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-950 to-slate-900 p-6 text-white sm:p-8">
              <h2 className="text-xl font-extrabold">
                Full Transparency: Your Leads Stay Under Your Control — Zero Server PDF Storage
              </h2>
              <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-300">
                Unlike heavy enterprise CRMs that lock client data behind expensive storage tiers, Super Travel Agency CRM only maintains verified business listings on the central portal. Generated A4 PDFs stay strictly inside your Chrome/browser during download and are never permanently saved on central servers, while external companies link their own Google Drive workspace and export Excel files anytime.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            Onboarding &amp; 1-Month Free Trial FAQs
          </h2>
          <div className="mt-8 space-y-3">
            {ONBOARDING_FAQS.map((faq, idx) => {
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
          <div className="mt-8 text-center">
            <Link
              to="/crm-benefits"
              className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              Explore Full CRM Benefits &rarr;
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
