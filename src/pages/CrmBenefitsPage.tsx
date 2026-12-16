import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

const CRM_BENEFIT_PILLARS = [
  {
    badge: '1. Instant Pricing Calculator',
    icon: 'pricing-engine' as const,
    title: 'Zero Manual Excel Mistakes — Auto Margin & Per-Person Split',
    detail:
      'Enter adults, children, rooms, nights, hotel category, vehicle type (Sedan, Innova, Crysta, Tempo Traveller), permits, meals, and markup. Total package cost and per-person pricing compute instantly.',
  },
  {
    badge: '2. Your Logo on Every PDF',
    icon: 'pdf-quotes' as const,
    title: 'Send Branded A4 WhatsApp Quotations in Under 60 Seconds',
    detail:
      'Upload your company logo, custom colors, and agency terms once — every A4 PDF quotation displays your authentic brand with destination photos, building immediate client trust.',
  },
  {
    badge: '3. 30-Day Free Trial (Full Access)',
    icon: 'check' as const,
    title: 'Beginner-Friendly Interface + 30 Days Full CRM Access Free',
    detail:
      'Start risk-free with a 30-day free trial (full access). Test every feature freely for 30 days, then continue at ₹2,000/month or ₹6,000/year only.',
  },
  {
    badge: '4. Company Google Drive Storage',
    icon: 'cloud' as const,
    title: 'Keep Client Records in Your Own Google Drive — Zero Lock-In',
    detail:
      'Platform servers never hold your PDF quotes. Connect your Google Drive folder link and export Microsoft Excel (.xlsx) or CSV records anytime.',
  },
  {
    badge: '5. Duplicate Guard & Staff RBAC',
    icon: 'lead-tracker' as const,
    title: 'Lead Pipeline Tracking & Admin Staff Permission Controls',
    detail:
      'Auto-generated Inquiry IDs, duplicate mobile alerts, and role-based permissions keep every counselor accountable.',
  },
  {
    badge: '6. Chrome & Mobile PWA',
    icon: 'phone' as const,
    title: 'Works Smoothly on Desktop Chrome & Android/iOS Mobile',
    detail:
      'Open directly inside Chrome or install as a lightweight web app so your sales team can build and share quotes from anywhere.',
  },
];

const CRM_FAQS = [
  {
    question: 'Why is Super Travel Agency CRM better than manual Word or Excel quotes?',
    answer:
      'Manual quoting wastes 25–45 minutes per client editing tables and recalculating totals. Super Travel Agency CRM computes room, vehicle, sightseeing, permit, and markup pricing automatically and produces an editable branded A4 PDF with your company logo in seconds.',
  },
  {
    question: 'Do we keep our own agency logo and client data ownership?',
    answer:
      'Yes! Upload your company logo and colors once for every PDF header, connect your own Google Drive workspace folder, and export clean Excel (.xlsx) or CSV client logs whenever needed.',
  },
  {
    question: 'How does the 1-Month Free Trial and Monthly/Yearly pricing work?',
    answer:
      'New travel businesses receive a 1-Month Free Trial with full CRM access after OTP and admin approval. Afterward, pick ₹2,000/month or ₹6,000/year only.',
  },
];

