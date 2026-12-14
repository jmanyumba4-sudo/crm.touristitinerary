import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Copy,
  Download,
  IndianRupee,
  MessageCircle,
  Save,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { formatINR } from '../lib/pricing';
import { generateStaffIncentivePdf } from '../lib/pdfGenerator';
import { dispatchWhatsAppMessage } from '../lib/whatsapp';
import {
  crmGetWhatsAppConfig,
  crmListQuotations,
  crmListStaffIncentiveData,
  crmSaveStaffIncentiveRule,
  crmToggleStaffPayout,
} from '../lib/workspaceStore';
import type {
  AuthUser,
  Quotation,
  StaffIncentivePayout,
  StaffIncentiveRule,
  WhatsAppIntegrationConfig,
} from '../types';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const RevenueIncentivesPage: React.FC = () => {
  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();

  const currentYear = String(new Date().getFullYear());
  const currentMonthKey = new Date().toISOString().slice(0, 7);

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [staffDirectory, setStaffDirectory] = useState<AuthUser[]>([]);
  const [rules, setRules] = useState<StaffIncentiveRule[]>([]);
  const [payouts, setPayouts] = useState<StaffIncentivePayout[]>([]);
  const [waConfig, setWaConfig] = useState<WhatsAppIntegrationConfig | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedYear, setSelectedYear] = useState<string>(currentYear);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey);

  // Rule Editor State
  const [editingStaffKey, setEditingStaffKey] = useState<string | null>(null);
  const [ruleType, setRuleType] = useState<'percentage' | 'flat_per_booking'>('percentage');
  const [rateValue, setRateValue] = useState<number>(5);
  const [monthlyTarget, setMonthlyTarget] = useState<number>(200000);
  const [targetBonus, setTargetBonus] = useState<number>(5000);
  const [staffPhoneInput, setStaffPhoneInput] = useState<string>('');
  const [ruleNotes, setRuleNotes] = useState<string>('');

  const loadAll = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [qRes, incRes, waCfg] = await Promise.all([
        crmListQuotations(user, { limit: 1000 }),
        crmListStaffIncentiveData(user),
        crmGetWhatsAppConfig(user),
      ]);
      setQuotations(qRes.quotations);
      setRules(incRes.rules);
      setPayouts(incRes.payouts);
      setWaConfig(waCfg);

      if (user.role === 'admin') {
        try {
          const usersRes = await apiRequest<{ users: AuthUser[] }>('/api/users');
          setStaffDirectory(usersRes.users || []);
        } catch {
          setStaffDirectory([user]);
        }
      } else {
        setStaffDirectory([user]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const yearsList = useMemo(() => {
    const yrs = new Set<string>([currentYear]);
    for (const q of quotations) {
      const y = (q.quotation_date || q.created_at || '').slice(0, 4);
      if (/^\d{4}$/.test(y)) yrs.add(y);
    }
    return Array.from(yrs).sort((a, b) => b.localeCompare(a));
  }, [quotations, currentYear]);

  // Yearly Overview
  const yearlyStats = useMemo(() => {
    const map = new Map<
      string,
      { year: string; totalQuotes: number; confirmedBookings: number; confirmedRevenue: number; totalQuoted: number }
    >();
    for (const q of quotations) {
      const yr = (q.quotation_date || q.created_at || '').slice(0, 4) || currentYear;
      const entry = map.get(yr) || {
        year: yr,
        totalQuotes: 0,
        confirmedBookings: 0,
        confirmedRevenue: 0,
        totalQuoted: 0,
      };
      entry.totalQuotes += 1;
      entry.totalQuoted += Number(q.quoted_package_price || 0);
      if (q.status === 'confirmed') {
        entry.confirmedBookings += 1;
        entry.confirmedRevenue += Number(q.quoted_package_price || 0);
      }
      map.set(yr, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.year.localeCompare(a.year));
  }, [quotations, currentYear]);

  // Monthly Revenue for Selected Year
  const monthlyStats = useMemo(() => {
    const rows = MONTHS.map((label, idx) => {
      const mKey = `${selectedYear}-${String(idx + 1).padStart(2, '0')}`;
      return {
        monthKey: mKey,
        label: `${label} ${selectedYear}`,
        shortLabel: label,
        totalQuotes: 0,
        confirmedBookings: 0,
        confirmedRevenue: 0,
        totalQuoted: 0,
      };
    });
    for (const q of quotations) {
      const qDate = q.quotation_date || q.created_at.slice(0, 10);
      if (!qDate.startsWith(selectedYear)) continue;
      const mIdx = Number(qDate.slice(5, 7)) - 1;
      if (mIdx < 0 || mIdx > 11) continue;
      rows[mIdx].totalQuotes += 1;
      rows[mIdx].totalQuoted += Number(q.quoted_package_price || 0);
      if (q.status === 'confirmed') {
        rows[mIdx].confirmedBookings += 1;
        rows[mIdx].confirmedRevenue += Number(q.quoted_package_price || 0);
      }
    }
    return rows;
  }, [quotations, selectedYear]);

  const maxMonthlyRevenue = useMemo(
    () => Math.max(1, ...monthlyStats.map((m) => m.confirmedRevenue)),
    [monthlyStats]
  );

  const selectedYearTotals = useMemo(() => {
    return monthlyStats.reduce(
      (acc, m) => ({
        quotes: acc.quotes + m.totalQuotes,
        bookings: acc.bookings + m.confirmedBookings,
        revenue: acc.revenue + m.confirmedRevenue,
      }),
      { quotes: 0, bookings: 0, revenue: 0 }
    );
  }, [monthlyStats]);

  const activeMonthRow = useMemo(
    () => monthlyStats.find((m) => m.monthKey === selectedMonthKey) || monthlyStats[new Date().getMonth()],
    [monthlyStats, selectedMonthKey]
  );

  // Staff Revenue & Incentive Breakdown for selectedMonthKey (or All Year if selectedMonthKey === 'ALL_YEAR')
  const staffRows = useMemo(() => {
    const staffMap = new Map<
      string,
      {
        staffKey: string;
        staffName: string;
        staffEmail: string;
        staffPhone: string;
        quotesCount: number;
        bookings: Quotation[];
        confirmedRevenue: number;
      }
    >();

    for (const su of staffDirectory) {
      staffMap.set(su.id, {
        staffKey: su.id,
        staffName: su.full_name,
        staffEmail: su.email,
        staffPhone: su.phone || '',
        quotesCount: 0,
        bookings: [],
        confirmedRevenue: 0,
      });
    }

    for (const q of quotations) {
      const qDate = q.quotation_date || q.created_at.slice(0, 10);
      const matchesPeriod =
        selectedMonthKey === 'ALL_YEAR'
          ? qDate.startsWith(selectedYear)
          : qDate.startsWith(selectedMonthKey);
      if (!matchesPeriod) continue;

      const sKey = q.assigned_staff_id || q.created_by || 'agency-owner';
      const sName = q.assigned_staff_name || q.created_by_name || user?.full_name || 'Agency Owner';
      const dirMatch = staffDirectory.find((d) => d.id === sKey || d.full_name === sName);

      const entry = staffMap.get(sKey) || {
        staffKey: sKey,
        staffName: sName,
        staffEmail: dirMatch?.email || '',
        staffPhone: dirMatch?.phone || '',
        quotesCount: 0,
        bookings: [],
        confirmedRevenue: 0,
      };
      entry.quotesCount += 1;
      if (q.status === 'confirmed') {
        entry.bookings.push(q);
        entry.confirmedRevenue += Number(q.quoted_package_price || 0);
      }
      staffMap.set(sKey, entry);
    }

    return Array.from(staffMap.values())
      .map((row) => {
        const rule = rules.find((r) => r.staff_key === row.staffKey);
        const type = rule?.incentive_type || 'percentage';
        const val = rule ? rule.rate_value : 5; // Sensible 5% default preview
        const target = rule?.monthly_target || 200000;
        const bonus = rule?.target_bonus || 0;
        const baseIncentive =
          type === 'percentage'
            ? Math.round((row.confirmedRevenue * val) / 100)
            : Math.round(row.bookings.length * val);
        const achievedTarget =
          selectedMonthKey !== 'ALL_YEAR' && target > 0 && row.confirmedRevenue >= target;
        const earnedBonus = achievedTarget ? bonus : 0;
        const totalIncentive = baseIncentive + earnedBonus;

        const payoutRec = payouts.find(
          (p) => p.staff_key === row.staffKey && p.month_key === selectedMonthKey
        );

        return {
          ...row,
          staffPhone: rule?.staff_phone || row.staffPhone,
          rule,
          ruleType: type,
          rateValue: val,
          monthlyTarget: target,
          targetBonus: bonus,
          achievedTarget,
          baseIncentive,
          earnedBonus,
          totalIncentive,
          payoutStatus: payoutRec?.status || 'pending',
        };
      })
      .sort((a, b) => b.confirmedRevenue - a.confirmedRevenue);
  }, [quotations, staffDirectory, rules, payouts, selectedMonthKey, selectedYear, user?.full_name]);

  const openRuleEditor = (row: (typeof staffRows)[number]) => {
    setEditingStaffKey(row.staffKey);
    setRuleType(row.ruleType);
    setRateValue(row.rateValue);
    setMonthlyTarget(row.monthlyTarget);
    setTargetBonus(row.targetBonus);
    setStaffPhoneInput(row.staffPhone);
    setRuleNotes(row.rule?.notes || '');
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingStaffKey) return;
    const row = staffRows.find((r) => r.staffKey === editingStaffKey);
    if (!row) return;
    await crmSaveStaffIncentiveRule(user, {
      staff_key: row.staffKey,
      staff_name: row.staffName,
      staff_email: row.staffEmail,
      staff_phone: staffPhoneInput.trim(),
      incentive_type: ruleType,
      rate_value: Number(rateValue) || 0,
      monthly_target: Number(monthlyTarget) || 0,
      target_bonus: Number(targetBonus) || 0,
      notes: ruleNotes,
    });
    showToast(`Incentive rule saved for ${row.staffName}.`);
    setEditingStaffKey(null);
    loadAll();
  };

  const buildStaffShareText = (row: (typeof staffRows)[number]) => {
    const periodLabel =
      selectedMonthKey === 'ALL_YEAR' ? `Full Year ${selectedYear}` : selectedMonthKey;
    const rateLabel =
      row.ruleType === 'percentage'
        ? `${row.rateValue}% of Confirmed Revenue`
        : `${formatINR(row.rateValue)} per Confirmed Booking`;
    return (
      `*${branding.agency_name || 'Super Travel Agency'} — Staff Revenue & Incentive Summary*\n` +
      `Period: *${periodLabel}*\n` +
      `Staff Member: *${row.staffName}*\n` +
      `Quotations Sent: ${row.quotesCount}\n` +
      `Confirmed Bookings: *${row.bookings.length}*\n` +
      `Total Revenue Generated: *${formatINR(row.confirmedRevenue)}*\n` +
      `Incentive Formula: ${rateLabel}\n` +
      `Base Incentive: ${formatINR(row.baseIncentive)}\n` +
      (row.earnedBonus > 0 ? `Target Bonus Achieved: +${formatINR(row.earnedBonus)}\n` : '') +
      `*Total Incentive Payable: ${formatINR(row.totalIncentive)}*\n` +
      `Payout Status: ${row.payoutStatus.toUpperCase()}\n` +
      `\nKeep up the great work! Thank you — ${branding.agency_name || 'Management'}`
    );
  };

  const handleShareWhatsApp = async (row: (typeof staffRows)[number]) => {
    if (!user || !waConfig) return;
    const msg = buildStaffShareText(row);
    const res = await dispatchWhatsAppMessage({
      user,
      config: waConfig,
      recipientType: 'staff',
      recipientName: row.staffName,
      recipientPhone: row.staffPhone,
      relatedCode: selectedMonthKey,
      message: msg,
    });
    if (res.ok) {
      showToast(`Shared ${row.staffName}'s revenue & incentive summary via WhatsApp!`);
    } else {
      showToast(res.error || 'Could not dispatch WhatsApp message', 'error');
    }
  };

  const handleTogglePayout = async (row: (typeof staffRows)[number]) => {
    if (!user) return;
    const nextStatus = row.payoutStatus === 'paid' ? 'pending' : 'paid';
    await crmToggleStaffPayout(user, {
      staff_key: row.staffKey,
      staff_name: row.staffName,
      month_key: selectedMonthKey,
      revenue_generated: row.confirmedRevenue,
      incentive_amount: row.totalIncentive,
      status: nextStatus,
    });
    showToast(
      `Marked ${row.staffName}'s incentive as ${nextStatus === 'paid' ? 'PAID' : 'PENDING'}.`
    );
    loadAll();
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading Revenue &amp; Staff Incentives...</div>;
  }

  const allTimeRevenue = yearlyStats.reduce((s, y) => s + y.confirmedRevenue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Monthly &amp; Yearly Revenue + Staff Incentives
          </h1>
          <p className="text-sm text-slate-500">
            Track agency turnover month-by-month and year-by-year, calculate each staff member&rsquo;s incentive, and share clear earnings statements directly with your team.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedYear}
            onChange={(e) => {
              const yr = e.target.value;
              setSelectedYear(yr);
              if (selectedMonthKey !== 'ALL_YEAR') {
                setSelectedMonthKey(`${yr}-${selectedMonthKey.slice(5, 7)}`);
              }
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
          >
            {yearsList.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
          <select
            value={selectedMonthKey}
            onChange={(e) => setSelectedMonthKey(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
          >
            <option value="ALL_YEAR">Full Year {selectedYear} (All Months)</option>
            {monthlyStats.map((m) => (
              <option key={m.monthKey} value={m.monthKey}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Revenue KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Selected Month Revenue</span>
            <IndianRupee className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(activeMonthRow?.confirmedRevenue || 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeMonthRow?.confirmedBookings || 0} confirmed in {activeMonthRow?.label}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{selectedYear} Annual Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-800">
            {formatINR(selectedYearTotals.revenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {selectedYearTotals.bookings} confirmed of {selectedYearTotals.quotes} quotes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>All-Time Confirmed Revenue</span>
            <BarChart3 className="w-4 h-4 text-indigo-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatINR(allTimeRevenue)}</p>
          <p className="mt-1 text-xs text-slate-500">Across {yearlyStats.length} active year(s)</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Staff Incentive Pool (Period)</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700">
            {formatINR(staffRows.reduce((s, r) => s + r.totalIncentive, 0))}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {staffRows.length} team member(s) tracked
          </p>
        </div>
      </div>

      {/* Monthly Bar Chart & Yearly Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Month-by-Month Confirmed Revenue ({selectedYear})
            </h2>
            <span className="text-xs text-slate-500">Click any month bar to filter Staff Incentives</span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-48 pt-4 border-b border-slate-100">
            {monthlyStats.map((m) => {
              const pct = Math.max(4, Math.round((m.confirmedRevenue / maxMonthlyRevenue) * 100));
              const isSelected = selectedMonthKey === m.monthKey;
              return (
                <button
                  key={m.monthKey}
                  type="button"
                  onClick={() => setSelectedMonthKey(m.monthKey)}
                  className="flex flex-col items-center justify-end h-full group"
                  title={`${m.label}: ${formatINR(m.confirmedRevenue)} (${m.confirmedBookings} bookings)`}
                >
                  <span className="text-[9px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {m.confirmedRevenue > 0 ? `${Math.round(m.confirmedRevenue / 1000)}k` : '0'}
                  </span>
                  <div
                    className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                      isSelected
                        ? 'bg-teal-700'
                        : m.confirmedRevenue > 0
                          ? 'bg-teal-500/75 group-hover:bg-teal-600'
                          : 'bg-slate-200'
                    }`}
                    style={{ height: `${m.confirmedRevenue > 0 ? pct : 6}%` }}
                  />
                  <span
                    className={`mt-1.5 text-[11px] font-semibold ${
                      isSelected ? 'text-teal-800 underline' : 'text-slate-500'
                    }`}
                  >
                    {m.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Month</th>
                  <th className="px-3 py-2 font-semibold">Quotes</th>
                  <th className="px-3 py-2 font-semibold">Confirmed</th>
                  <th className="px-3 py-2 font-semibold text-right">Confirmed Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyStats.map((m) => (
                  <tr
                    key={m.monthKey}
                    onClick={() => setSelectedMonthKey(m.monthKey)}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      selectedMonthKey === m.monthKey ? 'bg-teal-50/60 font-semibold' : ''
                    }`}
                  >
                    <td className="px-3 py-2 text-slate-900">{m.label}</td>
                    <td className="px-3 py-2">{m.totalQuotes}</td>
                    <td className="px-3 py-2 text-emerald-700 font-semibold">{m.confirmedBookings}</td>
                    <td className="px-3 py-2 text-right font-bold text-slate-900">
                      {formatINR(m.confirmedRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Yearly Summary Table */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Yearly Revenue Comparison</h2>
          <div className="space-y-2.5">
            {yearlyStats.map((yr) => (
              <div
                key={yr.year}
                className={`rounded-xl border p-4 ${
                  yr.year === selectedYear
                    ? 'border-teal-600 bg-teal-50/50'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">Year {yr.year}</span>
                  <span className="text-xs font-semibold text-emerald-700">
                    {yr.confirmedBookings} Confirmed
                  </span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {formatINR(yr.confirmedRevenue)}
                </p>
                <p className="text-[11px] text-slate-500">
                  Total Quoted Pipeline: {formatINR(yr.totalQuoted)} ({yr.totalQuotes} quotes)
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Revenue & Incentive Share Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" />
              Staff Revenue Share &amp; Incentive Statements (
              {selectedMonthKey === 'ALL_YEAR' ? `Year ${selectedYear}` : selectedMonthKey})
            </h2>
            <p className="text-xs text-slate-500">
              Set each staff member&rsquo;s commission % or flat per-booking incentive, and share clear WhatsApp / PDF statements so staff know exact revenue &amp; earnings.
            </p>
          </div>
        </div>

        {editingStaffKey && (
          <form
            onSubmit={handleSaveRule}
            className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 space-y-3"
          >
            <p className="text-sm font-bold text-teal-900">
              Configure Incentive Rule:{' '}
              {staffRows.find((r) => r.staffKey === editingStaffKey)?.staffName}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Incentive Type
                </label>
                <select
                  value={ruleType}
                  onChange={(e) => setRuleType(e.target.value as 'percentage' | 'flat_per_booking')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="percentage">% of Confirmed Revenue</option>
                  <option value="flat_per_booking">Flat INR per Confirmed Booking</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {ruleType === 'percentage' ? 'Commission %' : 'Amount / Booking (INR)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={rateValue}
                  onChange={(e) => setRateValue(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Revenue Target (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={monthlyTarget}
                  onChange={(e) => setMonthlyTarget(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bonus on Target (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={targetBonus}
                  onChange={(e) => setTargetBonus(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Staff WhatsApp Number
                </label>
                <input
                  value={staffPhoneInput}
                  onChange={(e) => setStaffPhoneInput(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingStaffKey(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <Save className="w-3.5 h-3.5" /> Save Rule
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Staff Member</th>
                <th className="px-4 py-3 font-semibold">Quotes / Confirmed</th>
                <th className="px-4 py-3 font-semibold">Revenue Generated</th>
                <th className="px-4 py-3 font-semibold">Incentive Rule</th>
                <th className="px-4 py-3 font-semibold">Payable Incentive</th>
                <th className="px-4 py-3 font-semibold">Payout</th>
                <th className="px-4 py-3 font-semibold text-right">Share Statement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffRows.map((row) => (
                <tr key={row.staffKey} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{row.staffName}</p>
                    <p className="text-xs text-slate-500">
                      {row.staffEmail || 'Team Member'} {row.staffPhone ? `• ${row.staffPhone}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {row.quotesCount} sent /{' '}
                    <span className="font-bold text-emerald-700">{row.bookings.length} confirmed</span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatINR(row.confirmedRevenue)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => openRuleEditor(row)}
                      className="text-left text-teal-700 hover:underline font-semibold"
                    >
                      {row.ruleType === 'percentage'
                        ? `${row.rateValue}% of revenue`
                        : `${formatINR(row.rateValue)} / booking`}
                      {row.targetBonus > 0 && ` (+${formatINR(row.targetBonus)} @ ${formatINR(row.monthlyTarget)})`}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-extrabold text-amber-700">{formatINR(row.totalIncentive)}</p>
                    {row.achievedTarget && row.earnedBonus > 0 && (
                      <p className="text-[10px] font-semibold text-emerald-700">
                        Includes Target Bonus {formatINR(row.earnedBonus)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleTogglePayout(row)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        row.payoutStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {row.payoutStatus === 'paid' ? 'Paid' : 'Pending'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(row)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        title="Share Revenue & Incentive on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(buildStaffShareText(row));
                          showToast(`Copied ${row.staffName}'s statement to clipboard!`);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        title="Copy Statement"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          generateStaffIncentivePdf(
                            {
                              monthLabel:
                                selectedMonthKey === 'ALL_YEAR'
                                  ? `Year ${selectedYear}`
                                  : selectedMonthKey,
                              staffName: row.staffName,
                              staffEmail: row.staffEmail,
                              bookingsCount: row.bookings.length,
                              confirmedRevenue: row.confirmedRevenue,
                              ruleLabel:
                                row.ruleType === 'percentage'
                                  ? `${row.rateValue}% of Confirmed Revenue`
                                  : `${formatINR(row.rateValue)} per Confirmed Booking`,
                              baseIncentive: row.baseIncentive,
                              targetBonus: row.earnedBonus,
                              totalIncentive: row.totalIncentive,
                              payoutStatus: row.payoutStatus,
                              bookings: row.bookings.map((b) => ({
                                quoteCode: b.quotation_code,
                                date: b.quotation_date,
                                client: b.client_name,
                                destination: b.destinations_text,
                                amount: b.quoted_package_price,
                              })),
                            },
                            branding
                          )
                        }
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        title="Download Staff Incentive Slip PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
