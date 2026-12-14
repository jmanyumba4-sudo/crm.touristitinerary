import React from 'react';
import { CheckCircle2, Download, Eye, Sparkles } from 'lucide-react';
import { getTemplateDemoMeta, type PdfQuotationTemplate } from '../lib/pdfTemplates';
import { formatINR } from '../lib/pricing';

function rgbCss(rgb: [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

interface PdfTemplateDemoCardProps {
  template: PdfQuotationTemplate;
  agencyName: string;
  logoUrl?: string;
  isSelected: boolean;
  onSelect: () => void;
  onPreview: () => void;
  onUseInQuote: () => void;
  onDownloadSample: () => void;
}

export const PdfTemplateDemoCard: React.FC<PdfTemplateDemoCardProps> = ({
  template,
  agencyName,
  logoUrl,
  isSelected,
  onSelect,
  onPreview,
  onUseInQuote,
  onDownloadSample,
}) => {
  const demo = getTemplateDemoMeta(template.id);
  const primary = rgbCss(template.primaryRgb);
  const secondary = rgbCss(template.secondaryRgb);
  const accent = rgbCss(template.accentRgb);
  const surface = rgbCss(template.surfaceRgb);
  const altRow = rgbCss(template.altRowRgb);
  const isSerif = template.fontFamily === 'times';

  return (
    <div
      className={`group rounded-2xl border bg-white shadow-2xs overflow-hidden transition-all flex flex-col justify-between ${
        isSelected
          ? 'border-teal-600 ring-2 ring-teal-500/30'
          : 'border-slate-200 hover:border-teal-300 hover:shadow-md'
      }`}
    >
      {/* Visual Mini A4 Brochure Mockup (Like Demo Image!) */}
      <div
        onClick={onPreview}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPreview();
        }}
        className="cursor-pointer p-3 bg-slate-100/80 border-b border-slate-200"
      >
        <div
          className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs"
          style={{
            backgroundColor: surface,
            borderColor: template.headerStyle === 'framed_classic' ? accent : '#e2e8f0',
            borderWidth: template.headerStyle === 'framed_classic' ? '2px' : '1px',
            fontFamily: isSerif ? 'Georgia, Cambria, "Times New Roman", serif' : 'inherit',
          }}
        >
          {/* Template Header Preview */}
          {template.headerStyle === 'minimal_stripe' ? (
            <div className="bg-white border-b border-slate-200">
              <div className="h-1.5 w-full" style={{ backgroundColor: primary }} />
              <div className="px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {logoUrl && (
                    <img src={logoUrl} alt="" className="h-6 w-6 rounded object-contain bg-white border border-slate-100 p-0.5 shrink-0" />
                  )}
                  <p className="truncate text-[11px] font-bold" style={{ color: secondary }}>
                    {agencyName || 'Super Travel Agency'}
                  </p>
                </div>
                <span className="text-[9px] font-extrabold uppercase shrink-0" style={{ color: primary }}>
                  {template.badgeText}
                </span>
              </div>
            </div>
          ) : template.headerStyle === 'split_accent' ? (
            <div className="flex items-stretch text-white" style={{ borderBottom: `2px solid ${accent}` }}>
              <div className="flex-1 px-3 py-2 flex items-center gap-2 min-w-0" style={{ backgroundColor: primary }}>
                {logoUrl && (
                  <img src={logoUrl} alt="" className="h-6 w-6 rounded object-contain bg-white p-0.5 shrink-0" />
                )}
                <p className="truncate text-[11px] font-bold">{agencyName || 'Super Travel Agency'}</p>
              </div>
              <div className="px-2.5 py-2 flex flex-col justify-center items-end shrink-0" style={{ backgroundColor: secondary }}>
                <span className="text-[8px] font-extrabold tracking-wide">{template.badgeText}</span>
                <span className="text-[8px] opacity-80">{demo.duration}</span>
              </div>
            </div>
          ) : (
            <div
              className="px-3 py-2 flex items-center justify-between gap-2 text-white"
              style={{
                backgroundColor: template.headerStyle === 'dark_luxury' ? secondary : primary,
                borderBottom: `2.5px solid ${accent}`,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                {logoUrl && (
                  <img src={logoUrl} alt="" className="h-6 w-6 rounded object-contain bg-white p-0.5 shrink-0" />
                )}
                <p className="truncate text-[11px] font-bold">{agencyName || 'Super Travel Agency'}</p>
              </div>
              <span
                className="text-[8px] font-extrabold tracking-wide shrink-0"
                style={{ color: template.headerStyle === 'dark_luxury' ? accent : '#ffffff' }}
              >
                {template.badgeText}
              </span>
            </div>
          )}

          {/* Destination Demo Photo Banner + Price Strip */}
          <div className="relative h-24 w-full overflow-hidden">
            <img
              src={demo.photo}
              alt={demo.circuit}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end justify-between p-2.5 text-white">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold">{demo.circuit}</p>
                <p className="text-[9px] text-slate-200">{demo.duration} • Custom Itinerary Demo</p>
              </div>
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-extrabold shrink-0"
                style={{ backgroundColor: primary, color: '#ffffff' }}
              >
                {formatINR(demo.sampleTotal)}
              </span>
            </div>
          </div>

          {/* Sample Itinerary Rows inside the Brochure Demo */}
          <div className="p-2.5 space-y-1.5 text-[10px]">
            <div className="rounded-md px-2 py-1 flex items-center justify-between" style={{ backgroundColor: altRow }}>
              <span className="font-bold text-slate-800 truncate">
                <span style={{ color: primary }}>Day 1:</span> {demo.day1Title}
              </span>
              <span className="text-[9px] text-slate-500 shrink-0 ml-1">Arrival</span>
            </div>
            <div className="rounded-md px-2 py-1 flex items-center justify-between bg-white border border-slate-100">
              <span className="font-bold text-slate-800 truncate">
                <span style={{ color: primary }}>Day 2:</span> {demo.day2Title}
              </span>
              <span className="text-[9px] text-slate-500 shrink-0 ml-1">Sightseeing</span>
            </div>
            <div className="flex items-center justify-between pt-0.5 text-[9px] text-slate-500">
              <span className="truncate">{demo.hotelSample}</span>
              <span className="font-semibold shrink-0 ml-2" style={{ color: primary }}>
                Click to preview full page &rarr;
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Title, Category & Direct Actions */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                #{template.number}
              </span>
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                {template.category}
              </span>
              <span className="text-[10px] text-slate-400">
                {isSerif ? 'Serif' : 'Sans'}
              </span>
            </div>
            <h3 className="mt-1 text-sm font-bold text-slate-900">{template.name}</h3>
            <p className="text-xs text-slate-500 line-clamp-2">{template.tagline}</p>
          </div>
          {isSelected && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
              <CheckCircle2 className="w-3 h-3" /> Selected
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSelect}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
              isSelected
                ? 'bg-emerald-700 text-white'
                : 'border border-teal-600 bg-teal-50 text-teal-900 hover:bg-teal-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isSelected ? 'Active Design' : 'Select Design'}
          </button>
          <button
            type="button"
            onClick={onUseInQuote}
            className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> Use in Quote
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
          >
            <Eye className="w-3.5 h-3.5" /> View Full Itinerary Demo
          </button>
          <button
            type="button"
            onClick={onDownloadSample}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
          >
            <Download className="w-3.5 h-3.5" /> Sample PDF
          </button>
        </div>
      </div>
    </div>
  );
};