export const CrmBenefitsPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Why Travel Agencies Need CRM — Super Travel CRM',
      description:
        'See how Super Travel Agency CRM helps Indian tour operators stop manual Excel quoting, protect leads, keep Google Drive ownership, and send branded A4 PDF quotes.',
      keywords:
        'why travel agencies need CRM, tour operator CRM benefits India, Super Travel CRM benefits',
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1200px] px-5 pb-[72px] pt-10 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D9D2C5] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#0B6B6A]">
            <span className="h-2 w-2 rounded-full bg-[#0B6B6A]" />
            Built for Indian Tour Operators &amp; DMCs
          </div>
          <h1 className="font-display mt-4 max-w-[880px] text-[36px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[52px]">
            Why travel agencies switch from Excel &amp; WhatsApp to Super Travel CRM
          </h1>
          <p className="mt-4 max-w-[700px] text-[18px] leading-[1.6] text-[#3C5256]">
            Reply faster than competing agencies, eliminate pricing math mistakes, keep your own
            logo on every A4 PDF, and manage GST &amp; staff incentives in one simple system.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-[#0B6B6A] px-7 py-3.5 text-[16px] font-semibold text-white no-underline shadow-[0_6px_20px_-4px_rgba(11,107,106,0.35)] transition hover:bg-[#08504F] hover:text-white"
            >
              Start 30-day free trial
            </CrmActionLink>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#10282B] bg-white/60 px-6 py-3 text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
            >
              See how it works
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* 6 Benefit Pillars */}
        <section className="border-y border-[#E6DFD2] bg-white px-5 py-16 sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="font-display text-[28px] font-bold sm:text-[36px]">
              Six ways the CRM saves hours every day
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {CRM_BENEFIT_PILLARS.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col gap-3 rounded-[16px] border border-[#E6DFD2] bg-[#FBF8F3] p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-[8px] bg-[#E3EFEE] px-2.5 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                      {item.badge}
                    </span>
                    <LandingIcon slug={item.icon} size={24} stroke="#0B6B6A" />
                  </div>
                  <h3 className="font-display text-[19px] font-bold text-[#10282B]">{item.title}</h3>
                  <p className="text-[15px] leading-[1.55] text-[#3C5256]">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Before vs After Comparison */}
        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-[20px] bg-[#F1EADD] p-7 sm:p-8">
              <div className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#6B5B3E]">
                Before CRM &middot; Manual Copy-Paste
              </div>
              <h2 className="font-display text-[26px] font-bold leading-[1.2]">
                Slow Excel Math, Formatting Breaks &amp; Missed Follow-Ups
              </h2>
              <ul className="mt-2 space-y-2.5 text-[15px] leading-[1.6] text-[#3C5256]">
                <li>
                  &bull; <strong>Delayed WhatsApp Replies:</strong> Spending 25–40 minutes editing
                  old Word files and re-checking hotel and cab rates.
                </li>
                <li>
                  &bull; <strong>Frequent Margin Mistakes:</strong> Forgetting permit fees, driver
                  allowances, or child pricing breaks trip profit.
                </li>
                <li>
                  &bull; <strong>Scattered Client Records:</strong> Customer mobile numbers and
                  quoted totals sit buried in chats or personal sheets.
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 rounded-[20px] bg-[#10282B] p-7 text-white sm:p-8">
              <div className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#F2A33A]">
                With Super Travel CRM &middot; Under 2 Minutes
              </div>
              <h2 className="font-display text-[26px] font-bold leading-[1.2]">
                Instant Auto Pricing, Branded A4 PDF &amp; Clean Ownership
              </h2>
              <ul className="mt-2 space-y-2.5 text-[15px] leading-[1.6] text-[#C9DADB]">
                <li>
                  &bull; <strong>Consistent Admin Rate Cards:</strong> Save Budget to Premium hotel
                  rates and cab tariffs once for your whole team.
                </li>
                <li>
                  &bull; <strong>24+ Branded A4 PDF Templates:</strong> Customize day-wise plans
                  and download PDFs carrying your own logo.
                </li>
                <li>
                  &bull; <strong>Own Google Drive + Excel Export:</strong> Keep client exports under
                  your control with GST &amp; incentive slips built in.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="mx-auto flex max-w-[860px] flex-col gap-3 px-5 pb-16 sm:px-8">
          <h2 className="font-display mb-2 text-[28px] font-bold sm:text-[32px]">
            Frequently asked questions
          </h2>
          {CRM_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question} className="border-t border-[#D9D2C5] pb-2 pt-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                >
                  <h3 className="font-display text-[18px] font-bold text-[#10282B]">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#0B6B6A] transition ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#3C5256]">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </section>

        {/* Final CTA */}
        <section className="bg-[#0B6B6A] px-5 py-16 text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5">
            <h2 className="font-display text-[30px] font-bold leading-[1.1] sm:text-[36px]">
              Try Super Travel CRM free for 30 days
            </h2>
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-white px-8 py-4 text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#FBF8F3]"
            >
              Start free trial
            </CrmActionLink>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
