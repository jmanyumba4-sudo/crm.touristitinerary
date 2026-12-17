import React, { useMemo, useState } from 'react';
import { Check, Compass, MapPin, Plus, Search, Sparkles, X } from 'lucide-react';
import { parseAttractionsList } from '../lib/panIndiaDestinations';
import type { Destination } from '../types';

const REGIONS = [
  '',
  'East India',
  'North India',
  'West India',
  'South India',
  'North-East India',
  'Central India',
  'Islands',
] as const;

interface DestinationSightseeingSelectorProps {
  destinations: Destination[];
  selectedDestinations: string[];
  onChangeSelectedDestinations: (next: string[]) => void;
  selectedSightseeing: Record<string, string[]>;
  onChangeSelectedSightseeing: (next: Record<string, string[]>) => void;
  compact?: boolean;
}

export const DestinationSightseeingSelector: React.FC<DestinationSightseeingSelectorProps> = ({
  destinations,
  selectedDestinations,
  onChangeSelectedDestinations,
  selectedSightseeing,
  onChangeSelectedSightseeing,
  compact = false,
}) => {
  const [regionFilter, setRegionFilter] = useState<string>('');
  const [selectedState, setSelectedState] = useState<string>('Sikkim');
  const [searchText, setSearchText] = useState('');
  const [customSpotInputs, setCustomSpotInputs] = useState<Record<string, string>>({});

  const availableStates = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of destinations) {
      if (regionFilter && d.region !== regionFilter) continue;
      counts.set(d.state_or_area, (counts.get(d.state_or_area) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => {
      if (a[0] === 'Sikkim') return -1;
      if (b[0] === 'Sikkim') return 1;
      return a[0].localeCompare(b[0]);
    });
  }, [destinations, regionFilter]);

  const activeState = useMemo(() => {
    if (!selectedState) return '';
    const exists = availableStates.some(([st]) => st === selectedState);
    if (exists) return selectedState;
    return availableStates[0]?.[0] || '';
  }, [availableStates, selectedState]);

  const visibleDestinations = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return destinations.filter((d) => {
      if (regionFilter && d.region !== regionFilter) return false;
      if (!q && activeState && d.state_or_area !== activeState) return false;
      if (!q) return true;
      const spots = parseAttractionsList(d.attractions_json).join(' ').toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.state_or_area.toLowerCase().includes(q) ||
        spots.includes(q)
      );
    });
  }, [destinations, regionFilter, activeState, searchText]);

  const selectedDestinationObjects = useMemo(
    () =>
      selectedDestinations
        .map((name) => destinations.find((d) => d.name === name))
        .filter((d): d is Destination => Boolean(d)),
    [destinations, selectedDestinations]
  );

  const toggleDestination = (dest: Destination) => {
    const isSelected = selectedDestinations.includes(dest.name);
    if (isSelected) {
      onChangeSelectedDestinations(selectedDestinations.filter((n) => n !== dest.name));
      const nextSightseeing = { ...selectedSightseeing };
      delete nextSightseeing[dest.name];
      onChangeSelectedSightseeing(nextSightseeing);
    } else {
      onChangeSelectedDestinations([...selectedDestinations, dest.name]);
      const defaultSpots = parseAttractionsList(dest.attractions_json);
      if (!selectedSightseeing[dest.name] && defaultSpots.length > 0) {
        onChangeSelectedSightseeing({
          ...selectedSightseeing,
          [dest.name]: defaultSpots,
        });
      }
    }
  };

  const toggleSightseeingSpot = (destName: string, spot: string) => {
    const current = selectedSightseeing[destName] || [];
    const exists = current.includes(spot);
    const updated = exists ? current.filter((s) => s !== spot) : [...current, spot];
    onChangeSelectedSightseeing({
      ...selectedSightseeing,
      [destName]: updated,
    });
  };

  const setAllSpotsForDest = (dest: Destination, selectAll: boolean) => {
    const all = parseAttractionsList(dest.attractions_json);
    const currentCustom = (selectedSightseeing[dest.name] || []).filter((s) => !all.includes(s));
    onChangeSelectedSightseeing({
      ...selectedSightseeing,
      [dest.name]: selectAll ? [...all, ...currentCustom] : [],
    });
  };

  const addCustomSpot = (destName: string) => {
    const raw = (customSpotInputs[destName] || '').trim();
    if (!raw) return;
    const current = selectedSightseeing[destName] || [];
    if (!current.includes(raw)) {
      onChangeSelectedSightseeing({
        ...selectedSightseeing,
        [destName]: [...current, raw],
      });
    }
    setCustomSpotInputs((prev) => ({ ...prev, [destName]: '' }));
  };

  const totalSelectedSpots = Object.values(selectedSightseeing).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <div className="space-y-4">
      {/* Top Selected Summary + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-xs text-slate-600">
          <span className="font-semibold text-slate-800">
            Selected Destinations ({selectedDestinations.length}):
          </span>{' '}
          {selectedDestinations.length > 0 ? (
            <span className="inline-flex flex-wrap gap-1 align-middle">
              {selectedDestinations.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-teal-800"
                >
                  {name}
                  <button
                    type="button"
                    onClick={() => {
                      const obj = destinations.find((d) => d.name === name);
                      if (obj) toggleDestination(obj);
                      else onChangeSelectedDestinations(selectedDestinations.filter((n) => n !== name));
                    }}
                    className="hover:text-rose-600"
                    title={`Remove ${name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </span>
          ) : (
            <span className="text-slate-400">Pick a State and Destinations below</span>
          )}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search Sikkim, Gangtok, Goa, Tsomgo..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Region Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {REGIONS.map((reg) => (
          <button
            key={reg || 'all'}
            type="button"
            onClick={() => {
              setRegionFilter(reg);
              setSearchText('');
            }}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
              regionFilter === reg
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {reg || 'All India'}
          </button>
        ))}
      </div>

      {/* Step A: State Selector */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Step 1: Choose State / Circuit (e.g. Sikkim, Himachal, Rajasthan, Kerala)
          </p>
          <button
            type="button"
            onClick={() => setSelectedState('')}
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
              activeState === ''
                ? 'bg-teal-700 text-white'
                : 'text-teal-700 hover:bg-teal-50'
            }`}
          >
            Show All States
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
          {availableStates.map(([stateName, count]) => {
            const isActive = activeState === stateName;
            const selectedInside = destinations.filter(
              (d) => d.state_or_area === stateName && selectedDestinations.includes(d.name)
            ).length;
            return (
              <button
                key={stateName}
                type="button"
                onClick={() => {
                  setSelectedState(isActive ? '' : stateName);
                  setSearchText('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-teal-700 bg-teal-700 text-white shadow-2xs'
                    : selectedInside > 0
                    ? 'border-teal-300 bg-teal-50 text-teal-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{stateName}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    isActive ? 'bg-teal-800 text-teal-100' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {selectedInside > 0 ? `${selectedInside}/${count}` : count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step B: Destinations Inside Selected State */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Step 2: Select Places in {searchText ? `"${searchText}"` : activeState || 'All States'} (e.g. Gangtok, Pelling)
          </p>
          <span className="text-[11px] text-slate-400">
            {visibleDestinations.length} places found
          </span>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 ${
            compact ? 'max-h-56' : 'max-h-72'
          } overflow-y-auto pr-1`}
        >
          {visibleDestinations.map((d) => {
            const active = selectedDestinations.includes(d.name);
            const spotsCount = parseAttractionsList(d.attractions_json).length;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => toggleDestination(d)}
                className={`text-left rounded-xl border p-2.5 transition-all flex items-start justify-between gap-2 ${
                  active
                    ? 'border-teal-600 bg-teal-50/90 ring-1 ring-teal-600/30'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {active ? (
                      <Check className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                    <p className={`text-xs font-bold truncate ${active ? 'text-teal-900' : 'text-slate-800'}`}>
                      {d.name}
                    </p>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                    {d.state_or_area} • {d.recommended_duration || 'Custom stay'} • {spotsCount} spots
                  </p>
                </div>
              </button>
            );
          })}
          {visibleDestinations.length === 0 && (
            <p className="text-xs text-slate-400 col-span-full py-4 text-center">
              No places match that search. Try clearing the search box or switching State.
            </p>
          )}
        </div>
      </div>

      {/* Step C: Sightseeing Checkboxes under Each Chosen Destination */}
      {selectedDestinationObjects.length > 0 && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
              <Compass className="w-4 h-4 text-indigo-600" />
              Step 3: Choose Sightseeing Points for Your Itinerary ({totalSelectedSpots} selected)
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-indigo-700 font-medium">
              <Sparkles className="w-3 h-3" /> Selected points are used in both Automatic &amp; Manual Itinerary
            </span>
          </div>

          <div className="space-y-2.5">
            {selectedDestinationObjects.map((dest) => {
              const allSpots = parseAttractionsList(dest.attractions_json);
              const chosenSpots = selectedSightseeing[dest.name] ?? allSpots;
              const combinedDisplaySpots = Array.from(new Set([...allSpots, ...chosenSpots]));

              return (
                <div key={dest.id} className="rounded-xl border border-indigo-100 bg-white p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{dest.name}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {chosenSpots.length}/{combinedDisplaySpots.length} sightseeing selected
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setAllSpotsForDest(dest, true)}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        Select All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => setAllSpotsForDest(dest, false)}
                        className="font-semibold text-slate-500 hover:text-rose-600 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {combinedDisplaySpots.map((spot) => {
                      const checked = chosenSpots.includes(spot);
                      return (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => toggleSightseeingSpot(dest.name, spot)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            checked
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                          <span>{spot}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={customSpotInputs[dest.name] || ''}
                      onChange={(e) =>
                        setCustomSpotInputs((prev) => ({ ...prev, [dest.name]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomSpot(dest.name);
                        }
                      }}
                      placeholder={`+ Add custom sightseeing in ${dest.name} (press Enter)`}
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addCustomSpot(dest.name)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
