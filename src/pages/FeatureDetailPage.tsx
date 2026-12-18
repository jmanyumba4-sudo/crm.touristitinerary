import React, { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { FEATURE_PAGES } from '../landing/featuresCatalog';
import { FEATURE_NAV_ITEMS, type FeatureSlug } from '../landing/landingNavigation';
import { setPageSeoMeta } from '../landing/seoMeta';

const FeatureMockFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-col gap-3 rounded-[20px] bg-[#10282B] p-[14px]">
      <div className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#3B6064]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3B6064]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3B6064]" />
      </div>
      <div className="flex flex-col gap-3 rounded-[14px] bg-[#FBF8F3] p-[18px] text-[#10282B]">
        {children}
      </div>
    </div>
    <div className="text-center text-[13px] text-[#3C5256]">Illustration with sample data.</div>
  </div>
);

const FeatureMockContent: React.FC<{ slug: FeatureSlug }> = ({ slug }) => {
  switch (slug) {
    case 'lead-tracker':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Add a new lead</div>
          <div className="flex flex-wrap gap-2.5">
            <div className="flex-[1_1_160px] rounded-[10px] border border-[#D9D2C5] bg-white px-3 py-2.5 text-[15px] text-[#3C5256]">
              Rohit Sharma
            </div>
            <div className="flex-[1_1_160px] rounded-[10px] border-2 border-[#F2C46D] bg-white px-3 py-2.5 text-[15px]">
              98xxxxxx21
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-[10px] border border-[#F2C46D] bg-[#FFF1D6] px-3 py-2.5 text-[14px]">
            <LandingIcon slug="alert" size={20} stroke="#8A5A00" />
            <span>This mobile number is already in your list: Rohit S.</span>
          </div>
          <div>
            {[
              { name: 'Rohit S.', route: 'Sikkim 5N/6D', status: 'Quoted', bg: '#F2A33A' },
              { name: 'Neha K.', route: 'Jaipur 3N/4D', status: 'New', bg: '#C9E4E2' },
              { name: 'Imran A.', route: 'Kerala 6N/7D', status: 'Booked', bg: '#BFE3C0' },
              { name: 'Priya M.', route: 'Kashmir 5N/6D', status: 'Follow up', bg: '#F5D0D0' },
            ].map((row) => (
              <div
                key={row.name}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFD2] py-3 text-[15px]"
              >
                <span className="font-semibold">{row.name}</span>
                <span className="text-[#3C5256]">{row.route}</span>
                <span
                  style={{ backgroundColor: row.bg }}
                  className="whitespace-nowrap rounded-[8px] px-2.5 py-0.5 text-[13px] font-semibold"
                >
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </FeatureMockFrame>
      );

    case 'itinerary-builder':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Sikkim 5N/6D</div>
          {[
            { day: 1, title: 'Arrive Bagdogra, drive to Gangtok' },
            { day: 2, title: 'Tsomgo Lake and Baba Mandir' },
            { day: 3, title: 'Gangtok to Pelling' },
            { day: 4, title: 'Pelling sightseeing' },
          ].map((item) => (
            <div
              key={item.day}
              className="flex items-center gap-3 rounded-[12px] border border-[#E6DFD2] bg-white p-3"
            >
              <div className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#10282B] font-bold text-white">
                {item.day}
              </div>
              <div className="min-w-0 flex-1 text-[15px] font-semibold">{item.title}</div>
              <span className="whitespace-nowrap rounded-[8px] bg-[#E3EFEE] px-2.5 py-0.5 text-[13px] font-semibold">
                Edit
              </span>
            </div>
          ))}
          <div className="rounded-[12px] border-2 border-dashed border-[#9DB8B8] p-3 text-center text-[15px] text-[#3C5256]">
            + Add a day
          </div>
        </FeatureMockFrame>
      );

    case 'pricing-engine':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Price for this trip</div>
          {[
            { label: 'Hotel, Gangtok (2 nights)', val: '₹9,000', bold: false },
            { label: 'Hotel, Pelling (2 nights)', val: '₹7,000', bold: false },
            { label: 'Cab (6 days)', val: '₹18,000', bold: false },
            { label: 'Subtotal', val: '₹34,000', bold: true },
            { label: 'Markup 15%', val: '+ ₹5,100', bold: false },
            { label: 'Discount', val: '− ₹1,000', bold: false },
          ].map((line) => (
            <div
              key={line.label}
              className={`flex justify-between gap-2.5 border-t border-[#E6DFD2] py-[11px] text-[15px] ${
                line.bold ? 'font-bold' : ''
              }`}
            >
              <span>{line.label}</span>
              <span>{line.val}</span>
            </div>
          ))}
          <div className="font-display flex justify-between rounded-[12px] bg-[#10282B] px-4 py-3.5 text-[22px] font-bold text-white">
            <span>Total</span>
            <span>₹38,100</span>
          </div>
        </FeatureMockFrame>
      );

    case 'pdf-quotes':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Choose a style</div>
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex aspect-[3/4] flex-[0_0_210px] flex-col gap-2 rounded-[6px] border border-[#D9D2C5] bg-white p-3.5">
              <div className="flex items-center justify-between">
                <span className="rounded-[6px] bg-[#E3EFEE] px-2 py-1 text-[11px] font-semibold">
                  Your logo
                </span>
                <span className="text-[11px] text-[#3C5256]">Quote</span>
              </div>
              <div className="font-display text-[15px] font-bold">Sikkim 5N/6D</div>
              <span className="block h-2.5 w-[90%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[75%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[85%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[60%] rounded-[6px] bg-[#E6DFD2]" />
              <div className="mt-auto flex justify-between rounded-[6px] bg-[#10282B] p-2 text-[12px] font-semibold text-white">
                <span>Total</span>
                <span>₹38,100</span>
              </div>
            </div>

            <div className="flex flex-[1_1_240px] gap-2.5">
              {[
                { label: 'Style 1', color: '#0B6B6A' },
                { label: 'Style 2', color: '#F2A33A' },
                { label: 'Style 3', color: '#1D4ED8' },
              ].map((st) => (
                <div key={st.label} className="flex flex-[1_1_90px] flex-col items-center gap-1.5">
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[6px] border border-[#D9D2C5] bg-white">
                    <div style={{ backgroundColor: st.color }} className="h-[28%]" />
                    <div className="flex flex-col gap-1.5 p-2">
                      <span className="block h-2.5 w-[80%] rounded-[6px] bg-[#E6DFD2]" />
                      <span className="block h-2.5 w-[60%] rounded-[6px] bg-[#E6DFD2]" />
                      <span className="block h-2.5 w-[70%] rounded-[6px] bg-[#E6DFD2]" />
                    </div>
                  </div>
                  <span className="text-[12px] text-[#3C5256]">{st.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <span className="flex-[1_1_150px] rounded-[10px] bg-[#F2A33A] p-[11px] text-center text-[15px] font-semibold">
              Share on WhatsApp
            </span>
            <span className="flex-[1_1_150px] rounded-[10px] bg-[#10282B] p-[11px] text-center text-[15px] font-semibold text-white">
              Download PDF
            </span>
          </div>
        </FeatureMockFrame>
      );

    case 'revenue-gst':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Revenue by month</div>
          <svg
            viewBox="0 0 340 150"
            role="img"
            aria-label="Monthly revenue bars, sample"
            className="block h-auto w-full"
          >
            <line x1="10" y1="120" x2="330" y2="120" stroke="#D9D2C5" />
            {[
              { x: 20, y: 80, h: 40, label: 'Jan', fill: '#9DC9C8' },
              { x: 72, y: 58, h: 62, label: 'Feb', fill: '#9DC9C8' },
              { x: 124, y: 72, h: 48, label: 'Mar', fill: '#9DC9C8' },
              { x: 176, y: 40, h: 80, label: 'Apr', fill: '#9DC9C8' },
              { x: 228, y: 50, h: 70, label: 'May', fill: '#9DC9C8' },
              { x: 280, y: 24, h: 96, label: 'Jun', fill: '#0B6B6A' },
            ].map((bar) => (
              <g key={bar.label}>
                <rect x={bar.x} y={bar.y} width="34" height={bar.h} rx="5" fill={bar.fill} />
                <text
                  x={bar.x + 17}
                  y="140"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#3C5256"
                >
                  {bar.label}
                </text>
              </g>
            ))}
          </svg>
          <div className="flex flex-wrap gap-3">
            <div className="flex-[1_1_200px] rounded-[12px] border border-[#E6DFD2] bg-white p-3">
              <div className="mb-1 text-[15px] font-semibold">Tax invoice</div>
              {['Package amount', 'CGST', 'SGST', 'IGST (other state)'].map((lbl) => (
                <div
                  key={lbl}
                  className="flex items-center justify-between gap-2.5 border-t border-[#E6DFD2] py-2 text-[14px]"
                >
                  <span>{lbl}</span>
                  <span className="block h-2.5 w-[70px] rounded-[6px] bg-[#E6DFD2]" />
                </div>
              ))}
            </div>
            <div className="flex flex-[1_1_160px] flex-col gap-2 rounded-[12px] border border-[#E6DFD2] bg-white p-3">
              <div className="text-[15px] font-semibold">Staff incentive slip</div>
              <span className="block h-2.5 w-[60%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[80%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[50%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="w-fit whitespace-nowrap rounded-[8px] bg-[#E3EFEE] px-2.5 py-0.5 text-[13px] font-semibold">
                Share slip
              </span>
            </div>
          </div>
        </FeatureMockFrame>
      );

    case 'confirmations':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Booking: Rohit S.</div>
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-[1_1_220px] flex-col gap-1.5 rounded-[12px] border border-[#E6DFD2] bg-white p-3.5 text-[15px]">
              <div className="flex items-center gap-2 font-bold">
                <LandingIcon slug="destinations" size={22} stroke="#0B6B6A" />
                Hotel confirmation
              </div>
              {[
                ['Guest', 'Rohit S.'],
                ['Check-in', '12 Mar'],
                ['Check-out', '14 Mar'],
                ['Rooms', '2'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span className="text-[#3C5256]">{k}</span>
                  <span className="text-right font-semibold">{v}</span>
                </div>
              ))}
              <div className="mt-1.5">
                <span className="whitespace-nowrap rounded-[8px] bg-[#BFE3C0] px-2.5 py-0.5 text-[13px] font-semibold">
                  Sent
                </span>
              </div>
            </div>

            <div className="flex flex-[1_1_220px] flex-col gap-1.5 rounded-[12px] border border-[#E6DFD2] bg-white p-3.5 text-[15px]">
              <div className="flex items-center gap-2 font-bold">
                <LandingIcon slug="user" size={22} stroke="#0B6B6A" />
                Driver confirmation
              </div>
              {[
                ['Pickup', 'Bagdogra Airport'],
                ['Date', '12 Mar, 10:30'],
                ['Vehicle', 'SUV'],
                ['Driver', 'Assigned Driver'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span className="text-[#3C5256]">{k}</span>
                  <span className="text-right font-semibold">{v}</span>
                </div>
              ))}
              <div className="mt-1.5">
                <span className="whitespace-nowrap rounded-[8px] bg-[#BFE3C0] px-2.5 py-0.5 text-[13px] font-semibold">
                  Sent
                </span>
              </div>
            </div>
          </div>
        </FeatureMockFrame>
      );

    case 'destinations':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Destinations</div>
          {[
            { city: 'Gangtok', state: 'Sikkim' },
            { city: 'Jaipur', state: 'Rajasthan' },
            { city: 'Munnar', state: 'Kerala' },
          ].map((d) => (
            <div
              key={d.city}
              className="flex flex-col gap-2 rounded-[12px] border border-[#E6DFD2] bg-white p-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="text-[16px] font-bold">{d.city}</div>
                <span className="text-[13px] text-[#3C5256]">{d.state}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Hotels', 'Sightseeing', 'Cab routes'].map((tag) => (
                  <span
                    key={tag}
                    className="whitespace-nowrap rounded-[8px] bg-[#E3EFEE] px-2.5 py-0.5 text-[13px] font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="rounded-[12px] border-2 border-dashed border-[#9DB8B8] p-3 text-center text-[15px] text-[#3C5256]">
            + Add a destination
          </div>
        </FeatureMockFrame>
      );

    case 'branding-staff':
      return (
        <FeatureMockFrame>
          <div className="font-display text-[20px] font-bold">Agency settings</div>
          <div className="flex flex-wrap gap-3.5">
            <div className="flex aspect-square flex-[0_0_140px] flex-col items-center justify-center gap-1.5 rounded-[12px] border-2 border-dashed border-[#9DB8B8] p-4 text-center text-[14px] text-[#3C5256]">
              <LandingIcon slug="export" size={24} stroke="#0B6B6A" />
              Upload your logo
            </div>
            <div className="flex flex-[1_1_200px] flex-col gap-2">
              <div className="font-semibold">Your agency name</div>
              <span className="block h-2.5 w-[80%] rounded-[6px] bg-[#E6DFD2]" />
              <span className="block h-2.5 w-[60%] rounded-[6px] bg-[#E6DFD2]" />
            </div>
          </div>
          <div className="mt-1 font-bold">Staff and access</div>
          <div>
            {[
              { name: 'Aman', role: 'Admin', scope: 'Full access' },
              { name: 'Sana', role: 'Sales', scope: 'Leads, quotes' },
              { name: 'Ravi', role: 'Accounts', scope: 'Invoices' },
            ].map((staff) => (
              <div
                key={staff.name}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFD2] py-3 text-[15px]"
              >
                <span className="font-semibold">{staff.name}</span>
                <span className="text-[#3C5256]">{staff.role}</span>
                <span className="flex items-center gap-2 text-[13px] text-[#3C5256]">
                  {staff.scope}
                  <span className="inline-flex h-[22px] w-[38px] items-center justify-end rounded-[12px] bg-[#0B6B6A] px-[3px]">
                    <span className="h-4 w-4 rounded-full bg-white" />
                  </span>
                </span>
              </div>
            ))}
          </div>
        </FeatureMockFrame>
      );
  }
};

export const FeatureDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const feature = slug && slug in FEATURE_PAGES ? FEATURE_PAGES[slug as FeatureSlug] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (feature) {
      setPageSeoMeta({
        title: feature.pageTitle,
        description: `${feature.headline} ${feature.subheadline}`,
        keywords: `${feature.label}, touristitinerary.vercel.app, travel agency CRM India`,
      });
    }
  }, [feature]);

  if (!feature) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Breadcrumb & Hero */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 pb-[72px] pt-6 sm:px-8">
          <div className="flex flex-wrap gap-2 text-[14px] text-[#3C5256]">
            <Link to="/" className="text-[#3C5256] no-underline hover:text-[#0B6B6A]">
              Home
            </Link>
            <span>/</span>
            <Link to="/#features" className="text-[#3C5256] no-underline hover:text-[#0B6B6A]">
              Features
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#10282B]">{feature.label}</span>
          </div>

          <div className="flex flex-wrap items-center gap-12">
            <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-[#E3EFEE]">
                  <LandingIcon slug={feature.slug} size={30} stroke="#0B6B6A" />
                </span>
                <span className="text-[14px] font-semibold uppercase tracking-[0.06em] text-[#0B6B6A]">
                  {feature.label}
                </span>
              </div>
              <h1 className="font-display text-[38px] font-bold leading-[1.05] sm:text-[52px]">
                {feature.headline}
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#3C5256] sm:text-[20px]">
                {feature.subheadline}
              </p>
              <div className="flex flex-wrap gap-3">
                <CrmActionLink
                  to="/login?tab=register"
                  className="rounded-[12px] bg-[#0B6B6A] px-[26px] py-[15px] text-[17px] font-semibold text-white no-underline transition hover:bg-[#08504F] hover:text-white"
                >
                  Start 30-day free trial
                </CrmActionLink>
                <Link
                  to="/how-it-works"
                  className="rounded-[12px] border-2 border-[#10282B] px-6 py-[13px] text-[17px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
                >
                  See how it works
                </Link>
              </div>
              <div className="text-[14px] text-[#3C5256]">
                No card needed. ₹6,000 a year after the trial.
              </div>
            </div>

            <div className="min-w-0 flex-[1_1_460px]">
              <FeatureMockContent slug={feature.slug} />
            </div>
          </div>
        </section>

        {/* Without it / With Super Travel CRM */}
        <section className="mx-auto flex max-w-[1200px] flex-wrap gap-5 px-5 pb-20 sm:px-8">
          <div className="flex flex-[1_1_380px] flex-col gap-2.5 rounded-[20px] bg-[#F1EADD] p-8">
            <div className="text-[14px] font-semibold uppercase tracking-[0.06em] text-[#6B5B3E]">
              Without it
            </div>
            <h2 className="font-display text-[26px] font-bold leading-[1.2]">The problem</h2>
            <p className="text-[18px] leading-[1.6] text-[#3C5256]">{feature.problem}</p>
          </div>
          <div className="flex flex-[1_1_380px] flex-col gap-2.5 rounded-[20px] bg-[#10282B] p-8 text-white">
            <div className="text-[14px] font-semibold uppercase tracking-[0.06em] text-[#F2A33A]">
              With touristitinerary.vercel.app
            </div>
            <h2 className="font-display text-[26px] font-bold leading-[1.2]">The fix</h2>
            <p className="text-[18px] leading-[1.6] text-[#C9DADB]">{feature.fix}</p>
          </div>
        </section>

        {/* How it works (4 steps) */}
        <section className="bg-[#E3EFEE] px-5 py-20 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[38px]">
              How it works
            </h2>
            <div className="flex flex-wrap gap-5">
              {feature.steps.map((step, idx) => (
                <div
                  key={step.title}
                  className="flex flex-[1_1_240px] flex-col gap-2 rounded-[16px] bg-white p-6"
                >
                  <div className="font-display text-[40px] font-bold text-[#0B6B6A]">
                    {idx + 1}
                  </div>
                  <h3 className="font-display text-[20px] font-bold">{step.title}</h3>
                  <p className="text-[16px] leading-[1.55] text-[#3C5256]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What you get */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-20 sm:px-8">
          <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[38px]">
            What you get
          </h2>
          <div className="flex flex-wrap gap-5">
            {feature.benefits.map((b) => (
              <div
                key={b.title}
                className="flex flex-[1_1_250px] flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-white p-6"
              >
                <LandingIcon slug="check" size={28} stroke="#0B6B6A" />
                <h3 className="font-display text-[20px] font-bold">{b.title}</h3>
                <p className="text-[16px] leading-[1.55] text-[#3C5256]">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Questions about this feature */}
        <section className="mx-auto flex max-w-[860px] flex-col gap-5 px-5 pb-[72px] sm:px-8">
          <h2 className="font-display text-[30px] font-bold sm:text-[34px]">
            Questions about this feature
          </h2>
          {feature.faqs.map((faq) => (
            <div key={faq.q} className="border-t border-[#D9D2C5] pt-4">
              <h3 className="font-display text-[19px] font-bold">{faq.q}</h3>
              <p className="mt-1.5 text-[17px] leading-[1.6] text-[#3C5256]">{faq.a}</p>
            </div>
          ))}
        </section>

        {/* More features */}
        <section className="border-t border-[#E6DFD2] bg-white px-5 py-[72px] sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
            <h2 className="font-display text-[30px] font-bold sm:text-[34px]">More features</h2>
            <div className="flex flex-wrap gap-5">
              {feature.moreFeatures.map((mSlug) => {
                const navItem = FEATURE_NAV_ITEMS.find((i) => i.slug === mSlug);
                const spec = FEATURE_PAGES[mSlug];
                if (!navItem || !spec) return null;
                return (
                  <Link
                    key={mSlug}
                    to={navItem.to}
                    className="flex flex-[1_1_300px] flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-[#FBF8F3] p-6 text-[#10282B] no-underline transition hover:border-[#0B6B6A] hover:text-[#10282B]"
                  >
                    <LandingIcon slug={mSlug} size={28} stroke="#0B6B6A" />
                    <h3 className="font-display text-[20px] font-bold">{spec.label}</h3>
                    <p className="text-[16px] leading-[1.55] text-[#3C5256]">{spec.headline}</p>
                    <span className="font-semibold text-[#0B6B6A]">Learn more →</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#0B6B6A] px-5 py-[72px] text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5">
            <h2 className="font-display text-[32px] font-bold leading-[1.1] sm:text-[38px]">
              Try it free for 30 days
            </h2>
            <p className="text-[18px] opacity-95">
              No card needed. Send your first branded quote today.
            </p>
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-white px-8 py-4 text-[17px] font-semibold text-[#10282B] no-underline transition hover:bg-[#FBF8F3]"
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
