import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Palette } from 'lucide-react';
import { getTemplateDemoMeta, PDF_TEMPLATES, type PdfQuotationTemplate } from '../lib/pdfTemplates';
import { useCrmPath } from '../lib/agencySlug';

interface PdfTemplateSelectorProps {
  value: string;
  onChange: (templateId: string) => void;
  compact?: boolean;
}

function rgbCss(rgb: [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export const PdfTemplateSelector: React.FC<PdfTemplateSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const { crmPath } = useCrmPath();
  const [category, setCategory] = useState<string>('All');
  const categories = ['All', 'Classic', 'Luxury', 'Regional', 'Modern', 'Minimal', 'Executive'];

  const filtered = useMemo(() => {
    if (category === 'All') return PDF_TEMPLATES;
    return PDF_TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  const activeTpl = PDF_TEMPLATES.find((t) => t.id === value) || PDF_TEMPLATES[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap justify-between w-full">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-teal-700" />
            <span className="text-xs font-bold text-slate-800">
              PDF Template #{activeTpl.number}:{' '}
              <span className="text-teal-700">{activeTpl.name}</span>
            </span>
          </div>
          <Link
            to={crmPath('templates')}
            className="text-[11px] font-bold text-teal-700 hover:underline"
          >
            Browse All 24 Demos &rarr;
          </Link>
        </div>
        <div className="flex flex-wrap gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                category === cat
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid gap-2.5 overflow-y-auto pr-1 ${
          compact
            ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 max-h-72'
            : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-h-96'
        }`}
      >
        {filtered.map((tpl: PdfQuotationTemplate) => {
          const selected = tpl.id === activeTpl.id;
          const demoMeta = getTemplateDemoMeta(tpl.id);
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onChange(tpl.id)}
              className={`group relative rounded-xl border p-2 text-left transition-all ${
                selected
                  ? 'border-teal-600 ring-2 ring-teal-500/30 bg-teal-50/40'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {/* Visual Mini PDF Mockup with Demo Photo */}
              <div
                className="h-20 w-full rounded-lg border border-slate-200 overflow-hidden bg-white mb-2 flex flex-col"
                style={{ backgroundColor: rgbCss(tpl.surfaceRgb) }}
              >
                {tpl.headerStyle === 'minimal_stripe' ? (
                  <>
                    <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    <div className="px-2 py-0.5 flex items-center justify-between bg-white">
                      <div className="h-1.5 w-10 rounded bg-slate-800/80" />
                      <div className="h-1 w-5 rounded" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    </div>
                  </>
                ) : tpl.headerStyle === 'split_accent' ? (
                  <div className="h-4 w-full flex shrink-0">
                    <div className="flex-1" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    <div className="w-7" style={{ backgroundColor: rgbCss(tpl.secondaryRgb) }} />
                  </div>
                ) : (
                  <div
                    className="h-4 w-full px-1.5 flex items-center justify-between shrink-0"
                    style={{
                      backgroundColor:
                        tpl.headerStyle === 'dark_luxury'
                          ? rgbCss(tpl.secondaryRgb)
                          : rgbCss(tpl.primaryRgb),
                      borderBottom: `1.5px solid ${rgbCss(tpl.accentRgb)}`,
                    }}
                  >
                    <div className="h-1 w-8 rounded bg-white/80" />
                    <div className="h-1 w-4 rounded" style={{ backgroundColor: rgbCss(tpl.accentRgb) }} />
                  </div>
                )}
                <img src={demoMeta.photo} alt="" loading="lazy" className="h-8 w-full object-cover" />
                <div className="p-1 flex items-center justify-between gap-1 flex-1">
                  <div className="h-1.5 flex-1 rounded" style={{ backgroundColor: rgbCss(tpl.altRowRgb) }} />
                  <div className="h-1.5 w-5 rounded" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                </div>
              </div>

              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-slate-900">
                    #{tpl.number} {tpl.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">
                    {tpl.category} • {tpl.fontFamily === 'times' ? 'Serif' : 'Sans'}
                  </p>
                </div>
                {selected && <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
