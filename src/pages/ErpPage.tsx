import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import writeXlsxFile from 'write-excel-file';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  IndianRupee,
  Layers,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { formatINR } from '../lib/pricing';
import {
  crmDeleteErpBooking,
  crmDeleteErpExpense,
  crmDeleteErpVendorPayable,
  crmGetErpData,
  crmListQuotations,
  crmRecordErpClientPayment,
  crmRecordErpVendorPayment,
  crmSaveErpBooking,
  crmSaveErpExpense,
  crmSaveErpVendorPayable,
  crmSyncQuotationsToErp,
} from '../lib/workspaceStore';
import type {
  ErpBookingLedger,
  ErpExpense,
  ErpPaymentTransaction,
  ErpVendorPayable,
  Quotation,
} from '../types';

type ErpTab = 'overview' | 'receivables' | 'payables' | 'expenses';

const EXPENSE_CATEGORIES: ErpExpense['category'][] = [
  'Office Rent',
  'Staff Salary',
  'Marketing & Ads',
  'Fuel & Travel',
  'Software & Tools',
  'Misc',
];

const VENDOR_TYPES: ErpVendorPayable['vendor_type'][] = [
  'Hotel',
  'Cab / Transport',
  'DMC / Permit',
  'Guide / Activity',
  'Other',
];

const PAYMENT_MODES: ErpPaymentTransaction['mode'][] = [
  'UPI',
  'Bank Transfer',
  'Cash',
  'Card',
  'Cheque',
];

