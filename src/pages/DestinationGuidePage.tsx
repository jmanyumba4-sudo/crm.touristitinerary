import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Info,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { DESTINATIONS_CATALOG, getCircuitBySlug } from '../landing/destinationsCatalog';
import {
  PLACE_GUIDES,
  getCrmBenefitsForPlace,
  getPlaceGuideBySlug,
} from '../landing/placeGuidesCatalog';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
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
          question: `How does Super Travel Agency CRM help agencies quote ${titleName} packages?`,
          answer: `Travel agencies enter ${titleName} hotel room tariffs, cab rates, permits, meals, and service fees inside Super Travel Agency CRM to calculate package totals automatically and download branded A4 PDFs with ${titleName} visuals in under a minute.`,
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
      title: `${titleName} (${metaState}) | Travel Agency CRM & Tour Quotation Software`,
      description: `${titleName} (${metaState}): ${metaOverview} Built for travel agencies using Super Travel Agency CRM to generate ${titleName} A4 PDF quotes with a 1-Month Free Trial (Full Access).`,
      keywords: `${titleName} travel agency CRM, ${titleName} tour quotation software, ${metaState} tour operator CRM, ${titleName} itinerary PDF generator, best CRM for travel agency India, Super Travel Agency CRM`,
    });

    const existing = document.getElementById('destination-guide-jsonld');
    if (existing) existing.remove();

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
          containedInPlace: {
            '@type': 'AdministrativeArea',
            name: metaState,
            containedInPlace: { '@type': 'Country', name: 'India' },
          },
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
  }, [titleName, metaState, metaOverview, circuit]);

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-teal-300">
              <Link to="/" className="inline-flex items-center gap-1.5 hover:text-teal-200">
                <ArrowLeft className="h-3.5 w-3.5" />
                All-India Destinations
              </Link>
              {place && (
                <>
                  <span className="text-slate-500">/</span>
                  <Link
                    to={`/destinations/${place.circuitSlug}`}
                    className="hover:text-teal-200"
                  >
                    {place.circuitName}
                  </Link>
                </>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-200">
                  <Compass className="h-3.5 w-3.5" />
                  {metaRegion} &middot; {metaState}
                </span>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {titleName}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-300">{metaOverview}</p>

                <div className="mt-6 flex flex-wrap gap-4 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
                    <Clock className="h-4 w-4 text-teal-300" />
                    Suggested Duration: <strong>{metaDuration}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
                    <Calendar className="h-4 w-4 text-teal-300" />
                    Best Season: <strong>{metaSeason}</strong>
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/supertravelagency/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-xs font-bold text-slate-950 transition hover:bg-teal-400"
                  >
                    Quote {titleName} in CRM
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/supertravelagency/login?tab=register"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    Register Your Travel Agency Free
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
                  <img
                    src={metaImage}
                    alt={`${titleName} India travel guide`}
                    className="h-64 w-full object-cover"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CRM Benefits Section with Visual Preview */}
        <section className="border-b border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                  <TrendingUp className="h-3.5 w-3.5" />
                  How Super Travel Agency CRM Helps Your Business
                </span>
                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  Why Travel Agencies Earn More &amp; Work Faster Selling {titleName}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Turn every {titleName} inquiry into an editable, branded A4 PDF quotation with
                  automatic pricing in under a minute.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    to="/crm-benefits"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    Full CRM Benefits Guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/agency-onboarding"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Agency Onboarding Steps
                  </Link>
                </div>
              </div>
              <div className="md:col-span-5">
                <img
                  src="/images/features/feature-branded-pdf.svg"
                  alt="Super Travel Agency CRM branded A4 quotation preview"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full rounded-2xl border border-slate-200 object-cover shadow-sm"
                />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {crmBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <span className="inline-block rounded-md bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
                    {benefit.badge}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{benefit.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{benefit.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              {circuit && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900">Key Sightseeing Highlights</h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {circuit.highlights.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <h3 className="text-sm font-bold text-teal-800">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                  {circuit
                    ? 'Dedicated Pages for Covered Tourist Places'
                    : `Nearby Destinations in ${place!.circuitName}`}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Click any destination below to open its dedicated India travel guide and CRM
                  quotation benefits.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {placeLinks.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/destinations/${p.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
                    >
                      <MapPin className="h-3.5 w-3.5 text-teal-700" />
                      {p.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <img
                  src="/images/features/feature-drive-excel.svg"
                  alt="Company Google Drive client backup and Excel export"
                  loading="lazy"
                  decoding="async"
                  className="mb-4 aspect-[16/10] w-full rounded-xl border border-slate-100 object-cover"
                />
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Info className="h-4 w-4 text-teal-700" />
                  Agency &amp; Traveller Advisory
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                  {advisories.map((note) => (
                    <li key={note} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  <strong>Ideal Agency Niche:</strong> {metaNiche}
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Per-Page FAQs */}
        <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 lg:px-8">
          <h2 className="text-center text-xl font-bold text-slate-900">
            {titleName} &mdash; Quick Answers
          </h2>
          <div className="mt-5 space-y-3">
            {pageFaqs.map((faq, idx) => {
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

        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-slate-900">Explore More Indian Circuits</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherCircuits.map((item) => (
              <Link
                key={item.slug}
                to={`/destinations/${item.slug}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-teal-300 hover:shadow-md"
              >
                <div>
                  <span className="text-[11px] font-semibold text-teal-700">{item.region}</span>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-800">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{item.stateOrArea}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-teal-700" />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
