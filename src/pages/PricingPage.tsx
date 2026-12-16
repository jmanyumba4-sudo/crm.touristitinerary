import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Edit3, Plus, Trash2, X } from 'lucide-react';
import {
  crmDeletePricingRule,
  crmListPricingRules,
  crmSavePricingRule,
} from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { PricingRule } from '../types';

const RULE_TYPES = [
  'permit',
  'sightseeing',
  'pickup_drop',
  'meal',
  'activity',
  'service_charge',
  'tax',
] as const;

const BASES = ['flat', 'per_person', 'per_day', 'per_vehicle', 'percentage'] as const;

interface RuleForm {
  id?: string;
  rule_name: string;
  rule_type: PricingRule['rule_type'];
  destination_scope: string;
  calculation_basis: PricingRule['calculation_basis'];
  amount: number;
  is_estimate: boolean;
  notes: string;
  is_active: boolean;
}

const EMPTY_RULE: RuleForm = {
  rule_name: '',
  rule_type: 'permit',
  destination_scope: 'All',
  calculation_basis: 'per_person',
  amount: 0,
  is_estimate: true,
  notes: '',
  is_active: true,
};

export const PricingPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [rules, setRules] = useState<PricingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<RuleForm>(EMPTY_RULE);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = user?.role === 'admin' || user?.permissions.can_manage_catalog;
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await crmListPricingRules(user);
      setRules(res.rules);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load pricing rules', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await crmSavePricingRule(user, { ...form }, form.id);
      showToast(form.id ? 'Pricing rule updated.' : 'Pricing rule created.');
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeletePricingRule(user, deletingId);
      showToast('Pricing rule deleted.');
      setDeletingId(null);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pricing Management</h1>
          <p className="text-sm text-slate-500">
            Configure admin-defined permits, sightseeing fees, pickup/drop charges, and service markup presets.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setForm({ ...EMPTY_RULE });
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="w-4 h-4" />
            Add Pricing Rule
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-slate-900">Super Travel Agency CRM Plans &amp; Pricing</p>
            <p className="text-xs text-slate-600 mt-0.5">
              1-Month Free Trial (Full Access ₹0) &bull; Monthly Plan: ₹2,000/mo &bull; Yearly Plan: ₹6,000/yr Only
            </p>
          </div>
        </div>
        <Link
          to={crmPath('plans')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 shrink-0"
        >
          View Plan Options &rarr;
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Rule Name</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Destination Scope</th>
                <th className="px-4 py-3 font-semibold">Basis & Amount</th>
                <th className="px-4 py-3 font-semibold">Tag</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canManage && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading pricing rules...</td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No pricing rules configured.</td>
                </tr>
              ) : (
                rules.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{r.rule_name}</p>
                      {r.notes && <p className="text-xs text-slate-500">{r.notes}</p>}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">{r.rule_type.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-slate-600">{r.destination_scope}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {r.calculation_basis === 'percentage'
                        ? `${r.amount}%`
                        : `${formatINR(r.amount)} (${r.calculation_basis.replace('_', ' ')})`}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          r.is_estimate ? 'bg-amber-100 text-amber-800' : 'bg-teal-50 text-teal-800'
                        }`}
                      >
                        {r.is_estimate ? 'Estimate' : 'Fixed Admin Rate'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.is_active ? 'active' : 'inactive'} />
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: r.id,
                              rule_name: r.rule_name,
                              rule_type: r.rule_type,
                              destination_scope: r.destination_scope,
                              calculation_basis: r.calculation_basis,
                              amount: r.amount,
                              is_estimate: r.is_estimate === 1,
                              notes: r.notes,
                              is_active: r.is_active === 1,
                            });
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setDeletingId(r.id)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {form.id ? 'Edit Pricing Rule' : 'Add Pricing Rule'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Rule Name *</label>
                <input
                  required
                  value={form.rule_name}
                  onChange={(e) => setForm({ ...form, rule_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Rule Type *</label>
                  <select
                    value={form.rule_type}
                    onChange={(e) => setForm({ ...form, rule_type: e.target.value as PricingRule['rule_type'] })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {RULE_TYPES.map((t) => (
                      <option key={t} value={t}>{t.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Calculation Basis *</label>
                  <select
                    value={form.calculation_basis}
                    onChange={(e) => setForm({ ...form, calculation_basis: e.target.value as PricingRule['calculation_basis'] })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {BASES.map((b) => (
                      <option key={b} value={b}>{b.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Amount {form.calculation_basis === 'percentage' ? '(%)' : '(INR)'} *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Destination Scope</label>
                  <input
                    value={form.destination_scope}
                    onChange={(e) => setForm({ ...form, destination_scope: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_estimate}
                    onChange={(e) => setForm({ ...form, is_estimate: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700"
                  />
                  Mark as Estimate
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700"
                  />
                  Active
                </label>
              </div>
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
                  Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Pricing Rule?"
        message="This removes the pricing rule preset."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
