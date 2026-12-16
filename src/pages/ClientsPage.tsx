import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Edit3, FileSpreadsheet, PlusCircle, Search, Trash2, X } from 'lucide-react';
import { exportClientsToCsv, exportClientsToXlsx } from '../lib/exportExcel';
import {
  crmDeleteInquiry,
  crmExportInquiries,
  crmListInquiries,
  crmUpdateInquiry,
} from '../lib/workspaceStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { Inquiry, InquiryStatus } from '../types';

export const ClientsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [destination, setDestination] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [editing, setEditing] = useState<Inquiry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const canExport = user?.role === 'admin' || user?.permissions.can_export_data;
  const canEdit = user?.role === 'admin' || user?.permissions.can_edit_clients;
  const isAdmin = user?.role === 'admin';

  const fetchClients = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await crmListInquiries(user, {
        page,
        limit: 15,
        q: q.trim(),
        status,
        destination: destination.trim(),
        dateFrom,
        dateTo,
      });

      setInquiries(res.inquiries);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load client records', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, page, q, status, destination, dateFrom, dateTo, showToast]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleExport = async (kind: 'xlsx' | 'csv') => {
    if (!user) return;
    setExporting(true);
    try {
      const res = await crmExportInquiries(user, {
        q: q.trim(),
        status,
        destination: destination.trim(),
        dateFrom,
        dateTo,
      });
      const dateStr = new Date().toISOString().slice(0, 10);
      if (kind === 'xlsx') {
        await exportClientsToXlsx(res.records, `Travel_Clients_${dateStr}.xlsx`);
      } else {
        exportClientsToCsv(res.records, `Travel_Clients_${dateStr}.csv`);
      }
      showToast(`Exported ${res.records.length} client record(s) to ${kind.toUpperCase()}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !user) return;
    try {
      const destList = editing.destinations_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await crmUpdateInquiry(user, editing.id, {
        client_name: editing.client_name,
        phone: editing.phone,
        whatsapp: editing.whatsapp,
        email: editing.email,
        adults: editing.adults,
        children: editing.children,
        children_ages: editing.children_ages,
        travel_start_date: editing.travel_start_date,
        travel_end_date: editing.travel_end_date,
        nights: editing.nights,
        days: editing.days,
        pickup_location: editing.pickup_location,
        drop_location: editing.drop_location,
        destinations: destList,
        special_requirements: editing.special_requirements,
        internal_notes: editing.internal_notes,
        status: editing.status,
      });
      showToast('Client record updated.');
      setEditing(null);
      fetchClients();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeleteInquiry(user, deletingId);
      showToast('Client record deleted.');
      setDeletingId(null);
      fetchClients();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Client Management</h1>
          <p className="text-sm text-slate-500">
            {total} total client inquiry record(s) saved in Cloudflare D1
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport && (
            <>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('xlsx')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Export Excel (.xlsx)
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('csv')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </>
          )}
          <Link
            to={crmPath('inquiries/new')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <PlusCircle className="w-4 h-4" />
            New Inquiry
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, phone, ID..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <input
          type="text"
          value={destination}
          onChange={(e) => {
            setPage(1);
            setDestination(e.target.value);
          }}
          placeholder="Filter destination..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="quoted">Quoted</option>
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
          title="Travel start from"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => {
            setPage(1);
            setDateTo(e.target.value);
          }}
          title="Travel start to"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Inquiry ID</th>
                <th className="px-4 py-3 font-semibold">Client & Contact</th>
                <th className="px-4 py-3 font-semibold">Destinations</th>
                <th className="px-4 py-3 font-semibold">Travel Dates</th>
                <th className="px-4 py-3 font-semibold">Pax</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading client records...
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No client records match your current filters.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {inq.inquiry_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{inq.client_name}</p>
                      <p className="text-xs text-slate-500">
                        M: {inq.phone} {inq.whatsapp && inq.whatsapp !== inq.phone ? `• WA: ${inq.whatsapp}` : ''}
                      </p>
                      {inq.email && <p className="text-xs text-slate-400">{inq.email}</p>}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-slate-800 line-clamp-2">{inq.destinations_text}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      <p>{inq.travel_start_date} → {inq.travel_end_date}</p>
                      <p className="text-slate-400">{inq.nights}N / {inq.days}D</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {inq.adults}A{inq.children > 0 ? ` + ${inq.children}C` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inq.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={crmPath(`quotations/new?inquiryId=${inq.id}`)}
                          className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          Quote
                        </Link>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditing({ ...inq })}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                            title="Edit client"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setDeletingId(inq.id)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete client record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm">
          <span className="text-slate-500">
            Page {page} of {totalPages}
          </span>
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

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Edit Client Record ({editing.inquiry_code})
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Client Name</label>
                  <input
                    required
                    value={editing.client_name}
                    onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile</label>
                  <input
                    required
                    value={editing.phone}
                    onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp</label>
                  <input
                    value={editing.whatsapp}
                    onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as InquiryStatus })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="quoted">Quoted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editing.travel_start_date}
                    onChange={(e) => setEditing({ ...editing, travel_start_date: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
                  <input
                    type="date"
                    value={editing.travel_end_date}
                    onChange={(e) => setEditing({ ...editing, travel_end_date: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Destinations (comma-separated)
                </label>
                <input
                  required
                  value={editing.destinations_text}
                  onChange={(e) => setEditing({ ...editing, destinations_text: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={editing.internal_notes}
                  onChange={(e) => setEditing({ ...editing, internal_notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Client Record?"
        message="This will permanently delete this client inquiry record from Cloudflare D1. Linked quotation summaries will remain unless deleted separately."
        confirmLabel="Delete Permanently"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
