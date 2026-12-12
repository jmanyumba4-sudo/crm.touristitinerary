import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import {
  crmDeleteDestination,
  crmListDestinations,
  crmSaveDestination,
} from '../lib/workspaceStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { getDestinationVisual } from '../lib/destinationImages';
import type { Destination, SuggestedDayTemplate } from '../types';

const REGIONS = [
  'East India',
  'North India',
  'South India',
  'West India',
  'North-East India',
  'Central India',
  'Islands',
] as const;

interface DestForm {
  id?: string;
  name: string;
  state_or_area: string;
  region: Destination['region'];
  description: string;
  attractionsText: string;
  recommended_duration: string;
  best_season: string;
  suggested_itinerary: SuggestedDayTemplate[];
  travel_distance: string;
  seasonal_advisory: string;
  admin_notes: string;
  is_active: boolean;
}

const EMPTY_FORM: DestForm = {
  name: '',
  state_or_area: '',
  region: 'North India',
  description: '',
  attractionsText: '',
  recommended_duration: '2 Nights',
  best_season: '',
  suggested_itinerary: [{ dayTitle: '', summary: '', activities: [] }],
  travel_distance: '',
  seasonal_advisory: '',
  admin_notes: '',
  is_active: true,
};

export const DestinationsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState('');
  const [q, setQ] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<DestForm>(EMPTY_FORM);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = user?.role === 'admin' || user?.permissions.can_manage_catalog;
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await crmListDestinations(user, { region: regionFilter, q: q.trim() });
      setDestinations(res.destinations);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load destinations', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, regionFilter, q, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, suggested_itinerary: [{ dayTitle: '', summary: '', activities: [] }] });
    setFormOpen(true);
  };

  const openEdit = (d: Destination) => {
    let attractions: string[] = [];
    let itinerary: SuggestedDayTemplate[] = [];
    try {
      attractions = JSON.parse(d.attractions_json || '[]');
    } catch {
      attractions = [];
    }
    try {
      itinerary = JSON.parse(d.suggested_itinerary_json || '[]');
    } catch {
      itinerary = [];
    }
    setForm({
      id: d.id,
      name: d.name,
      state_or_area: d.state_or_area,
      region: d.region,
      description: d.description,
      attractionsText: attractions.join(', '),
      recommended_duration: d.recommended_duration,
      best_season: d.best_season,
      suggested_itinerary: itinerary.length > 0 ? itinerary : [{ dayTitle: '', summary: '', activities: [] }],
      travel_distance: d.travel_distance || '',
      seasonal_advisory: d.seasonal_advisory || '',
      admin_notes: d.admin_notes || '',
      is_active: d.is_active === 1,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      state_or_area: form.state_or_area,
      region: form.region,
      description: form.description,
      attractions: form.attractionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      recommended_duration: form.recommended_duration,
      best_season: form.best_season,
      suggested_itinerary: form.suggested_itinerary.filter((it) => it.dayTitle.trim() || it.summary.trim()),
      travel_distance: form.travel_distance,
      seasonal_advisory: form.seasonal_advisory,
      admin_notes: form.admin_notes,
      is_active: form.is_active,
    };

    if (!user) return;
    try {
      await crmSaveDestination(user, payload, form.id);
      showToast(form.id ? 'Destination updated.' : 'New destination added to catalog!');
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save destination', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !user) return;
    try {
      await crmDeleteDestination(user, deletingId);
      showToast('Destination deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Pan-India Destinations Database</h1>
          <p className="text-sm text-slate-500">
            Covering Sikkim, Darjeeling, North, South, East, West, North-East, Central India &amp; Islands. Choose or add destinations for your agency niche.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="w-4 h-4" />
            Add Destination
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search destination, state, or attraction..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All India Regions</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-500 text-sm">Loading destinations...</div>
      ) : destinations.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          No destinations match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {destinations.map((d) => {
            let attractions: string[] = [];
            try {
              attractions = JSON.parse(d.attractions_json || '[]');
            } catch {
              attractions = [];
            }
            const visual = getDestinationVisual(d.name, d.state_or_area, d.region);
            return (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={visual.url}
                      alt={d.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />
                    <div className="absolute top-2.5 right-2.5">
                      <StatusBadge status={d.is_active ? 'active' : 'inactive'} />
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
                        <h3 className="font-bold truncate">{d.name}</h3>
                      </div>
                      <p className="text-[11px] text-slate-200 truncate">
                        {d.state_or_area} • {d.region}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <p className="text-sm text-slate-600 line-clamp-3">{d.description}</p>

                  {attractions.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {attractions.slice(0, 4).map((a) => (
                        <span
                          key={a}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {a}
                        </span>
                      ))}
                      {attractions.length > 4 && (
                        <span className="text-[11px] text-slate-400 px-1">
                          +{attractions.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-slate-500 space-y-1 pt-1 border-t border-slate-100">
                    {d.recommended_duration && (
                      <p>
                        <strong>Duration:</strong> {d.recommended_duration}
                      </p>
                    )}
                    {d.best_season && (
                      <p>
                        <strong>Best Season:</strong> {d.best_season}
                      </p>
                    )}
                    {d.travel_distance && (
                      <p>
                        <strong>Verified Distance:</strong> {d.travel_distance}
                      </p>
                    )}
                  </div>
                  </div>
                </div>

                {canManage && (
                  <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(d)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeletingId(d.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {form.id ? `Edit Destination: ${form.name}` : 'Add New Destination (Pan-India)'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Destination Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Manali / Munnar / Jaipur"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">State / Area *</label>
                  <input
                    required
                    value={form.state_or_area}
                    onChange={(e) => setForm({ ...form, state_or_area: e.target.value })}
                    placeholder="e.g. Himachal Pradesh"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Region *</label>
                  <select
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value as Destination['region'] })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tourist Attractions (comma-separated)
                </label>
                <input
                  value={form.attractionsText}
                  onChange={(e) => setForm({ ...form, attractionsText: e.target.value })}
                  placeholder="Spot 1, Spot 2, Spot 3"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Recommended Duration</label>
                  <input
                    value={form.recommended_duration}
                    onChange={(e) => setForm({ ...form, recommended_duration: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Best Travel Season</label>
                  <input
                    value={form.best_season}
                    onChange={(e) => setForm({ ...form, best_season: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Verified Distance (Only if verified)
                  </label>
                  <input
                    value={form.travel_distance}
                    onChange={(e) => setForm({ ...form, travel_distance: e.target.value })}
                    placeholder="Leave blank if unverified"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Seasonal / Permit Advisory (Shown on Itinerary)
                </label>
                <input
                  value={form.seasonal_advisory}
                  onChange={(e) => setForm({ ...form, seasonal_advisory: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-600">Suggested Day Templates</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        suggested_itinerary: [
                          ...form.suggested_itinerary,
                          { dayTitle: '', summary: '', activities: [] },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-teal-700 hover:underline"
                  >
                    + Add Day Template
                  </button>
                </div>
                <div className="space-y-2">
                  {form.suggested_itinerary.map((tpl, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50">
                      <input
                        value={tpl.dayTitle}
                        onChange={(e) => {
                          const next = [...form.suggested_itinerary];
                          next[idx] = { ...tpl, dayTitle: e.target.value };
                          setForm({ ...form, suggested_itinerary: next });
                        }}
                        placeholder={`Day template ${idx + 1} title`}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={tpl.summary}
                        onChange={(e) => {
                          const next = [...form.suggested_itinerary];
                          next[idx] = { ...tpl, summary: e.target.value };
                          setForm({ ...form, suggested_itinerary: next });
                        }}
                        placeholder="Summary description"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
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
                Active (visible in inquiry & quotation selectors)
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
                  Save Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Destination?"
        message="This removes the destination from the catalog. Existing saved quotations will not be affected."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
