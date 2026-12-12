import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileText,
  Globe2,
  HardDrive,
  Laptop,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  DESTINATIONS_CATALOG,
  LANDING_FAQS,
  LANDING_REGION_TABS,
  type LandingRegionId,
} from '../landing/destinationsCatalog';
import { PLACE_GUIDES } from '../landing/placeGuidesCatalog';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { buildLandingJsonLd } from '../landing/seoSchema';
import { setPageSeoMeta } from '../landing/seoMeta';

export const LandingPage: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<LandingRegionId>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    setPageSeoMeta({
      title:
        'Super Tourist Place — Travel Agency CRM India | Tour Quotation & Package Software',
      description:
        'Best CRM for Indian travel agencies & tour operators with a 1-Month Free Trial (Full Access), then ₹2,000/month or ₹6,000/year only. Automate tour package pricing, craft customizable day-wise itineraries, manage leads, and download branded A4 PDF quotes with your company logo across 124+ Indian destinations.',
      keywords:
        'travel agency CRM India, best CRM for travel agency, tour quotation software India, travel CRM 1 month free trial, ₹6000 yearly travel CRM, travel agent CRM software, B2B travel CRM, travel itinerary PDF generator, Sikkim Darjeeling Kashmir Himachal Kerala tour package software, Super Travel Agency CRM, Super Tourist Place',
    });
  }, []);

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'super-tourist-place-jsonld';
    script.text = JSON.stringify(buildLandingJsonLd());
    document.head.appendChild(script);
    return () => {
      const existing = document.getElementById('super-tourist-place-jsonld');
      if (existing) existing.remove();
    };
  }, []);

  const filteredCircuits = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return DESTINATIONS_CATALOG.filter((circuit) => circuit.slug !== 'andaman-lakshadweep').filter(
      (circuit) => {
        const regionMatch = selectedRegion === 'All' || circuit.region === selectedRegion;
        if (!regionMatch) return false;
        if (!q) return true;
        return (
          circuit.name.toLowerCase().includes(q) ||
          circuit.stateOrArea.toLowerCase().includes(q) ||
          circuit.tagline.toLowerCase().includes(q) ||
          circuit.keyPlaces.some((p) => p.toLowerCase().includes(q))
        );
      }
    );
  }, [selectedRegion, searchTerm]);

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white sm:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <Link
                to="/founder"
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                1-Month Free Trial (Full Access) &middot; Founded by Tafazzul Aman &rarr;
              </Link>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
                Super Tourist Place &mdash;{' '}
                <span className="text-teal-300">All-India Travel &amp; Easy Agency CRM</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Dedicated exclusively to <strong>Indian Tourist Destinations</strong> &mdash; from{' '}
                <strong>
                  Sikkim, Darjeeling, Kashmir, Ladakh, Himachal Pradesh, Meghalaya, and Arunachal
                  Pradesh
                </strong>{' '}
                to <strong>Rajasthan, Goa, Kerala, Tamil Nadu, Madhya Pradesh, and Andaman</strong>.
                Start your <strong>1-Month Free Trial (Full Access)</strong> in{' '}
                <strong>Super Travel Agency CRM</strong> to send branded A4 PDF quotes with your
                own logo in under 60 seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition hover:bg-teal-400"
                >
                  Start 1-Month Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/supertravelagency/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Building2 className="h-4 w-4 text-teal-300" />
                  CRM Login
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-xs text-slate-300 sm:grid-cols-4">
                <div>
                  <p className="text-lg font-bold text-teal-300">1-Month Free</p>
                  <p>Full CRM access via OTP</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">Easy Interface</p>
                  <p>Zero training needed</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">Your Logo PDF</p>
                  <p>Branded WhatsApp quotes</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">124+ Pages</p>
                  <p>100% India destinations</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <div className="space-y-3">
                <Link
                  to="/destinations/gangtok"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl"
                >
                  <img
                    src="/images/destinations/gangtok.jpg"
                    alt="Gangtok Sikkim and Himalayan valleys"
                    className="aspect-[4/3] w-full object-cover object-[center_30%] transition duration-300 group-hover:scale-105"
                    decoding="async"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-slate-200">
                    Sikkim &amp; North-East Hills &rarr;
                  </div>
                </Link>
                <Link
                  to="/destinations/jaipur"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl"
                >
                  <img
                    src="/images/destinations/rajasthan.jpg"
                    alt="Jaipur Hawa Mahal Rajasthan royal heritage"
                    className="aspect-[3/2] w-full object-cover object-[center_25%] transition duration-300 group-hover:scale-105"
                    decoding="async"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-slate-200">
                    Rajasthan &amp; Heritage India &rarr;
                  </div>
                </Link>
              </div>
              <div className="space-y-3 pt-6">
                <Link
                  to="/destinations/darjeeling-town"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl"
                >
                  <img
                    src="/images/destinations/darjeeling.jpg"
                    alt="Darjeeling tea gardens and Kanchenjunga peaks"
                    className="aspect-[3/2] w-full object-cover object-[center_30%] transition duration-300 group-hover:scale-105"
                    decoding="async"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-slate-200">
                    Darjeeling, Himachal &amp; Hills &rarr;
                  </div>
                </Link>
                <Link
                  to="/destinations/srinagar-and-dal-lake"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl"
                >
                  <img
                    src="/images/destinations/kashmir.jpg"
                    alt="Srinagar Dal Lake Kashmir valley"
                    className="aspect-[4/3] w-full object-cover object-[center_35%] transition duration-300 group-hover:scale-105"
                    decoding="async"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-slate-200">
                    Kashmir, Kerala &amp; Andaman &rarr;
                  </div>
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* All India Destination Directory */}
        <section id="destinations" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <Globe2 className="h-3.5 w-3.5" />
                Complete Domestic India Coverage
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore All Indian Destinations &mdash; Dedicated Guides with Real Photography
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Click any circuit heading or tourist spot chip to inspect highlights, travel notes,
                and how Super Travel Agency CRM turns each inquiry into a confirmed booking.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Sikkim, Kashmir, Meghalaya, Kerala..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none"
                aria-label="Search Indian destinations"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Destination Regions">
            {LANDING_REGION_TABS.filter((tab) => tab.id !== 'Islands').map((tab) => {
              const active = selectedRegion === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRegion(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCircuits.map((circuit) => (
              <article
                key={circuit.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <Link
                  to={`/destinations/${circuit.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
                >
                  <img
                    src={circuit.image}
                    alt={`${circuit.name} India photography`}
                    className="h-full w-full object-cover object-[center_30%]"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    {circuit.region}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      <Link to={`/destinations/${circuit.slug}`} className="hover:text-teal-700">
                        {circuit.name}
                      </Link>
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
                      <MapPin className="h-3 w-3" />
                      {circuit.stateOrArea}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{circuit.tagline}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {PLACE_GUIDES.filter((p) => p.circuitSlug === circuit.slug).map((placeItem) => (
                      <Link
                        key={placeItem.slug}
                        to={`/destinations/${placeItem.slug}`}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-teal-800 transition hover:border-teal-300 hover:bg-teal-50"
                      >
                        {placeItem.name}
                      </Link>
                    ))}
                  </div>

                  <div className="mt-auto space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                    <p>
                      <strong className="text-slate-700">Niche:</strong> {circuit.recommendedNiche}
                    </p>
                    <p>
                      <strong className="text-slate-700">Best Season:</strong> {circuit.bestSeason}
                    </p>
                    <Link
                      to={`/destinations/${circuit.slug}`}
                      className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-teal-700 hover:text-teal-800"
                    >
                      Open Full Location Guide
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredCircuits.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No circuits matched &ldquo;{searchTerm}&rdquo;. Agencies can add unlimited custom
              Indian destinations inside the Super Travel Agency CRM dashboard.
            </div>
          )}
        </section>

        {/* Why Travel Agencies Need Super Travel Agency CRM + Easy UI + 1-Month Free Trial */}
        <section id="features" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                  <Zap className="h-3.5 w-3.5" />
                  1-Month Free Trial (Full Access) &middot; Ultra-Easy Agent Interface
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Why We Built Super Travel Agency CRM &amp; How It Benefits Travel Agencies
                </h2>
                <h4 className="mt-2 text-sm font-bold text-teal-800">
                  All-India Travel Agency CRM Software With 1-Month Free Trial, Auto Pricing &amp;
                  Easy Agent Interface
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  We built this travel agency CRM so Indian tour operators never lose bookings to slow
                  manual Word/Excel quoting. Every travel counselor can calculate hotel nights,
                  vehicles, permits, and margins without errors, generate custom company-branded A4
                  PDFs for WhatsApp in under 60 seconds, and keep all client data safe in their own
                  Google Drive.
                </p>
              </div>
              <Link
                to="/crm-benefits"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
              >
                Explore All CRM Benefits
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Calculator,
                  title: 'Instant Auto Pricing (Zero Excel Errors)',
                  desc: 'Select rooms, nights, hotel category, vehicle, permits, meals, and markup once — final package and per-person prices compute cleanly without calculator mistakes.',
                  img: '/images/features/feature-auto-pricing.svg',
                  alt: 'Automatic Tour Package Calculator UI showing hotel, cab, permits and total cost breakdown',
                },
                {
                  icon: FileText,
                  title: 'Branded A4 PDF Quotes With Real Photos',
                  desc: 'Deliver clean multi-page A4 PDF quotations featuring your agency logo, day-wise editable itinerary, and destination photos ready to share on WhatsApp.',
                  img: '/images/features/feature-branded-pdf.svg',
                  alt: 'Branded A4 PDF Quotation preview with custom agency logo and WhatsApp download button',
                },
                {
                  icon: HardDrive,
                  title: 'Easy User Interface + 1-Month Free Trial',
                  desc: 'Simple step-by-step screens designed for daily travel counselors — test all CRM features risk-free with full access for 30 days.',
                  img: '/images/features/feature-easy-trial.svg',
                  alt: '1-Month Free Trial (Full Access) and easy 3-step user interface graphic',
                },
                {
                  icon: FileSpreadsheet,
                  title: 'Company Google Drive & Excel Export',
                  desc: 'Keep client data strictly under your own Google Drive workspace while exporting clean Microsoft Excel (.xlsx) & CSV sheets anytime.',
                  img: '/images/features/feature-drive-excel.svg',
                  alt: 'Company Google Drive folder sync and Excel .xlsx export table UI',
                },
                {
                  icon: ShieldCheck,
                  title: 'Duplicate Lead Guard & Staff Permissions',
                  desc: 'Auto-generated Inquiry IDs, Pending/Confirmed/Cancelled status tracking, and admin controls over what staff can edit or download.',
                  img: '/images/features/feature-lead-guard.svg',
                  alt: 'Inquiry pipeline status, duplicate lead guard, and Admin vs Staff role permissions UI',
                },
                {
                  icon: Laptop,
                  title: 'Works in Chrome & Installable Desktop App',
                  desc: 'No heavy software installation needed — open smoothly in Chrome or install as a lightweight app on desktop and mobile.',
                  img: '/images/features/feature-chrome-pwa.svg',
                  alt: 'Desktop Chrome browser and Mobile PWA installable app preview',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70"
                  >
                    <img
                      src={card.img}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover object-[center_30%]"
                    />
                    <div className="p-6">
                      <Icon className="h-6 w-6 text-teal-700" />
                      <h3 className="mt-3 text-base font-bold text-slate-900">{card.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-slate-50 p-6 sm:p-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <span className="inline-block rounded-full bg-teal-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    Real Value From Day One
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
                    What Changes for Your Travel Agency the Day You Switch From Manual Word &amp; Excel?
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Every domestic inquiry in India — whether a honeymoon trip to Gangtok &amp; Darjeeling, a family group for Kashmir, or a group Tempo Traveller package in Himachal &amp; Kerala — arrives with high urgency on WhatsApp. Instead of rebuilding rates by hand every time, your team operates from a single verified system.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="/supertravelagency/login?tab=register"
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      Try Free for 1 Month
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/crm-benefits"
                      className="inline-flex items-center gap-2 rounded-xl border border-teal-300 bg-white px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-50"
                    >
                      Read Full CRM Comparison
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  {[
                    {
                      badge: 'Speed That Closes Deals',
                      title: 'Reply in Under 60 Seconds Instead of 30 Minutes',
                      desc: 'Pick saved hotel room rates and Innova/Sedan day tariffs once — calculate multi-destination packages and per-person splits instantaneously while the client is still online.',
                    },
                    {
                      badge: 'Zero Calculator Mistakes',
                      title: 'Protect Profit Margins on Every Booking',
                      desc: 'Rooms, extra beds, children pricing, sightseeing permits, parking tolls, agency markup, and discounts stay cleanly itemized before your quote goes out.',
                    },
                    {
                      badge: 'Look Like an Established Brand',
                      title: 'Custom Logo A4 PDFs Clients Trust Immediately',
                      desc: 'Replace messy WhatsApp text lists with multi-page A4 PDF quotations featuring your agency logo, day-wise editable itineraries, and destination photography.',
                    },
                    {
                      badge: 'Complete Business Control',
                      title: 'Manage Team Permissions & Own Every Lead',
                      desc: 'Create counselor logins, prevent duplicate leads, track Pending/Confirmed/Cancelled status, export Excel (.xlsx) anytime, and link your company Google Drive.',
                    },
                  ].map((point) => (
                    <div
                      key={point.title}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <span className="inline-block rounded-md bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                        {point.badge}
                      </span>
                      <h3 className="mt-2.5 text-sm font-bold text-slate-900">{point.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{point.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Preview: What You Unlock Inside CRM */}
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  All-In-One Tour Operator Workspace
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Everything Your Travel Team Gets Inside the Dashboard During the 1-Month Free Trial
                </h3>
              </div>
              <Link
                to="/agency-onboarding"
                className="text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                See 4-Step Setup Checklist &rarr;
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: '1. Client Inquiry & Lead Tracker',
                  desc: 'Auto Inquiry ID, duplicate mobile alerts, adults/children ages, travel dates, and status filter (Pending, Quoted, Confirmed, Cancelled).',
                },
                {
                  title: '2. All-India Destination Database',
                  desc: 'Pre-loaded with Sikkim & Darjeeling circuits plus instant freedom to add new destinations across North, South, East & West India.',
                },
                {
                  title: '3. Editable Hotel & Cab Tariffs',
                  desc: 'Manage Budget to Premium hotel plans (EP/CP/MAP/AP) alongside Hatchback, Sedan, SUV, Innova Crysta & Tempo Traveller rates.',
                },
                {
                  title: '4. Flexible Auto Pricing Engine',
                  desc: 'Switch between fixed-package or per-person pricing, apply custom markup or discounts, and verify exact cost breakdowns live.',
                },
                {
                  title: '5. Customizable Itinerary & A4 PDF',
                  desc: 'Edit every day-wise tour activity freely, include destination photos, and generate browser-side A4 PDFs with zero server storage.',
                },
                {
                  title: '6. Agency Branding, Staff & Excel Export',
                  desc: 'Upload your logo, define counselor permissions, export clean .xlsx / CSV reports, and keep client records under your Google Drive.',
                },
              ].map((mod) => (
                <div key={mod.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-sm font-bold text-slate-900">{mod.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{mod.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Head / Agency Branding Section: Why Custom Agency Logo Matters */}
        <section id="agency-branding" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <Award className="h-3.5 w-3.5" />
                Agency Head &amp; Identity Section
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Why Your Agency&rsquo;s Own Logo &amp; Branded PDF Header Matter Most
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                When travellers receive plain copy-paste text quotes on WhatsApp, every agent looks
                identical. Uploading your <strong>company logo, agency name, phone/email, and brand
                color</strong> in Super Travel Agency CRM automatically puts your business identity
                at the top of every A4 quotation and dashboard — turning new inquiries into high-trust
                bookings.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>
                    <strong>Instant Trust on First Glance:</strong> Clients remember your agency name
                    and logo instead of comparing anonymous numbers.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>
                    <strong>Consistent Custom Header &amp; Terms:</strong> Your custom footer,
                    cancellation policy, and payment terms apply to every quote automatically.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>
                    <strong>Zero Platform Watermarks:</strong> External registered agencies send
                    100% white-labeled quotations under their own brand.
                  </span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-6">
              <img
                src="/images/destinations/meghalaya.jpg"
                alt="Meghalaya Nohkalikai Falls branded itinerary card"
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full rounded-2xl object-cover object-[center_30%] shadow-md"
              />
              <img
                src="/images/destinations/heritage-taj.jpg"
                alt="Taj Mahal Agra Golden Triangle itinerary photo"
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full rounded-2xl object-cover object-[center_30%] shadow-md"
              />
              <img
                src="/images/destinations/tiger-hill.jpg"
                alt="Kanchenjunga golden peaks Darjeeling sunrise"
                loading="lazy"
                decoding="async"
                className="col-span-2 aspect-[16/9] w-full rounded-2xl object-cover object-[center_35%] shadow-md"
              />
            </div>
          </div>
        </section>

        {/* Pricing Section: 1-Month Free Trial, Monthly ₹2,000, Yearly ₹6,000 */}
        <section id="pricing" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-teal-100 px-3.5 py-1 text-xs font-bold text-teal-900">
              Simple &amp; Transparent Pricing for Indian Travel Agencies
            </span>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Start With 1-Month Free Trial (Full Access) &mdash; Then Pick Monthly or Yearly
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Every verified travel business gets complete, unrestricted access to all CRM features
              for <strong>30 full days free</strong>. No feature locks during your trial.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {/* Plan 1: 1-Month Free Trial */}
            <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                1-Month Free Trial
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">Full Access Trial</h3>
              <p className="mt-1 text-xs text-slate-500">
                30 days complete CRM access with zero upfront payment
              </p>
              <div className="mt-5 flex items-baseline gap-1.5 border-b border-slate-100 pb-5">
                <span className="text-4xl font-extrabold text-slate-900">&#8377;0</span>
                <span className="text-xs font-semibold text-slate-500">/ 1 Month (30 Days)</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Full access to all CRM modules &amp; pricing calculator</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Company logo &amp; brand color on A4 WhatsApp PDFs</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>All-India destinations, hotels &amp; vehicle rate cards</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Google Drive linking &amp; Excel (.xlsx) / CSV export</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Dual Email &amp; Mobile OTP verified onboarding</span>
                </li>
              </ul>
              <Link
                to="/supertravelagency/login?tab=register"
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl border border-teal-700 bg-teal-50 px-5 py-3 text-xs font-bold text-teal-900 transition hover:bg-teal-100"
              >
                Start 1-Month Free Trial
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Plan 2: Monthly Plan ₹2,000 */}
            <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                Monthly Subscription
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">Monthly Plan</h3>
              <p className="mt-1 text-xs text-slate-500">
                Flexible month-to-month plan after your 1-month free trial
              </p>
              <div className="mt-5 flex items-baseline gap-1.5 border-b border-slate-100 pb-5">
                <span className="text-4xl font-extrabold text-slate-900">&#8377;2,000</span>
                <span className="text-xs font-semibold text-slate-500">/ month</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Full CRM access with unlimited quotations &amp; itineraries</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>White-labeled A4 PDF quotes with your company logo</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Staff logins with admin role permission controls</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Unlimited custom Indian destinations, hotels &amp; cabs</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>Instant Excel (.xlsx) / CSV &amp; Google Drive client backup</span>
                </li>
              </ul>
              <Link
                to="/contact?plan=monthly"
                onClick={() => {
                  const mail = document.createElement('a');
                  mail.href =
                    'mailto:supertouristplace@gmail.com?subject=Plan%20Request%3A%20Monthly%20Plan%20(%E2%82%B92%2C000%2Fmonth)%20-%20Super%20Travel%20Agency%20CRM&body=Hello%20Super%20Tourist%20Place%20Team%2C%0A%0AI%20want%20to%20activate%20the%20Monthly%20Plan%20(%E2%82%B92%2C000%2Fmonth).%0A%0AAgency%20Name%3A%20%0AContact%20Number%3A%20%0ACity%3A%20%0A%0APlease%20share%20activation%20details.';
                  mail.click();
                }}
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                Choose Monthly (&#8377;2,000/mo)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Plan 3: Yearly Plan ₹6,000 Only (Best Value) */}
            <div className="relative flex flex-col rounded-3xl border-2 border-teal-500 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-7 text-white shadow-xl">
              <span className="w-fit rounded-full bg-teal-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                Best Value &middot; Save &#8377;18,000/Year
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-white">Yearly Plan</h3>
              <p className="mt-1 text-xs text-teal-200">
                Full 12 months access &mdash; effectively just &#8377;500/month!
              </p>
              <div className="mt-5 flex items-baseline gap-2 border-b border-white/15 pb-5">
                <span className="text-4xl font-extrabold text-white">&#8377;6,000</span>
                <span className="text-xs font-semibold text-teal-300">/ year ONLY</span>
                <span className="ml-auto text-xs text-slate-400 line-through">&#8377;24,000</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  <span>Everything included in Full-Access CRM for 12 full months</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  <span>Starts with 1-Month Free Trial (30 days full access)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  <span>Priority agency listing approval &amp; onboarding assistance</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  <span>Multi-counselor team accounts, logo PDFs &amp; custom terms</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                  <span>Full data ownership via Google Drive &amp; Excel exports</span>
                </li>
              </ul>
              <Link
                to="/contact?plan=yearly"
                onClick={() => {
                  const mail = document.createElement('a');
                  mail.href =
                    'mailto:supertouristplace@gmail.com?subject=Plan%20Request%3A%20Yearly%20Plan%20(%E2%82%B96%2C000%2Fyear)%20-%20Super%20Travel%20Agency%20CRM&body=Hello%20Super%20Tourist%20Place%20Team%2C%0A%0AI%20want%20to%20activate%20the%20Yearly%20Plan%20(%E2%82%B96%2C000%2Fyear%20Only).%0A%0AAgency%20Name%3A%20%0AContact%20Number%3A%20%0ACity%3A%20%0A%0APlease%20share%20activation%20details.';
                  mail.click();
                }}
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-teal-500/20 transition hover:bg-teal-400"
              >
                Get Yearly Plan (&#8377;6,000 Only)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Business Onboarding Workflow (1-Month Free Trial) */}
        <section id="onboarding" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-teal-900 to-slate-900 p-8 text-white sm:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-block rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-200">
                  1-Month Free Trial (Full Access) &middot; Zero Setup Fee
                </span>
                <h3 className="mt-3 text-2xl font-bold sm:text-3xl">
                  Start Your Travel Company&rsquo;s 1-Month Free Trial Today
                </h3>
                <p className="mt-2 text-sm text-teal-100">
                  Simple 4-step verification keeps every listed agency authentic while keeping
                  client ownership strictly inside your own Google Drive.
                </p>
              </div>
              <div className="lg:col-span-5">
                <img
                  src="/images/features/hero-agency-onboarding.svg"
                  alt="4-step travel agency onboarding workflow with OTP check and Google Drive sync"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/2] w-full rounded-2xl border border-white/15 bg-slate-950 object-contain shadow-lg"
                />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
              {[
                {
                  step: '01',
                  title: 'Register for 1-Month Trial',
                  desc: 'Submit your agency name, city, niche destinations, contact email, mobile number, and Google Drive link.',
                },
                {
                  step: '02',
                  title: 'Verify Email & Mobile OTP',
                  desc: 'Confirm both email and phone OTPs so only real agency owners enter the platform.',
                },
                {
                  step: '03',
                  title: 'Quick Admin Approval',
                  desc: 'Receive confirmation once your listing is verified to unlock the full easy-to-use CRM workspace.',
                },
                {
                  step: '04',
                  title: 'Upload Logo & Send Quotes',
                  desc: 'Upload your company logo, add hotel/cab tariffs, and export branded A4 PDFs in under a minute.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                >
                  <span className="text-xs font-bold tracking-wider text-teal-300">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/supertravelagency/login?tab=register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-teal-900 transition hover:bg-teal-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                Start 1-Month Free Trial Registration
              </Link>
              <Link
                to="/agency-onboarding"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Open Full Onboarding Guide &rarr;
              </Link>
              <Link
                to="/supertravelagency/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Already Approved? Login Here
              </Link>
            </div>

          </div>
        </section>

        {/* Founder Spotlight Strip */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3">
              <img
                src="/images/founder-tafazzul-aman.jpg"
                alt="Tafazzul Aman — Founder of Super Tourist Place and Super Travel Agency CRM"
                loading="lazy"
                decoding="async"
                className="h-64 w-full rounded-2xl object-cover object-top shadow-md"
              />
            </div>
            <div className="md:col-span-8 lg:col-span-9">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                Meet the Founder
              </span>
              <h3 className="mt-3 text-2xl font-bold text-slate-900">
                Tafazzul Aman &mdash; Building Simple Travel CRM for Indian Agencies
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Starting from ground-level tour planning in <strong>Sikkim &amp; Darjeeling</strong>{' '}
                and expanding across <strong>all Indian destinations</strong>, Tafazzul Aman built{' '}
                <strong>Super Tourist Place</strong> &amp; <strong>Super Travel Agency CRM</strong>{' '}
                so agencies can launch fast branded A4 PDF quotes with their own logo and keep client
                data safely in their Google Drive.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/founder"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  Read Full Founder Story &amp; Vision
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Start 1-Month Free Trial
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* AEO FAQ Section */}
        <section id="faqs" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Frequently Asked Questions
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Clear answers about Super Tourist Place, 1-Month Free Trial, Monthly/Yearly plans,
              agency branding, and Google Drive storage.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {LANDING_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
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
