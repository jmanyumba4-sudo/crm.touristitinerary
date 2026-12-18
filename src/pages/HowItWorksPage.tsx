import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

const SETUP_STEPS = [
  {
    num: 1,
    icon: 'user' as const,
    title: 'Register',
    desc: 'Tell us your agency name, city, email and mobile number.',
  },
  {
    num: 2,
    icon: 'key' as const,
    title: 'Verify',
    desc: 'Confirm your email and mobile with a one-time password.',
  },
  {
    num: 3,
    icon: 'shield' as const,
    title: 'Get approved',
    desc: 'We verify and approve your workspace quickly after OTP confirmation.',
  },
  {
    num: 4,
    icon: 'pdf-quotes' as const,
    title: 'Send your first quote',
    desc: 'Upload your logo and send your first branded quote.',
  },
];

const WORKFLOW_TIMELINE = [
  {
    num: 1,
    title: 'An inquiry arrives',
    desc: 'Add the lead, or connect WhatsApp Business. The CRM warns you about duplicate numbers and tracks the status.',
    featureLabel: 'Lead tracker →',
    featureTo: '/features/lead-tracker',
    icon: 'lead-tracker' as const,
  },
  {
    num: 2,
    title: 'Plan the trip',
    desc: 'Open a saved itinerary or build a new one, day by day, and edit it for this customer.',
    featureLabel: 'Itinerary builder →',
    featureTo: '/features/itinerary-builder',
    icon: 'itinerary-builder' as const,
  },
  {
    num: 3,
    title: 'Price it in seconds',
    desc: 'Your hotel and cab rates are used, with your markup and discount. The total appears on its own.',
    featureLabel: 'Auto pricing engine →',
    featureTo: '/features/pricing-engine',
    icon: 'pricing-engine' as const,
  },
  {
    num: 4,
    title: 'Send a branded quote',
    desc: 'Pick one of 24+ PDF styles with your logo, and share it on WhatsApp.',
    featureLabel: '24+ branded PDF templates →',
    featureTo: '/features/pdf-quotes',
    icon: 'pdf-quotes' as const,
  },
  {
    num: 5,
    title: 'Confirm hotel and driver',
    desc: 'Send dated confirmations so everyone knows the plan before the trip.',
    featureLabel: 'Hotel and driver confirmations →',
    featureTo: '/features/confirmations',
    icon: 'confirmations' as const,
  },
  {
    num: 6,
    title: 'Invoice and track money',
    desc: 'Create a GST invoice, see monthly and yearly revenue, and share staff incentive slips.',
    featureLabel: 'Revenue, incentives and GST →',
    featureTo: '/features/revenue-gst',
    icon: 'revenue-gst' as const,
  },
];

const KEEP_READY = [
  {
    icon: 'branding-staff' as const,
    title: 'Your agency logo',
    desc: 'A clear image file for your quotes.',
  },
  {
    icon: 'pricing-engine' as const,
    title: 'Your hotel and cab rates',
    desc: 'So prices calculate correctly.',
  },
  {
    icon: 'itinerary-builder' as const,
    title: 'A few saved itineraries',
    desc: 'Your best-selling trips, ready to reuse.',
  },
  {
    icon: 'cloud' as const,
    title: 'A Google account',
    desc: 'Your client records are kept in your own Google Drive.',
  },
  {
    icon: 'revenue-gst' as const,
    title: 'Your GSTIN',
    desc: 'If you want to create GST invoices.',
  },
];

const WORKS_WHERE_YOU_WORK = [
  {
    icon: 'chat' as const,
    title: 'WhatsApp',
    desc: 'Business messages and quotes where your customers already are.',
  },
  {
    icon: 'phone' as const,
    title: 'Your phone',
    desc: 'Open it in Chrome, or install it as a web app.',
  },
  {
    icon: 'cloud' as const,
    title: 'Google Drive',
    desc: 'Your client records stay in your own Drive.',
  },
  {
    icon: 'export' as const,
    title: 'Excel and CSV',
    desc: 'Export your data any time.',
  },
];

