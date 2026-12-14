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
} from 'lucide-react';
import { crmGetDashboard, crmListQuotations } from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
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
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickFilter, setQuickFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [allQuotes, setAllQuotes] = useState<Quotation[]>([]);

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
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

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
            to="/supertravelagency/inquiries/new"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <PlusCircle className="w-4 h-4" />
            New Inquiry
          </Link>
          <Link
            to="/supertravelagency/quotations/new"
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
              to="/supertravelagency/drive-storage"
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
              to="/supertravelagency/pricing"
              className="rounded-xl border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
            >
              Package Rates
            </Link>
            <Link
              to="/supertravelagency/plans"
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
                  to="/supertravelagency/revenue"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                >
                  <TrendingUp className="w-4 h-4" /> Revenue &amp; Staff Incentives
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <Link
                to="/supertravelagency/templates"
                className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 hover:border-teal-500 transition-colors flex items-center gap-3"
              >
                <Palette className="w-5 h-5 text-teal-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">PDF Templates</p>
                  <p className="text-[11px] text-slate-600">24 itinerary design demos</p>
                </div>
              </Link>
              <Link
                to="/supertravelagency/whatsapp"
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">WhatsApp Integration</p>
                  <p className="text-[11px] text-slate-500">Quotes &amp; instant dispatch</p>
                </div>
              </Link>
              <Link
                to="/supertravelagency/confirmations"
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Hotel &amp; Driver Dispatch</p>
                  <p className="text-[11px] text-slate-500">Confirmations with dates</p>
                </div>
              </Link>
              <Link
                to="/supertravelagency/itineraries"
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Custom Itineraries</p>
                  <p className="text-[11px] text-slate-500">Save &amp; reuse day plans</p>
                </div>
              </Link>
              <Link
                to="/supertravelagency/gst-invoices"
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-teal-400 transition-colors flex items-center gap-3"
              >
                <Receipt className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">GST Invoices &amp; Tax</p>
                  <p className="text-[11px] text-slate-500">Monthly GST payable ledger</p>
                </div>
              </Link>
            </div>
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
            <Link to="/supertravelagency/clients" className="text-sm font-semibold text-teal-700 hover:underline px-2">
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
                        to={`/supertravelagency/quotations/new?inquiryId=${inq.id}`}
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
            <div className="space-y-2.5">
              {data.destinationReport.map((item) => (
                <div
                  key={item.destination}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{item.destination}</p>
                    <p className="text-xs text-slate-500">
                      {item.quotations} quotation(s) • {item.confirmed} confirmed
                    </p>
                  </div>
                  <p className="font-bold text-teal-800">{formatINR(item.totalValue)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
