import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { FEATURE_NAV_ITEMS } from '../landing/landingNavigation';
import { buildLandingJsonLd } from '../landing/seoSchema';
import { setPageSeoMeta } from '../landing/seoMeta';

type PreviewTab = 'Leads' | 'Itineraries' | 'Rates' | 'Quotes' | 'Invoices' | 'Revenue';

const REGION_PILLS = [
  { label: 'Sikkim', to: '/destinations/sikkim' },
  { label: 'Darjeeling and Bengal', to: '/destinations/darjeeling' },
  { label: 'Kashmir and Ladakh', to: '/destinations/kashmir-ladakh' },
  { label: 'Himachal and Uttarakhand', to: '/destinations/himachal-uttarakhand' },
  { label: 'Meghalaya and Assam', to: '/destinations/meghalaya-assam' },
  { label: 'Arunachal and the North East', to: '/destinations/arunachal-northeast' },
  { label: 'Delhi, UP and Punjab', to: '/destinations/north-heritage-golden' },
  { label: 'Rajasthan and Gujarat', to: '/destinations/rajasthan-gujarat' },
  { label: 'Goa and Maharashtra', to: '/destinations/goa-maharashtra' },
  { label: 'Kerala and Karnataka', to: '/destinations/kerala-karnataka' },
];

const INDIA_CIRCUIT_CARDS = [
  {
    title: 'Sikkim and Darjeeling',
    desc: 'Gangtok, Tsomgo, Pelling & Tiger Hill circuits. Peak season March to June.',
    image: '/images/destinations/gangtok.jpg',
    alt: 'Gangtok and Himalayan mountain circuit in Sikkim',
    season: 'Mar – Jun · Oct – Dec',
    to: '/destinations/sikkim',
  },
  {
    title: 'Rajasthan and Gujarat',
    desc: 'Jaipur, Udaipur, Jaisalmer forts, desert camps and Rann of Kutch.',
    image: '/images/destinations/rajasthan.jpg',
    alt: 'Heritage forts and palaces of Rajasthan',
    season: 'Oct – Mar',
    to: '/destinations/rajasthan-gujarat',
  },
  {
    title: 'Kerala and Karnataka',
    desc: 'Munnar tea hills, Alleppey houseboats, Coorg and coastal drives.',
    image: '/images/destinations/kerala.jpg',
    alt: 'Alleppey backwaters and greenery in Kerala',
    season: 'Sep – Mar',
    to: '/destinations/kerala-karnataka',
  },
  {
    title: 'Goa and Maharashtra',
    desc: 'North & South Goa stays, Mahabaleshwar, Lonavala and weekend escapes.',
    image: '/images/destinations/goa.jpg',
    alt: 'Goa coastline and beach resorts',
    season: 'All Year',
    to: '/destinations/goa-maharashtra',
  },
];

const WORKFLOW_STEPS = [
  {
    num: 1,
    title: 'An inquiry arrives',
    desc: 'A customer messages you. Add it as a lead, or connect your WhatsApp Business. The CRM warns you if the same mobile number is already in your list.',
  },
  {
    num: 2,
    title: 'Pick a saved itinerary',
    desc: 'Choose a day-by-day plan you saved earlier, such as Sikkim 5N/6D. Change days, hotels or sightseeing in a few clicks.',
  },
  {
    num: 3,
    title: 'Price is calculated',
    desc: 'The CRM uses your own hotel and cab rates. Add your markup or a discount, and the final price appears.',
  },
  {
    num: 4,
    title: 'Send a branded quote',
    desc: 'Pick one of 24+ PDF styles. Your logo and agency details are on every page. Share it on WhatsApp.',
  },
  {
    num: 5,
    title: 'Confirm hotel and driver',
    desc: 'Send dated confirmations to your hotel and driver, so everyone knows the plan before the trip.',
  },
  {
    num: 6,
    title: 'Invoice and track money',
    desc: 'Make a GST invoice, see monthly and yearly revenue, and give your staff their incentive slips.',
  },
];