export const ErpPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = new Date().toISOString().slice(0, 10);

  const tabFromUrl = searchParams.get('tab');
  const resolvedTabFromUrl: ErpTab =
    tabFromUrl === 'receivables' || tabFromUrl === 'payables' || tabFromUrl === 'expenses'
      ? tabFromUrl
      : 'overview';

  const [activeTab, setActiveTabState] = useState<ErpTab>(resolvedTabFromUrl);

  useEffect(() => {
    setActiveTabState(resolvedTabFromUrl);
  }, [resolvedTabFromUrl]);

  const setActiveTab = (tab: ErpTab) => {
    setActiveTabState(tab);
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };
  const [bookings, setBookings] = useState<ErpBookingLedger[]>([]);
  const [payables, setPayables] = useState<ErpVendorPayable[]>([]);
  const [expenses, setExpenses] = useState<ErpExpense[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | 'open' | 'partial' | 'settled'>('all');
  const [vendorTypeFilter, setVendorTypeFilter] = useState<string>('all');

  // Booking Ledger Form State
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState('');
  const [bkClientName, setBkClientName] = useState('');
  const [bkClientPhone, setBkClientPhone] = useState('');
  const [bkDestinations, setBkDestinations] = useState('');
  const [bkStartDate, setBkStartDate] = useState(today);
  const [bkEndDate, setBkEndDate] = useState(today);
  const [bkDueDate, setBkDueDate] = useState(today);
  const [bkPackageValue, setBkPackageValue] = useState<number>(0);
  const [bkReceivedAmount, setBkReceivedAmount] = useState<number>(0);
  const [bkHotelCost, setBkHotelCost] = useState<number>(0);
  const [bkTransportCost, setBkTransportCost] = useState<number>(0);
  const [bkOtherCost, setBkOtherCost] = useState<number>(0);
  const [bkNotes, setBkNotes] = useState('');

  // Quick Client Payment Recording
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payDate, setPayDate] = useState(today);
  const [payMode, setPayMode] = useState<ErpPaymentTransaction['mode']>('UPI');
  const [payRef, setPayRef] = useState('');

  // Vendor Payable Form State
  const [showPayableForm, setShowPayableForm] = useState(false);
  const [vpVendorName, setVpVendorName] = useState('');
  const [vpVendorType, setVpVendorType] = useState<ErpVendorPayable['vendor_type']>('Hotel');
  const [vpPhone, setVpPhone] = useState('');
  const [vpQuoteCode, setVpQuoteCode] = useState('');
  const [vpServiceDate, setVpServiceDate] = useState(today);
  const [vpDueDate, setVpDueDate] = useState(today);
  const [vpTotalBill, setVpTotalBill] = useState<number>(0);
  const [vpPaidAmount, setVpPaidAmount] = useState<number>(0);
  const [vpMode, setVpMode] = useState('Bank Transfer');
  const [vpNotes, setVpNotes] = useState('');

  // Quick Vendor Payout
  const [payingVendorId, setPayingVendorId] = useState<string | null>(null);
  const [vpPayAmount, setVpPayAmount] = useState<number>(0);
  const [vpPayMode, setVpPayMode] = useState('UPI');

  // Expense Form State
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [exDate, setExDate] = useState(today);
  const [exCategory, setExCategory] = useState<ErpExpense['category']>('Office Rent');
  const [exTitle, setExTitle] = useState('');
  const [exPayee, setExPayee] = useState('');
  const [exAmount, setExAmount] = useState<number>(0);
  const [exMode, setExMode] = useState<ErpExpense['payment_mode']>('UPI');
  const [exNotes, setExNotes] = useState('');

  const loadErp = async () => {
    if (!user) return;
    try {
      const [erpRes, qRes] = await Promise.all([
        crmGetErpData(user),
        crmListQuotations(user, { limit: 500 }),
      ]);
      setBookings(erpRes.bookings);
      setPayables(erpRes.payables);
      setExpenses(erpRes.expenses);
      setQuotations(qRes.quotations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadErp();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSyncConfirmedQuotes = async () => {
    if (!user) return;
    setSyncing(true);
    try {
      const res = await crmSyncQuotationsToErp(user, quotations);
      await loadErp();
      if (res.addedBookings === 0 && res.addedPayables === 0) {
        showToast('All confirmed quotations are already synced with ERP.', 'info');
      } else {
        showToast(
          `Synced ${res.addedBookings} booking ledgers and ${res.addedPayables} vendor payables!`,
          'success'
        );
      }
    } finally {
      setSyncing(false);
    }
  };

  const applyQuoteToBookingForm = (qId: string) => {
    setSelectedQuoteId(qId);
    const q = quotations.find((item) => item.id === qId);
    if (!q) return;
    setBkClientName(q.client_name);
    setBkClientPhone(q.whatsapp || q.phone);
    setBkDestinations(q.destinations_text);
    setBkStartDate(q.travel_start_date || today);
    setBkEndDate(q.travel_end_date || today);
    setBkDueDate(q.travel_start_date || today);
    setBkPackageValue(Number(q.quoted_package_price || 0));
    try {
      const breakdown = JSON.parse(q.pricing_breakdown_json || '{}') as Record<string, number>;
      setBkHotelCost(Number(breakdown.hotelTotal || 0));
      setBkTransportCost(Number(breakdown.vehicleTotal || 0));
      setBkOtherCost(
        Number(breakdown.permitTotal || 0) +
          Number(breakdown.sightseeingTotal || 0) +
          Number(breakdown.mealsTotal || 0)
      );
    } catch {
      setBkHotelCost(0);
      setBkTransportCost(0);
      setBkOtherCost(0);
    }
    setBkNotes(`Linked to Quote ${q.quotation_code}`);
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const matchedQuote = quotations.find((q) => q.id === selectedQuoteId);
    const initialPayments: ErpPaymentTransaction[] =
      bkReceivedAmount > 0
        ? [
            {
              id: crypto.randomUUID(),
              date: today,
              amount: Number(bkReceivedAmount),
              mode: 'UPI',
              note: 'Initial booking advance',
            },
          ]
        : [];
    await crmSaveErpBooking(user, {
      quotation_id: matchedQuote?.id,
      quotation_code: matchedQuote?.quotation_code,
      client_name: bkClientName.trim(),
      client_phone: bkClientPhone.trim(),
      destinations_text: bkDestinations.trim(),
      travel_start_date: bkStartDate,
      travel_end_date: bkEndDate,
      package_value: Number(bkPackageValue) || 0,
      received_amount: Number(bkReceivedAmount) || 0,
      payment_due_date: bkDueDate,
      hotel_supplier_cost: Number(bkHotelCost) || 0,
      transport_supplier_cost: Number(bkTransportCost) || 0,
      other_supplier_cost: Number(bkOtherCost) || 0,
      payments: initialPayments,
      notes: bkNotes.trim(),
    });
    setShowBookingForm(false);
    setSelectedQuoteId('');
    setBkClientName('');
    setBkClientPhone('');
    setBkDestinations('');
    setBkPackageValue(0);
    setBkReceivedAmount(0);
    setBkHotelCost(0);
    setBkTransportCost(0);
    setBkOtherCost(0);
    setBkNotes('');
    showToast('Booking ledger saved to ERP!');
    loadErp();
  };

  const handleRecordClientPayment = async (bookingId: string) => {
    if (!user || payAmount <= 0) return;
    await crmRecordErpClientPayment(user, bookingId, {
      date: payDate,
      amount: Number(payAmount),
      mode: payMode,
      reference: payRef.trim(),
      note: 'Client installment',
    });
    setPayingBookingId(null);
    setPayAmount(0);
    setPayRef('');
    showToast('Client payment recorded!');
    loadErp();
  };

  const handleCreatePayable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await crmSaveErpVendorPayable(user, {
      vendor_name: vpVendorName.trim(),
      vendor_type: vpVendorType,
      phone: vpPhone.trim(),
      quotation_code: vpQuoteCode.trim(),
      service_date: vpServiceDate,
      due_date: vpDueDate,
      total_bill: Number(vpTotalBill) || 0,
      paid_amount: Number(vpPaidAmount) || 0,
      payment_mode: vpMode,
      notes: vpNotes.trim(),
    });
    setShowPayableForm(false);
    setVpVendorName('');
    setVpPhone('');
    setVpQuoteCode('');
    setVpTotalBill(0);
    setVpPaidAmount(0);
    setVpNotes('');
    showToast('Vendor bill added to ERP Payables!');
    loadErp();
  };

  const handleRecordVendorPayout = async (payableId: string) => {
    if (!user || vpPayAmount <= 0) return;
    await crmRecordErpVendorPayment(user, payableId, Number(vpPayAmount), vpPayMode);
    setPayingVendorId(null);
    setVpPayAmount(0);
    showToast('Vendor payment updated!');
    loadErp();
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await crmSaveErpExpense(user, {
      expense_date: exDate,
      category: exCategory,
      title: exTitle.trim(),
      vendor_or_payee: exPayee.trim(),
      amount: Number(exAmount) || 0,
      payment_mode: exMode,
      notes: exNotes.trim(),
    });
    setShowExpenseForm(false);
    setExTitle('');
    setExPayee('');
    setExAmount(0);
    setExNotes('');
    showToast('Agency expense logged in ERP!');
    loadErp();
  };

  // Live ERP Totals
  const summary = useMemo(() => {
    const confirmedTurnover = bookings.reduce((s, b) => s + Number(b.package_value || 0), 0);
    const totalCollected = bookings.reduce((s, b) => s + Number(b.received_amount || 0), 0);
    const pendingReceivables = Math.max(0, confirmedTurnover - totalCollected);

    const ledgerSupplierCost = bookings.reduce(
      (s, b) =>
        s +
        Number(b.hotel_supplier_cost || 0) +
        Number(b.transport_supplier_cost || 0) +
        Number(b.other_supplier_cost || 0),
      0
    );

    const vendorBillsTotal = payables.reduce((s, p) => s + Number(p.total_bill || 0), 0);
    const vendorPaidTotal = payables.reduce((s, p) => s + Number(p.paid_amount || 0), 0);
    const pendingPayables = Math.max(0, vendorBillsTotal - vendorPaidTotal);

    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

    // Use vendor bills if higher/detailed, else ledger supplier estimate
    const directCost = Math.max(vendorBillsTotal, ledgerSupplierCost);
    const grossTourProfit = confirmedTurnover - directCost;
    const netAgencyProfit = grossTourProfit - totalExpenses;
    const marginPct =
      confirmedTurnover > 0 ? Math.round((netAgencyProfit / confirmedTurnover) * 1000) / 10 : 0;

    const expenseByCat = EXPENSE_CATEGORIES.map((cat) => ({
      category: cat,
      amount: expenses
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + Number(e.amount || 0), 0),
    })).filter((item) => item.amount > 0);

    return {
      confirmedTurnover,
      totalCollected,
      pendingReceivables,
      vendorBillsTotal,
      vendorPaidTotal,
      pendingPayables,
      totalExpenses,
      directCost,
      grossTourProfit,
      netAgencyProfit,
      marginPct,
      expenseByCat,
    };
  }, [bookings, payables, expenses]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const statusOk = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
      const qOk =
        !q ||
        b.client_name.toLowerCase().includes(q) ||
        b.booking_code.toLowerCase().includes(q) ||
        (b.quotation_code || '').toLowerCase().includes(q) ||
        b.destinations_text.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const filteredPayables = useMemo(() => {
    return payables.filter(
      (p) => vendorTypeFilter === 'all' || p.vendor_type === vendorTypeFilter
    );
  }, [payables, vendorTypeFilter]);

  const handleExportErpExcel = async () => {
    const sheetRows = [
      [
        { value: 'Booking Code', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Quote Ref', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Client Name', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Route', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Package Value (INR)', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Received (INR)', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Balance Due (INR)', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Supplier Cost (INR)', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Est. Profit (INR)', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
        { value: 'Status', fontWeight: 'bold' as const, backgroundColor: '#0f766e', color: '#ffffff' },
      ],
      ...bookings.map((b) => {
        const supCost =
          Number(b.hotel_supplier_cost || 0) +
          Number(b.transport_supplier_cost || 0) +
          Number(b.other_supplier_cost || 0);
        const bal = Math.max(0, Number(b.package_value || 0) - Number(b.received_amount || 0));
        return [
          { type: String, value: b.booking_code },
          { type: String, value: b.quotation_code || '-' },
          { type: String, value: b.client_name },
          { type: String, value: b.destinations_text },
          { type: Number, value: Number(b.package_value || 0) },
          { type: Number, value: Number(b.received_amount || 0) },
          { type: Number, value: bal },
          { type: Number, value: supCost },
          { type: Number, value: Number(b.package_value || 0) - supCost },
          { type: String, value: b.status.toUpperCase() },
        ];
      }),
    ];

    await writeXlsxFile(sheetRows, {
      fileName: `SuperTravel_ERP_Report_${today}.xlsx`,
      sheet: 'ERP Ledgers',
    });
    showToast('ERP Excel report downloaded!');
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800 mb-2">
            <Layers className="w-3.5 h-3.5" />
            TRAVEL AGENCY ERP SUITE
          </div>
          <h1 className="text-2xl font-bold text-slate-900">ERP Accounts, Vendors &amp; Profit</h1>
          <p className="text-sm text-slate-500">
            Track client collections, hotel &amp; cab vendor payables, office expenses, and live net profit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleSyncConfirmedQuotes}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Confirmed Quotes'}
          </button>
          <button
            type="button"
            onClick={handleExportErpExcel}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Export ERP (.xlsx)
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Confirmed Turnover</span>
            <Briefcase className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatINR(summary.confirmedTurnover)}</p>
          <p className="mt-1 text-xs text-slate-500">{bookings.length} active booking ledgers</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
            <span>Client Collected</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{formatINR(summary.totalCollected)}</p>
          <p className="mt-1 text-xs font-medium text-amber-700">
            Due from clients: {formatINR(summary.pendingReceivables)}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
            <span>Vendor Payables</span>
            <ArrowUpRight className="w-4 h-4 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-950">{formatINR(summary.pendingPayables)}</p>
          <p className="mt-1 text-xs text-slate-600">
            Paid: {formatINR(summary.vendorPaidTotal)} of {formatINR(summary.vendorBillsTotal)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Agency Expenses</span>
            <Wallet className="w-4 h-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatINR(summary.totalExpenses)}</p>
          <p className="mt-1 text-xs text-slate-500">{expenses.length} logged expense entries</p>
        </div>

        <div className="rounded-2xl border border-slate-900 bg-slate-900 p-4 text-white shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-teal-300">
            <span>Net Agency Profit</span>
            <TrendingUp className="w-4 h-4 text-teal-300" />
          </div>
          <p className="mt-2 text-2xl font-bold">{formatINR(summary.netAgencyProfit)}</p>
          <p className="mt-1 text-xs text-slate-300">Net Margin: {summary.marginPct}%</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview' as ErpTab, label: 'P&L Overview', icon: TrendingUp },
          { id: 'receivables' as ErpTab, label: `Client Payments (${bookings.length})`, icon: IndianRupee },
          { id: 'payables' as ErpTab, label: `Vendor Payables (${payables.length})`, icon: Building2 },
          { id: 'expenses' as ErpTab, label: `Agency Expenses (${expenses.length})`, icon: CreditCard },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: P&L OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Live Profit &amp; Loss Statement</h2>
                <p className="text-xs text-slate-500">
                  Real-time ERP accounting across tour sales, hotel/cab supplier costs, and office overhead.
                </p>
              </div>
              <span className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                Margin: {summary.marginPct}%
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="font-medium text-slate-700">1. Confirmed Tour Revenue (Sales)</span>
                <span className="font-bold text-slate-900">{formatINR(summary.confirmedTurnover)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-amber-50/60 px-4 py-3">
                <span className="font-medium text-slate-700">2. Direct Supplier Cost (Hotels, Cabs &amp; Permits)</span>
                <span className="font-bold text-amber-800">- {formatINR(summary.directCost)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3">
                <span className="font-semibold text-teal-900">Gross Tour Profit</span>
                <span className="font-bold text-teal-900">{formatINR(summary.grossTourProfit)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-rose-50/60 px-4 py-3">
                <span className="font-medium text-slate-700">3. Operating Overhead (Rent, Salary, Ads, Misc)</span>
                <span className="font-bold text-rose-700">- {formatINR(summary.totalExpenses)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3.5 text-white">
                <span className="font-bold">Net Agency Profit</span>
                <span className="text-lg font-extrabold text-emerald-300">
                  {formatINR(summary.netAgencyProfit)}
                </span>
              </div>
            </div>

            {/* Cash Position Bar */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Collection Progress ({summary.confirmedTurnover > 0 ? Math.round((summary.totalCollected / summary.confirmedTurnover) * 100) : 0}%)</span>
                <span>
                  {formatINR(summary.totalCollected)} / {formatINR(summary.confirmedTurnover)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${summary.confirmedTurnover > 0 ? Math.min(100, (summary.totalCollected / summary.confirmedTurnover) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Expense Breakdown + Connected CRM Tools */}
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Operating Expense Mix</h3>
              {summary.expenseByCat.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No expenses logged yet. Add office rent, salary, or ad spend in the Expenses tab.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {summary.expenseByCat.map((item) => {
                    const pct =
                      summary.totalExpenses > 0
                        ? Math.round((item.amount / summary.totalExpenses) * 100)
                        : 0;
                    return (
                      <div key={item.category} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700">{item.category}</span>
                          <span className="font-bold text-slate-900">
                            {formatINR(item.amount)} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Connected ERP Operations</h3>
              <div className="grid grid-cols-1 gap-2">
                <Link
                  to={crmPath('confirmations')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" /> Hotel &amp; Driver Dispatch
                  </span>
                  <span className="text-teal-700">Open →</span>
                </Link>
                <Link
                  to={crmPath('gst-invoices')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span className="inline-flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-indigo-600" /> GST Invoices &amp; Tax Due
                  </span>
                  <span className="text-teal-700">Open →</span>
                </Link>
                <Link
                  to={crmPath('revenue')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span className="inline-flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-700" /> Revenue &amp; Staff Incentives
                  </span>
                  <span className="text-teal-700">Open →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLIENT PAYMENTS (AR) */}
      {activeTab === 'receivables' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search client, quote or route..."
                  className="rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={bookingStatusFilter}
                onChange={(e) =>
                  setBookingStatusFilter(e.target.value as 'all' | 'open' | 'partial' | 'settled')
                }
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="open">Unpaid (Open)</option>
                <option value="partial">Partial Advance</option>
                <option value="settled">Fully Paid</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowBookingForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="w-4 h-4" /> Add Booking Ledger
            </button>
          </div>

          {showBookingForm && (
            <form
              onSubmit={handleCreateBooking}
              className="rounded-2xl border border-teal-200 bg-white p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">New Booking Financial Ledger</h3>
                <select
                  value={selectedQuoteId}
                  onChange={(e) => applyQuoteToBookingForm(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                >
                  <option value="">-- Optional: Auto-fill from Quotation --</option>
                  {quotations.slice(0, 60).map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.quotation_code} • {q.client_name} ({formatINR(q.quoted_package_price)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={bkClientName}
                  onChange={(e) => setBkClientName(e.target.value)}
                  placeholder="Client Name *"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={bkClientPhone}
                  onChange={(e) => setBkClientPhone(e.target.value)}
                  placeholder="Client Phone"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  value={bkDestinations}
                  onChange={(e) => setBkDestinations(e.target.value)}
                  placeholder="Destinations (e.g. Gangtok + Pelling) *"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tour Start</label>
                  <input
                    type="date"
                    value={bkStartDate}
                    onChange={(e) => setBkStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tour End</label>
                  <input
                    type="date"
                    value={bkEndDate}
                    onChange={(e) => setBkEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Payment Due Date</label>
                  <input
                    type="date"
                    value={bkDueDate}
                    onChange={(e) => setBkDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Package Value (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={bkPackageValue}
                    onChange={(e) => setBkPackageValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Advance Received (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={bkReceivedAmount}
                    onChange={(e) => setBkReceivedAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hotel Net Cost (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={bkHotelCost}
                    onChange={(e) => setBkHotelCost(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Transport Net Cost (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={bkTransportCost}
                    onChange={(e) => setBkTransportCost(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Other / Permits Cost (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={bkOtherCost}
                    onChange={(e) => setBkOtherCost(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Notes</label>
                  <input
                    value={bkNotes}
                    onChange={(e) => setBkNotes(e.target.value)}
                    placeholder="Payment terms / remarks"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookingForm(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Save Ledger
                </button>
              </div>
            </form>
          )}

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No ERP booking ledgers yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Click <strong>Sync Confirmed Quotes</strong> above to import confirmed quotations automatically, or add one manually.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => {
                const balanceDue = Math.max(0, b.package_value - b.received_amount);
                const supplierCost =
                  Number(b.hotel_supplier_cost || 0) +
                  Number(b.transport_supplier_cost || 0) +
                  Number(b.other_supplier_cost || 0);
                const estProfit = b.package_value - supplierCost;
                const isPaying = payingBookingId === b.id;

                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">
                            {b.booking_code}
                          </span>
                          {b.quotation_code && (
                            <span className="text-xs font-semibold text-slate-500">
                              Quote: {b.quotation_code}
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              b.status === 'settled'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.status === 'partial'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {b.status === 'settled' ? 'Paid' : b.status === 'partial' ? 'Partial' : 'Unpaid'}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-slate-900">
                          {b.client_name}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            • {b.destinations_text} ({b.travel_start_date} to {b.travel_end_date})
                          </span>
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div>
                          <span className="block text-slate-500">Package Value</span>
                          <strong className="text-sm text-slate-900">{formatINR(b.package_value)}</strong>
                        </div>
                        <div>
                          <span className="block text-slate-500">Received</span>
                          <strong className="text-sm text-emerald-700">{formatINR(b.received_amount)}</strong>
                        </div>
                        <div>
                          <span className="block text-slate-500">Balance Due</span>
                          <strong className="text-sm text-rose-700">{formatINR(balanceDue)}</strong>
                        </div>
                        <div>
                          <span className="block text-slate-500">Est. Profit</span>
                          <strong className="text-sm text-teal-800">{formatINR(estProfit)}</strong>
                        </div>
                        <div className="flex items-center gap-2">
                          {balanceDue > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayingBookingId(isPaying ? null : b.id);
                                setPayAmount(balanceDue);
                              }}
                              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                              + Record Payment
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              if (!user) return;
                              await crmDeleteErpBooking(user, b.id);
                              showToast('Booking ledger removed.');
                              loadErp();
                            }}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600"
                            title="Delete Ledger"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {isPaying && (
                      <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-3 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Amount (₹)</label>
                          <input
                            type="number"
                            min={1}
                            value={payAmount}
                            onChange={(e) => setPayAmount(Number(e.target.value))}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Date</label>
                          <input
                            type="date"
                            value={payDate}
                            onChange={(e) => setPayDate(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mode</label>
                          <select
                            value={payMode}
                            onChange={(e) => setPayMode(e.target.value as ErpPaymentTransaction['mode'])}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          >
                            {PAYMENT_MODES.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">UTR / Ref</label>
                          <input
                            value={payRef}
                            onChange={(e) => setPayRef(e.target.value)}
                            placeholder="UPI / Ref ID"
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRecordClientPayment(b.id)}
                          className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                          Confirm Receipt
                        </button>
                      </div>
                    )}

                    {b.payments && b.payments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {b.payments.map((tx) => (
                          <span
                            key={tx.id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700"
                          >
                            <strong>{formatINR(tx.amount)}</strong> • {tx.mode} • {tx.date}
                            {tx.reference ? ` (${tx.reference})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VENDOR PAYABLES (AP) */}
      {activeTab === 'payables' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <select
              value={vendorTypeFilter}
              onChange={(e) => setVendorTypeFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm w-fit"
            >
              <option value="all">All Vendor Types</option>
              {VENDOR_TYPES.map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowPayableForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="w-4 h-4" /> Add Vendor Bill
            </button>
          </div>

          {showPayableForm && (
            <form
              onSubmit={handleCreatePayable}
              className="rounded-2xl border border-teal-200 bg-white p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">New Hotel / Fleet / Supplier Payable</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={vpVendorName}
                  onChange={(e) => setVpVendorName(e.target.value)}
                  placeholder="Vendor / Hotel / Driver Name *"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={vpVendorType}
                  onChange={(e) => setVpVendorType(e.target.value as ErpVendorPayable['vendor_type'])}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {VENDOR_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
                <input
                  value={vpPhone}
                  onChange={(e) => setVpPhone(e.target.value)}
                  placeholder="Vendor Phone / UPI"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={vpQuoteCode}
                  onChange={(e) => setVpQuoteCode(e.target.value)}
                  placeholder="Linked Quote Code (optional)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Service Date</label>
                  <input
                    type="date"
                    value={vpServiceDate}
                    onChange={(e) => setVpServiceDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={vpDueDate}
                    onChange={(e) => setVpDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Total Bill (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={vpTotalBill}
                    onChange={(e) => setVpTotalBill(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Already Paid (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={vpPaidAmount}
                    onChange={(e) => setVpPaidAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Payment Mode</label>
                  <select
                    value={vpMode}
                    onChange={(e) => setVpMode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Notes</label>
                  <input
                    value={vpNotes}
                    onChange={(e) => setVpNotes(e.target.value)}
                    placeholder="Room block / cab details"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPayableForm(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Save Payable
                </button>
              </div>
            </form>
          )}

          {filteredPayables.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No vendor bills added yet. Sync confirmed quotes or click <strong>Add Vendor Bill</strong>.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Vendor / Supplier</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Total Bill</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Balance Due</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayables.map((p) => {
                    const due = Math.max(0, p.total_bill - p.paid_amount);
                    const isPaying = payingVendorId === p.id;
                    return (
                      <React.Fragment key={p.id}>
                        <tr className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{p.vendor_name}</p>
                            <p className="text-xs text-slate-500">{p.notes || p.service_date}</p>
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-slate-700">{p.vendor_type}</td>
                          <td className="px-4 py-3 text-xs font-mono text-slate-600">
                            {p.quotation_code || p.booking_ref || '-'}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">{formatINR(p.total_bill)}</td>
                          <td className="px-4 py-3 text-emerald-700 font-semibold">{formatINR(p.paid_amount)}</td>
                          <td className="px-4 py-3 text-rose-700 font-bold">{formatINR(due)}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                p.status === 'paid'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : p.status === 'partial'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              {due > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPayingVendorId(isPaying ? null : p.id);
                                    setVpPayAmount(due);
                                  }}
                                  className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                  Pay Vendor
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!user) return;
                                  await crmDeleteErpVendorPayable(user, p.id);
                                  showToast('Vendor bill removed.');
                                  loadErp();
                                }}
                                className="text-slate-400 hover:text-rose-600 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isPaying && (
                          <tr className="bg-amber-50/50">
                            <td colSpan={8} className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="text-xs font-semibold text-slate-700">
                                  Record Vendor Payout:
                                </span>
                                <input
                                  type="number"
                                  min={1}
                                  max={due}
                                  value={vpPayAmount}
                                  onChange={(e) => setVpPayAmount(Number(e.target.value))}
                                  className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm"
                                />
                                <select
                                  value={vpPayMode}
                                  onChange={(e) => setVpPayMode(e.target.value)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm"
                                >
                                  {PAYMENT_MODES.map((m) => (
                                    <option key={m} value={m}>
                                      {m}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleRecordVendorPayout(p.id)}
                                  className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                                >
                                  Save Payout
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AGENCY EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Total Operating Overhead: <strong className="text-slate-900">{formatINR(summary.totalExpenses)}</strong>
            </p>
            <button
              type="button"
              onClick={() => setShowExpenseForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="w-4 h-4" /> Log Expense
            </button>
          </div>

          {showExpenseForm && (
            <form
              onSubmit={handleCreateExpense}
              className="rounded-2xl border border-teal-200 bg-white p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">Record Operating Expense</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={exDate}
                    onChange={(e) => setExDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Category</label>
                  <select
                    value={exCategory}
                    onChange={(e) => setExCategory(e.target.value as ErpExpense['category'])}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={exAmount}
                    onChange={(e) => setExAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  value={exTitle}
                  onChange={(e) => setExTitle(e.target.value)}
                  placeholder="Expense Title (e.g. Meta Lead Ads Dec) *"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={exPayee}
                  onChange={(e) => setExPayee(e.target.value)}
                  placeholder="Paid To / Vendor"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={exMode}
                  onChange={(e) => setExMode(e.target.value as ErpExpense['payment_mode'])}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                </select>
              </div>
              <input
                value={exNotes}
                onChange={(e) => setExNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseForm(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Save Expense
                </button>
              </div>
            </form>
          )}

          {expenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No agency expenses logged yet. Click <strong>Log Expense</strong> to track office rent, salaries, or marketing spend.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Expense &amp; Payee</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenses.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-xs text-slate-600">{ex.expense_date}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {ex.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{ex.title}</p>
                        <p className="text-xs text-slate-500">
                          {ex.vendor_or_payee || 'Internal'} {ex.notes ? `• ${ex.notes}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{ex.payment_mode}</td>
                      <td className="px-4 py-3 font-bold text-rose-700">{formatINR(ex.amount)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) return;
                            await crmDeleteErpExpense(user, ex.id);
                            showToast('Expense deleted.');
                            loadErp();
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
