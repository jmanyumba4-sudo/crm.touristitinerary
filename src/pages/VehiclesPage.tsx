import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { crmDeleteVehicle, crmListVehicles, crmSaveVehicle } from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { Vehicle } from '../types';

const VEHICLE_CATEGORIES = [
  'Hatchback',
  'Sedan',
  'SUV',
  'Innova',
  'Innova Crysta',
  'Tempo Traveller',
  'Other',
] as const;

interface VehicleForm {
  id?: string;
  vehicle_name: string;
  category: Vehicle['category'];
  seating_capacity: number;
  price_per_day: number;
  price_per_km: number;
  package_rate: number;
  applicable_destinations: string;
  driver_allowance_per_day: number;
  parking_toll_estimate: number;
  admin_notes: string;
  is_active: boolean;
}

const EMPTY_VEHICLE: VehicleForm = {
  vehicle_name: '',
  category: 'SUV',
  seating_capacity: 7,
  price_per_day: 0,
  price_per_km: 0,
  package_rate: 0,
  applicable_destinations: 'Sikkim & Darjeeling',
  driver_allowance_per_day: 0,
  parking_toll_estimate: 0,
  admin_notes: '',
  is_active: true,
};

export const VehiclesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<VehicleForm>(EMPTY_VEHICLE);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = user?.role === 'admin' || user?.permissions.can_manage_catalog;
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await crmListVehicles(user, { q: q.trim(), category: catFilter });
      setVehicles(res.vehicles);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load vehicles', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, q, catFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await crmSaveVehicle(user, { ...form }, form.id);
      showToast(form.id ? 'Vehicle updated.' : 'Vehicle added.');
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save vehicle', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeleteVehicle(user, deletingId);
      showToast('Vehicle deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Vehicle Management</h1>
          <p className="text-sm text-slate-500">
            Configure admin-defined vehicle tariffs across Hatchback, Sedan, SUV, Innova, Crysta & Tempo Traveller.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setForm({ ...EMPTY_VEHICLE });
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search vehicle or applicable destination..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {VEHICLE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Vehicle</th>
                <th className="px-4 py-3 font-semibold">Category & Seats</th>
                <th className="px-4 py-3 font-semibold">Per-Day</th>
                <th className="px-4 py-3 font-semibold">Per-Km / Pkg</th>
                <th className="px-4 py-3 font-semibold">Driver / Toll</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canManage && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading vehicles...</td>
                </tr>
              ) : vehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No vehicles found.</td>
                </tr>
              ) : (
                vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{v.vehicle_name}</p>
                      <p className="text-xs text-slate-500">{v.applicable_destinations}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <span className="font-semibold">{v.category}</span> • {v.seating_capacity} Seats
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {v.price_per_day > 0 ? (
                        formatINR(v.price_per_day)
                      ) : (
                        <span className="text-amber-700 text-xs font-semibold">₹0 (Set Rate)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>Km: {formatINR(v.price_per_km)}</p>
                      <p>Pkg: {formatINR(v.package_rate)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>Bhatta: {formatINR(v.driver_allowance_per_day)}/d</p>
                      <p>Toll/Park: {formatINR(v.parking_toll_estimate)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.is_active ? 'active' : 'inactive'} />
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: v.id,
                              vehicle_name: v.vehicle_name,
                              category: v.category,
                              seating_capacity: v.seating_capacity,
                              price_per_day: v.price_per_day,
                              price_per_km: v.price_per_km,
                              package_rate: v.package_rate,
                              applicable_destinations: v.applicable_destinations,
                              driver_allowance_per_day: v.driver_allowance_per_day,
                              parking_toll_estimate: v.parking_toll_estimate,
                              admin_notes: v.admin_notes,
                              is_active: v.is_active === 1,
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
                            onClick={() => setDeletingId(v.id)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {form.id ? 'Edit Vehicle Tariff' : 'Add Vehicle'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Vehicle Name *</label>
                  <input
                    required
                    value={form.vehicle_name}
                    onChange={(e) => setForm({ ...form, vehicle_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as Vehicle['category'] })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {VEHICLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Seating Capacity *</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={form.seating_capacity}
                    onChange={(e) => setForm({ ...form, seating_capacity: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Per-Day Price (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.price_per_day}
                    onChange={(e) => setForm({ ...form, price_per_day: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Per-Km Price (Optional)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.price_per_km}
                    onChange={(e) => setForm({ ...form, price_per_km: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Fixed Package Rate (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.package_rate}
                    onChange={(e) => setForm({ ...form, package_rate: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Driver Allowance / Day</label>
                  <input
                    type="number"
                    min={0}
                    value={form.driver_allowance_per_day}
                    onChange={(e) => setForm({ ...form, driver_allowance_per_day: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Parking / Toll Charges</label>
                  <input
                    type="number"
                    min={0}
                    value={form.parking_toll_estimate}
                    onChange={(e) => setForm({ ...form, parking_toll_estimate: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Applicable Destinations</label>
                <input
                  value={form.applicable_destinations}
                  onChange={(e) => setForm({ ...form, applicable_destinations: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Admin Notes</label>
                <textarea
                  rows={2}
                  value={form.admin_notes}
                  onChange={(e) => setForm({ ...form, admin_notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded border-slate-300 text-teal-700"
                />
                Active Vehicle
              </label>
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
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Vehicle?"
        message="This removes the vehicle from your catalog."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