const LANDING_FAQ_ITEMS = [
  {
    q: 'Where is my client data stored?',
    a: 'Your client records can be linked to your own Google Drive workspace and exported to Excel (.xlsx) or CSV at any time.',
  },
  {
    q: 'What happens after the trial?',
    a: 'You can choose the Monthly (₹2,000/month) or Yearly (₹6,000/year) plan through our Contact page. If you do not subscribe, nothing is charged automatically.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes, through Chrome or as an installed web app.',
  },
  {
    q: 'Do I need any technical skills?',
    a: 'No. If you can use WhatsApp and send a PDF, you can use this CRM.',
  },
  {
    q: 'Can I add my own logo and agency details?',
    a: 'Yes. Your logo and details appear on every PDF quote.',
  },
  {
    q: 'Can my staff use it too?',
    a: 'Yes. You can add staff logins and control what each person can see and manage inside your agency workspace.',
  },
  {
    q: 'Does it handle GST?',
    a: 'Yes. You can create CGST, SGST and IGST invoices and see the monthly GST you owe.',
  },
  {
    q: 'Can I download my data?',
    a: 'Yes. You can export to Excel or CSV at any time.',
  },
  {
    q: 'How do I get help?',
    a: 'Write to us at supportitinerary@gmail.com or open our Contact page for plan activation and onboarding support.',
  },
];

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('Leads');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const location = useLocation();

  useEffect(() => {
    setPageSeoMeta({
      title: 'touristitinerary.vercel.app — India Travel CRM App',
      description:
        'Create tour itineraries, hotel & cab quotes, branded PDFs, and GST invoices in 2 minutes on touristitinerary.vercel.app CRM. 30-day free trial.',
      keywords:
        'touristitinerary.vercel.app, Tourist Itinerary, travel agency CRM India, tour operator CRM, itinerary builder, WhatsApp travel CRM, travel GST invoice software',
    });
  }, []);

  useEffect(() => {
    const scriptId = 'touristitinerary-jsonld';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      existing.text = JSON.stringify(buildLandingJsonLd());
      return;
    }
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = scriptId;
    script.text = JSON.stringify(buildLandingJsonLd());
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }
    }
  }, [location.hash]);

  return (
    <div id="top" className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* HERO */}
        <section className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-5 pb-[72px] pt-10 sm:px-8 sm:pt-14 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9D2C5] bg-white px-3.5 py-1.5 text-[13px] font-semibold tracking-[0.02em] text-[#0B6B6A] shadow-[0_1px_2px_rgba(16,40,43,0.04)]">
              <span className="h-2 w-2 rounded-full bg-[#0B6B6A]" />
              Built for Indian Tour Operators &amp; DMCs
            </div>

            <h1 className="font-display text-[26px] font-bold leading-[1.1] tracking-[-0.02em] text-[#10282B] sm:text-[34px] lg:text-[36px] xl:text-[40px]">
              <span className="block sm:whitespace-nowrap">Build itineraries in 2 minutes.</span>
              <span className="block text-[#0B6B6A] sm:whitespace-nowrap">
                Send quotes on WhatsApp.
              </span>
            </h1>

            <p className="max-w-[560px] text-[18px] leading-[1.6] text-[#3C5256] sm:text-[19px]">
              One CRM for leads, itineraries, hotel and cab rates, branded PDF quotes and GST
              invoices. No Excel, no copy-paste, no late replies to the customer.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <CrmActionLink
                to="/login?tab=register"
                className="rounded-[12px] bg-[#0B6B6A] px-7 py-4 text-[16px] font-semibold text-white no-underline shadow-[0_6px_20px_-4px_rgba(11,107,106,0.35)] transition hover:bg-[#08504F] hover:text-white"
              >
                Start 30-day free trial
              </CrmActionLink>
              <a
                href="#how"
                className="rounded-[12px] border-2 border-[#10282B] bg-white/60 px-6 py-[14px] text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
              >
                See how it works
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-[#3C5256]">
              <span>30 days full access · ₹0 today</span>
              <span className="text-[#D9D2C5]">•</span>
              <span>Then ₹2,000/mo or ₹6,000/yr</span>
            </div>
          </div>

          {/* Realistic Agency Quote Preview Card */}
          <div className="lg:col-span-5">
            <div className="flex flex-col gap-3.5 rounded-[22px] border border-[#22474b] bg-[#10282B] p-4 shadow-[0_28px_60px_-18px_rgba(16,40,43,0.42)] sm:p-5">
              {/* Top status bar */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 text-[12px] text-[#C9DADB]">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    #QT-2026-104
                  </span>
                  <span className="font-medium text-[#DCE8E9]">Rohit Sharma</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2A33A]/30 bg-[#1E4A4E] px-2.5 py-0.5 text-[11px] font-semibold text-[#F2A33A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F]" />
                  Ready to send
                </span>
              </div>

              {/* Inner A4 Quote Preview Sheet */}
              <div className="flex flex-col gap-3.5 rounded-[16px] bg-[#FBF8F3] p-4 text-[#10282B] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] sm:p-[18px]">
                {/* Agency Logo + Pax */}
                <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD2] pb-2.5">
                  <img
                    src="/images/tourist-itinerary-logo.png"
                    alt="touristitinerary.vercel.app — Agency logo preview"
                    width={112}
                    height={28}
                    decoding="async"
                    fetchPriority="high"
                    className="h-7 w-auto object-contain"
                  />
                  <span className="rounded-full bg-[#E3EFEE] px-2.5 py-1 text-[11px] font-semibold text-[#0B6B6A]">
                    2 Adults · 1 Child
                  </span>
                </div>

                {/* Route Header with Thumbnail */}
                <div className="flex items-center gap-3">
                  <img
                    src="/images/destinations/gangtok.jpg"
                    alt="Sikkim circuit preview"
                    width={64}
                    height={48}
                    decoding="async"
                    fetchPriority="high"
                    className="h-12 w-16 shrink-0 rounded-[10px] border border-[#E6DFD2] object-cover shadow-sm"
                  />
                  <div className="min-w-0">
                    <div className="font-display truncate text-[18px] font-bold leading-tight text-[#10282B]">
                      Gangtok + Pelling + Darjeeling
                    </div>
                    <div className="mt-0.5 text-[12px] font-medium text-[#3C5256]">
                      5 Nights / 6 Days · Bagdogra (IXB)
                    </div>
                  </div>
                </div>

                {/* Balanced 2x2 Itinerary Pills */}
                <div className="grid grid-cols-2 gap-1.5 text-[12px] font-medium text-[#10282B]">
                  {[
                    { day: 'D1', label: 'Arrival & MG Marg' },
                    { day: 'D2', label: 'Tsomgo Lake' },
                    { day: 'D3', label: 'Pelling Skywalk' },
                    { day: 'D5', label: 'Tiger Hill Sunrise' },
                  ].map((item) => (
                    <div
                      key={item.day}
                      className="flex items-center gap-1.5 rounded-[8px] border border-[#cde0de] bg-[#E3EFEE]/75 px-2.5 py-1.5"
                    >
                      <span className="font-display text-[11px] font-bold text-[#0B6B6A]">
                        {item.day}
                      </span>
                      <span className="truncate text-[#10282B]">{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Recessed Itemized Pricing Box */}
                <div className="overflow-hidden rounded-[12px] border border-[#E6DFD2] bg-white">
                  <div className="divide-y divide-[#EFE9DD] px-3.5 text-[13px]">
                    <div className="flex items-center justify-between py-2 text-[#3C5256]">
                      <span>Deluxe Hotels (5N · MAP)</span>
                      <span className="font-semibold tabular-nums text-[#10282B]">₹16,000</span>
                    </div>
                    <div className="flex items-center justify-between py-2 text-[#3C5256]">
                      <span>Innova Crysta (6 Days)</span>
                      <span className="font-semibold tabular-nums text-[#10282B]">₹18,000</span>
                    </div>
                    <div className="flex items-center justify-between py-2 text-[#3C5256]">
                      <span>Agency Margin &amp; Discount</span>
                      <span className="font-semibold tabular-nums text-[#0B6B6A]">+ ₹4,100</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E6DFD2] bg-[#F7F3EB] px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-bold text-[#10282B]">Total Package</div>
                      <div className="text-[11px] text-[#5B7074]">All taxes &amp; transfers incl.</div>
                    </div>
                    <span className="font-display text-[20px] font-bold tabular-nums text-[#0B6B6A]">
                      ₹38,100
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  to="/features/lead-tracker"
                  className="inline-flex items-center justify-center gap-2 rounded-[11px] bg-[#F2A33A] px-4 py-3 text-[14px] font-bold text-[#10282B] no-underline shadow-[0_8px_20px_-6px_rgba(242,163,58,0.45)] transition hover:bg-[#f5b052]"
                >
                  <LandingIcon slug="chat" size={16} stroke="#10282B" />
                  <span>Send on WhatsApp</span>
                </Link>
                <Link
                  to="/features/pdf-quotes"
                  className="inline-flex items-center justify-center gap-2 rounded-[11px] border border-white/15 bg-[#1E4A4E] px-4 py-3 text-[14px] font-semibold text-white no-underline transition hover:bg-[#275c61] hover:text-white"
                >
                  <LandingIcon slug="pdf-quotes" size={16} stroke="#FFFFFF" />
                  <span>Download A4 PDF</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* WHO IS IT FOR */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 pb-[72px] sm:px-8">
          <h2 className="font-display text-[32px] font-bold leading-[1.15]">Who is it for?</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: 'Tour operators',
                desc: 'Run group and custom tours with a small team.',
              },
              {
                title: 'DMCs',
                desc: 'Handle many destinations, hotels and drivers.',
              },
              {
                title: 'Small travel agencies',
                desc: 'Replace Excel and WhatsApp notes with one system.',
              },
              {
                title: 'Freelance travel agents',
                desc: 'Look professional and reply to clients faster.',
              },
            ].map((card, idx) => (
              <div
                key={card.title}
                className={`flex flex-col gap-1.5 rounded-[14px] bg-[#E3EFEE] p-5 ${
                  idx === 3 ? 'md:col-span-3' : ''
                }`}
              >
                <h3 className="font-display text-[19px] font-bold">{card.title}</h3>
                <p className="text-[16px] leading-[1.5] text-[#3C5256]">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PROBLEM */}
        <section className="bg-[#10282B] px-5 py-[72px] text-white sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <h2 className="font-display max-w-[760px] text-[30px] font-bold leading-[1.15] sm:text-[38px]">
              Today: Excel, WhatsApp and three PDF tools. The result: late quotes and lost leads.
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  title: 'Quotes take an hour',
                  desc: 'Find the hotel rate, add the cab, apply markup, format the Word file into a PDF. From scratch, every time.',
                },
                {
                  title: 'Leads slip away',
                  desc: 'An inquiry arrives on WhatsApp, nobody logs it, two agents call the same number, or the follow-up gets missed.',
                },
                {
                  title: 'Accounts and GST live apart',
                  desc: 'Booking revenue, staff incentive calculations and GST invoices sit in three separate sheets at month end.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col gap-2 rounded-[16px] border border-[#3B6064] bg-[#143236] p-6"
                >
                  <h3 className="font-display text-[20px] font-bold">{item.title}</h3>
                  <p className="text-[16px] leading-[1.55] text-[#C9DADB]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* A DAY WITH TOURIST ITINERARY CRM */}
        <section className="border-y border-[#E6DFD2] bg-white px-5 py-20 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
                A day with Tourist Itinerary CRM
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#3C5256]">
                This is how one customer inquiry moves through the system, from the first message to
                the final invoice.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="flex items-start gap-4 rounded-[16px] border border-[#E6DFD2] bg-[#FBF8F3] p-5 shadow-[0_1px_2px_rgba(16,40,43,0.03)]"
                >
                  <div className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#10282B] text-[20px] font-bold text-white">
                    {step.num}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h3 className="font-display text-[19px] font-bold">{step.title}</h3>
                    <p className="text-[15px] leading-[1.55] text-[#3C5256]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section
          id="features"
          className="mx-auto flex max-w-[1200px] flex-col gap-9 px-5 py-20 sm:px-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[28px] font-bold leading-[1.1] sm:text-[38px] lg:whitespace-nowrap">
              One place for your whole travel workflow
            </h2>
            <Link
              to="/how-it-works"
              className="shrink-0 text-[15px] font-semibold text-[#0B6B6A] no-underline hover:underline"
            >
              View full workflow →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {FEATURE_NAV_ITEMS.map((item) => (
              <div
                key={item.slug}
                className="flex flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-white p-6 shadow-[0_1px_2px_rgba(16,40,43,0.04)] transition hover:border-[#0B6B6A]/50"
              >
                <LandingIcon slug={item.slug} size={28} stroke="#0B6B6A" />
                <h3 className="font-display mt-1 text-[19px] font-bold">{item.title}</h3>
                <p className="text-[15px] leading-[1.55] text-[#3C5256]">{item.shortDesc}</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-[14px] leading-[1.5] text-[#3C5256]">
                  {item.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <Link
                  to={item.to}
                  className="mt-auto pt-3 text-[15px] font-semibold text-[#0B6B6A] no-underline hover:text-[#08504F]"
                >
                  Learn more →
                </Link>
              </div>
            ))}
          </div>

          {/* Interactive CRM Sample Window */}
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-[22px] border border-[#22474b] bg-[#10282B] p-4 shadow-[0_24px_60px_-20px_rgba(16,40,43,0.42)] sm:p-5">
              {/* Browser / App Window Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#FF5F56]/85" />
                  <span className="h-3 w-3 rounded-full bg-[#FFBD2E]/85" />
                  <span className="h-3 w-3 rounded-full bg-[#27C93F]/85" />
                  <span className="ml-2 hidden rounded-md bg-white/5 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#9FC0C3] sm:inline-block">
                    crm.touristitinerary.vercel.app
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[#C9DADB]">
                  <span className="h-2 w-2 rounded-full bg-[#27C93F]" />
                  <span>touristitinerary.vercel.app · Live Workspace Preview</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 text-white lg:flex-row">
                {/* Sidebar Navigation */}
                <div className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:w-[205px] lg:shrink-0 lg:flex-col lg:justify-between lg:overflow-visible lg:pb-0">
                  <div className="flex flex-row gap-1.5 lg:flex-col">
                    {(
                      [
                        { tab: 'Leads' as const, icon: 'lead-tracker' as const, badge: '12' },
                        { tab: 'Itineraries' as const, icon: 'itinerary-builder' as const, badge: '4' },
                        { tab: 'Rates' as const, icon: 'pricing-engine' as const, badge: '₹' },
                        { tab: 'Quotes' as const, icon: 'pdf-quotes' as const, badge: '24+' },
                        { tab: 'Invoices' as const, icon: 'confirmations' as const, badge: 'GST' },
                        { tab: 'Revenue' as const, icon: 'revenue-gst' as const, badge: '↑' },
                      ] as const
                    ).map(({ tab, icon, badge }) => {
                      const isActive = activeTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setActiveTab(tab)}
                          className={`flex shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[14px] transition ${
                            isActive
                              ? 'border-l-[3px] border-[#F2A33A] bg-[#1E4A4E] font-semibold text-white shadow-sm'
                              : 'border-l-[3px] border-transparent text-[#B8CED0] hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <LandingIcon
                              slug={icon}
                              size={17}
                              stroke={isActive ? '#F2A33A' : '#8FB5B8'}
                            />
                            <span>{tab}</span>
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                              isActive
                                ? 'bg-[#10282B]/60 text-[#F2A33A]'
                                : 'bg-white/5 text-[#8FB5B8]'
                            }`}
                          >
                            {badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 hidden border-t border-white/10 pt-3 lg:block">
                    <div className="flex items-center gap-2.5 rounded-[10px] bg-white/5 px-2.5 py-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0B6B6A] text-[11px] font-bold text-white">
                        ST
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-semibold text-white">
                          Your Agency Desk
                        </div>
                        <div className="truncate text-[11px] text-[#8FB5B8]">
                          30-Day Trial · Active
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Workspace Content Canvas */}
                <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-[16px] bg-[#FBF8F3] p-5 text-[#10282B] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:p-6">
                  {activeTab === 'Leads' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            Leads
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            All WhatsApp, call &amp; website inquiries in one pipeline
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b8dcd9] bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0B6B6A]" />
                          Duplicate mobile check active
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,40,43,0.04)]">
                          <div className="flex items-center justify-between text-[12px] font-medium text-[#3C5256]">
                            <span>New leads</span>
                            <span className="rounded bg-[#E3EFEE] px-1.5 py-0.5 text-[11px] font-semibold text-[#0B6B6A]">
                              +4 today
                            </span>
                          </div>
                          <div className="font-display mt-1 text-[28px] font-bold tabular-nums leading-none">
                            12
                          </div>
                        </div>
                        <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,40,43,0.04)]">
                          <div className="flex items-center justify-between text-[12px] font-medium text-[#3C5256]">
                            <span>Quotes sent</span>
                            <span className="rounded bg-[#FFF1D6] px-1.5 py-0.5 text-[11px] font-semibold text-[#8A5A00]">
                              A4 PDF
                            </span>
                          </div>
                          <div className="font-display mt-1 text-[28px] font-bold tabular-nums leading-none">
                            8
                          </div>
                        </div>
                        <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,40,43,0.04)]">
                          <div className="flex items-center justify-between text-[12px] font-medium text-[#3C5256]">
                            <span>Booked</span>
                            <span className="rounded bg-[#E6F4EA] px-1.5 py-0.5 text-[11px] font-semibold text-[#1E6B34]">
                              Confirmed
                            </span>
                          </div>
                          <div className="font-display mt-1 text-[28px] font-bold tabular-nums leading-none">
                            5
                          </div>
                        </div>
                      </div>

                      <div className="overflow-hidden rounded-[12px] border border-[#E6DFD2] bg-white shadow-[0_1px_2px_rgba(16,40,43,0.04)]">
                        <div className="hidden grid-cols-[1.35fr_1.1fr_auto] items-center gap-3 border-b border-[#E6DFD2] bg-[#F7F3EB] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#3C5256] sm:grid">
                          <span>Client</span>
                          <span>Circuit</span>
                          <span className="text-right">Status</span>
                        </div>
                        {[
                          {
                            initials: 'RS',
                            name: 'Rohit S.',
                            phone: '+91 98••• •••21',
                            route: 'Sikkim 5N/6D',
                            status: 'Quoted',
                            bg: '#F2A33A',
                            text: '#10282B',
                          },
                          {
                            initials: 'NK',
                            name: 'Neha K.',
                            phone: '+91 97••• •••08',
                            route: 'Jaipur 3N/4D',
                            status: 'New',
                            bg: '#C9E4E2',
                            text: '#0B4B4A',
                          },
                          {
                            initials: 'IA',
                            name: 'Imran A.',
                            phone: '+91 99••• •••44',
                            route: 'Kerala 6N/7D',
                            status: 'Booked',
                            bg: '#BFE3C0',
                            text: '#14532D',
                          },
                          {
                            initials: 'PM',
                            name: 'Priya M.',
                            phone: '+91 96••• •••73',
                            route: 'Kashmir 5N/6D',
                            status: 'Follow up',
                            bg: '#F5D0D0',
                            text: '#7F1D1D',
                          },
                        ].map((row, idx) => (
                          <div
                            key={row.name}
                            className={`grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 text-[14px] transition hover:bg-[#FBF8F3] sm:grid-cols-[1.35fr_1.1fr_auto] ${
                              idx > 0 ? 'border-t border-[#EFE9DD]' : ''
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E3EFEE] text-[12px] font-bold text-[#0B6B6A]">
                                {row.initials}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-[#10282B]">
                                  {row.name}
                                </div>
                                <div className="text-[11px] text-[#5B7074]">{row.phone}</div>
                              </div>
                            </div>
                            <div className="hidden font-medium text-[#3C5256] sm:block">
                              {row.route}
                            </div>
                            <div className="text-right">
                              <span
                                style={{ backgroundColor: row.bg, color: row.text }}
                                className="inline-block rounded-full px-3 py-1 text-[12px] font-semibold"
                              >
                                {row.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTab === 'Itineraries' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            Saved Itineraries
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            Sikkim 5N/6D · Reusable day-by-day template
                          </div>
                        </div>
                        <span className="rounded-full bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                          MAP · Hotels + Cab
                        </span>
                      </div>
                      <div className="flex flex-col gap-2.5">
                        {[
                          { day: '1', route: 'IXB → Gangtok', text: 'Arrive Bagdogra (IXB), transfer to Gangtok' },
                          { day: '2', route: 'East Sikkim', text: 'Tsomgo Lake & Baba Mandir excursion' },
                          { day: '3', route: 'Gangtok → Pelling', text: 'Transfer to Pelling via Namchi' },
                          { day: '4', route: 'Pelling → Darjeeling', text: 'Pelling Skywalk & Darjeeling transfer' },
                        ].map((d) => (
                          <div
                            key={d.day}
                            className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[#E6DFD2] bg-white p-3 shadow-[0_1px_2px_rgba(16,40,43,0.03)]"
                          >
                            <div className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#10282B] text-[14px] font-bold text-white">
                              D{d.day}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[14px] font-semibold text-[#10282B]">
                                {d.text}
                              </div>
                              <div className="text-[12px] text-[#5B7074]">{d.route}</div>
                            </div>
                            <span className="rounded-[8px] bg-[#E3EFEE] px-2.5 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                              Reuse
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTab === 'Rates' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            Auto Pricing Engine
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            Calculated automatically from your agency rate tables
                          </div>
                        </div>
                        <span className="rounded-full bg-[#FFF1D6] px-3 py-1 text-[12px] font-semibold text-[#8A5A00]">
                          2 Adults · 1 Child
                        </span>
                      </div>

                      <div className="overflow-hidden rounded-[12px] border border-[#E6DFD2] bg-white">
                        {[
                          { label: 'Hotel, Gangtok (2 nights · Deluxe)', val: '₹9,000' },
                          { label: 'Hotel, Pelling (2 nights · Deluxe)', val: '₹7,000' },
                          { label: 'Innova Crysta Cab (6 days)', val: '₹18,000' },
                          { label: 'Subtotal', val: '₹34,000', bold: true },
                          { label: 'Agency Markup (15%)', val: '+ ₹5,100' },
                          { label: 'Client Discount', val: '− ₹1,000' },
                        ].map((row, idx) => (
                          <div
                            key={row.label}
                            className={`flex items-center justify-between px-4 py-2.5 text-[14px] ${
                              idx > 0 ? 'border-t border-[#EFE9DD]' : ''
                            } ${row.bold ? 'bg-[#F7F3EB] font-bold' : ''}`}
                          >
                            <span className="text-[#3C5256]">{row.label}</span>
                            <span className="font-semibold tabular-nums text-[#10282B]">
                              {row.val}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between rounded-[12px] bg-[#10282B] px-4 py-3.5 text-white">
                        <div>
                          <div className="text-[12px] text-[#C9DADB]">Final Package Quote</div>
                          <div className="text-[11px] text-[#8FB5B8]">
                            Markup hidden on client PDF
                          </div>
                        </div>
                        <div className="font-display text-[24px] font-bold tabular-nums text-[#F2A33A]">
                          ₹38,100
                        </div>
                      </div>
                    </>
                  )}

                  {activeTab === 'Quotes' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            24+ Branded A4 PDF Templates
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            Generated in your browser with your agency logo — zero server storage
                          </div>
                        </div>
                        <span className="rounded-full bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                          A4 Print Ready
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {[
                          { label: 'Classic Teal', color: '#0B6B6A', active: true },
                          { label: 'Amber Luxury', color: '#F2A33A', active: false },
                          { label: 'Royal Indigo', color: '#1D4ED8', active: false },
                        ].map((style) => (
                          <div
                            key={style.label}
                            className={`flex flex-col gap-2 rounded-[12px] border bg-white p-3 ${
                              style.active
                                ? 'border-[#0B6B6A] ring-2 ring-[#0B6B6A]/15'
                                : 'border-[#E6DFD2]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                style={{ backgroundColor: style.color }}
                                className="h-3 w-12 rounded-full"
                              />
                              {style.active && (
                                <span className="rounded bg-[#E3EFEE] px-1.5 py-0.5 text-[10px] font-bold text-[#0B6B6A]">
                                  Selected
                                </span>
                              )}
                            </div>
                            <div className="space-y-1.5 py-1">
                              <span className="block h-2 w-4/5 rounded bg-[#E6DFD2]" />
                              <span className="block h-2 w-3/5 rounded bg-[#EFE9DD]" />
                            </div>
                            <span className="text-[13px] font-semibold text-[#10282B]">
                              {style.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        <span className="flex-1 rounded-[10px] bg-[#F2A33A] px-4 py-2.5 text-center text-[13px] font-semibold text-[#10282B]">
                          Share on WhatsApp
                        </span>
                        <span className="flex-1 rounded-[10px] bg-[#10282B] px-4 py-2.5 text-center text-[13px] font-semibold text-white">
                          Download A4 PDF
                        </span>
                      </div>
                    </>
                  )}

                  {activeTab === 'Invoices' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            CGST, SGST &amp; IGST Invoices
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            Invoice #INV-2026-042 · SAC 998552
                          </div>
                        </div>
                        <span className="rounded-full bg-[#E6F4EA] px-3 py-1 text-[12px] font-semibold text-[#1E6B34]">
                          Ready for GSTR-1
                        </span>
                      </div>

                      <div className="overflow-hidden rounded-[12px] border border-[#E6DFD2] bg-white">
                        <div className="flex justify-between px-4 py-3 text-[14px]">
                          <span className="text-[#3C5256]">Package Amount (Taxable)</span>
                          <span className="font-semibold tabular-nums">₹38,100</span>
                        </div>
                        <div className="flex justify-between border-t border-[#EFE9DD] px-4 py-3 text-[14px]">
                          <span className="text-[#3C5256]">CGST (2.5%) + SGST (2.5%)</span>
                          <span className="font-semibold tabular-nums">₹1,905</span>
                        </div>
                        <div className="flex justify-between border-t border-[#E6DFD2] bg-[#F7F3EB] px-4 py-3 text-[16px] font-bold">
                          <span>Invoice Total</span>
                          <span className="tabular-nums text-[#0B6B6A]">₹40,005</span>
                        </div>
                      </div>
                    </>
                  )}

                  {activeTab === 'Revenue' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-[21px] font-bold leading-tight">
                            Monthly Revenue &amp; Staff Incentives
                          </div>
                          <div className="text-[12px] text-[#3C5256]">
                            Turnover tracking &amp; shareable staff commission slips
                          </div>
                        </div>
                        <span className="rounded-full bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                          FY 2026
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-3.5">
                          <div className="text-[12px] text-[#3C5256]">Monthly turnover</div>
                          <div className="font-display mt-1 text-[26px] font-bold tabular-nums">
                            ₹4,82,000
                          </div>
                        </div>
                        <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-3.5">
                          <div className="text-[12px] text-[#3C5256]">Staff incentives</div>
                          <div className="font-display mt-1 text-[26px] font-bold tabular-nums text-[#0B6B6A]">
                            ₹14,460
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[12px] border border-[#E6DFD2] bg-white p-4">
                        <div className="mb-3 text-[12px] font-semibold text-[#3C5256]">
                          6-Month Booking Revenue Trend
                        </div>
                        <div className="grid h-24 grid-cols-6 items-end gap-3">
                          {[
                            { m: 'Jan', h: '45%', active: false },
                            { m: 'Feb', h: '65%', active: false },
                            { m: 'Mar', h: '52%', active: false },
                            { m: 'Apr', h: '84%', active: false },
                            { m: 'May', h: '72%', active: false },
                            { m: 'Jun', h: '100%', active: true },
                          ].map((b) => (
                            <div key={b.m} className="flex h-full flex-col items-center justify-end gap-1.5">
                              <div
                                style={{ height: b.h }}
                                className={`w-full rounded-t-[6px] ${
                                  b.active ? 'bg-[#0B6B6A]' : 'bg-[#9DC9C8]'
                                }`}
                              />
                              <span className="text-[11px] font-medium text-[#3C5256]">{b.m}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="text-center text-[13px] text-[#3C5256]">
              Interactive workspace preview with sample Indian itinerary data.
            </div>
          </div>
        </section>

        {/* HOW IN 4 STEPS */}
        <section id="how" className="bg-[#E3EFEE] px-5 py-20 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
              Up and running in 4 steps
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  num: '1',
                  title: 'Register',
                  desc: 'Agency name, city, mobile and email.',
                },
                {
                  num: '2',
                  title: 'Verify',
                  desc: 'Email and mobile OTP.',
                },
                {
                  num: '3',
                  title: 'Approval',
                  desc: 'We verify and approve your workspace quickly after OTP check.',
                },
                {
                  num: '4',
                  title: 'Upload your logo, send quotes',
                  desc: 'Your first branded quote goes out the same day.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex flex-col gap-2 rounded-[16px] border border-[#cbe0de] bg-white/70 p-6"
                >
                  <div className="font-display text-[44px] font-bold leading-none text-[#0B6B6A]">
                    {step.num}
                  </div>
                  <h3 className="font-display mt-1 text-[20px] font-bold">{step.title}</h3>
                  <p className="text-[15px] leading-[1.55] text-[#3C5256]">{step.desc}</p>
                </div>
              ))}
            </div>
            <div>
              <Link
                to="/how-it-works"
                className="inline-block rounded-[12px] bg-[#10282B] px-6 py-3.5 font-semibold text-white no-underline transition hover:bg-[#1E4A4E] hover:text-white"
              >
                See the full walkthrough →
              </Link>
            </div>
          </div>
        </section>

        {/* MADE FOR EVERY PART OF INDIA — REAL PHOTOGRAPHY */}
        <section className="bg-[#10282B] px-5 py-20 text-white sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
            <div className="flex max-w-[760px] flex-col gap-2.5">
              <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
                Made for every part of India
              </h2>
              <p className="text-[18px] leading-[1.55] text-[#C9DADB]">
                Whichever region you sell, you can add its destinations, hotels and rates. Open any
                circuit guide below.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {REGION_PILLS.map((pill) => (
                <Link
                  key={pill.label}
                  to={pill.to}
                  className="rounded-full border border-[#3B6064] px-[18px] py-2 text-[15px] text-white no-underline transition hover:border-[#F2A33A] hover:bg-[#1E4A4E] hover:text-white"
                >
                  {pill.label}
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {INDIA_CIRCUIT_CARDS.map((circuit) => (
                <Link
                  key={circuit.title}
                  to={circuit.to}
                  className="group flex flex-col overflow-hidden rounded-[16px] border border-[#2b5458] bg-[#1E4A4E] text-white no-underline transition hover:border-[#F2A33A]/70 hover:text-white"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#153538]">
                    <img
                      src={circuit.image}
                      alt={circuit.alt}
                      width={480}
                      height={300}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10282B]/70 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 rounded-md bg-[#10282B]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#F2A33A] backdrop-blur-sm">
                      {circuit.season}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 px-[18px] py-4">
                    <h3 className="font-display text-[19px] font-bold">{circuit.title}</h3>
                    <p className="text-[14px] leading-[1.5] text-[#C9DADB]">{circuit.desc}</p>
                  </div>
                </Link>
              ))}
            </div>

            <p className="text-[15px] text-[#C9DADB]">
              Covers 124+ Indian places across hills, beaches, heritage circuits, and islands.
            </p>
          </div>
        </section>

        {/* SECURITY: YOUR DATA STAYS YOURS */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 py-20 sm:px-8">
          <div className="flex max-w-[760px] flex-col gap-2.5">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
              Your data stays yours
            </h2>
            <p className="text-[18px] leading-[1.55] text-[#3C5256]">
              We know your customer list is your business. This is how we protect it.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[
              {
                icon: 'cloud' as const,
                title: 'Stored in your Google Drive',
                desc: 'Connect your company Google Drive folder so you stay in control of your client records.',
              },
              {
                icon: 'browser' as const,
                title: 'Quotes made in your browser',
                desc: 'PDF quotes are created on your device and are not stored on our server.',
              },
              {
                icon: 'shield' as const,
                title: 'OTP and approval',
                desc: 'Every account is verified with email and mobile OTP, and approved before it opens.',
              },
              {
                icon: 'export' as const,
                title: 'Export any time',
                desc: 'Download your data to Excel or CSV whenever you want.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-white p-6 shadow-[0_1px_2px_rgba(16,40,43,0.03)]"
              >
                <LandingIcon slug={card.icon} size={28} stroke="#0B6B6A" />
                <h3 className="font-display text-[20px] font-bold">{card.title}</h3>
                <p className="text-[16px] leading-[1.55] text-[#3C5256]">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* COMPARISON */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 pb-20 sm:px-8">
          <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
            Why is it better than Excel and WhatsApp?
          </h2>
          <div className="overflow-x-auto rounded-[14px] border border-[#E6DFD2] shadow-[0_1px_3px_rgba(16,40,43,0.04)]">
            <table className="w-full min-w-[640px] border-collapse bg-white text-[16px]">
              <thead>
                <tr className="bg-[#10282B] text-left text-white">
                  <th className="px-4 py-3.5">&nbsp;</th>
                  <th className="px-4 py-3.5">Excel + WhatsApp</th>
                  <th className="px-4 py-3.5">touristitinerary.vercel.app CRM</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Quote time', 'Manual, every time', 'Template + auto price'],
                  ['Lead follow-up', 'Depends on memory', 'Status + reminders'],
                  ['Branded PDF', 'A separate tool', '24+ styles with your logo'],
                  ['GST and incentives', 'A separate sheet', 'Built in'],
                  ['Data ownership', 'Scattered', 'In your own Google Drive'],
                ].map(([label, oldWay, newWay], idx, arr) => (
                  <tr
                    key={label}
                    className={idx < arr.length - 1 ? 'border-b border-[#E6DFD2]' : ''}
                  >
                    <td className="px-4 py-3.5 font-semibold">{label}</td>
                    <td className="px-4 py-3.5 text-[#3C5256]">{oldWay}</td>
                    <td className="px-4 py-3.5 font-semibold text-[#0B6B6A]">{newWay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* BUILT-IN GUARANTEES */}
        <section className="border-y border-[#E6DFD2] bg-white px-5 py-16 sm:px-8">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                tag: 'Speed',
                title: 'Quote in under 2 minutes',
                body: 'Pick any saved circuit like Sikkim 5N/6D, adjust hotel category and cab days, and export a ready-to-send quote.',
              },
              {
                tag: 'Accounting',
                title: 'GST & staff incentives included',
                body: 'Track monthly and yearly turnover, generate CGST/SGST/IGST tax invoices, and issue clean commission slips.',
              },
              {
                tag: 'Privacy',
                title: 'Zero server PDF retention',
                body: 'A4 PDF quotes render directly inside your browser with your own agency logo and contact footer.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-2.5 rounded-[16px] border border-[#E6DFD2] bg-[#FBF8F3] p-6"
              >
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#0B6B6A]">
                  {item.tag}
                </span>
                <h3 className="font-display text-[19px] font-bold text-[#10282B]">{item.title}</h3>
                <p className="text-[15px] leading-[1.55] text-[#3C5256]">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PRICING */}
        <section
          id="pricing"
          className="mx-auto flex max-w-[1200px] flex-col gap-9 px-5 py-20 sm:px-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#0B6B6A]">
                Transparent pricing
              </span>
              <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
                Simple pricing. Try before you pay.
              </h2>
            </div>
            <p className="max-w-[380px] text-[15px] leading-[1.55] text-[#3C5256]">
              Start with 30 days of full CRM access for ₹0. Upgrade to Monthly or Yearly only when
              your team is ready.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {/* Free trial */}
            <div className="flex flex-col rounded-[22px] border border-[#E6DFD2] bg-white p-7 shadow-[0_2px_10px_-4px_rgba(16,40,43,0.06)] transition hover:border-[#0B6B6A]/40">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#E3EFEE] px-3 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                  30-Day Trial
                </span>
                <span className="text-[12px] font-medium text-[#5B7074]">No card needed</span>
              </div>

              <h3 className="font-display mt-4 text-[22px] font-bold text-[#10282B]">Free trial</h3>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-bold tabular-nums leading-none text-[#10282B]">
                  ₹0
                </span>
                <span className="text-[15px] font-medium text-[#5B7074]">/ 30 days</span>
              </div>
              <p className="mt-2 text-[15px] text-[#3C5256]">30 days, all features unlocked.</p>

              <ul className="my-6 flex-1 space-y-3 border-t border-[#EFE9DD] pt-5 text-[14px] text-[#3C5256]">
                {[
                  'Full CRM workspace & lead tracker',
                  '24+ branded A4 PDF templates',
                  'Auto pricing & saved itineraries',
                  'OTP verified · zero auto-charge',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <LandingIcon slug="check" size={18} stroke="#0B6B6A" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <CrmActionLink
                to="/login?tab=register"
                className="mt-auto rounded-[12px] border-2 border-[#10282B] px-5 py-3.5 text-center text-[15px] font-semibold text-[#10282B] no-underline transition hover:bg-[#10282B] hover:text-white"
              >
                Start free trial
              </CrmActionLink>
            </div>

            {/* Monthly */}
            <div className="flex flex-col rounded-[22px] border border-[#E6DFD2] bg-white p-7 shadow-[0_2px_10px_-4px_rgba(16,40,43,0.06)] transition hover:border-[#0B6B6A]/40">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#F7F3EB] px-3 py-1 text-[12px] font-semibold text-[#3C5256]">
                  Flexible Monthly
                </span>
                <span className="text-[12px] font-medium text-[#5B7074]">Cancel anytime</span>
              </div>

              <h3 className="font-display mt-4 text-[22px] font-bold text-[#10282B]">Monthly</h3>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-bold tabular-nums leading-none text-[#10282B]">
                  ₹2,000
                </span>
                <span className="text-[15px] font-medium text-[#5B7074]">/month</span>
              </div>
              <p className="mt-2 text-[15px] text-[#3C5256]">
                Pay month-to-month after your trial.
              </p>

              <ul className="my-6 flex-1 space-y-3 border-t border-[#EFE9DD] pt-5 text-[14px] text-[#3C5256]">
                {[
                  'Unlimited itineraries & PDF quotes',
                  'Your agency logo on every page',
                  'Staff logins & role permissions',
                  'Google Drive link & Excel export',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <LandingIcon slug="check" size={18} stroke="#0B6B6A" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/contact?plan=monthly"
                className="mt-auto rounded-[12px] border-2 border-[#0B6B6A] bg-[#E3EFEE] px-5 py-3.5 text-center text-[15px] font-semibold text-[#0B6B6A] no-underline transition hover:bg-[#0B6B6A] hover:text-white"
              >
                Choose monthly
              </Link>
            </div>

            {/* Yearly (Featured) */}
            <div className="relative flex flex-col rounded-[22px] border border-[#22474b] bg-[#10282B] p-7 text-white shadow-[0_24px_50px_-18px_rgba(16,40,43,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#F2A33A]/40 bg-[#F2A33A]/15 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.05em] text-[#F2A33A]">
                  Best value
                </span>
                <span className="rounded-full bg-[#1E4A4E] px-3 py-1 text-[12px] font-semibold text-[#C9DADB]">
                  Save ₹18,000/yr
                </span>
              </div>

              <h3 className="font-display mt-4 text-[22px] font-bold text-white">Yearly</h3>
              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="font-display text-[44px] font-bold tabular-nums leading-none text-white">
                  ₹6,000
                </span>
                <span className="text-[15px] font-medium text-[#C9DADB]">/year</span>
                <span className="ml-auto text-[14px] text-[#8FB5B8] line-through">₹24,000</span>
              </div>
              <p className="mt-2 text-[15px] text-[#C9DADB]">
                Just ₹500 a month. Starts after your free trial.
              </p>

              <ul className="my-6 flex-1 space-y-3 border-t border-white/10 pt-5 text-[14px] text-[#DCE8E9]">
                {[
                  'Everything in Monthly for 12 full months',
                  'CGST, SGST & IGST tax invoices',
                  'Staff commission & incentive slips',
                  'Priority onboarding & email support',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <LandingIcon slug="check" size={18} stroke="#F2A33A" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/contact?plan=yearly"
                className="mt-auto rounded-[12px] bg-[#F2A33A] px-5 py-3.5 text-center text-[15px] font-bold text-[#10282B] no-underline shadow-[0_10px_25px_-6px_rgba(242,163,58,0.45)] transition hover:bg-[#f5b052]"
              >
                Get yearly plan
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E6DFD2] bg-white px-5 py-3.5 text-[14px] text-[#3C5256]">
            <span>
              Every plan includes your <strong>30-day free trial</strong>, custom agency logo, and
              full Excel/CSV data export.
            </span>
            <Link to="/contact" className="font-semibold text-[#0B6B6A] no-underline hover:underline">
              Questions? Contact us →
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="mx-auto flex max-w-[860px] flex-col gap-3 px-5 pb-[72px] sm:px-8"
        >
          <h2 className="font-display mb-2 text-[32px] font-bold sm:text-[36px]">
            Frequently asked questions
          </h2>
          {LANDING_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="border-t border-[#D9D2C5] pt-4 pb-2">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                >
                  <h3 className="font-display text-[19px] font-bold text-[#10282B]">{item.q}</h3>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#0B6B6A] transition ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-[16px] leading-[1.6] text-[#3C5256]">{item.a}</p>
                )}
              </div>
            );
          })}
        </section>

        {/* FOUNDER CALLOUT WITH REAL PHOTO */}
        <section className="mx-auto max-w-[1200px] px-5 pb-[72px] sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-[#cbe0de] bg-[#E3EFEE] p-7 sm:p-8">
            <div className="flex flex-[1_1_460px] items-center gap-5">
              <img
                src="/images/founder-tafazzul-aman.jpg"
                alt="Tafazzul Aman — Founder of touristitinerary.vercel.app"
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white object-cover object-top shadow-sm sm:h-24 sm:w-24"
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#0B6B6A]">
                  Meet the Founder · Tafazzul Aman
                </span>
                <h2 className="font-display text-[22px] font-bold sm:text-[26px]">
                  Built by a founder who wants travel agencies to win
                </h2>
                <p className="text-[16px] leading-[1.55] text-[#3C5256]">
                  Read why touristitinerary.vercel.app exists and how we keep pricing fair for every agency.
                </p>
              </div>
            </div>
            <Link
              to="/founder"
              className="rounded-[12px] bg-[#10282B] px-6 py-3.5 font-semibold text-white no-underline transition hover:bg-[#1E4A4E] hover:text-white"
            >
              Meet the founder
            </Link>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-[#0B6B6A] px-5 py-[72px] text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[40px]">
              Send your first branded quote today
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
