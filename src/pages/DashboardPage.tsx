import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardList,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  PlusCircle,
  MapPin,
  CalendarDays,
  Search,
  HardDrive,
  CreditCard,
  ExternalLink,
  TrendingUp,
  Receipt,
  MessageCircle,
  BookOpen,
  Palette,
  Layers,
} from 'lucide-react';
import { crmGetDashboard, crmListQuotations } from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useCrmPath } from '../lib/agencySlug';
import { StatusBadge } from '../components/StatusBadge';
import type { Inquiry, Quotation } from '../types';

interface DashboardData {
  kpis: {
    totalClients: number;
    totalInquiries: number;
    totalQuotations: number;
    pendingInquiries: number;
    quotedInquiries: number;
    confirmedBookings: number;
    cancelledInquiries: number;
    confirmedValue: number;
  };
  recentInquiries: Inquiry[];
  dateWiseHistory: Array<{
    quotation_date: string;
    count: number;
    total_quoted_value: number;
    confirmed_count: number;
  }>;
  destinationReport: Array<{
    destination: string;
    quotations: number;
    confirmed: number;
    totalValue: number;
  }>;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { crmPath } = useCrmPath();
  const cacheKey = user ? `sta_dash_cache_${user.company_id}` : '';
  const initialDash = (() => {
    if (!cacheKey || typeof sessionStorage === 'undefined') return null;
    try {
      const raw = sessionStorage.getItem(cacheKey);
      return raw ? (JSON.parse(raw) as { data: DashboardData; quotes: Quotation[] }) : null;
    } catch {
      return null;
    }
  })();

