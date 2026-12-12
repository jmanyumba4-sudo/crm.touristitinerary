import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { crmDeleteHotel, crmListDestinations, crmListHotels, crmSaveHotel } from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { Destination, Hotel } from '../types';

const CATEGORIES = ['Budget', 'Standard', 'Deluxe', 'Premium'] as const;
const MEAL_PLANS = ['EP (Room Only)', 'CP (Breakfast)', 'MAP (Breakfast + Dinner)', 'AP (All Meals)'];

interface HotelForm {
  id?: string;
  name: string;
  destination_id: string;
  destination_name: string;
  category: Hotel['category'];
  room_type: string;
  price_per_room_night: number;
  max_occupancy: number;
  meal_plan: string;
  contact_details: string;
  admin_notes: string;
  is_active: boolean;
}

const EMPTY_HOTEL: HotelForm = {
  name: '',
  destination_id: '',
  destination_name: 'Gangtok',
  category: 'Standard',
  room_type: 'Deluxe Double Room',
  price_per_room_night: 0,
  max_occupancy: 2,
  meal_plan: 'MAP (Breakfast + Dinner)',
  contact_details: '',
  admin_notes: '',
  is_active: true,
};

export const HotelsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<HotelForm>(EMPTY_HOTEL);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = user?.role === 'admin' || user?.permissions.can_manage_catalog;
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [hRes, dRes] = await Promise.all([
        crmListHotels(user, { q: q.trim(), category: categoryFilter }),
        crmListDestinations(user),
      ]);
      setHotels(hRes.hotels);
      setDestinations(dRes.destinations);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load hotels', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, q, categoryFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const payload = {
        ...form,
        destination_id: form.destination_id || null,
      };
      await crmSaveHotel(user, payload, form.id);
      showToast(form.id ? 'Hotel updated.' : 'Hotel added to database.');
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save hotel', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeleteHotel(user, deletingId);
      showToast('Hotel deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Hotel Management</h1>
          <p className="text-sm text-slate-500">
            Maintain contracted hotel tariffs (no live availability is guessed).
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setForm({ ...EMPTY_HOTEL });
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="w-4 h-4" />
            Add Hotel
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
            placeholder="Search hotel name, destination, room type..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Hotel</th>
                <th className="px-4 py-3 font-semibold">Destination</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Room & Meal</th>
                <th className="px-4 py-3 font-semibold">Price / Room / Night</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canManage && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading hotels...</td>
                </tr>
              ) : hotels.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    <Building2 className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    No hotels added yet. Click <strong>Add Hotel</strong> to enter your contracted hotel rates.
                  </td>
                </tr>
              ) : (
                hotels.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{h.name}</p>
                      {h.contact_details && (
                        <p className="text-xs text-slate-500">{h.contact_details}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{h.destination_name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {h.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{h.room_type}</p>
                      <p>{h.meal_plan} • Max {h.max_occupancy} pax</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {h.price_per_room_night > 0 ? (
                        formatINR(h.price_per_room_night)
                      ) : (
                        <span className="text-amber-700 text-xs font-semibold">₹0 (Set Rate)</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={h.is_active ? 'active' : 'inactive'} />
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: h.id,
                              name: h.name,
                              destination_id: h.destination_id || '',
                              destination_name: h.destination_name,
                              category: h.category,
                              room_type: h.room_type,
                              price_per_room_night: h.price_per_room_night,
                              max_occupancy: h.max_occupancy,
                              meal_plan: h.meal_plan,
                              contact_details: h.contact_details,
                              admin_notes: h.admin_notes,
                              is_active: h.is_active === 1,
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
                            onClick={() => setDeletingId(h.id)}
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
                {form.id ? 'Edit Hotel' : 'Add Hotel'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Hotel Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Destination *</label>
                  <input
                    required
                    list="hotel-dest-list"
                    value={form.destination_name}
                    onChange={(e) => {
                      const val = e.target.value;
                      const match = destinations.find((d) => d.name.toLowerCase() === val.toLowerCase());
                      setForm({ ...form, destination_name: val, destination_id: match?.id || '' });
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <datalist id="hotel-dest-list">
                    {destinations.map((d) => (
                      <option key={d.id} value={d.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as Hotel['category'] })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Room Type *</label>
                  <input
                    required
                    value={form.room_type}
                    onChange={(e) => setForm({ ...form, room_type: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Per-Room / Per-Night Price (INR) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    required
                    value={form.price_per_room_night}
                    onChange={(e) => setForm({ ...form, price_per_room_night: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Max Occupancy *</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={form.max_occupancy}
                    onChange={(e) => setForm({ ...form, max_occupancy: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Meal Plan *</label>
                  <select
                    value={form.meal_plan}
                    onChange={(e) => setForm({ ...form, meal_plan: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {MEAL_PLANS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Details</label>
                  <input
                    value={form.contact_details}
                    onChange={(e) => setForm({ ...form, contact_details: e.target.value })}
                    placeholder="Phone / Reservation Desk"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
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
                Active Hotel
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
                  Save Hotel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Hotel?"
        message="This hotel will be removed from the catalog."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
