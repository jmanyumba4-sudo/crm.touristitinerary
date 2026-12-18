import React, { useEffect } from 'react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

const BELIEFS = [
  {
    icon: 'check' as const,
    title: 'Simple first',
    desc: 'If a tool is hard to learn, agents will not use it. We keep every screen easy.',
  },
  {
    icon: 'revenue-gst' as const,
    title: 'Fair price',
    desc: 'Small agencies should get professional tools without a big yearly bill.',
  },
  {
    icon: 'shield' as const,
    title: 'Your data is yours',
    desc: 'Your customer list belongs to you, and you can export it at any time.',
  },
  {
    icon: 'destinations' as const,
    title: 'Built for all of India',
    desc: 'From the Himalayas to Kerala, every route and every region.',
  },
];

export const FounderPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Founder Tafazzul Aman — touristitinerary.vercel.app',
      description:
        'Meet Tafazzul Aman, founder of touristitinerary.vercel.app, built to help Indian travel agencies send quotes faster and grow tour bookings.',
      keywords:
        'Tafazzul Aman, touristitinerary.vercel.app founder, travel agency CRM India',
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-5 pb-[72px] pt-10 sm:px-8">
          <div className="w-full max-w-[420px] flex-[1_1_320px]">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-[#E3EFEE]">
              <img
                src="/images/founder-tafazzul-aman.jpg"
                alt="Tafazzul Aman — Founder of touristitinerary.vercel.app"
                width={420}
                height={525}
                fetchPriority="high"
                className="h-full w-full object-cover object-top"
                decoding="async"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-[18px]">
            <div className="text-[14px] font-semibold uppercase tracking-[0.06em] text-[#0B6B6A]">
              Meet the founder
            </div>
            <h1 className="font-display text-[40px] font-bold leading-[1.05] sm:text-[52px]">
              Tafazzul Aman
            </h1>
            <p className="text-[18px] leading-[1.55] text-[#3C5256] sm:text-[20px]">
              Founder of touristitinerary.vercel.app (Tourist Itinerary) — built for Indian tour
              operators and DMCs.
            </p>
            <p className="text-[17px] leading-[1.65] text-[#3C5256] sm:text-[18px]">
              I started Super Travel CRM because building an itinerary should not take an hour.
              Travel agencies across India lose time on Excel sheets, WhatsApp notes and quotes made
              by hand. I want every agency, big or small, to have a simple tool that is easy to
              learn and fair in price.
            </p>
            <CrmActionLink
              to="/login?tab=register"
              className="self-start rounded-[12px] bg-[#0B6B6A] px-[26px] py-[14px] font-semibold text-white no-underline transition hover:bg-[#08504F] hover:text-white"
            >
              Start free trial
            </CrmActionLink>
          </div>
        </section>

        {/* My story */}
        <section className="border-y border-[#E6DFD2] bg-white px-5 py-[72px] sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
            <h2 className="font-display text-[32px] font-bold sm:text-[36px]">My story</h2>
            <p className="max-w-[820px] text-[18px] leading-[1.7] text-[#3C5256]">
              Starting from ground-level tour planning in Sikkim and Darjeeling and expanding across
              all Indian destinations, I saw how agencies struggled to send fast, branded quotes
              while tracking staff incentives, hotel confirmations, and GST invoices in separate
              files. Super Travel CRM brings the entire workflow into one clean, easy-to-learn
              workspace where agencies keep their own branding and client data ownership.
            </p>
          </div>
        </section>

        {/* What we believe */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 py-[72px] sm:px-8">
          <h2 className="font-display text-[32px] font-bold sm:text-[36px]">What we believe</h2>
          <div className="flex flex-wrap gap-5">
            {BELIEFS.map((b) => (
              <div
                key={b.title}
                className="flex flex-[1_1_280px] flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-white p-6"
              >
                <LandingIcon slug={b.icon} size={28} stroke="#0B6B6A" />
                <h3 className="font-display text-[20px] font-bold">{b.title}</h3>
                <p className="text-[16px] leading-[1.55] text-[#3C5256]">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Direct contact band */}
        <section className="bg-[#10282B] px-5 py-16 text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[720px] flex-col items-center gap-[18px]">
            <h2 className="font-display text-[30px] font-bold leading-[1.15] sm:text-[34px]">
              Have a question or an idea?
            </h2>
            <p className="text-[18px] leading-[1.55] text-[#C9DADB]">
              Write to the founder directly:{' '}
              <a
                href="mailto:supportitinerary@gmail.com"
                className="font-semibold text-white underline hover:text-[#F2A33A]"
              >
                supportitinerary@gmail.com
              </a>
            </p>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