  const [data, setData] = useState<DashboardData | null>(initialDash?.data || null);
  const [loading, setLoading] = useState(!initialDash);
  const [error, setError] = useState('');
  const [quickFilter, setQuickFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [allQuotes, setAllQuotes] = useState<Quotation[]>(initialDash?.quotes || []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      crmGetDashboard(user),
      crmListQuotations(user, { limit: 1000 }),
    ])
      .then(([res, qRes]) => {
        if (active) {
          setData(res);
          setAllQuotes(qRes.quotations);
          try {
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem(
                `sta_dash_cache_${user.company_id}`,
                JSON.stringify({ data: res, quotes: qRes.quotations.slice(0, 60) })
              );
            }
          } catch {
            // Ignore cache quota error
          }
        }
      })
      .catch((err) => {
        if (active && !initialDash) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        {error || 'Dashboard unavailable.'}
      </div>
    );
  }

  const kpis = [
    { label: 'Total Clients', value: data.kpis.totalClients, icon: Users, color: 'text-teal-700 bg-teal-50' },
    { label: 'Total Inquiries', value: data.kpis.totalInquiries, icon: ClipboardList, color: 'text-sky-700 bg-sky-50' },
    { label: 'Quotations Generated', value: data.kpis.totalQuotations, icon: FileText, color: 'text-indigo-700 bg-indigo-50' },
    { label: 'Pending Inquiries', value: data.kpis.pendingInquiries, icon: Clock, color: 'text-amber-700 bg-amber-50' },
    { label: 'Confirmed Bookings', value: data.kpis.confirmedBookings, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Cancelled Inquiries', value: data.kpis.cancelledInquiries, icon: XCircle, color: 'text-rose-700 bg-rose-50' },
  ];

  const filteredRecent = data.recentInquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const q = quickFilter.trim().toLowerCase();
    const matchesQ =
      !q ||
      inq.client_name.toLowerCase().includes(q) ||
      inq.phone.toLowerCase().includes(q) ||
      inq.destinations_text.toLowerCase().includes(q) ||
      inq.inquiry_code.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Agency Overview</h1>
          <p className="text-sm text-slate-500">
            Track inquiries, quotations, and Sikkim, Darjeeling & Pan-India bookings
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to={crmPath('erp')}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-100"
          >
            <Layers className="w-4 h-4" />
            ERP &amp; Accounts
          </Link>
          <Link
            to={crmPath('inquiries/new')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <PlusCircle className="w-4 h-4" />
            New Inquiry
          </Link>
          <Link
            to={crmPath('quotations/new')}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 shadow-xs"
          >
            <FileText className="w-4 h-4" />
            Generate Quotation
          </Link>
        </div>
      </div>

      {/* Connected Google Drive & CRM Pricing Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            user?.drive_folder_url
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-amber-200 bg-amber-50/70'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`rounded-xl p-2.5 shrink-0 ${
                user?.drive_folder_url
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <HardDrive className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-slate-900">Google Drive Workspace</p>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    user?.drive_folder_url
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 text-white'
                  }`}
                >
                  {user?.drive_folder_url ? 'Connected' : 'Not Connected'}
                </span>
              </div>
              <p className="text-xs text-slate-600 truncate mt-0.5">
                {user?.drive_folder_url
                  ? user.drive_folder_url
                  : 'Connect your company Google Drive folder to keep backups & Excel exports under your control.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {user?.drive_folder_url && (
              <a
                href={user.drive_folder_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Open <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <Link
              to={crmPath('drive-storage')}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {user?.drive_folder_url ? 'Change / Remove Drive' : 'Connect Drive'}
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-teal-100 p-2.5 text-teal-800 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">CRM Subscription &amp; Pricing</p>
              <p className="text-xs text-slate-600 mt-0.5">
                <strong>1-Month Free Trial (₹0)</strong> &middot; Monthly <strong>₹2,000</strong> &middot; Yearly{' '}
                <strong>₹6,000 Only</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={crmPath('pricing')}
              className="rounded-xl border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
            >
              Package Rates
            </Link>
            <Link
              to={crmPath('plans')}
              className="rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
            >
              View CRM Plans
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className={`inline-flex rounded-xl p-2 ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
              <p className="text-xs font-medium text-slate-500 mt-0.5">{item.label}</p>
            </div>
          );
        })}
      </div>

      {/* Confirmed Value Strip + Monthly / Yearly Revenue & CRM Quick Actions */}
      {(() => {
        const nowYm = new Date().toISOString().slice(0, 7);
        const nowY = nowYm.slice(0, 4);
        const confirmed = allQuotes.filter((q) => q.status === 'confirmed');
        const thisMonthRev = confirmed
          .filter((q) => (q.quotation_date || q.created_at).startsWith(nowYm))
          .reduce((s, q) => s + Number(q.quoted_package_price || 0), 0);
        const thisYearRev = confirmed
          .filter((q) => (q.quotation_date || q.created_at).startsWith(nowY))
          .reduce((s, q) => s + Number(q.quoted_package_price || 0), 0);

        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-r from-teal-700 to-slate-900 p-5 text-white grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div>
                <p className="text-xs uppercase tracking-wider text-teal-200 font-semibold">
                  This Month Revenue ({nowYm})
                </p>
                <p className="text-2xl font-bold mt-0.5">{formatINR(thisMonthRev)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-teal-200 font-semibold">
                  Year {nowY} Revenue
                </p>
                <p className="text-2xl font-bold mt-0.5">{formatINR(thisYearRev)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-teal-200 font-semibold">
                  All-Time Confirmed Value
                </p>
                <p className="text-2xl font-bold mt-0.5">{formatINR(data.kpis.confirmedValue)}</p>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <Link
                  to={crmPath('revenue')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                >
                  <TrendingUp className="w-4 h-4" /> Revenue &amp; Staff Incentives
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <Link
                to={crmPath('templates')}
                className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 hover:border-teal-500 transition-colors flex items-center gap-3"
              >
                <Palette className="w-5 h-5 text-teal-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">PDF Templates</p>
                  <p className="text-[11px] text-slate-600">24 itinerary design demos</p>
                </div>
              </Link>
              <Link
                to={crmPath('whatsapp')}
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">WhatsApp Integration</p>
                  <p className="text-[11px] text-slate-500">Quotes &amp; instant dispatch</p>
                </div>
              </Link>
              <Link
                to={crmPath('confirmations')}
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Hotel &amp; Driver Dispatch</p>
                  <p className="text-[11px] text-slate-500">Confirmations with dates</p>
                </div>
              </Link>
              <Link
                to={crmPath('itineraries')}
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Custom Itineraries</p>
                  <p className="text-[11px] text-slate-500">Save &amp; reuse day plans</p>
                </div>
              </Link>
              <Link
                to={crmPath('gst-invoices')}
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <Receipt className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">GST Invoices &amp; Tax</p>
                  <p className="text-[11px] text-slate-500">Monthly GST payable ledger</p>
                </div>
              </Link>
            </div>

            {/* Interactive SVG Charts & Analytics Strip */}
            {(() => {
              const months6: Array<{ ym: string; label: string; quoted: number; confirmedVal: number; count: number }> = [];
              const base = new Date();
              for (let m = 5; m >= 0; m--) {
                const dt = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() - m, 1));
                const ym = dt.toISOString().slice(0, 7);
                const label = dt.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' });
                months6.push({ ym, label, quoted: 0, confirmedVal: 0, count: 0 });
              }
              for (const q of allQuotes) {
                const ym = (q.quotation_date || q.created_at || '').slice(0, 7);
                const bucket = months6.find((b) => b.ym === ym);
                if (!bucket) continue;
                bucket.count += 1;
                bucket.quoted += Number(q.quoted_package_price || 0);
                if (q.status === 'confirmed') bucket.confirmedVal += Number(q.quoted_package_price || 0);
              }
              const maxVal = Math.max(1, ...months6.map((b) => Math.max(b.quoted, b.confirmedVal)));
              const trendPts = months6
                .map((b, idx) => {
                  const cx = 30 + idx * 54;
                  const cy = 108 - Math.round((b.confirmedVal / maxVal) * 88);
                  return `${cx},${cy}`;
                })
                .join(' ');

              const totalPipeline = Math.max(
                1,
                data.kpis.confirmedBookings +
                  data.kpis.quotedInquiries +
                  data.kpis.pendingInquiries +
                  data.kpis.cancelledInquiries
              );
              const convPct = data.kpis.totalInquiries
                ? Math.round((data.kpis.confirmedBookings / data.kpis.totalInquiries) * 100)
                : 0;
              const r = 42;
              const circ = 2 * Math.PI * r;
              const segs = [
                { label: 'Confirmed', count: data.kpis.confirmedBookings, color: '#059669' },
                { label: 'Quoted', count: data.kpis.quotedInquiries, color: '#0284c7' },
                { label: 'Pending', count: data.kpis.pendingInquiries, color: '#d97706' },
                { label: 'Cancelled', count: data.kpis.cancelledInquiries, color: '#e11d48' },
              ];
              let offsetAcc = 0;

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">
                          6-Month Quoted Pipeline vs Confirmed Revenue
                        </h2>
                        <p className="text-[11px] text-slate-500">
                          Light bar: Total Quoted &bull; Teal bar &amp; trend line: Confirmed Revenue
                        </p>
                      </div>
                      <Link
                        to={crmPath('revenue')}
                        className="text-xs font-bold text-teal-700 hover:underline"
                      >
                        Full Revenue Report &rarr;
                      </Link>
                    </div>
                    <svg viewBox="0 0 340 132" className="w-full h-40">
                      <line x1="12" y1="108" x2="328" y2="108" stroke="#e2e8f0" strokeWidth="1" />
                      {months6.map((b, idx) => {
                        const qH = Math.max(4, Math.round((b.quoted / maxVal) * 88));
                        const cH = Math.max(b.confirmedVal > 0 ? 5 : 2, Math.round((b.confirmedVal / maxVal) * 88));
                        const xBase = 20 + idx * 54;
                        return (
                          <g key={b.ym}>
                            <title>{`${b.ym}: Quoted ${formatINR(b.quoted)} | Confirmed ${formatINR(b.confirmedVal)} (${b.count} quotes)`}</title>
                            <rect x={xBase} y={108 - qH} width="12" height={qH} rx="3" fill="#cbd5e1" />
                            <rect x={xBase + 14} y={108 - cH} width="14" height={cH} rx="3" fill="#0f766e" />
                            <text x={xBase + 13} y="124" fontSize="9.5" textAnchor="middle" fill="#475569" fontWeight="600">
                              {b.label}
                            </text>
                          </g>
                        );
                      })}
                      <polyline fill="none" stroke="#14b8a6" strokeWidth="2.2" points={trendPts} />
                    </svg>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Inquiry Conversion Funnel</h2>
                      <p className="text-[11px] text-slate-500">
                        Live booking closure breakdown across your agency
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <svg viewBox="0 0 110 110" className="w-32 h-32 shrink-0">
                        <circle cx="55" cy="55" r={r} fill="transparent" stroke="#f1f5f9" strokeWidth="14" />
                        {segs.map((seg) => {
                          const len = (seg.count / totalPipeline) * circ;
                          const dashOffset = -offsetAcc;
                          offsetAcc += len;
                          return (
                            <circle
                              key={seg.label}
                              cx="55"
                              cy="55"
                              r={r}
                              fill="transparent"
                              stroke={seg.color}
                              strokeWidth="14"
                              strokeDasharray={`${len.toFixed(2)} ${circ.toFixed(2)}`}
                              strokeDashoffset={dashOffset.toFixed(2)}
                              transform="rotate(-90 55 55)"
                            />
                          );
                        })}
                        <text x="55" y="53" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">
                          {convPct}%
                        </text>
                        <text x="55" y="65" textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748b">
                          Confirmed
                        </text>
                      </svg>
                      <div className="flex-1 space-y-2 text-xs">
                        {segs.map((seg) => (
                          <div key={seg.label} className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-slate-700">
                              <span
                                className="inline-block w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: seg.color }}
                              />
                              {seg.label}
                            </span>
                            <span className="font-bold text-slate-900">{seg.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}

      {/* Recent Client Records with Search & Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Client Records</h2>
            <p className="text-xs text-slate-500">Quick filter across your latest inquiries</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={quickFilter}
                onChange={(e) => setQuickFilter(e.target.value)}
                placeholder="Search name, phone, destination..."
                className="rounded-xl border border-slate-300 pl-9 pr-3 py-1.5 text-sm w-56 focus:border-teal-600"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="quoted">Quoted</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <Link to={crmPath('clients')} className="text-sm font-semibold text-teal-700 hover:underline px-2">
              View All →
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Inquiry ID</th>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Destinations</th>
                <th className="px-4 py-3 font-semibold">Travel Dates</th>
                <th className="px-4 py-3 font-semibold">Pax</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecent.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching inquiries found. Create a new inquiry to get started.
                  </td>
                </tr>
              ) : (
                filteredRecent.map((inq) => (
                  <tr key={inq.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {inq.inquiry_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{inq.client_name}</p>
                      <p className="text-xs text-slate-500">{inq.phone}</p>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-slate-700">
                      {inq.destinations_text}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {inq.travel_start_date} ({inq.nights}N/{inq.days}D)
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {inq.adults}A{inq.children > 0 ? ` + ${inq.children}C` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inq.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={crmPath(`quotations/new?inquiryId=${inq.id}`)}
                        className="inline-flex items-center rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                      >
                        Quote
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reports Grid: Date-wise History + Destination-wise Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="w-5 h-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">Date-wise Quotation History</h2>
          </div>
          {data.dateWiseHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No quotations generated yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.dateWiseHistory.map((d) => (
                <div
                  key={d.quotation_date}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{d.quotation_date}</p>
                    <p className="text-xs text-slate-500">
                      {d.count} quote(s) • {d.confirmed_count} confirmed
                    </p>
                  </div>
                  <p className="font-bold text-slate-900">{formatINR(d.total_quoted_value)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">Destination-wise Reports</h2>
          </div>
          {data.destinationReport.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Destination analytics appear once quotations are saved.
            </p>
          ) : (
            <div className="space-y-3">
              {(() => {
                const maxDestVal = Math.max(
                  1,
                  ...data.destinationReport.map((d) => Number(d.totalValue || 0))
                );
                return data.destinationReport.map((item) => {
                  const pct = Math.max(8, Math.round((Number(item.totalValue || 0) / maxDestVal) * 100));
                  return (
                    <div
                      key={item.destination}
                      className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-800">{item.destination}</p>
                          <p className="text-xs text-slate-500">
                            {item.quotations} quotation(s) • {item.confirmed} confirmed
                          </p>
                        </div>
                        <p className="font-bold text-teal-800">{formatINR(item.totalValue)}</p>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
