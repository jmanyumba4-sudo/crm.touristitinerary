import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, Plus, X } from 'lucide-react';
import { parseAttractionsList } from '../lib/panIndiaDestinations';
import { estimateTransferDuration } from '../lib/routeTransfers';
import type { Destination } from '../types';

const REGIONS = [
  'All India',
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
}) => {
  const [regionFilter, setRegionFilter] = useState<string>('');
  const [selectedState, setSelectedState] = useState<string>('Sikkim');
  const [openDropdownDest, setOpenDropdownDest] = useState<string | null>(null);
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
    if (availableStates.some(([st]) => st === selectedState)) return selectedState;
    return availableStates[0]?.[0] || '';
  }, [availableStates, selectedState]);

  const stateDestinations = useMemo(() => {
    return destinations.filter((d) => {
      if (regionFilter && d.region !== regionFilter) return false;
      if (activeState && d.state_or_area !== activeState) return false;
      return true;
    });
  }, [destinations, regionFilter, activeState]);

  const selectedDestinationObjects = useMemo(
    () =>
      selectedDestinations
        .map((name) => destinations.find((d) => d.name === name))
        .filter((d): d is Destination => Boolean(d)),
    [destinations, selectedDestinations]
  );

  const addDestinationByName = (destName: string) => {
    if (!destName) return;
    if (!selectedDestinations.includes(destName)) {
      onChangeSelectedDestinations([...selectedDestinations, destName]);
      const destObj = destinations.find((d) => d.name === destName);
      if (destObj && !selectedSightseeing[destName]) {
        const defaultSpots = parseAttractionsList(destObj.attractions_json);
        if (defaultSpots.length > 0) {
          onChangeSelectedSightseeing({
            ...selectedSightseeing,
            [destName]: defaultSpots,
          });
        }
      }
    }
  };

  const removeDestination = (destName: string) => {
    onChangeSelectedDestinations(selectedDestinations.filter((n) => n !== destName));
    const nextSightseeing = { ...selectedSightseeing };
    delete nextSightseeing[destName];
    onChangeSelectedSightseeing(nextSightseeing);
    if (openDropdownDest === destName) setOpenDropdownDest(null);
  };

  const toggleSightseeingSpot = (destName: string, spot: string) => {
    const destObj = destinations.find((d) => d.name === destName);
    const defaultSpots = destObj ? parseAttractionsList(destObj.attractions_json) : [];
    const current = selectedSightseeing[destName] ?? defaultSpots;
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
    const destObj = destinations.find((d) => d.name === destName);
    const defaultSpots = destObj ? parseAttractionsList(destObj.attractions_json) : [];
    const current = selectedSightseeing[destName] ?? defaultSpots;
    if (!current.includes(raw)) {
      onChangeSelectedSightseeing({
        ...selectedSightseeing,
        [destName]: [...current, raw],
      });
    }
    setCustomSpotInputs((prev) => ({ ...prev, [destName]: '' }));
  };

  return (
    <div className="space-y-4">
      {/* 3 Clean Dropdowns: Region -> State -> Add Place */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            1. Region
          </label>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-600"
          >
            {REGIONS.map((reg) => (
              <option key={reg} value={reg === 'All India' ? '' : reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            2. State / Circuit
          </label>
          <select
            value={activeState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-600"
          >
            <option value="">All States ({destinations.length} places)</option>
            {availableStates.map(([stateName, count]) => (
              <option key={stateName} value={stateName}>
                {stateName} ({count} places)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            3. Add Place to Tour
          </label>
          <select
            value=""
            onChange={(e) => addDestinationByName(e.target.value)}
            className="w-full rounded-xl border border-teal-400 bg-teal-50/70 px-3 py-2.5 text-sm font-semibold text-teal-950 focus:border-teal-600"
          >
            <option value="">
              + Choose place in {activeState || 'India'}...
            </option>
            {stateDestinations.map((d) => {
              const alreadyAdded = selectedDestinations.includes(d.name);
              return (
                <option key={d.id} value={d.name} disabled={alreadyAdded}>
                  {alreadyAdded ? `✓ ${d.name} (Added)` : `${d.name}${d.recommended_duration ? ` • ${d.recommended_duration}` : ''}`}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Selected Route & Collapsible Sightseeing Dropdown per Place */}
      {selectedDestinationObjects.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Selected Tour Route &amp; Sightseeing Dropdown ({selectedDestinationObjects.length} places)
          </p>

          {selectedDestinationObjects.map((dest, idx) => {
            const allSpots = parseAttractionsList(dest.attractions_json);
            const chosenSpots = selectedSightseeing[dest.name] ?? allSpots;
            const combinedSpots = Array.from(new Set([...allSpots, ...chosenSpots]));
            const isOpen = openDropdownDest === dest.name;
            const nextDest = selectedDestinationObjects[idx + 1];

            return (
              <React.Fragment key={dest.id}>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                          {dest.name}
                          <span className="text-xs font-normal text-slate-500">
                            ({dest.state_or_area})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {chosenSpots.length > 0
                            ? `${chosenSpots.slice(0, 3).join(', ')}${chosenSpots.length > 3 ? ` +${chosenSpots.length - 3} more` : ''}`
                            : 'No sightseeing spots ticked yet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setOpenDropdownDest(isOpen ? null : dest.name)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isOpen
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                        }`}
                      >
                        <span>
                          Sightseeing ({chosenSpots.length}/{combinedSpots.length})
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDestination(dest.name)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                        title={`Remove ${dest.name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Clean Dropdown Checkbox List (Open only when agent clicks Sightseeing dropdown) */}
                  {isOpen && (
                    <div className="rounded-xl border border-indigo-200 bg-slate-50 p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">
                          Tick sightseeing places to include for {dest.name}:
                        </span>
                        <div className="flex items-center gap-2.5">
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
                            Clear All
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
                        {combinedSpots.map((spot) => {
                          const checked = chosenSpots.includes(spot);
                          return (
                            <label
                              key={spot}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                                checked
                                  ? 'border-indigo-300 bg-white font-medium text-slate-900'
                                  : 'border-slate-200 bg-white/60 text-slate-500 hover:bg-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSightseeingSpot(dest.name, spot)}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                              />
                              <span className="truncate">{spot}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="flex gap-2 pt-1">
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
                          placeholder={`Add custom sightseeing in ${dest.name}...`}
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => addCustomSpot(dest.name)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {nextDest && (
                  <div className="flex items-center gap-2 px-3 py-1 text-xs font-medium text-teal-800 bg-teal-50/70 border border-teal-100 rounded-lg">
                    <span>
                      Cab Transfer: <strong>{dest.name}</strong> → <strong>{nextDest.name}</strong> ({estimateTransferDuration(dest.name, nextDest.name)})
                    </span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-500">
          Use the 3 dropdowns above (<strong>Region → State → Add Place</strong>) to build your tour route.
        </div>
      )}
    </div>
  );
};
