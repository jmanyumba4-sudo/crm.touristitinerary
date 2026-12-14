import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Phone,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import {
  createDefaultWhatsAppConfig,
  crmGetWhatsAppConfig,
  crmListWhatsAppLogs,
  crmSaveWhatsAppConfig,
} from '../lib/workspaceStore';
import { dispatchWhatsAppMessage } from '../lib/whatsapp';
import type { WhatsAppIntegrationConfig, WhatsAppMessageLog } from '../types';

export const WhatsAppIntegrationPage: React.FC = () => {
  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();

  const [config, setConfig] = useState<WhatsAppIntegrationConfig>(() =>
    createDefaultWhatsAppConfig(branding.agency_name || 'Super Travel Agency')
  );
  const [logs, setLogs] = useState<WhatsAppMessageLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [testPhone, setTestPhone] = useState('');
  const [testMsg, setTestMsg] = useState(
    `Hello from ${branding.agency_name || 'Super Travel Agency'}! Your WhatsApp integration is active and ready for tour quotes, hotel/driver confirmations, and GST invoices.`
  );
  const [testing, setTesting] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [cfg, history] = await Promise.all([
        crmGetWhatsAppConfig(user),
        crmListWhatsAppLogs(user),
      ]);
      setConfig(cfg);
      setLogs(history);
      if (!testPhone) {
        setTestPhone(cfg.business_whatsapp_number || user.phone || branding.whatsapp || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!config.business_whatsapp_number.trim()) {
      showToast('Please enter your Agency WhatsApp Business number.', 'error');
      return;
    }
    setSaving(true);
    try {
      const nextCfg: WhatsAppIntegrationConfig = {
        ...config,
        is_connected: true,
      };
      const saved = await crmSaveWhatsAppConfig(user, nextCfg);
      setConfig(saved);
      showToast('WhatsApp Business integration saved and connected!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save WhatsApp settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    if (!user) return;
    if (!testPhone.trim()) {
      showToast('Enter a destination WhatsApp number to send a test message.', 'error');
      return;
    }
    setTesting(true);
    try {
      const res = await dispatchWhatsAppMessage({
        user,
        config,
        recipientType: 'client',
        recipientName: 'Test Verification',
        recipientPhone: testPhone.trim(),
        relatedCode: 'WA-TEST',
        message: testMsg,
      });
      if (res.ok) {
        showToast(
          res.mode === 'cloud_api'
            ? 'Test message dispatched via Official WhatsApp Cloud API!'
            : 'WhatsApp chat opened with pre-filled test message!'
        );
        load();
      } else {
        showToast(res.error || 'Could not dispatch test message', 'error');
      }
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading WhatsApp Integration Hub...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">WhatsApp Business Integration</h1>
          <p className="text-sm text-slate-500">
            Connect your agency WhatsApp to send quotations, confirmed hotel &amp; driver dates, GST invoices, and staff incentive slips directly.
          </p>
        </div>
        <div
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            config.is_connected
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              : 'bg-amber-100 text-amber-800 border border-amber-200'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          {config.is_connected
            ? `Connected (${config.connection_mode === 'cloud_api' ? 'Official Cloud API' : 'WhatsApp Web / Business App'})`
            : 'Not Connected Yet — Enter Number & Save'}
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">1. Connect Your Agency WhatsApp</h2>
              <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                Zero Server Storage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfig({ ...config, connection_mode: 'whatsapp_web' })}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  config.connection_mode === 'whatsapp_web'
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    WhatsApp Business / Web Direct
                  </span>
                  {config.connection_mode === 'whatsapp_web' && (
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  100% Free &amp; Instant. Opens your own WhatsApp Desktop/Mobile chat pre-filled with quote, hotel or driver dates.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setConfig({ ...config, connection_mode: 'cloud_api' })}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  config.connection_mode === 'cloud_api'
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Meta WhatsApp Cloud API
                  </span>
                  {config.connection_mode === 'cloud_api' && (
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  Background API delivery using your Meta Developer Phone Number ID &amp; Access Token.
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Country Code
                </label>
                <input
                  value={config.default_country_code}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      default_country_code: e.target.value.replace(/\D/g, '') || '91',
                    })
                  }
                  placeholder="91"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Your Business WhatsApp Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    required
                    value={config.business_whatsapp_number}
                    onChange={(e) =>
                      setConfig({ ...config, business_whatsapp_number: e.target.value })
                    }
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Sender Display Name
              </label>
              <input
                value={config.display_name}
                onChange={(e) => setConfig({ ...config, display_name: e.target.value })}
                placeholder="Your Travel Agency Name"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {config.connection_mode === 'cloud_api' && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                  <ShieldCheck className="w-4 h-4" /> Meta WhatsApp Cloud API Credentials (Saved Locally in Your Workspace)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number ID *
                    </label>
                    <input
                      value={config.cloud_phone_number_id}
                      onChange={(e) =>
                        setConfig({ ...config, cloud_phone_number_id: e.target.value })
                      }
                      placeholder="e.g. 341298123456789"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Permanent Access Token *
                    </label>
                    <input
                      type="password"
                      value={config.cloud_access_token}
                      onChange={(e) =>
                        setConfig({ ...config, cloud_access_token: e.target.value })
                      }
                      placeholder="EAAG..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Customizable Message Templates */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              2. Auto-Fill WhatsApp Message Templates
            </h2>
            <p className="text-xs text-slate-500">
              Variables like <code>{'{client_name}'}</code>, <code>{'{start_date}'}</code>,{' '}
              <code>{'{end_date}'}</code>, <code>{'{checkin_date}'}</code>,{' '}
              <code>{'{checkout_date}'}</code>, <code>{'{destination}'}</code> auto-fill across the CRM.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Client Quotation Share Message
              </label>
              <textarea
                rows={3}
                value={config.quote_template}
                onChange={(e) => setConfig({ ...config, quote_template: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Hotel Booking Confirmation Message (With Check-In / Check-Out Dates)
              </label>
              <textarea
                rows={4}
                value={config.hotel_confirmation_template}
                onChange={(e) =>
                  setConfig({ ...config, hotel_confirmation_template: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Driver Duty Confirmation Message (With Tour Duty Dates &amp; Pickup)
              </label>
              <textarea
                rows={4}
                value={config.driver_confirmation_template}
                onChange={(e) =>
                  setConfig({ ...config, driver_confirmation_template: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save & Connect WhatsApp'}
            </button>
          </div>
        </div>

        {/* Right Column: Live Test & Message History */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">Send Test WhatsApp Message</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Recipient Phone Number
              </label>
              <input
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Test Message
              </label>
              <textarea
                rows={3}
                value={testMsg}
                onChange={(e) => setTestMsg(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <button
              type="button"
              disabled={testing}
              onClick={handleSendTest}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {testing ? 'Dispatching...' : 'Send Test on WhatsApp'}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Recent WhatsApp Dispatch Log ({logs.length})
            </h2>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {logs.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No WhatsApp messages sent yet. Quotes, hotel confirmations, driver duties, GST invoices &amp; staff slips will appear here.
                </p>
              ) : (
                logs.slice(0, 25).map((log) => (
                  <div key={log.id} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {log.recipient_name}{' '}
                        <span className="text-[10px] font-semibold uppercase text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                          {log.recipient_type}
                        </span>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(log.sent_at).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {log.recipient_phone} • {log.related_code} • {log.status.replace(/_/g, ' ')}
                    </p>
                    <p className="text-[11px] text-slate-700 line-clamp-2">{log.message_text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
