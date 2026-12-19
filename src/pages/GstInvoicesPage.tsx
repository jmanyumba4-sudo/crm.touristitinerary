import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Receipt,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../lib/pricing';
import { generateGstInvoicePdf } from '../lib/pdfGenerator';
import { dispatchWhatsAppMessage } from '../lib/whatsapp';
import {
  crmDeleteGstInvoice,
  crmGetWhatsAppConfig,
  crmListGstInvoices,
  crmListQuotations,
  crmSaveGstInvoice,
  crmToggleGstFilingStatus,
} from '../lib/workspaceStore';
import type { GstInvoice, Quotation, WhatsAppIntegrationConfig } from '../types';

export const GstInvoicesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuoteId = searchParams.get('quotationId') || '';
  const openNewForm = searchParams.get('new') === '1';

  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();

  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  const [invoices, setInvoices] = useState<GstInvoice[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [waConfig, setWaConfig] = useState<WhatsAppIntegrationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(Boolean(initialQuoteId || openNewForm));

  useEffect(() => {
    if (openNewForm || initialQuoteId) {
      setShowForm(true);
    }
  }, [openNewForm, initialQuoteId]);

  const [selectedQuoteId, setSelectedQuoteId] = useState(initialQuoteId);
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [taxMonth, setTaxMonth] = useState(currentMonth);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientGstin, setClientGstin] = useState('');
  const [agencyState, setAgencyState] = useState(branding.agency_state || 'West Bengal');
  const [clientState, setClientState] = useState(branding.agency_state || 'West Bengal');
  const [agencyGstin, setAgencyGstin] = useState(branding.gst_or_reg_no || '');
  const [sacCode, setSacCode] = useState('998552');
  const [description, setDescription] = useState('Tour Package & Travel Arrangement Services');
  const [taxableAmount, setTaxableAmount] = useState<number>(0);
  const [gstRate, setGstRate] = useState<number>(5);
  const [paymentStatus, setPaymentStatus] = useState<GstInvoice['payment_status']>('paid');
  const [notes, setNotes] = useState('');

  const applyQuoteToForm = (q: Quotation) => {
    setSelectedQuoteId(q.id);
    setClientName(q.client_name);
    setClientPhone(q.whatsapp || q.phone);
    setClientEmail(q.email || '');
    setTaxableAmount(Number(q.quoted_package_price || 0));
    setDescription(
      `${q.destinations_text || 'India'} Tour Package (${q.nights}N/${q.days}D • ${q.travel_start_date} to ${q.travel_end_date}) — Ref ${q.quotation_code}`
    );
    if (q.quotation_date) {
      setTaxMonth(q.quotation_date.slice(0, 7));
    }
  };

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [invList, qRes, cfg] = await Promise.all([
        crmListGstInvoices(user),
        crmListQuotations(user, { limit: 250 }),
        crmGetWhatsAppConfig(user),
      ]);
      setInvoices(invList);
      setQuotations(qRes.quotations);
      setWaConfig(cfg);
      if (initialQuoteId) {
        const match = qRes.quotations.find((q) => q.id === initialQuoteId);
        if (match) applyQuoteToForm(match);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const taxMode: GstInvoice['tax_mode'] =
    agencyState.trim().toLowerCase() === clientState.trim().toLowerCase()
      ? 'cgst_sgst'
      : 'igst';
  const totalTax = Math.round(((Number(taxableAmount) || 0) * gstRate) / 100);
  const cgstAmount = taxMode === 'cgst_sgst' ? Math.round((totalTax / 2) * 100) / 100 : 0;
  const sgstAmount = taxMode === 'cgst_sgst' ? Math.round((totalTax - cgstAmount) * 100) / 100 : 0;
  const igstAmount = taxMode === 'igst' ? totalTax : 0;
  const grandTotal = Math.round((Number(taxableAmount) || 0) + totalTax);

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!clientName.trim() || taxableAmount <= 0) {
      showToast('Enter client name and valid taxable amount.', 'error');
      return;
    }
    const linkedQuote = quotations.find((q) => q.id === selectedQuoteId);
    const saved = await crmSaveGstInvoice(user, {
      invoice_date: invoiceDate,
      tax_month: taxMonth || invoiceDate.slice(0, 7),
      quotation_id: linkedQuote?.id,
      quotation_code: linkedQuote?.quotation_code,
      client_name: clientName.trim(),
      client_phone: clientPhone.trim(),
      client_email: clientEmail.trim(),
      client_gstin: clientGstin.trim().toUpperCase(),
      client_state: clientState.trim(),
      agency_state: agencyState.trim(),
      agency_gstin: agencyGstin.trim().toUpperCase(),
      sac_code: sacCode.trim() || '998552',
      description: description.trim(),
      taxable_amount: Number(taxableAmount) || 0,
      gst_rate: gstRate,
      tax_mode: taxMode,
      cgst_amount: cgstAmount,
      sgst_amount: sgstAmount,
      igst_amount: igstAmount,
      total_tax: totalTax,
      grand_total: grandTotal,
      payment_status: paymentStatus,
      gst_filing_status: 'pending',
      notes: notes.trim(),
    });
    generateGstInvoicePdf(saved, branding);
    showToast(`GST Invoice ${saved.invoice_number} saved & PDF downloaded!`);
    setShowForm(false);
    load();
  };

  // Monthly GST Liability Summary ("Kis Month Kitna GST Dena Hai")
  const monthlyGstSummary = useMemo(() => {
    const map = new Map<
      string,
      {
        monthKey: string;
        count: number;
        taxable: number;
        cgst: number;
        sgst: number;
        igst: number;
        totalTax: number;
        pendingTax: number;
        paidTax: number;
      }
    >();
    for (const inv of invoices) {
      const mKey = inv.tax_month || inv.invoice_date.slice(0, 7);
      const entry = map.get(mKey) || {
        monthKey: mKey,
        count: 0,
        taxable: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        pendingTax: 0,
        paidTax: 0,
      };
      entry.count += 1;
      entry.taxable += inv.taxable_amount;
      entry.cgst += inv.cgst_amount;
      entry.sgst += inv.sgst_amount;
      entry.igst += inv.igst_amount;
      entry.totalTax += inv.total_tax;
      if (inv.gst_filing_status === 'paid_and_filed') entry.paidTax += inv.total_tax;
      else entry.pendingTax += inv.total_tax;
      map.set(mKey, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }, [invoices]);

  const exportMonthlyGstCsv = () => {
    const headers = [
      'Month', 'Invoice No', 'Date', 'Client', 'Client GSTIN',
      'SAC', 'Taxable Value', 'GST Rate %', 'CGST', 'SGST', 'IGST',
      'Total GST', 'Grand Total', 'Filing Status',
    ];
    const rows = invoices.map((i) => [
      i.tax_month, i.invoice_number, i.invoice_date, i.client_name, i.client_gstin || 'B2C',
      i.sac_code, i.taxable_amount, i.gst_rate, i.cgst_amount, i.sgst_amount, i.igst_amount,
      i.total_tax, i.grand_total, i.gst_filing_status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Monthly_GST_Report_${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading GST Invoices &amp; Monthly Tax Tracker...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            GST Tax Invoices &amp; Monthly GST Payable Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Generate GST invoices with CGST/SGST/IGST split and track exact month-by-month GST liability (&ldquo;kis month kitna GST dena hai&rdquo;).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {invoices.length > 0 && (
            <button
              type="button"
              onClick={exportMonthlyGstCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" /> Export CA / GSTR-1 CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Close Form' : 'Generate New GST Invoice'}
          </button>
        </div>
      </div>

      {/* Monthly GST Liability Summary Cards / Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-teal-700" />
            Month-Wise GST Payable Summary (CGST + SGST + IGST)
          </h2>
          <span className="text-xs text-slate-500">GSTR-3B Monthly Due Reminder: 20th of next month</span>
        </div>

        {monthlyGstSummary.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            No GST invoices recorded yet. Click <strong>Generate New GST Invoice</strong> to create your first invoice and track monthly payable tax.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Tax Month</th>
                  <th className="px-3 py-2.5 font-semibold">Invoices</th>
                  <th className="px-3 py-2.5 font-semibold">Taxable Sales</th>
                  <th className="px-3 py-2.5 font-semibold">CGST</th>
                  <th className="px-3 py-2.5 font-semibold">SGST</th>
                  <th className="px-3 py-2.5 font-semibold">IGST</th>
                  <th className="px-3 py-2.5 font-semibold">Total Month GST</th>
                  <th className="px-3 py-2.5 font-semibold">Pending GST Payable</th>
                  <th className="px-3 py-2.5 font-semibold">Paid / Filed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyGstSummary.map((m) => (
                  <tr key={m.monthKey} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-bold text-slate-900">{m.monthKey}</td>
                    <td className="px-3 py-2.5">{m.count}</td>
                    <td className="px-3 py-2.5 font-medium">{formatINR(m.taxable)}</td>
                    <td className="px-3 py-2.5">{formatINR(m.cgst)}</td>
                    <td className="px-3 py-2.5">{formatINR(m.sgst)}</td>
                    <td className="px-3 py-2.5">{formatINR(m.igst)}</td>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{formatINR(m.totalTax)}</td>
                    <td className="px-3 py-2.5 font-extrabold text-rose-700">{formatINR(m.pendingTax)}</td>
                    <td className="px-3 py-2.5 font-bold text-emerald-700">{formatINR(m.paidTax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create GST Invoice Form */}
      {showForm && (
        <form
          onSubmit={handleSaveInvoice}
          className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Create GST Tax Invoice</h2>
            <select
              value={selectedQuoteId}
              onChange={(e) => {
                const found = quotations.find((q) => q.id === e.target.value);
                if (found) applyQuoteToForm(found);
                else setSelectedQuoteId('');
              }}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold max-w-sm"
            >
              <option value="">-- Auto-fill from Confirmed / Saved Quotation --</option>
              {quotations.map((q) => (
                <option key={q.id} value={q.id}>
                  [{q.status.toUpperCase()}] {q.quotation_code} — {q.client_name} ({formatINR(q.quoted_package_price)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Client Name *</label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Client Phone</label>
              <input
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Client GSTIN (Optional B2B)
              </label>
              <input
                value={clientGstin}
                onChange={(e) => setClientGstin(e.target.value)}
                placeholder="22AAAAA0000A1Z5"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Client Place of Supply (State)
              </label>
              <input
                value={clientState}
                onChange={(e) => setClientState(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Agency GSTIN
              </label>
              <input
                value={agencyGstin}
                onChange={(e) => setAgencyGstin(e.target.value)}
                placeholder="Your Agency GST Number"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Agency Home State
              </label>
              <input
                value={agencyState}
                onChange={(e) => setAgencyState(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Invoice Date</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => {
                  setInvoiceDate(e.target.value);
                  setTaxMonth(e.target.value.slice(0, 7));
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                GST Liability Month
              </label>
              <input
                type="month"
                value={taxMonth}
                onChange={(e) => setTaxMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Service Description *
              </label>
              <input
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Taxable Package Amount (INR) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={taxableAmount}
                onChange={(e) => setTaxableAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">GST Rate Slab</label>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={5}>5% (Standard Tour Operator SAC {sacCode})</option>
                <option value={12}>12% (Accommodation / Service)</option>
                <option value={18}>18% (Commission / Service Fee)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">SAC Code</label>
              <input
                value={sacCode}
                onChange={(e) => setSacCode(e.target.value)}
                placeholder="998552"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Invoice Notes / Payment Reference (Optional)
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Advance received via UPI / Balance due before check-in"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-900 p-4 text-white flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              <span className="text-slate-400 block">Tax Mode ({agencyState} → {clientState})</span>
              <span className="font-bold text-teal-300">
                {taxMode === 'cgst_sgst'
                  ? `Intra-State: CGST ${formatINR(cgstAmount)} + SGST ${formatINR(sgstAmount)}`
                  : `Inter-State: IGST ${formatINR(igstAmount)}`}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Total GST Payable ({taxMonth})</span>
              <span className="font-bold text-amber-300 text-base">{formatINR(totalTax)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Grand Invoice Total</span>
              <span className="font-extrabold text-white text-lg">{formatINR(grandTotal)}</span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as GstInvoice['payment_status'])}
                className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="paid">Client Paid</option>
                <option value="partial">Partial Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-500"
              >
                Save &amp; Download GST Invoice PDF
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Invoice Ledger Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice &amp; Month</th>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Taxable</th>
                <th className="px-4 py-3 font-semibold">GST Breakup</th>
                <th className="px-4 py-3 font-semibold">Grand Total</th>
                <th className="px-4 py-3 font-semibold">GST Return Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{inv.invoice_number}</p>
                    <p className="text-slate-500">Month: {inv.tax_month} • {inv.invoice_date}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{inv.client_name}</p>
                    <p className="text-slate-500">
                      {inv.client_state} {inv.client_gstin ? `• ${inv.client_gstin}` : '• B2C'}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatINR(inv.taxable_amount)}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-teal-800">{formatINR(inv.total_tax)} ({inv.gst_rate}%)</p>
                    <p className="text-slate-500">
                      {inv.tax_mode === 'cgst_sgst'
                        ? `CGST ${formatINR(inv.cgst_amount)} + SGST ${formatINR(inv.sgst_amount)}`
                        : `IGST ${formatINR(inv.igst_amount)}`}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">{formatINR(inv.grand_total)}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!user) return;
                        await crmToggleGstFilingStatus(user, inv.id);
                        load();
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                        inv.gst_filing_status === 'paid_and_filed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {inv.gst_filing_status === 'paid_and_filed' ? 'Paid & Filed' : 'Pending Return'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => generateGstInvoicePdf(inv, branding)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                      {waConfig && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) return;
                            const msg = `Dear ${inv.client_name}, your GST Tax Invoice ${inv.invoice_number} (${inv.tax_month}) is ready.\nTaxable: ${formatINR(inv.taxable_amount)}\nGST (${inv.gst_rate}%): ${formatINR(inv.total_tax)}\nGrand Total: ${formatINR(inv.grand_total)}\nThank you — ${branding.agency_name}`;
                            const res = await dispatchWhatsAppMessage({
                              user,
                              config: waConfig,
                              recipientType: 'client',
                              recipientName: inv.client_name,
                              recipientPhone: inv.client_phone,
                              relatedCode: inv.invoice_number,
                              message: msg,
                            });
                            if (res.ok) showToast('GST Invoice summary sent on WhatsApp!');
                          }}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          title="Send on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (!user) return;
                          await crmDeleteGstInvoice(user, inv.id);
                          showToast('Invoice deleted.');
                          load();
                        }}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete Invoice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No GST invoices generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
