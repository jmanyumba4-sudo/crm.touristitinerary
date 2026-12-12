import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  HardDrive,
  Link2,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { exportClientsToXlsx } from '../lib/exportExcel';
import {
  crmExportInquiries,
  exportWorkspaceJsonFile,
  importWorkspaceJsonFile,
  isCompanyDriveMode,
  readWorkspace,
} from '../lib/workspaceStore';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const DriveStoragePage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const { showToast } = useToast();

  const [connectedDriveUrl, setConnectedDriveUrl] = useState(user?.drive_folder_url || '');
  const [driveUrl, setDriveUrl] = useState(user?.drive_folder_url || '');
  const [savingUrl, setSavingUrl] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [switchingMode, setSwitchingMode] = useState(false);
  const [stats, setStats] = useState({ inquiries: 0, quotations: 0, hotels: 0, vehicles: 0 });
  const [lastUpdated, setLastUpdated] = useState('');
  const driveInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!user) return;
    setConnectedDriveUrl(user.drive_folder_url || '');
    setDriveUrl(user.drive_folder_url || '');
    apiRequest<{ storage: { drive_folder_url: string } }>('/api/company-storage')
      .then((res) => {
        if (res.storage?.drive_folder_url !== undefined) {
          const url = res.storage.drive_folder_url || '';
          setConnectedDriveUrl(url);
          setDriveUrl(url);
        }
      })
      .catch(() => {});

    if (isCompanyDriveMode(user)) {
      readWorkspace(user).then((ws) => {
        setStats({
          inquiries: ws.inquiries.length,
          quotations: ws.quotations.length,
          hotels: ws.hotels.length,
          vehicles: ws.vehicles.length,
        });
        setLastUpdated(ws.updatedAt);
      });
    }
  }, [user]);

  if (!user) return null;

  const isDriveMode = isCompanyDriveMode(user);
  const isAdmin = user.role === 'admin';

  const handleSaveDriveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = driveUrl.trim();
    if (!cleaned) {
      showToast('Please paste a valid Google Drive folder URL first.', 'error');
      return;
    }
    setSavingUrl(true);
    try {
      await apiRequest('/api/company-storage', {
        method: 'PUT',
        body: JSON.stringify({ drive_folder_url: cleaned }),
      });
      setConnectedDriveUrl(cleaned);
      setDriveUrl(cleaned);
      setSwitchingMode(false);
      await refreshSession();
      showToast(
        connectedDriveUrl
          ? 'Switched cleanly to your new Google Drive folder!'
          : 'Google Drive connected successfully!'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save Drive link', 'error');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleDisconnectDrive = async () => {
    setSavingUrl(true);
    try {
      await apiRequest('/api/company-storage', {
        method: 'PUT',
        body: JSON.stringify({ drive_folder_url: '' }),
      });
      setConnectedDriveUrl('');
      setDriveUrl('');
      setSwitchingMode(false);
      setDisconnectOpen(false);
      await refreshSession();
      showToast('Google Drive disconnected. You can add another Google Drive link anytime.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to disconnect Drive', 'error');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleStartSwitch = () => {
    setSwitchingMode(true);
    setDriveUrl('');
    setTimeout(() => driveInputRef.current?.focus(), 50);
  };

  const handleDownloadJsonBackup = async () => {
    try {
      await exportWorkspaceJsonFile(user);
      showToast('Backup JSON downloaded! Upload or drag it into your attached Google Drive folder.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Backup export failed', 'error');
    }
  };

  const handleRestoreJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const merged = await importWorkspaceJsonFile(user, file);
      setStats({
        inquiries: merged.inquiries.length,
        quotations: merged.quotations.length,
        hotels: merged.hotels.length,
        vehicles: merged.vehicles.length,
      });
      setLastUpdated(merged.updatedAt);
      showToast('Workspace restored cleanly from your backup file!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Restore failed', 'error');
    }
  };

  const handleExportExcel = async () => {
    try {
      const res = await crmExportInquiries(user);
      const dateStr = new Date().toISOString().slice(0, 10);
      await exportClientsToXlsx(res.records, `SuperTravel_Clients_${dateStr}.xlsx`);
      showToast(`Exported ${res.records.length} client record(s) to Excel!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Excel export failed', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Google Drive & Storage Workspace</h1>
        <p className="text-sm text-slate-500">
          {isDriveMode
            ? 'Your agency uses Company Drive / Local Vault mode — zero client or quotation records are stored on Super Travel platform servers.'
            : 'Platform primary company workspace (D1 cloud + optional Drive backup).'}
        </p>
      </div>

      {/* Live Connection Status Card */}
      {connectedDriveUrl ? (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="rounded-xl bg-emerald-600 p-2.5 text-white shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-slate-900">Google Drive Connected</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Active Connection
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1 break-all font-mono bg-white/80 rounded-lg px-2.5 py-1.5 border border-emerald-200">
                  {connectedDriveUrl}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={connectedDriveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <ExternalLink className="w-4 h-4" />
              Open Connected Google Drive
            </a>
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleStartSwitch}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RefreshCw className="w-4 h-4 text-teal-700" />
                  Switch / Add Different Drive
                </button>
                <button
                  type="button"
                  onClick={() => setDisconnectOpen(true)}
                  disabled={savingUrl}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove / Disconnect Drive
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-slate-900">No Google Drive Connected Yet</p>
            <p className="text-xs text-slate-600 mt-0.5">
              Connect your company Google Drive folder below. Once connected, your active connection will appear here and you can remove or replace it with another Drive anytime.
            </p>
          </div>
        </div>
      )}

      {/* Drive Link Attachment / Replace Card */}
      {(!connectedDriveUrl || switchingMode) && (
        <form
          onSubmit={handleSaveDriveLink}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <HardDrive className="w-5 h-5 text-teal-700" />
              {switchingMode
                ? 'Connect a Different Google Drive Folder'
                : '1. Attach Your Company Google Drive Folder Link'}
            </div>
            {switchingMode && (
              <button
                type="button"
                onClick={() => {
                  setSwitchingMode(false);
                  setDriveUrl(connectedDriveUrl);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel Switch
              </button>
            )}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Create a private folder in your agency&apos;s Google Drive (e.g.,{' '}
            <code>Super Travel Agency Backups</code>), copy its folder URL, and save it below. Only this
            link and your company details are saved on the platform.
          </p>

          {!isAdmin && (
            <p className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
              Only your Company Admin can connect, switch, or disconnect the company Google Drive link.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                ref={driveInputRef}
                type="url"
                disabled={!isAdmin}
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-teal-600 disabled:bg-slate-100"
              />
            </div>
            {isAdmin && (
              <button
                type="submit"
                disabled={savingUrl}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {savingUrl
                  ? 'Saving...'
                  : switchingMode
                    ? 'Save & Replace Drive'
                    : 'Connect Google Drive'}
              </button>
            )}
          </div>
        </form>
      )}

      {/* Workspace Stats & Sync Actions */}
      {isDriveMode && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                2. Your Client & Quotation Vault (Zero Platform Server Storage)
              </h2>
              <p className="text-xs text-slate-500">
                Stored safely in your browser workspace • Last updated:{' '}
                {lastUpdated ? new Date(lastUpdated).toLocaleString() : 'Just now'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Company-Owned Storage Active
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Client Inquiries', value: stats.inquiries },
              { label: 'Quotations', value: stats.quotations },
              { label: 'Hotels', value: stats.hotels },
              { label: 'Vehicles', value: stats.vehicles },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDownloadJsonBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Download className="w-4 h-4" />
              Download Workspace Backup (.json) for Drive
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="w-4 h-4" />
              Restore from Drive Backup (.json)
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreJson}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Clients to Excel (.xlsx)
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={disconnectOpen}
        title="Disconnect Current Google Drive?"
        message="This will remove the currently connected Google Drive folder link from your company profile. You can immediately connect a different Google Drive folder afterward."
        confirmLabel="Remove Drive Link"
        danger
        onConfirm={handleDisconnectDrive}
        onCancel={() => setDisconnectOpen(false)}
      />
    </div>
  );
};
