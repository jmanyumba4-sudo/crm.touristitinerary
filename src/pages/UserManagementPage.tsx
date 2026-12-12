import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Shield, UserCheck, UserX, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import type { AuthUser, StaffPermissions } from '../types';

const DEFAULT_PERMS: StaffPermissions = {
  can_create_inquiry: true,
  can_view_all_clients: false,
  can_edit_clients: false,
  can_create_quotations: true,
  can_manage_catalog: false,
  can_export_data: false,
};

const PERM_LABELS: Array<{ key: keyof StaffPermissions; label: string }> = [
  { key: 'can_create_inquiry', label: 'Create Client Inquiries' },
  { key: 'can_view_all_clients', label: 'View All Agency Clients (not just own)' },
  { key: 'can_edit_clients', label: 'Edit Client Details' },
  { key: 'can_create_quotations', label: 'Create & Update Quotations' },
  { key: 'can_manage_catalog', label: 'Manage Destinations, Hotels & Vehicles' },
  { key: 'can_export_data', label: 'Export Client Records (Excel / CSV)' },
];

interface UserForm {
  id?: string;
  full_name: string;
  email: string;
  phone: string;
  role: 'admin' | 'staff';
  password: string;
  is_active: boolean;
  permissions: StaffPermissions;
}

export const UserManagementPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<UserForm>({
    full_name: '',
    email: '',
    phone: '',
    role: 'staff',
    password: '',
    is_active: true,
    permissions: { ...DEFAULT_PERMS },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ users: AuthUser[] }>('/api/users');
      setUsers(res.users);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (form.id) {
        await apiRequest(`/api/users/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        showToast('User account updated.');
      } else {
        await apiRequest('/api/users', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        showToast('New staff account created.');
      }
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save user', 'error');
    }
  };

  const toggleStatus = async (u: AuthUser) => {
    try {
      await apiRequest(`/api/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      showToast(`Account ${!u.is_active ? 'enabled' : 'disabled'}.`);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User & Staff Management</h1>
          <p className="text-sm text-slate-500">
            Create individual staff accounts, control permissions, reset passwords, or disable access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({
              full_name: '',
              email: '',
              phone: '',
              role: 'staff',
              password: '',
              is_active: true,
              permissions: { ...DEFAULT_PERMS },
            });
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus className="w-4 h-4" />
          Add Staff Account
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Name & Contact</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Permissions</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading users...</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.full_name}</p>
                      <p className="text-xs text-slate-500">{u.email} {u.phone ? `• ${u.phone}` : ''}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-800">
                        <Shield className="w-3 h-3" /> {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.role === 'admin' ? (
                        <span className="font-medium text-teal-800">Full Administrator Access</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {PERM_LABELS.filter((p) => u.permissions[p.key]).map((p) => (
                            <span key={p.key} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">
                              {p.key.replace('can_', '').replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.is_active ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setForm({
                            id: u.id,
                            full_name: u.full_name,
                            email: u.email,
                            phone: u.phone,
                            role: u.role,
                            password: '',
                            is_active: u.is_active,
                            permissions: { ...u.permissions },
                          });
                          setFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                        title="Edit user"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {u.id !== currentUser?.id && (
                        <button
                          type="button"
                          onClick={() => toggleStatus(u)}
                          className={`rounded-lg p-1.5 ml-1 ${
                            u.is_active
                              ? 'text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={u.is_active ? 'Disable account' : 'Enable account'}
                        >
                          {u.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {form.id ? `Edit Account: ${form.full_name}` : 'Create Staff Account'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                  <input
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(form.id)}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'staff' })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {form.id ? 'Reset Password (leave blank to keep unchanged)' : 'Password *'}
                </label>
                <input
                  type="password"
                  required={!form.id}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 8 chars with letters & numbers"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {form.role === 'staff' && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-slate-700">Staff Permissions</p>
                  {PERM_LABELS.map((item) => (
                    <label key={item.key} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.permissions[item.key]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            permissions: { ...form.permissions, [item.key]: e.target.checked },
                          })
                        }
                        className="rounded border-slate-300 text-teal-700"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  {form.id ? 'Update Account' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
