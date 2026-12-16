import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Car,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  MessageCircle,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { dispatchWhatsAppMessage } from '../lib/whatsapp';
import {
  crmGetWhatsAppConfig,
  crmListBookingDispatches,
  crmListQuotations,
  crmSaveBookingDispatch,
  crmUpdateQuotationStatus,
} from '../lib/workspaceStore';
import { formatINR } from '../lib/pricing';
import type { Quotation, TourBookingDispatch, WhatsAppIntegrationConfig } from '../types';

export const ConfirmedDispatchesPage: React.FC = () => {
  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [dispatches, setDispatches] = useState<TourBookingDispatch[]>([]);
  const [unconfirmedQuotes, setUnconfirmedQuotes] = useState<Quotation[]>([]);
  const [waConfig, setWaConfig] = useState<WhatsAppIntegrationConfig | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [qRes, cfg] = await Promise.all([
        crmListQuotations(user, { limit: 250 }),
        crmGetWhatsAppConfig(user),
      ]);
      setWaConfig(cfg);
      const confirmed = qRes.quotations.filter((q) => q.status === 'confirmed');
      const pendingOrSent = qRes.quotations.filter(
        (q) => q.status === 'sent' || q.status === 'draft'
      );
      setUnconfirmedQuotes(pendingOrSent.slice(0, 10));
      const dispList = await crmListBookingDispatches(user, confirmed);
      setDispatches(dispList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirmQuoteNow = async (qId: string) => {
    if (!user) return;
    await crmUpdateQuotationStatus(user, qId, 'confirmed');
    showToast('Tour confirmed! Hotel & Driver booking confirmation messages prepared.');
    load();
  };

  const regenerateMessagesWithDates = (d: TourBookingDispatch): TourBookingDispatch => {
    const agency = branding.agency_name || 'Super Travel Agency';
    return {
      ...d,
      hotel_confirmation_message:
        `BOOKING CONFIRMATION (${d.quotation_code})\n` +
        `Dear ${d.hotel_name || 'Hotel'} Team,\n` +
        `You are booked for our guest stay on the dates below:\n` +
        `• Check-in Date: ${d.hotel_checkin_date}\n` +
        `• Check-out Date: ${d.hotel_checkout_date}\n` +
        `• Guest Name: ${d.client_name} (${d.total_persons} Pax)\n` +
        `• Rooms & Plan: ${d.hotel_rooms_summary}\n` +
        `• Tour Route: ${d.destinations_text}\n` +
        `Please confirm room blocking for ${d.hotel_checkin_date} to ${d.hotel_checkout_date}. Thank you!\n— ${agency}`,
      driver_confirmation_message:
        `DRIVER DUTY CONFIRMATION (${d.quotation_code})\n` +
        `Namaste ${d.driver_name || 'Driver Ji'},\n` +
        `You have been booked for the following tour dates:\n` +
        `• Tour Dates: ${d.tour_start_date} to ${d.tour_end_date}\n` +
        `• Guest Name: ${d.client_name} (${d.total_persons} Pax) | Guest Ph: ${d.client_phone}\n` +
        `• Vehicle: ${d.vehicle_details}\n` +
        `• Pickup Point & Time: ${d.pickup_point} at ${d.pickup_time}\n` +
        `• Route: ${d.destinations_text}\n` +
        `Please confirm your duty for ${d.tour_start_date} to ${d.tour_end_date}. Thank you!\n— ${agency}`,
    };
  };

  const updateLocalDispatch = (id: string, patch: Partial<TourBookingDispatch>, refreshMsg = false) => {
    setDispatches((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const merged = { ...d, ...patch };
        return refreshMsg ? regenerateMessagesWithDates(merged) : merged;
      })
    );
  };

  const handleSaveDispatch = async (d: TourBookingDispatch) => {
    if (!user) return;
    await crmSaveBookingDispatch(user, d);
    showToast(`Saved Hotel & Driver details for ${d.quotation_code}.`);
  };

  const handleSendHotelConfirmation = async (d: TourBookingDispatch) => {
    if (!user || !waConfig) return;
    const res = await dispatchWhatsAppMessage({
      user,
      config: waConfig,
      recipientType: 'hotel',
      recipientName: d.hotel_name || 'Partner Hotel',
      recipientPhone: d.hotel_phone,
      relatedCode: d.quotation_code,
      message: d.hotel_confirmation_message,
    });
    if (res.ok) {
      const updated: TourBookingDispatch = {
        ...d,
        hotel_confirmed_at: new Date().toISOString(),
      };
      await crmSaveBookingDispatch(user, updated);
      setDispatches((prev) => prev.map((x) => (x.id === d.id ? updated : x)));
      showToast(`Hotel confirmation message sent for dates ${d.hotel_checkin_date} to ${d.hotel_checkout_date}!`);
    } else {
      showToast(res.error || 'Could not send Hotel confirmation', 'error');
    }
  };

  const handleSendDriverConfirmation = async (d: TourBookingDispatch) => {
    if (!user || !waConfig) return;
    const res = await dispatchWhatsAppMessage({
      user,
      config: waConfig,
      recipientType: 'driver',
      recipientName: d.driver_name || 'Assigned Driver',
      recipientPhone: d.driver_phone,
      relatedCode: d.quotation_code,
      message: d.driver_confirmation_message,
    });
    if (res.ok) {
      const updated: TourBookingDispatch = {
        ...d,
        driver_confirmed_at: new Date().toISOString(),
      };
      await crmSaveBookingDispatch(user, updated);
      setDispatches((prev) => prev.map((x) => (x.id === d.id ? updated : x)));
      showToast(`Driver duty confirmation sent for dates ${d.tour_start_date} to ${d.tour_end_date}!`);
    } else {
      showToast(res.error || 'Could not send Driver confirmation', 'error');
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading Confirmed Bookings &amp; Dispatches...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Confirmed Tours — Hotel &amp; Driver Booking Confirmations
          </h1>
          <p className="text-sm text-slate-500">
            When a tour is confirmed, automatically prepare &amp; send booking confirmation messages with exact tour dates to the Hotel and Driver.
          </p>
        </div>
        <Link
          to={crmPath('whatsapp')}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
        >
          <MessageCircle className="w-4 h-4" /> WhatsApp Connection Settings
        </Link>
      </div>

      {/* Quick Confirm Pending Quotations */}
      {unconfirmedQuotes.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
          <p className="text-xs font-bold text-amber-900">
            Quick Confirm Recent Quotations (Triggers Hotel &amp; Driver Date Dispatch):
          </p>
          <div className="flex flex-wrap gap-2">
            {unconfirmedQuotes.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleConfirmQuoteNow(q.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-emerald-50 hover:border-emerald-400"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  Confirm {q.quotation_code} • {q.client_name} ({q.travel_start_date} • {formatINR(q.quoted_package_price)})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {dispatches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <CalendarDays className="w-9 h-9 text-teal-700 mx-auto" />
          <p className="text-sm font-bold text-slate-900">No Confirmed Tours Yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Mark any quotation as <strong>Confirmed</strong> in Quotation History (or click one above) to automatically generate dated Hotel &amp; Driver booking confirmations.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {dispatches.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      CONFIRMED • {d.quotation_code}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {d.tour_start_date} to {d.tour_end_date}
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {d.client_name} ({d.total_persons} Pax) — {d.destinations_text}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveDispatch(d)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Changes
                  </button>
                  <Link
                    to={crmPath(`gst-invoices?quotationId=${d.quotation_id}`)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Create GST Invoice
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Hotel Confirmation Panel */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-teal-700" />
                      Hotel Booking Confirmation
                    </h3>
                    {d.hotel_confirmed_at ? (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Sent ✓ ({new Date(d.hotel_confirmed_at).toLocaleDateString('en-IN')})
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700">Pending Send</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Hotel Name
                      </label>
                      <input
                        value={d.hotel_name}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { hotel_name: e.target.value }, true)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Hotel WhatsApp / Phone
                      </label>
                      <input
                        value={d.hotel_phone}
                        onChange={(e) => updateLocalDispatch(d.id, { hotel_phone: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Check-in Date
                      </label>
                      <input
                        type="date"
                        value={d.hotel_checkin_date}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { hotel_checkin_date: e.target.value }, true)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Check-out Date
                      </label>
                      <input
                        type="date"
                        value={d.hotel_checkout_date}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { hotel_checkout_date: e.target.value }, true)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      Hotel Confirmation Message (Editable)
                    </label>
                    <textarea
                      rows={5}
                      value={d.hotel_confirmation_message}
                      onChange={(e) =>
                        updateLocalDispatch(d.id, { hotel_confirmation_message: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSendHotelConfirmation(d)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Send Hotel Confirmation
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(d.hotel_confirmation_message);
                        showToast('Hotel confirmation message copied!');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                </div>

                {/* Driver Duty Confirmation Panel */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Car className="w-4 h-4 text-sky-700" />
                      Driver Duty Booking Confirmation
                    </h3>
                    {d.driver_confirmed_at ? (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Sent ✓ ({new Date(d.driver_confirmed_at).toLocaleDateString('en-IN')})
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700">Pending Send</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Driver Name
                      </label>
                      <input
                        value={d.driver_name}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { driver_name: e.target.value }, true)
                        }
                        placeholder="e.g. Raju Tamang"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Driver WhatsApp / Phone
                      </label>
                      <input
                        value={d.driver_phone}
                        onChange={(e) => updateLocalDispatch(d.id, { driver_phone: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Pickup Point
                      </label>
                      <input
                        value={d.pickup_point}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { pickup_point: e.target.value }, true)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Pickup Time
                      </label>
                      <input
                        value={d.pickup_time}
                        onChange={(e) =>
                          updateLocalDispatch(d.id, { pickup_time: e.target.value }, true)
                        }
                        placeholder="09:00 AM"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      Driver Booking Confirmation Message (Editable)
                    </label>
                    <textarea
                      rows={5}
                      value={d.driver_confirmation_message}
                      onChange={(e) =>
                        updateLocalDispatch(d.id, { driver_confirmation_message: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSendDriverConfirmation(d)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Send Driver Confirmation
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(d.driver_confirmation_message);
                        showToast('Driver confirmation message copied!');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
