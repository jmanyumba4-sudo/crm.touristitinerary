import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, KeyRound, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';

export const AccountSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed successfully! Other sessions have been signed out.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Password change failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile details and account security.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
        <div className="flex items-center gap-2 text-teal-800 font-bold text-sm">
          <ShieldCheck className="w-5 h-5" />
          Signed-In Profile
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2">
          <div>
            <p className="text-xs text-slate-500">Name</p>
            <p className="font-semibold text-slate-900">{user.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="font-semibold text-slate-900">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Role</p>
            <p className="font-semibold capitalize text-slate-900">{user.role}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Phone</p>
            <p className="font-semibold text-slate-900">{user.phone || '-'}</p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <KeyRound className="w-5 h-5 text-teal-700" />
          Change Password
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password *</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">New Password *</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 chars with letters & numbers"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm New Password *</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-slate-900">CRM Subscription &amp; Pricing</p>
            <p className="text-xs text-slate-600 mt-1">
              1-Month Free Trial (Full Access) &bull; Monthly: ₹2,000/mo &bull; Yearly: ₹6,000/yr Only
            </p>
          </div>
        </div>
        <Link
          to={crmPath('plans')}
          className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 shrink-0 text-center"
        >
          View CRM Plans &rarr;
        </Link>
      </div>
    </div>
  );
};
