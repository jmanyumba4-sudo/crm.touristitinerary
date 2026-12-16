import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Edit3,
  FilePlus2,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import {
  crmDeleteCustomItinerary,
  crmListCustomItineraries,
  crmSaveCustomItinerary,
} from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import type { ItineraryDay, SavedCustomItinerary } from '../types';

function createBlankDay(dayNumber: number): ItineraryDay {
  return {
    dayNumber,
    dateLabel: `Day ${dayNumber}`,
    title: dayNumber === 1 ? 'Arrival & Local Check-in' : `Day ${dayNumber} Sightseeing`,
    location: '',
    description: '',
    activities: [],
    seasonalNote: '',
  };
}

export const CustomItinerariesPage: React.FC = () => {
  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [items, setItems] = useState<SavedCustomItinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);

  const [title, setTitle] = useState('');
  const [destinationsText, setDestinationsText] = useState('');
  const [nights, setNights] = useState(4);
  const [daysCount, setDaysCount] = useState(5);
  const [category, setCategory] = useState<SavedCustomItinerary['category']>('Family');
  const [suggestedPerPerson, setSuggestedPerPerson] = useState(0);
  const [highlights, setHighlights] = useState('');
  const [inclusions, setInclusions] = useState(branding.default_inclusions || '');
  const [exclusions, setExclusions] = useState(branding.default_exclusions || '');
  const [notes, setNotes] = useState('');
  const [daysPlan, setDaysPlan] = useState<ItineraryDay[]>([
    createBlankDay(1),
    createBlankDay(2),
    createBlankDay(3),
  ]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await crmListCustomItineraries(user);
      setItems(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetBuilder = () => {
    setEditingId(null);
    setTitle('');
    setDestinationsText('');
    setNights(4);
    setDaysCount(5);
    setCategory('Family');
    setSuggestedPerPerson(0);
    setHighlights('');
    setInclusions(branding.default_inclusions || '');
    setExclusions(branding.default_exclusions || '');
    setNotes('');
    setDaysPlan([createBlankDay(1), createBlankDay(2), createBlankDay(3)]);
  };

  const openEdit = (item: SavedCustomItinerary) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDestinationsText(item.destinations_text);
    setNights(item.nights);
    setDaysCount(item.days);
    setCategory(item.category);
    setSuggestedPerPerson(item.suggested_per_person || 0);
    setHighlights(item.highlights);
    setInclusions(item.inclusions);
    setExclusions(item.exclusions);
    setNotes(item.notes);
    setDaysPlan(item.days_plan.length > 0 ? item.days_plan : [createBlankDay(1)]);
    setShowBuilder(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !destinationsText.trim()) {
      showToast('Please enter itinerary title and destinations.', 'error');
      return;
    }
    const cleanDays = daysPlan.map((d, idx) => ({
      ...d,
      dayNumber: idx + 1,
      dateLabel: d.dateLabel || `Day ${idx + 1}`,
    }));
    await crmSaveCustomItinerary(
      user,
      {
        title: title.trim(),
        destinations_text: destinationsText.trim(),
        nights,
        days: daysCount,
        category,
        suggested_per_person: Number(suggestedPerPerson) || 0,
        highlights: highlights.trim(),
        days_plan: cleanDays,
        inclusions,
        exclusions,
        notes,
      },
      editingId || undefined
    );
    showToast(editingId ? 'Custom itinerary updated!' : 'Custom tour itinerary saved to your library!');
    setShowBuilder(false);
    resetBuilder();
    load();
  };

  const handleDuplicate = async (item: SavedCustomItinerary) => {
    if (!user) return;
    await crmSaveCustomItinerary(user, {
      ...item,
      title: `${item.title} (Copy)`,
    });
    showToast('Itinerary duplicated cleanly.');
    load();
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    await crmDeleteCustomItinerary(user, id);
    showToast('Saved itinerary removed.');
    load();
  };

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.destinations_text.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Custom Tour Itineraries</h1>
          <p className="text-sm text-slate-500">
            Create &amp; store reusable day-by-day custom tour itineraries — load any saved plan directly into Quotations in 1 click.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetBuilder();
            setShowBuilder((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus className="w-4 h-4" />
          {showBuilder ? 'Close Builder' : 'Create Custom Itinerary'}
        </button>
      </div>

      {showBuilder && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-700" />
              {editingId ? 'Edit Saved Custom Itinerary' : 'New Reusable Custom Tour Itinerary'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Itinerary Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 5N/6D Gangtok, Tsomgo & Darjeeling Family Special"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Destinations (comma separated) *
              </label>
              <input
                required
                value={destinationsText}
                onChange={(e) => setDestinationsText(e.target.value)}
                placeholder="Gangtok, Tsomgo Lake, Darjeeling"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SavedCustomItinerary['category'])}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {['Family', 'Honeymoon', 'Group', 'Adventure', 'Luxury', 'Pilgrimage', 'Custom'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nights</label>
              <input
                type="number"
                min={0}
                value={nights}
                onChange={(e) => {
                  const n = Math.max(0, Number(e.target.value));
                  setNights(n);
                  setDaysCount(n + 1);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Days</label>
              <input
                type="number"
                min={1}
                value={daysCount}
                onChange={(e) => setDaysCount(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Target Price / Person (INR)
              </label>
              <input
                type="number"
                min={0}
                value={suggestedPerPerson}
                onChange={(e) => setSuggestedPerPerson(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Short Highlights
              </label>
              <input
                value={highlights}
                onChange={(e) => setHighlights(e.target.value)}
                placeholder="Private Innova • Tiger Hill Sunrise"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Day-wise Plan Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Day-by-Day Plan ({daysPlan.length} Days)
              </h3>
              <button
                type="button"
                onClick={() => setDaysPlan((prev) => [...prev, createBlankDay(prev.length + 1)])}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Day
              </button>
            </div>

            {daysPlan.map((d, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-800">Day {idx + 1}</span>
                  {daysPlan.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDaysPlan((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Remove Day
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={d.title}
                    onChange={(e) => {
                      const next = [...daysPlan];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDaysPlan(next);
                    }}
                    placeholder="Day Title (e.g. Gangtok Full Day Sightseeing)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  />
                  <input
                    value={d.location}
                    onChange={(e) => {
                      const next = [...daysPlan];
                      next[idx] = { ...next[idx], location: e.target.value };
                      setDaysPlan(next);
                    }}
                    placeholder="Base Location (e.g. Gangtok)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={d.description}
                  onChange={(e) => {
                    const next = [...daysPlan];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setDaysPlan(next);
                  }}
                  placeholder="Detailed tour schedule for this day..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  value={d.activities.join(', ')}
                  onChange={(e) => {
                    const next = [...daysPlan];
                    next[idx] = {
                      ...next[idx],
                      activities: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setDaysPlan(next);
                  }}
                  placeholder="Sightseeing points (comma separated: Tsomgo Lake, Baba Mandir, MG Marg)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Inclusions</label>
              <textarea
                rows={3}
                value={inclusions}
                onChange={(e) => setInclusions(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Exclusions</label>
              <textarea
                rows={3}
                value={exclusions}
                onChange={(e) => setExclusions(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowBuilder(false);
                resetBuilder();
              }}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Save Itinerary to Library
            </button>
          </div>
        </form>
      )}

      {/* Search & Saved List */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved itineraries by destination, name..."
          className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      {loading ? (
        <div className="py-10 text-center text-slate-500 text-sm">Loading saved itineraries...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <MapPin className="w-8 h-8 text-teal-700 mx-auto" />
          <p className="text-sm font-bold text-slate-900">No Saved Custom Itineraries Yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Create your agency&rsquo;s ready-to-use Kerala, Kashmir, Sikkim, Rajasthan, Goa, or Himachal itineraries once and reuse them inside Quotation Generator anytime.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                    {item.category} • {item.nights}N / {item.days}D
                  </span>
                  {item.suggested_per_person > 0 && (
                    <span className="text-xs font-bold text-slate-900">
                      ~{formatINR(item.suggested_per_person)}/pax
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs font-medium text-teal-700">{item.destinations_text}</p>
                {item.highlights && <p className="text-xs text-slate-500">{item.highlights}</p>}
                <p className="text-[11px] text-slate-400">
                  {item.days_plan.length} structured day(s) • Updated{' '}
                  {new Date(item.updated_at).toLocaleDateString('en-IN')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <Link
                  to={crmPath(`quotations/new?customItineraryId=${item.id}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <FilePlus2 className="w-3.5 h-3.5" /> Use in Quote
                </Link>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(item)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
