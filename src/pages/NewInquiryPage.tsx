import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, MapPin, Save } from 'lucide-react';
import { ApiError } from '../lib/api';
import { crmCreateInquiry, crmListDestinations } from '../lib/workspaceStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import type { Destination } from '../types';

export const NewInquiryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedDests, setSelectedDests] = useState<string[]>([]);
  const [destSearch, setDestSearch] = useState('');
  const [regionNiche, setRegionNiche] = useState('');

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [childrenAges, setChildrenAges] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [nights, setNights] = useState(4);
  const [days, setDays] = useState(5);

  const [pickupLocation, setPickupLocation] = useState('NJP Railway Station / Bagdogra Airport (IXB)');
  const [dropLocation, setDropLocation] = useState('NJP Railway Station / Bagdogra Airport (IXB)');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState<{
    inquiry_code: string;
    client_name: string;
    travel_start_date: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    crmListDestinations(user, { activeOnly: true })
      .then((res) => setDestinations(res.destinations))
      .catch(() => {});
  }, [user]);

  const handleDateChange = (newStart: string, newEnd: string) => {
    setStartDate(newStart);
    setEndDate(newEnd);
    if (newStart && newEnd && newEnd >= newStart) {
      const diff = Math.round(
        (Date.parse(`${newEnd}T00:00:00Z`) - Date.parse(`${newStart}T00:00:00Z`)) / 86_400_000
      );
      setNights(diff);
      setDays(Math.max(1, diff + 1));
    }
  };

  const toggleDestination = (name: string) => {
    setSelectedDests((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  };

  const submitInquiry = async (allowDuplicate: boolean, goToQuote: boolean) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const res = await crmCreateInquiry(user, {
        client_name: clientName,
        phone,
        whatsapp: sameWhatsapp ? phone : whatsapp,
        email,
        adults,
        children,
        children_ages: childrenAges,
        travel_start_date: startDate,
        travel_end_date: endDate,
        nights,
        days,
        pickup_location: pickupLocation,
        drop_location: dropLocation,
        destinations: selectedDests,
        special_requirements: specialRequirements,
        internal_notes: internalNotes,
        allow_duplicate: allowDuplicate,
      });
      setDuplicateInfo(null);
      showToast(`Inquiry ${res.inquiry.inquiry_code} saved!`);
      if (goToQuote) {
        navigate(crmPath(`quotations/new?inquiryId=${res.inquiry.id}`));
      } else {
        navigate(crmPath('clients'));
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.data.duplicate) {
        setDuplicateInfo(
          err.data.duplicate as { inquiry_code: string; client_name: string; travel_start_date: string }
        );
      } else {
        showToast(err instanceof Error ? err.message : 'Failed to save inquiry.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitInquiry(false, true);
  };

  const filteredDestinations = destinations.filter((d) => {
    const matchesRegion = !regionNiche || d.region === regionNiche;
    const q = destSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.state_or_area.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q);
    return matchesRegion && matchesQ;
  });

  const grouped = filteredDestinations.reduce<Record<string, Destination[]>>((acc, d) => {
    const key = `${d.state_or_area} (${d.region})`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(d);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Client Inquiry</h1>
        <p className="text-sm text-slate-500">
          Capture client travel requirements. A unique Inquiry ID is generated automatically.
        </p>
      </div>

      {duplicateInfo && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Possible Duplicate Inquiry Detected</p>
              <p>
                Existing inquiry <strong>{duplicateInfo.inquiry_code}</strong> for{' '}
                {duplicateInfo.client_name} ({duplicateInfo.travel_start_date}) matches this phone,
                date, and destinations.
              </p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDuplicateInfo(null)}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => submitInquiry(true, true)}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Save Duplicate Anyway
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Client Contact Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Client Full Name *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Ananya Mukherjee"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98300 XXXXX"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">WhatsApp Number</label>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameWhatsapp}
                    onChange={(e) => setSameWhatsapp(e.target.checked)}
                    className="rounded border-slate-300 text-teal-700"
                  />
                  Same as mobile
                </label>
              </div>
              <input
                type="tel"
                disabled={sameWhatsapp}
                value={sameWhatsapp ? phone : whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98300 XXXXX"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm disabled:bg-slate-100 focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
          </div>
        </div>

        {/* Travellers & Dates */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Travellers, Dates & Route</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Adults *</label>
              <input
                type="number"
                min={1}
                max={200}
                required
                value={adults}
                onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Children</label>
              <input
                type="number"
                min={0}
                max={200}
                value={children}
                onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Children's Ages</label>
              <input
                type="text"
                value={childrenAges}
                onChange={(e) => setChildrenAges(e.target.value)}
                placeholder="e.g. 5 yrs, 9 yrs"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => handleDateChange(e.target.value, endDate < e.target.value ? e.target.value : endDate)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date *</label>
              <input
                type="date"
                required
                min={startDate}
                value={endDate}
                onChange={(e) => handleDateChange(startDate, e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nights *</label>
              <input
                type="number"
                min={0}
                max={90}
                required
                value={nights}
                onChange={(e) => {
                  const n = Math.max(0, Number(e.target.value));
                  setNights(n);
                  setDays(n + 1);
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Days *</label>
              <input
                type="number"
                min={1}
                max={91}
                required
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Pickup Location *
              </label>
              <input
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="e.g. NJP / Bagdogra Airport"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Drop Location *
              </label>
              <input
                type="text"
                required
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
                placeholder="e.g. NJP / Bagdogra Airport"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
          </div>
        </div>

        {/* Destinations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">3. Select Destinations *</h2>
              <p className="text-xs text-slate-500">
                Selected ({selectedDests.length}): {selectedDests.join(', ') || 'None yet'}
              </p>
            </div>
            <input
              type="text"
              value={destSearch}
              onChange={(e) => setDestSearch(e.target.value)}
              placeholder="Filter destinations..."
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm w-full sm:w-56"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              '',
              'East India',
              'North India',
              'West India',
              'South India',
              'North-East India',
              'Central India',
              'Islands',
            ].map((reg) => (
              <button
                key={reg || 'all'}
                type="button"
                onClick={() => setRegionNiche(reg)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                  regionNiche === reg
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {reg || 'All India'}
              </button>
            ))}
          </div>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {Object.entries(grouped).map(([groupLabel, items]) => (
              <div key={groupLabel}>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {groupLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((d) => {
                    const active = selectedDests.includes(d.name);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDestination(d.name)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {active ? <Check className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">4. Requirements & Internal Notes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Special Requirements (Client-facing)
              </label>
              <textarea
                rows={3}
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="e.g. Vegetarian meals, senior citizen ground floor room, honeymoon decor..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Internal Admin Notes (Never printed on PDF)
              </label>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Budget sensitivity, lead source, follow-up reminder..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitInquiry(false, false)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Save Inquiry Only
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 shadow-sm disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save & Generate Quotation →'}
          </button>
        </div>
      </form>
    </div>
  );
};
