import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, Palette, Search, Sparkles, X } from 'lucide-react';
import { PdfTemplateDemoCard } from '../components/PdfTemplateDemoCard';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { generateQuotationPdf } from '../lib/pdfGenerator';
import {
  getTemplateDemoMeta,
  PDF_TEMPLATES,
  type PdfQuotationTemplate,
} from '../lib/pdfTemplates';
import { formatINR } from '../lib/pricing';

function rgbCss(rgb: [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export const PdfTemplatesGalleryPage: React.FC = () => {
  const { user } = useAuth();
  const { branding, setDefaultPdfTemplate } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { crmPath } = useCrmPath();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [previewTemplate, setPreviewTemplate] = useState<PdfQuotationTemplate | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const selectedId = branding.default_pdf_template || 'classic-teal';
  const categories = ['All', 'Classic', 'Luxury', 'Regional', 'Modern', 'Minimal', 'Executive'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PDF_TEMPLATES.filter((t) => {
      const catOk = category === 'All' || t.category === category;
      if (!catOk) return false;
      if (!q) return true;
      const meta = getTemplateDemoMeta(t.id);
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        meta.circuit.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const handleSelectDesign = (tpl: PdfQuotationTemplate) => {
    setDefaultPdfTemplate(tpl.id);
    showToast(`Template #${tpl.number} "${tpl.name}" selected as your active CRM PDF design!`);
  };

  const handleDownloadSamplePdf = async (tpl: PdfQuotationTemplate) => {
    setDownloadingId(tpl.id);
    const meta = getTemplateDemoMeta(tpl.id);
    const today = new Date().toISOString().slice(0, 10);
    try {
      await generateQuotationPdf(
        {
          quotationCode: `DEMO-${String(tpl.number).padStart(2, '0')}`,
          quotationDate: today,
          clientName: 'Rahul & Priya Sharma',
          phone: '+91-98XXXXXXXX',
          whatsapp: '+91-98XXXXXXXX',
          email: 'client@example.com',
          destinationsText: meta.circuit,
          travelStartDate: today,
          travelEndDate: today,
          nights: 4,
          days: 5,
          adults: 2,
          children: 0,
          pickupLocation: 'Airport / Railway Station',
          dropLocation: 'Airport / Railway Station',
          hotels: [
            {
              id: 'h-demo-1',
              hotelName: meta.hotelSample,
              hotelId: 'h-demo-1',
              destination: meta.circuit.split(',')[0].trim(),
              category: 'Deluxe',
              roomType: 'Deluxe Valley / Garden View',
              mealPlan: 'MAP (Breakfast + Dinner)',
              rooms: 1,
              nights: 4,
              ratePerRoomNight: 4500,
            },
          ],
          vehicles: [
            {
              id: 'v-demo-1',
              vehicleId: 'v-demo-1',
              vehicleName: meta.vehicleSample,
              category: 'Innova',
              seatingCapacity: 7,
              pricingMode: 'package',
              days: 5,
              ratePerDay: 3500,
              packageRate: 14500,
              estimatedKm: 0,
              ratePerKm: 0,
              driverAllowancePerDay: 0,
              parkingToll: 0,
              quantity: 1,
            },
          ],
          itinerary: [
            {
              dayNumber: 1,
              dateLabel: 'Day 1',
              title: meta.day1Title,
              location: meta.circuit.split(',')[0].trim(),
              description: meta.day1Desc,
              activities: ['Warm Airport / Station Welcome', 'Hotel Check-in', 'Evening Local Market Walk'],
              seasonalNote: 'Carry light jacket & valid photo ID.',
            },
            {
              dayNumber: 2,
              dateLabel: 'Day 2',
              title: meta.day2Title,
              location: meta.circuit,
              description: meta.day2Desc,
              activities: ['Sunrise Viewpoint', 'Main Landmark Sightseeing', 'Evening Cultural Stroll'],
              seasonalNote: 'Start by 8:00 AM to enjoy crisp morning views.',
            },
          ],
          pricing: {
            totalPersons: 2,
            hotelTotal: 18000,
            vehicleTotal: 14500,
            sightseeingTotal: 0,
            pickupDropTotal: 0,
            mealsTotal: 0,
            activitiesTotal: 0,
            parkingTollTotal: 0,
            permitTotal: 0,
            otherTotal: 0,
            perPersonBaseTotal: 0,
            baseSubtotal: 32500,
            serviceChargeAmount: 0,
            discountAmount: 0,
            manualAdjustment: meta.sampleTotal - 32500,
            manualAdjustmentNote: 'Package Round-off',
            finalPackagePrice: meta.sampleTotal,
            perPersonPrice: Math.round(meta.sampleTotal / 2),
            hasZeroRateItems: false,
            hasEstimateItems: false,
          },
          inclusions: branding.default_inclusions || 'Hotel stay, daily breakfast & dinner, private AC cab transfers & sightseeing.',
          exclusions: branding.default_exclusions || 'Airfare / train tickets, monument camera fees, personal expenses.',
          termsAndConditions: branding.terms_and_conditions || '50% advance to lock booking dates; balance before check-in.',
          bookingInstructions: branding.booking_instructions || '',
          includeDestinationImages: true,
          destinationVisuals: [{ caption: `${meta.circuit} • Sample Tour Preview`, url: meta.photo }],
          templateId: tpl.id,
        },
        branding
      );
      showToast(`Sample PDF downloaded for "${tpl.name}"!`);
    } finally {
      setDownloadingId(null);
    }
  };

  const activeTemplate =
    PDF_TEMPLATES.find((t) => t.id === selectedId) || PDF_TEMPLATES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Palette className="w-6 h-6 text-teal-700" />
            PDF &amp; Itinerary Design Templates (24 Visual Demos)
          </h1>
          <p className="text-sm text-slate-500">
            Preview every itinerary design visually below, download a sample PDF, and pick your active template with one click.
          </p>
        </div>
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs">
          <span className="text-slate-600">Current Active Design: </span>
          <strong className="text-teal-900">
            #{activeTemplate.number} {activeTemplate.name}
          </strong>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                category === cat
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Royal, Kashmir, Minimal, Goa..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* 24 Visual Demo Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((tpl) => (
          <PdfTemplateDemoCard
            key={tpl.id}
            template={tpl}
            agencyName={branding.agency_name || user?.company_name || 'Super Travel Agency'}
            logoUrl={branding.logo_data_url}
            isSelected={tpl.id === selectedId}
            onSelect={() => handleSelectDesign(tpl)}
            onPreview={() => setPreviewTemplate(tpl)}
            onUseInQuote={() => {
              setDefaultPdfTemplate(tpl.id);
              navigate(crmPath(`quotations/new?templateId=${tpl.id}`));
            }}
            onDownloadSample={() => {
              if (!downloadingId) handleDownloadSamplePdf(tpl);
            }}
          />
        ))}
      </div>

      {/* Interactive Large A4 Itinerary Demo Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 bg-slate-50">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Demo Preview: #{previewTemplate.number} {previewTemplate.name} ({previewTemplate.category})
                </p>
                <p className="text-xs text-slate-500">{previewTemplate.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const tpl = previewTemplate;
              const demo = getTemplateDemoMeta(tpl.id);
              const primary = rgbCss(tpl.primaryRgb);
              const secondary = rgbCss(tpl.secondaryRgb);
              const accent = rgbCss(tpl.accentRgb);
              const surface = rgbCss(tpl.surfaceRgb);
              const altRow = rgbCss(tpl.altRowRgb);

              return (
                <div className="p-6 max-h-[75vh] overflow-y-auto bg-slate-100">
                  <div
                    className="mx-auto max-w-2xl rounded-xl overflow-hidden bg-white shadow-lg border"
                    style={{
                      borderColor: tpl.headerStyle === 'framed_classic' ? accent : '#cbd5e1',
                      borderWidth: tpl.headerStyle === 'framed_classic' ? '3px' : '1px',
                      fontFamily:
                        tpl.fontFamily === 'times'
                          ? 'Georgia, Cambria, "Times New Roman", serif'
                          : 'inherit',
                    }}
                  >
                    {/* Header Banner */}
                    {tpl.headerStyle === 'minimal_stripe' ? (
                      <div className="bg-white border-b border-slate-200">
                        <div className="h-2.5 w-full" style={{ backgroundColor: primary }} />
                        <div className="p-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {branding.logo_data_url && (
                              <img src={branding.logo_data_url} alt="" className="h-12 w-12 rounded-lg object-contain border border-slate-200 p-1" />
                            )}
                            <div>
                              <h2 className="text-lg font-extrabold" style={{ color: secondary }}>
                                {branding.agency_name || 'Super Travel Agency'}
                              </h2>
                              <p className="text-xs text-slate-500">
                                {branding.phone || '+91 98XXXXXXXX'} • {branding.email}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-extrabold uppercase" style={{ color: primary }}>
                              {tpl.badgeText}
                            </span>
                            <p className="text-xs text-slate-500">DEMO-QUOTE • {demo.duration}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="p-5 flex items-center justify-between gap-4 text-white"
                        style={{
                          backgroundColor: tpl.headerStyle === 'dark_luxury' ? secondary : primary,
                          borderBottom: `3px solid ${accent}`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          {branding.logo_data_url && (
                            <img src={branding.logo_data_url} alt="" className="h-12 w-12 rounded-lg object-contain bg-white p-1" />
                          )}
                          <div>
                            <h2 className="text-lg font-extrabold">
                              {branding.agency_name || 'Super Travel Agency'}
                            </h2>
                            <p className="text-xs opacity-85">
                              {branding.phone || '+91 98XXXXXXXX'} • {branding.address || 'India'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className="text-xs font-extrabold uppercase"
                            style={{ color: tpl.headerStyle === 'dark_luxury' ? accent : '#fff' }}
                          >
                            {tpl.badgeText}
                          </span>
                          <p className="text-xs opacity-85">Quote #DEMO-{String(tpl.number).padStart(2, '0')}</p>
                        </div>
                      </div>
                    )}

                    {/* Client Overview + Price Banner */}
                    <div className="p-5 space-y-4">
                      <div
                        className="rounded-lg p-3.5 grid grid-cols-2 gap-3 text-xs border border-slate-200"
                        style={{ backgroundColor: surface }}
                      >
                        <div>
                          <p className="font-bold text-slate-900">Guest: Rahul &amp; Priya Sharma</p>
                          <p className="text-slate-600">Travellers: 2 Adults • Private Package</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">Circuit: {demo.circuit}</p>
                          <p className="text-slate-600">Duration: {demo.duration}</p>
                        </div>
                      </div>

                      <div
                        className="rounded-lg p-3.5 text-white flex items-center justify-between"
                        style={{ backgroundColor: tpl.headerStyle === 'dark_luxury' ? secondary : primary }}
                      >
                        <div>
                          <span className="text-[10px] uppercase opacity-80 block">Total Package Price</span>
                          <span className="text-xl font-extrabold">{formatINR(demo.sampleTotal)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase opacity-80 block">Per Person</span>
                          <span className="text-base font-bold">{formatINR(Math.round(demo.sampleTotal / 2))}</span>
                        </div>
                      </div>

                      {/* Real Photo Showcase */}
                      <div className="rounded-xl overflow-hidden border border-slate-200">
                        <img src={demo.photo} alt={demo.circuit} className="h-44 w-full object-cover" />
                        <p className="px-3 py-1.5 text-[11px] font-bold text-center text-slate-700" style={{ backgroundColor: surface }}>
                          {demo.circuit} — Destination Visual Included in A4 PDF
                        </p>
                      </div>

                      {/* Day-Wise Itinerary Sample Table */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                        <div
                          className="px-3 py-2 font-bold text-white flex justify-between"
                          style={{ backgroundColor: primary }}
                        >
                          <span>Day-Wise Itinerary Plan</span>
                          <span>Sightseeing Schedule</span>
                        </div>
                        <div className="p-3 space-y-1 border-b border-slate-100" style={{ backgroundColor: altRow }}>
                          <p className="font-bold text-slate-900">Day 1 — {demo.day1Title}</p>
                          <p className="text-slate-600">{demo.day1Desc}</p>
                        </div>
                        <div className="p-3 space-y-1 bg-white">
                          <p className="font-bold text-slate-900">Day 2 — {demo.day2Title}</p>
                          <p className="text-slate-600">{demo.day2Desc}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 bg-white">
              <button
                type="button"
                onClick={() => handleDownloadSamplePdf(previewTemplate)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" /> Download Real Sample PDF
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectDesign(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100"
                >
                  <CheckCircle2 className="w-4 h-4" /> Select as Active Design
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDefaultPdfTemplate(previewTemplate.id);
                    const id = previewTemplate.id;
                    setPreviewTemplate(null);
                    navigate(crmPath(`quotations/new?templateId=${id}`));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Sparkles className="w-4 h-4" /> Select &amp; Build Quote &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
