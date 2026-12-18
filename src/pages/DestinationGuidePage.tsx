import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, ChevronDown, Clock, MapPin } from 'lucide-react';
import { DESTINATIONS_CATALOG, getCircuitBySlug } from '../landing/destinationsCatalog';
import {
  PLACE_GUIDES,
  getCrmBenefitsForPlace,
  getPlaceGuideBySlug,
} from '../landing/placeGuidesCatalog';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { LandingIcon } from '../landing/LandingIcons';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

export const DestinationGuidePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const circuit = slug ? getCircuitBySlug(slug) : undefined;
  const place = !circuit && slug ? getPlaceGuideBySlug(slug) : undefined;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const titleName = circuit?.name ?? place?.name ?? '';
  const metaRegion = circuit?.region ?? place?.region ?? '';
  const metaState = circuit?.stateOrArea ?? place?.stateOrArea ?? '';
  const metaOverview = circuit?.overview ?? place?.overview ?? '';
  const metaDuration = circuit?.suggestedDuration ?? place?.suggestedDuration ?? '';
  const metaSeason = circuit?.bestSeason ?? place?.bestSeason ?? '';
  const metaNiche = circuit?.recommendedNiche ?? place?.recommendedNiche ?? '';
  const metaImage = circuit?.image ?? place?.image ?? '';

  const pageFaqs = titleName
    ? [
        {
          question: `What is the best time to visit ${titleName} (${metaState})?`,
          answer: `${titleName} is commonly travelled during ${metaSeason}. Seasonal weather and local mountain/park access conditions can affect specific sightseeing excursions.`,
        },
        {
          question: `How does touristitinerary.vercel.app help quote ${titleName} trips?`,
          answer: `Travel agencies enter ${titleName} hotel room tariffs, cab rates, permits, meals, and service fees on touristitinerary.vercel.app to calculate package totals automatically and download branded A4 PDFs with ${titleName} visuals in under a minute.`,
        },
        {
          question: `Where are our ${titleName} client records and quotation PDFs stored?`,
          answer: `Generated A4 quotation PDFs are created inside the browser and never stored permanently on platform servers. Registered agencies link their own Google Drive workspace and export Excel (.xlsx) or CSV records anytime.`,
        },
      ]
    : [];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (!titleName) return;

    setPageSeoMeta({
      title: `${titleName} CRM Guide | touristitinerary.vercel.app`,
      description: `${titleName} (${metaState}) tour package CRM on touristitinerary.vercel.app. Build itineraries, hotel & cab quotes, and A4 PDFs in minutes.`,
      keywords: `${titleName} travel agency CRM, ${titleName} tour quotation software, ${metaState} tour operator CRM, touristitinerary.vercel.app`,
    });

    const existing = document.getElementById('destination-guide-jsonld');
    if (existing) existing.remove();

    const origin =
      typeof window !== 'undefined' &&
      window.location?.origin &&
      !window.location.origin.includes('127.0.0.1') &&
      !window.location.origin.includes('localhost')
        ? window.location.origin
        : 'https://touristitinerary.vercel.app';

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'destination-guide-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': circuit ? 'TouristDestination' : 'TouristAttraction',
          name: titleName,
          description: metaOverview,
          url: `${origin}/destinations/${slug || ''}`,
          containedInPlace: {
            '@type': 'AdministrativeArea',
            name: metaState,
            containedInPlace: { '@type': 'Country', name: 'India' },
          },
        },
        {
          '@type': ['TravelAgency', 'LocalBusiness'],
          name: 'touristitinerary.vercel.app',
          alternateName: 'Tourist Itinerary',
          url: `${origin}/`,
          email: 'supportitinerary@gmail.com',
          priceRange: '₹0 - ₹6,000',
          address: { '@type': 'PostalAddress', addressCountry: 'IN' },
          areaServed: metaState || 'India',
        },
        {
          '@type': 'FAQPage',
          mainEntity: pageFaqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('destination-guide-jsonld')?.remove();
    };
  }, [titleName, metaState, metaOverview, circuit, slug]);

  if (!circuit && !place) {
    return <Navigate to="/" replace />;
  }

  const crmBenefits = place ? place.crmBenefits : getCrmBenefitsForPlace(circuit!.name);
  const placeLinks = circuit
    ? PLACE_GUIDES.filter((p) => p.circuitSlug === circuit.slug).map((p) => ({
        name: p.name,
        slug: p.slug,
      }))
    : place!.siblingPlaces;
  const advisories = circuit ? circuit.travelNotes : place!.agencyTips;
  const otherCircuits = DESTINATIONS_CATALOG.filter(
    (c) => c.slug !== (circuit?.slug ?? place!.circuitSlug)
  ).slice(0, 6);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1200px] px-5 pb-[72px] pt-8 sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-[14px] text-[#3C5256]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[#3C5256] no-underline hover:text-[#0B6B6A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All-India Destinations
            </Link>
            {place && (
              <>
                <span>/</span>
                <Link
                  to={`/destinations/${place.circuitSlug}`}
                  className="text-[#3C5256] no-underline hover:text-[#0B6B6A]"
                >
                  {place.circuitName}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="font-semibold text-[#10282B]">{titleName}</span>
          </div>

          <div className="mt-7 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9D2C5] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#0B6B6A]">
                <span className="h-2 w-2 rounded-full bg-[#0B6B6A]" />
                {metaRegion} &middot; {metaState}
              </div>

              <h1 className="font-display text-[34px] font-bold leading-[1.08] tracking-[-0.02em] text-[#10282B] sm:text-[48px]">
                {titleName}
              </h1>

              <p className="max-w-[600px] text-[18px] leading-[1.6] text-[#3C5256]">
                {metaOverview}
              </p>

              <div className="flex flex-wrap gap-3 text-[14px] text-[#10282B]">
                <span className="inline-flex items-center gap-2 rounded-[10px] border border-[#E6DFD2] bg-white px-3.5 py-2">
                  <Clock className="h-4 w-4 text-[#0B6B6A]" />
                  <span>
                    Duration: <strong>{metaDuration}</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-[10px] border border-[#E6DFD2] bg-white px-3.5 py-2">
                  <Calendar className="h-4 w-4 text-[#0B6B6A]" />
                  <span>
                    Best Season: <strong>{metaSeason}</strong>
                  </span>
                </span>
              </div>

              <div className="mt-1 flex flex-wrap gap-3">
                <CrmActionLink
                  to="/login?tab=register"
                  className="inline-flex items-center gap-2 rounded-[12px] bg-[#0B6B6A] px-6 py-3.5 text-[16px] font-semibold text-white no-underline shadow-[0_6px_20px_-4px_rgba(11,107,106,0.35)] transition hover:bg-[#08504F] hover:text-white"
                >
                  Quote {titleName} in CRM
                  <ArrowRight className="h-4 w-4" />
                </CrmActionLink>
                <CrmActionLink
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#10282B] bg-white/60 px-6 py-3 text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
                >
                  CRM Login
                </CrmActionLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[20px] bg-[#10282B] p-3 shadow-[0_24px_50px_-16px_rgba(16,40,43,0.28)]">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[14px]">
                  <img
                    src={metaImage}
                    alt={`${titleName} India travel guide`}
                    width={520}
                    height={358}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10282B]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 rounded-md bg-[#10282B]/85 px-3 py-1 text-[12px] font-semibold text-[#F2A33A] backdrop-blur-sm">
                    {metaState}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between px-1 text-[13px] text-[#C9DADB]">
                  <span>Ready-to-quote Indian circuit</span>
                  <span className="font-semibold text-white">30-day free trial</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CRM Benefits for this Destination */}
        <section className="border-y border-[#E6DFD2] bg-white px-5 py-16 sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="flex flex-col gap-3 md:col-span-7">
                <span className="w-fit rounded-full bg-[#E3EFEE] px-3.5 py-1 text-[13px] font-semibold text-[#0B6B6A]">
                  How touristitinerary.vercel.app helps your desk
                </span>
                <h2 className="font-display text-[28px] font-bold leading-[1.15] text-[#10282B] sm:text-[34px]">
                  Quote {titleName} packages in 2 minutes
                </h2>
                <p className="text-[16px] leading-[1.6] text-[#3C5256]">
                  Turn every {titleName} inquiry into a branded A4 PDF quotation with your own
                  hotel &amp; cab tariffs and agency logo.
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <Link
                    to="/crm-benefits"
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#10282B] px-5 py-2.5 text-[14px] font-semibold text-white no-underline transition hover:bg-[#1E4A4E] hover:text-white"
                  >
                    Full CRM Benefits Guide
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/how-it-works"
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-5 py-2.5 text-[14px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
                  >
                    See how it works
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-[18px] bg-[#10282B] p-4 text-white">
                  <div className="mb-2.5 flex items-center justify-between text-[12px] text-[#C9DADB]">
                    <span>Sample {titleName} PDF Quote</span>
                    <span className="rounded bg-[#1E4A4E] px-2 py-0.5 font-semibold text-[#F2A33A]">
                      24+ Styles
                    </span>
                  </div>
                  <div className="rounded-[12px] bg-[#FBF8F3] p-4 text-[#10282B]">
                    <div className="flex items-center justify-between border-b border-[#E6DFD2] pb-2">
                      <img
                        src="/images/tourist-itinerary-logo.png"
                        alt="touristitinerary.vercel.app — Agency branding preview"
                        width={96}
                        height={24}
                        loading="lazy"
                        decoding="async"
                        className="h-6 w-auto object-contain"
                      />
                      <span className="text-[11px] font-semibold text-[#3C5256]">A4 PDF</span>
                    </div>
                    <div className="font-display mt-2.5 text-[16px] font-bold">{titleName}</div>
                    <div className="mt-1 text-[12px] text-[#3C5256]">
                      {metaDuration} &middot; Hotels + Cab + Sightseeing
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#D9D2C5] pt-2 text-[13px] font-semibold">
                      <span>Share on WhatsApp</span>
                      <span className="rounded bg-[#E3EFEE] px-2 py-0.5 text-[#0B6B6A]">
                        Ready in 60s
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {crmBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="flex flex-col gap-2 rounded-[16px] border border-[#E6DFD2] bg-[#FBF8F3] p-6"
                >
                  <span className="w-fit rounded-[8px] bg-[#E3EFEE] px-2.5 py-1 text-[12px] font-semibold text-[#0B6B6A]">
                    {benefit.badge}
                  </span>
                  <h3 className="font-display mt-1 text-[18px] font-bold text-[#10282B]">
                    {benefit.title}
                  </h3>
                  <p className="text-[15px] leading-[1.55] text-[#3C5256]">{benefit.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Highlights, Covered Places & Advisory */}
        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              {circuit && (
                <div className="rounded-[20px] border border-[#E6DFD2] bg-white p-6 sm:p-7">
                  <h2 className="font-display text-[24px] font-bold text-[#10282B]">
                    Key Sightseeing Highlights
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {circuit.highlights.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[14px] border border-[#E6DFD2] bg-[#FBF8F3] p-4"
                      >
                        <h3 className="font-display text-[16px] font-bold text-[#0B6B6A]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-[14px] leading-[1.55] text-[#3C5256]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-[20px] border border-[#E6DFD2] bg-white p-6 sm:p-7">
                <h2 className="font-display text-[24px] font-bold text-[#10282B]">
                  {circuit
                    ? 'Covered Tourist Places'
                    : `Nearby Destinations in ${place!.circuitName}`}
                </h2>
                <p className="mt-1 text-[15px] text-[#3C5256]">
                  Click any place below to open its dedicated travel guide and CRM workflow details.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {placeLinks.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/destinations/${p.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#cde0de] bg-[#E3EFEE] px-4 py-2 text-[14px] font-semibold text-[#10282B] no-underline transition hover:border-[#0B6B6A] hover:bg-[#d1e5e3]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#0B6B6A]" />
                      {p.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <aside>
              <div className="rounded-[20px] border border-[#E6DFD2] bg-white p-6">
                <div className="flex items-center gap-2.5">
                  <LandingIcon slug="shield" size={24} stroke="#0B6B6A" />
                  <h2 className="font-display text-[20px] font-bold text-[#10282B]">
                    Agency &amp; Traveller Advisory
                  </h2>
                </div>
                <ul className="mt-4 space-y-3 text-[14px] leading-[1.6] text-[#3C5256]">
                  {advisories.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <LandingIcon slug="check" size={18} stroke="#0B6B6A" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 rounded-[12px] bg-[#E3EFEE] p-3.5 text-[13px] text-[#10282B]">
                  <strong className="block text-[#0B6B6A]">Ideal Agency Niche</strong>
                  <span className="mt-0.5 block text-[#3C5256]">{metaNiche}</span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Quick Answers FAQ */}
        <section className="mx-auto flex max-w-[860px] flex-col gap-3 px-5 pb-16 sm:px-8">
          <h2 className="font-display mb-2 text-[28px] font-bold sm:text-[32px]">
            {titleName} &mdash; Quick Answers
          </h2>
          {pageFaqs.map((faq, idx) => {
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

        {/* Explore More Indian Circuits (Dark band matching landing page) */}
        <section className="bg-[#10282B] px-5 py-16 text-white sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[28px] font-bold text-white sm:text-[34px]">
                  Explore More Indian Circuits
                </h2>
                <p className="mt-1 text-[15px] text-[#C9DADB]">
                  Switch between all regional destination guides supported inside Super Travel CRM.
                </p>
              </div>
              <Link
                to="/"
                className="text-[14px] font-semibold text-[#F2A33A] no-underline hover:underline"
              >
                Back to home →
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherCircuits.map((item) => (
                <Link
                  key={item.slug}
                  to={`/destinations/${item.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-[16px] border border-[#3B6064] bg-[#1E4A4E] p-5 text-white no-underline transition hover:border-[#F2A33A]/80 hover:text-white"
                >
                  <div>
                    <span className="text-[12px] font-semibold text-[#F2A33A]">{item.region}</span>
                    <h3 className="font-display mt-0.5 text-[18px] font-bold text-white">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#C9DADB]">{item.stateOrArea}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C9DADB] transition group-hover:translate-x-0.5 group-hover:text-[#F2A33A]" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#0B6B6A] px-5 py-16 text-center text-white sm:px-8">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5">
            <h2 className="font-display text-[30px] font-bold leading-[1.1] sm:text-[36px]">
              Start quoting {titleName} packages today
            </h2>
            <CrmActionLink
              to="/login?tab=register"
              className="rounded-[12px] bg-white px-8 py-4 text-[16px] font-semibold text-[#10282B] no-underline transition hover:bg-[#FBF8F3]"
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
