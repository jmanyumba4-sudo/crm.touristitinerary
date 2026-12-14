import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Save, Trash2, Upload } from 'lucide-react';
import { PdfTemplateSelector } from '../components/PdfTemplateSelector';
import { apiRequest } from '../lib/api';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import type { AgencyBranding } from '../types';

async function compressLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxW = 320;
        const maxH = 160;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Prefer PNG to preserve transparency if small enough, else JPEG
        let dataUrl = canvas.toDataURL('image/png');
        if (dataUrl.length > 160_000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        }
        if (dataUrl.length > 190_000) {
          reject(new Error('Logo is still too large after compression. Please use a simpler logo.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const BrandingSettingsPage: React.FC = () => {
  const { branding, refreshBranding } = useBranding();
  const { showToast } = useToast();
  const [form, setForm] = useState<AgencyBranding>(branding);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(branding);
  }, [branding]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Please upload a PNG, JPEG, or WebP logo.', 'error');
      return;
    }
    try {
      const dataUrl = await compressLogoFile(file);
      setForm((prev) => ({ ...prev, logo_data_url: dataUrl }));
      showToast('Logo optimized for PDF & dashboard.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Logo upload failed', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/branding', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refreshBranding();
      showToast('Branding settings saved and applied!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save branding', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Branding & PDF Settings</h1>
        <p className="text-sm text-slate-500">
          Customize your agency identity, logo, colors, and default PDF quotation terms.
        </p>
      </div>

      {/* Logo & Identity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">1. Company Logo & Brand Colors</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex h-24 w-44 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3">
            {form.logo_data_url ? (
              <img
                src={form.logo_data_url}
                alt="Agency Logo Preview"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <div className="text-center text-slate-400">
                <ImageIcon className="w-7 h-7 mx-auto mb-1" />
                <span className="text-xs">No Logo</span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800">
                <Upload className="w-4 h-4" />
                Upload Logo (PNG/JPG)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logo_data_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logo_data_url: '' })}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Automatically resized and compressed in your browser before saving to D1.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Agency Name *</label>
            <input
              required
              value={form.agency_name}
              onChange={(e) => setForm({ ...form, agency_name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Brand Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-300 cursor-pointer"
              />
              <input
                value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Secondary Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.secondary_color}
                onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-300 cursor-pointer"
              />
              <input
                value={form.secondary_color}
                onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">2. Contact & Office Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number</label>
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">GST / Registration No (Optional)</label>
            <input
              value={form.gst_or_reg_no}
              onChange={(e) => setForm({ ...form, gst_or_reg_no: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Agency State (For CGST/SGST vs IGST)</label>
            <input
              value={form.agency_state || ''}
              onChange={(e) => setForm({ ...form, agency_state: e.target.value })}
              placeholder="e.g. West Bengal, Delhi, Maharashtra"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Office Address *</label>
          <input
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Default Quotation PDF Template Picker (24 Templates) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Default Quotation PDF Design (24 Premium Templates)
          </h2>
          <p className="text-xs text-slate-500">
            Choose your agency&rsquo;s default PDF template. You can still switch among all 24 templates per quotation.
          </p>
        </div>
        <PdfTemplateSelector
          value={form.default_pdf_template || 'classic-teal'}
          onChange={(tplId) => setForm({ ...form, default_pdf_template: tplId })}
        />
      </div>

      {/* PDF Templates */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">4. Default Quotation PDF Text</h2>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">PDF Footer Note</label>
          <input
            value={form.pdf_footer_text}
            onChange={(e) => setForm({ ...form, pdf_footer_text: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Default Inclusions</label>
            <textarea
              rows={4}
              value={form.default_inclusions}
              onChange={(e) => setForm({ ...form, default_inclusions: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Default Exclusions</label>
            <textarea
              rows={4}
              value={form.default_exclusions}
              onChange={(e) => setForm({ ...form, default_exclusions: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Terms & Conditions</label>
          <textarea
            rows={4}
            value={form.terms_and_conditions}
            onChange={(e) => setForm({ ...form, terms_and_conditions: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Booking Instructions</label>
          <textarea
            rows={3}
            value={form.booking_instructions}
            onChange={(e) => setForm({ ...form, booking_instructions: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Branding Settings'}
        </button>
      </div>
    </form>
  );
};
