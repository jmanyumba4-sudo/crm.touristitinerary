import React, { useCallback, useEffect, useState } from 'react';
import writeXlsxFile from 'write-excel-file';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  HardDrive,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

interface CompanyRow {
  id: string;
  company_name: string;
  owner_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  city_state: string;
  drive_folder_url: string;
  storage_mode: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  email_verified: number;
  phone_verified: number;
  is_active: number;
  created_at: string;
  updated_at: string;
  user_count: number;
}

interface CompaniesSummary {
  totalCompanies: number;
  pendingApprovals: number;
  approvedCompanies: number;
  rejectedCompanies: number;
  driveLinkedCompanies: number;
}

export const CompaniesPage: React.FC = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [summary, setSummary] = useState<CompaniesSummary>({
    totalCompanies: 0,
    pendingApprovals: 0,
    approvedCompanies: 0,
    rejectedCompanies: 0,
    driveLinkedCompanies: 0,
  });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [viewing, setViewing] = useState<CompanyRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ companies: CompanyRow[]; summary: CompaniesSummary }>(
        '/api/companies'
      );
      setCompanies(res.companies);
      if (res.summary) setSummary(res.summary);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load companies', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (
    id: string,
    action: 'approve' | 'reject' | 'enable' | 'disable'
  ) => {
    try {
      await apiRequest(`/api/companies/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      showToast(`Company ${action}d successfully.`);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await apiRequest(`/api/companies/${deletingId}`, { method: 'DELETE' });
      showToast('Company listing deleted.');
      setDeletingId(null);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleExportExcel = async () => {
    const headerRow = [
      'Company Name',
      'Owner Name',
      'Email',
      'Phone',
      'WhatsApp',
      'City & State',
      'Address',
      'OTP Verified',
      'Approval Status',
      'Active',
      'Google Drive Folder URL',
      'Registered At',
    ].map((h) => ({
      value: h,
      fontWeight: 'bold' as const,
      backgroundColor: '#0f766e',
      color: '#ffffff',
    }));

    const dataRows = filteredCompanies.map((c) => [
      { type: String, value: c.company_name },
      { type: String, value: c.owner_name },
      { type: String, value: c.email },
      { type: String, value: c.phone },
      { type: String, value: c.whatsapp || '' },
      { type: String, value: c.city_state || '' },
      { type: String, value: c.address || '' },
      { type: String, value: c.email_verified && c.phone_verified ? 'Yes' : 'Pending' },
      { type: String, value: c.approval_status },
      { type: String, value: c.is_active ? 'Yes' : 'No' },
      { type: String, value: c.drive_folder_url || '' },
      { type: String, value: c.created_at },
    ]);

    await writeXlsxFile([headerRow, ...dataRows], {
      fileName: `SuperTravel_Registered_Companies_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheet: 'Registered Companies',
    });
    showToast(`Exported ${filteredCompanies.length} registered company record(s).`);
  };

  const filteredCompanies = companies.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.approval_status === statusFilter;
    const ql = q.trim().toLowerCase();
    const matchesQ =
      !ql ||
      c.company_name.toLowerCase().includes(ql) ||
      c.owner_name.toLowerCase().includes(ql) ||
      c.email.toLowerCase().includes(ql) ||
      c.phone.toLowerCase().includes(ql) ||
      (c.city_state || '').toLowerCase().includes(ql);
    return matchesStatus && matchesQ;
  });

  return (
    <div className="space-y-6">
      {/* Super Admin Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-900 to-slate-900 p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 px-3 py-0.5 text-xs font-semibold text-teal-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Super Admin Console
          </div>
          <h1 className="text-2xl font-bold">Super Travel — Registered Companies</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Platform Owner: <strong className="text-white">Tafazzul Aman</strong> • Only registered
            company profiles & approval statuses are stored here. Client data stays in each
            company&apos;s own Google Drive / Workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-2.5 text-xs font-bold hover:bg-slate-100 self-start sm:self-auto shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
          Export Companies (.xlsx)
        </button>
      </div>

      {/* Super Admin Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <Building2 className="w-5 h-5 text-teal-700" />
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.totalCompanies}</p>
          <p className="text-xs text-slate-500">Total Registered Companies</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-2xs">
          <Clock className="w-5 h-5 text-amber-700" />
          <p className="mt-2 text-2xl font-bold text-amber-900">{summary.pendingApprovals}</p>
          <p className="text-xs text-amber-800">Waiting Admin Approval</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-2xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <p className="mt-2 text-2xl font-bold text-emerald-900">{summary.approvedCompanies}</p>
          <p className="text-xs text-emerald-800">Approved & Active</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <HardDrive className="w-5 h-5 text-indigo-700" />
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.driveLinkedCompanies}</p>
          <p className="text-xs text-slate-500">Drive Folder Attached</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search company name, owner, email, phone, city..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Listings</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Companies Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Company & Owner</th>
                <th className="px-4 py-3 font-semibold">Contact & Location</th>
                <th className="px-4 py-3 font-semibold">OTP Status</th>
                <th className="px-4 py-3 font-semibold">Storage / Drive Link</th>
                <th className="px-4 py-3 font-semibold">Approval & Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading companies...</td>
                </tr>
              ) : filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No matching company listings found.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-teal-700 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-900">{comp.company_name}</p>
                          <p className="text-xs text-slate-500">Owner: {comp.owner_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{comp.email}</p>
                      <p>{comp.phone}</p>
                      {(comp.city_state || comp.address) && (
                        <p className="text-slate-400 truncate max-w-[200px]">
                          {comp.city_state || comp.address}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {comp.email_verified === 1 && comp.phone_verified === 1 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> OTP Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <ShieldAlert className="w-3.5 h-3.5" /> Pending OTP
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-slate-700">
                        {comp.storage_mode === 'platform_d1' ? 'Platform D1 (Owner)' : 'Company Drive Vault'}
                      </p>
                      {comp.drive_folder_url ? (
                        <a
                          href={comp.drive_folder_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-700 hover:underline mt-0.5"
                        >
                          Open Drive Link <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">No Drive link yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3 space-y-1">
                      <StatusBadge
                        status={
                          comp.approval_status === 'approved'
                            ? 'confirmed'
                            : comp.approval_status === 'rejected'
                              ? 'cancelled'
                              : 'pending'
                        }
                      />
                      <div>
                        <StatusBadge status={comp.is_active ? 'active' : 'inactive'} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5 items-center">
                        <button
                          type="button"
                          onClick={() => setViewing(comp)}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                          title="View full company details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {comp.id !== 'company-super-travel' && (
                          <>
                            {comp.approval_status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => handleAction(comp.id, 'approve')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                              </button>
                            )}
                            {comp.approval_status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleAction(comp.id, 'reject')}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                            )}
                            {comp.approval_status === 'approved' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAction(comp.id, comp.is_active ? 'disable' : 'enable')
                                }
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                  comp.is_active
                                    ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                              >
                                {comp.is_active ? 'Disable' : 'Enable'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeletingId(comp.id)}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete company"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Company Detail Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{viewing.company_name}</h3>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Owner</p>
                <p className="font-semibold">{viewing.owner_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Approval Status</p>
                <p className="font-semibold capitalize">{viewing.approval_status}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-semibold break-all">{viewing.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mobile / WhatsApp</p>
                <p className="font-semibold">{viewing.phone} / {viewing.whatsapp || viewing.phone}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-semibold">{viewing.address} {viewing.city_state ? `(${viewing.city_state})` : ''}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500">Google Drive Link</p>
                <p className="font-semibold break-all text-teal-700">
                  {viewing.drive_folder_url || 'Not attached yet'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {viewing.id !== 'company-super-travel' && viewing.approval_status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => {
                    handleAction(viewing.id, 'approve');
                    setViewing(null);
                  }}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Approve Company Listing
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Company Listing?"
        message="This removes this company registration and its user accounts from Platform D1."
        confirmLabel="Delete Company"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
