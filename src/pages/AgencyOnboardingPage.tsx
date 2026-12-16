import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

const ONBOARDING_STEPS = [
  {
    step: '1',
    icon: 'user' as const,
    title: 'Start Your 30-Day Free Trial',
    desc: 'Submit your agency name, owner full name, Indian city, destination niche, official email, mobile number, and password to unlock full access free for 30 days.',
  },
  {
    step: '2',
    icon: 'key' as const,
    title: 'Verify Email & Mobile OTP',
    desc: 'Complete quick OTP verification for both email and phone so every listed travel agency remains authentic.',
  },
  {
    step: '3',
    icon: 'shield' as const,
    title: 'Quick Admin Approval',
    desc: 'Once verified and approved, your entire agency team can log in immediately on desktop or Chrome mobile.',
  },
  {
    step: '4',
    icon: 'pdf-quotes' as const,
    title: 'Upload Logo & Link Google Drive',
    desc: 'Upload your agency logo for custom A4 PDF headers, attach your Google Drive folder link, and quote Pan-India circuits effortlessly.',
  },
];

const ONBOARDING_FAQS = [
  {
    question: 'Do we get a 1-Month Free Trial with full access before paying?',
    answer:
      'Yes! New travel agencies registering on Super Travel Agency CRM get a 30-day free trial with full access to pricing, logo branding, itinerary generation, staff logins, and PDF downloads. Afterward, continue on ₹2,000/month or ₹6,000/year only.',
  },
  {
    question: 'Why does Super Travel Agency require Email & Mobile OTP plus Admin Approval?',
    answer:
      'Verification ensures only genuine Indian travel operators enter the CRM portal, protecting directory quality and preventing spam registrations.',
  },
  {
    question: 'What happens to our client details after our company listing is approved?',
    answer:
      'Your client records remain under your own Google Drive workspace and can be exported to Excel (.xlsx) or CSV anytime. Generated A4 quotation PDFs stay inside your browser.',
  },
];

export const AgencyOnboardingPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Agency Onboarding & 30-Day Free Trial — Super Travel CRM',
      description:
        'Register your Indian travel agency in 4 easy steps: dual Email & Mobile OTP verification, admin approval, custom logo upload, and Google Drive linking.',
      keywords:
        'travel agency onboarding India, 30 day free trial travel CRM, Super Travel CRM registration',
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
            30-Day Free Trial &middot; Dual OTP Verified
          </div>
          <h1 className="font-display mt-4 max-w-[840px] text-[36px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[52px]">
            Onboard your travel agency in 4 simple steps
          </h1>
          <p className="mt-4 max-w-[680px] text-[18px] leading-[1.6] text-[#3C5256]">
            Register with your agency details, verify Email &amp; Mobile OTP, upload your logo, and
            send your first branded A4 PDF quote the same day.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-[#0B6B6A] px-7 py-3.5 text-[16px] font-semibold text-white no-underline shadow-[0_6px_20px_-4px_rgba(11,107,106,0.35)] transition hover:bg-[#08504F] hover:text-white"
            >
              Start 30-day free trial
            </CrmActionLink>
            <CrmActionLink
              to="/login"
              className="rounded-[12px] border-2 border-[#10282B] bg-white/60 px-6 py-3 text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
            >
              Already approved? Login
            </CrmActionLink>
          </div>
        </section>

        {/* 4 Onboarding Steps */}
        <section className="bg-[#E3EFEE] px-5 py-16 sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="font-display text-[28px] font-bold sm:text-[36px]">
              Your 4-step agency setup
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {ONBOARDING_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col gap-2.5 rounded-[16px] border border-[#cde0de] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display flex h-10 w-10 items-center justify-center rounded-full bg-[#10282B] text-[18px] font-bold text-white">
                      {item.step}
                    </span>
                    <LandingIcon slug={item.icon} size={24} stroke="#0B6B6A" />
                  </div>
                  <h3 className="font-display mt-1 text-[19px] font-bold text-[#10282B]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-[#3C5256]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Checklist & Roadmap */}
        <section className="border-b border-[#E6DFD2] bg-white px-5 py-16 sm:px-8">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[#E6DFD2] bg-[#FBF8F3] p-6 sm:p-8">
              <span className="rounded-[8px] bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                3-Minute Pre-Registration Checklist
              </span>
              <h2 className="font-display mt-3 text-[24px] font-bold text-[#10282B]">
                What to keep ready before starting
              </h2>
              <ul className="mt-4 space-y-3 text-[15px] leading-[1.6] text-[#3C5256]">
                <li>
                  &bull; <strong>Registered Agency Name &amp; City:</strong> Your official tour
                  company name and operating city in India.
                </li>
                <li>
                  &bull; <strong>Active Email &amp; Mobile Number:</strong> Used for Dual OTP
                  identity confirmation.
                </li>
                <li>
                  &bull; <strong>Company Logo Image (PNG/JPG):</strong> Displayed on top of every
                  branded A4 PDF quote.
                </li>
                <li>
                  &bull; <strong>Google Drive Folder Link:</strong> Optional link so client exports
                  stay organized in your own Drive.
                </li>
                <li>
                  &bull; <strong>Primary Indian Circuits:</strong> Select the regions your agency
                  quotes most.
                </li>
              </ul>
            </div>

            <div className="rounded-[20px] bg-[#10282B] p-6 text-white sm:p-8">
              <span className="rounded-[8px] bg-[#1E4A4E] px-3 py-1 text-[12px] font-semibold text-[#F2A33A]">
                30-Day Full-Access Trial Roadmap
              </span>
              <h2 className="font-display mt-3 text-[24px] font-bold text-white">
                How agencies use Week 1 to Week 4
              </h2>
              <div className="mt-4 space-y-3">
                {[
                  {
                    w: 'Week 1 · Verification, Logo & Tariffs',
                    d: 'Complete OTP verification, upload your logo, and save your hotel & cab rates.',
                  },
                  {
                    w: 'Week 2 · Live WhatsApp Branded Quotes',
                    d: 'Quote real inquiries with instant package splits and customize day-wise itineraries.',
                  },
                  {
                    w: 'Week 3 · Staff Accounts & Confirmations',
                    d: 'Add staff logins with permissions, send hotel/driver confirmations, and export Excel.',
                  },
                  {
                    w: 'Week 4 · Continue at ₹2,000/mo or ₹6,000/yr',
                    d: 'Pick Monthly or save ₹18,000/year with the Yearly Plan.',
                  },
                ].map((row) => (
                  <div
                    key={row.w}
                    className="rounded-[12px] border border-[#3B6064] bg-[#1E4A4E]/70 p-4"
                  >
                    <h3 className="font-display text-[15px] font-bold text-white">{row.w}</h3>
                    <p className="mt-1 text-[13px] text-[#C9DADB]">{row.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="mx-auto flex max-w-[860px] flex-col gap-3 px-5 py-16 sm:px-8">
          <h2 className="font-display mb-2 text-[28px] font-bold sm:text-[32px]">
            Onboarding &amp; Trial FAQs
          </h2>
          {ONBOARDING_FAQS.map((faq, idx) => {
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

          <div className="mt-6 text-center">
            <Link
              to="/crm-benefits"
              className="text-[15px] font-semibold text-[#0B6B6A] no-underline hover:underline"
            >
              Explore Full CRM Benefits →
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