export const HowItWorksPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'How It Works — touristitinerary.vercel.app CRM',
      description:
        'Set up your agency in 4 easy steps and send branded tour itineraries, quotes, WhatsApp messages, and GST invoices on touristitinerary.vercel.app.',
      keywords:
        'how touristitinerary.vercel.app works, travel agency CRM onboarding, tour operator workflow India',
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-[22px] px-5 pb-[72px] pt-8 sm:px-8">
          <div className="text-[14px] font-semibold uppercase tracking-[0.06em] text-[#0B6B6A]">
            How it works
          </div>
          <h1 className="font-display max-w-[900px] text-[40px] font-bold leading-[1.05] sm:text-[58px]">
            From first message to final invoice, in one place.
          </h1>
          <p className="max-w-[760px] text-[19px] leading-[1.55] text-[#3C5256] sm:text-[21px]">
            Start in four simple steps. Then use the same six-step flow for every customer, from
            the first inquiry to the final invoice.
          </p>
          <div className="flex flex-wrap gap-3">
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-[#0B6B6A] px-[26px] py-[15px] text-[17px] font-semibold text-white no-underline transition hover:bg-[#08504F] hover:text-white"
            >
              Start 30-day free trial
            </CrmActionLink>
            <Link
              to="/#pricing"
              className="rounded-[12px] border-2 border-[#10282B] px-6 py-[13px] text-[17px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
            >
              See pricing
            </Link>
          </div>
        </section>

        {/* Get started in 4 steps */}
        <section className="bg-[#E3EFEE] px-5 py-20 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] text-[#10282B] sm:text-[40px]">
                Get started in 4 steps
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#3C5256]">Setup is short and simple.</p>
            </div>
            <div className="flex flex-wrap gap-5">
              {SETUP_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="flex flex-[1_1_240px] flex-col gap-2.5 rounded-[16px] border border-[#E6DFD2] bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display flex h-11 w-11 items-center justify-center rounded-full bg-[#10282B] text-[20px] font-bold text-white">
                      {step.num}
                    </span>
                    <LandingIcon slug={step.icon} size={26} stroke="#0B6B6A" />
                  </div>
                  <h3 className="font-display text-[21px] font-bold">{step.title}</h3>
                  <p className="text-[16px] leading-[1.55] text-[#3C5256]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6-step vertical timeline */}
        <section className="bg-[#FBF8F3] px-5 py-20 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] text-[#10282B] sm:text-[40px]">
                Your workflow for every customer
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#3C5256]">
                Six steps. Click any step to see the feature in detail.
              </p>
            </div>

            <div className="flex flex-col">
              {WORKFLOW_TIMELINE.map((step, idx) => {
                const isLast = idx === WORKFLOW_TIMELINE.length - 1;
                return (
                  <div key={step.num} className="flex items-stretch gap-5">
                    <div className="flex flex-[0_0_52px] flex-col items-center">
                      <span className="font-display flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[#0B6B6A] text-[22px] font-bold text-white">
                        {step.num}
                      </span>
                      {!isLast && (
                        <span className="my-1 min-h-[24px] w-[3px] flex-1 bg-[#C9DADB]" />
                      )}
                    </div>
                    <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-7'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#E6DFD2] bg-white px-6 py-[22px]">
                        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-1.5">
                          <h3 className="font-display text-[22px] font-bold">{step.title}</h3>
                          <p className="text-[17px] leading-[1.55] text-[#3C5256]">{step.desc}</p>
                        </div>
                        <Link
                          to={step.featureTo}
                          className="flex items-center gap-2 rounded-[12px] bg-[#E3EFEE] px-4 py-3 text-[15px] font-semibold text-[#10282B] no-underline transition hover:bg-[#d1e5e3]"
                        >
                          <LandingIcon slug={step.icon} size={20} stroke="#0B6B6A" />
                          {step.featureLabel}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* What to keep ready */}
        <section className="bg-[#E3EFEE] px-5 py-[72px] sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] text-[#10282B] sm:text-[40px]">
                What to keep ready
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#3C5256]">
                You do not need everything on day one. These help you get the most from your first
                week.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              {KEEP_READY.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-[1_1_300px] items-start gap-3.5 rounded-[14px] border border-[#E6DFD2] bg-white p-[18px]"
                >
                  <LandingIcon slug={item.icon} size={28} stroke="#0B6B6A" />
                  <div>
                    <div className="text-[17px] font-semibold">{item.title}</div>
                    <p className="mt-0.5 text-[15px] leading-[1.5] text-[#3C5256]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Works where you work */}
        <section className="bg-[#10282B] px-5 py-20 text-white sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] text-white sm:text-[40px]">
                Works where you work
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#C9DADB]">
                The CRM fits into the tools you already use.
              </p>
            </div>
            <div className="flex flex-wrap gap-5">
              {WORKS_WHERE_YOU_WORK.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-[1_1_240px] flex-col gap-2 rounded-[16px] bg-[#1E4A4E] p-6"
                >
                  <LandingIcon slug={item.icon} size={28} stroke="#F2A33A" />
                  <h3 className="font-display text-[20px] font-bold text-white">{item.title}</h3>
                  <p className="text-[16px] leading-[1.55] text-[#C9DADB]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="mx-auto flex max-w-[860px] flex-col gap-5 px-5 py-[72px] sm:px-8">
          <h2 className="font-display text-[30px] font-bold sm:text-[34px]">Questions</h2>
          {[
            {
              q: 'How long does setup take?',
              a: 'You can send your first quote on the same day your workspace is approved.',
            },
            {
              q: 'Do I need to install anything?',
              a: 'No. Open it in Chrome on your computer or phone.',
            },
            {
              q: 'Can my whole team use it?',
              a: 'Yes. Add staff and choose what each person can see.',
            },
            {
              q: 'What if I need help?',
              a: 'Write to us at supportitinerary@gmail.com or reach out via our Contact page.',
            },
          ].map((faq) => (
            <div key={faq.q} className="border-t border-[#D9D2C5] pt-4">
              <h3 className="font-display text-[19px] font-bold">{faq.q}</h3>
              <p className="mt-1.5 text-[17px] leading-[1.6] text-[#3C5256]">{faq.a}</p>
            </div>
          ))}
        </section>

        {/* Final CTA */}
        <section className="bg-[#0B6B6A] px-5 py-[72px] text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[38px]">
              Ready to send your first branded quote?
            </h2>
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-white px-8 py-4 text-[17px] font-semibold text-[#10282B] no-underline transition hover:bg-[#FBF8F3]"
            >
              Start 30-day free trial
            </CrmActionLink>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
