import React, { useMemo, useState } from 'react';
import { CheckCircle2, Palette } from 'lucide-react';
import { PDF_TEMPLATES, type PdfQuotationTemplate } from '../lib/pdfTemplates';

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
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-teal-700" />
          <span className="text-xs font-bold text-slate-800">
            Selected PDF Template #{activeTpl.number}:{' '}
            <span className="text-teal-700">{activeTpl.name}</span>
          </span>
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
              {/* Visual Mini PDF Mockup */}
              <div
                className="h-14 w-full rounded-lg border border-slate-200 overflow-hidden bg-white mb-2 flex flex-col"
                style={{ backgroundColor: rgbCss(tpl.surfaceRgb) }}
              >
                {tpl.headerStyle === 'minimal_stripe' ? (
                  <>
                    <div className="h-1.5 w-full" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    <div className="flex-1 px-2 py-1 flex items-center justify-between">
                      <div className="h-2 w-10 rounded bg-slate-800/80" />
                      <div className="h-1.5 w-6 rounded" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    </div>
                  </>
                ) : tpl.headerStyle === 'split_accent' ? (
                  <div className="h-5 w-full flex">
                    <div className="flex-1" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                    <div className="w-8" style={{ backgroundColor: rgbCss(tpl.secondaryRgb) }} />
                  </div>
                ) : (
                  <div
                    className="h-5 w-full px-1.5 flex items-center justify-between"
                    style={{
                      backgroundColor:
                        tpl.headerStyle === 'dark_luxury'
                          ? rgbCss(tpl.secondaryRgb)
                          : rgbCss(tpl.primaryRgb),
                      borderBottom: `2px solid ${rgbCss(tpl.accentRgb)}`,
                    }}
                  >
                    <div className="h-1.5 w-8 rounded bg-white/80" />
                    <div className="h-1.5 w-5 rounded" style={{ backgroundColor: rgbCss(tpl.accentRgb) }} />
                  </div>
                )}
                <div className="p-1.5 space-y-1 flex-1">
                  <div className="h-1.5 w-3/4 rounded bg-slate-300/80" />
                  <div className="flex gap-1">
                    <div className="h-2 flex-1 rounded" style={{ backgroundColor: rgbCss(tpl.altRowRgb) }} />
                    <div className="h-2 w-6 rounded" style={{ backgroundColor: rgbCss(tpl.primaryRgb) }} />
                  </div>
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
