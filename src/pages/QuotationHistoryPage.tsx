import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, Edit3, FilePlus2, Receipt, Search, Trash2 } from 'lucide-react';
import { PDF_TEMPLATES } from '../lib/pdfTemplates';
import {
  crmDeleteQuotation,
  crmGetQuotation,
  crmListQuotations,
  crmUpdateQuotationStatus,
} from '../lib/workspaceStore';
import { generateQuotationPdf } from '../lib/pdfGenerator';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { Quotation, QuotationStatus } from '../types';

export const QuotationHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [downloadTemplateId, setDownloadTemplateId] = useState<string>('');

  const isAdmin = user?.role === 'admin';
  const canEditQuote = isAdmin || user?.permissions.can_create_quotations;

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await crmListQuotations(user, {
        page,
        limit: 15,
        q: q.trim(),
        status,
        dateFrom,
        dateTo,
      });

      setQuotations(res.quotations);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load quotation history', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, page, q, status, dateFrom, dateTo, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id: string, newStatus: QuotationStatus) => {
    if (!user) return;
    try {
      await crmUpdateQuotationStatus(user, id, newStatus);
      showToast(
        newStatus === 'confirmed'
          ? 'Tour Confirmed! Open Hotel & Driver Dispatch to send dated confirmation messages.'
          : `Quotation status updated to ${newStatus}.`
      );
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  // Re-generate fresh PDF in browser from saved structured summary (zero server PDF storage!)
  const handleDownloadPdf = async (id: string) => {
    if (!user) return;
    try {
      const res = await crmGetQuotation(user, id);
      const qtn = res.quotation;
      await generateQuotationPdf(
        {
          quotationCode: qtn.quotation_code,
          quotationDate: qtn.quotation_date,
          clientName: qtn.client_name,
          phone: qtn.phone,
          whatsapp: qtn.whatsapp,
          email: qtn.email,
          destinationsText: qtn.destinations_text,
          travelStartDate: qtn.travel_start_date,
          travelEndDate: qtn.travel_end_date,
          nights: qtn.nights,
          days: qtn.days,
          adults: qtn.adults,
          children: qtn.children,
          pickupLocation: qtn.pickup_location,
          dropLocation: qtn.drop_location,
          hotels: JSON.parse(qtn.hotel_summary_json || '[]'),
          vehicles: JSON.parse(qtn.vehicle_summary_json || '[]'),
          itinerary: JSON.parse(qtn.itinerary_json || '[]'),
          pricing: JSON.parse(qtn.pricing_breakdown_json || '{}'),
          inclusions: qtn.inclusions,
          exclusions: qtn.exclusions,
          termsAndConditions: qtn.terms_and_conditions,
          bookingInstructions: branding.booking_instructions || '',
          includeDestinationImages: true,
          templateId: downloadTemplateId || qtn.pdf_template || branding.default_pdf_template || 'classic-teal',
        },
        branding
      );
      showToast(`Generated ${qtn.quotation_code} PDF in browser.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not render PDF', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeleteQuotation(user, deletingId);
      showToast('Quotation deleted.');
      setDeletingId(null);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quotation History</h1>
          <p className="text-sm text-slate-500">
            View saved quotation summaries, update booking status, or re-render PDF on demand.
          </p>
        </div>
        <Link
          to={crmPath('quotations/new')}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <FilePlus2 className="w-4 h-4" />
          New Quotation
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/60 px-4 py-2.5 text-xs">
        <span className="font-semibold text-teal-900">
          Re-download PDF Style (24 Templates Available):
        </span>
        <select
          value={downloadTemplateId}
          onChange={(e) => setDownloadTemplateId(e.target.value)}
          className="rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-xs font-semibold"
        >
          <option value="">Use Quotation&rsquo;s Saved Template</option>
          {PDF_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.number} {t.name} ({t.category})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search Quote ID, client, phone..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => {
            setPage(1);
            setDateFrom(e.target.value);
          }}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => {
            setPage(1);
            setDateTo(e.target.value);
          }}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Quote ID & Date</th>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Destinations & Duration</th>
                <th className="px-4 py-3 font-semibold">Package Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">PDF & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading quotations...</td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No quotations found.</td>
                </tr>
              ) : (
                quotations.map((qtn) => (
                  <tr key={qtn.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-slate-800">{qtn.quotation_code}</p>
                      <p className="text-xs text-slate-500">{qtn.quotation_date}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{qtn.client_name}</p>
                      <p className="text-xs text-slate-500">{qtn.phone}</p>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-slate-800 truncate">{qtn.destinations_text}</p>
                      <p className="text-xs text-slate-500">
                        {qtn.travel_start_date} • {qtn.nights}N/{qtn.days}D • {qtn.total_persons} Pax
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{formatINR(qtn.quoted_package_price)}</p>
                      <p className="text-xs text-slate-500">{formatINR(qtn.per_person_price)} / pax</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={qtn.status} />
                        <select
                          value={qtn.status}
                          onChange={(e) => handleStatusChange(qtn.id, e.target.value as QuotationStatus)}
                          aria-label={`Change status for ${qtn.quotation_code}`}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {canEditQuote && (
                        <Link
                          to={crmPath(`quotations/new?quotationId=${qtn.id}`)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200 mr-1.5"
                          title="Edit quotation & regenerate PDF"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(qtn.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100 mr-1"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                      {qtn.status === 'confirmed' && (
                        <>
                          <Link
                            to={crmPath('confirmations')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 mr-1"
                            title="Send Hotel & Driver Booking Confirmations"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Dispatch
                          </Link>
                          <Link
                            to={crmPath(`gst-invoices?quotationId=${qtn.id}`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                            title="Generate GST Invoice"
                          >
                            <Receipt className="w-3.5 h-3.5" /> GST
                          </Link>
                        </>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeletingId(qtn.id)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm">
          <span className="text-slate-500">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Quotation Summary?"
        message="This permanently removes the quotation summary from Cloudflare D1."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
