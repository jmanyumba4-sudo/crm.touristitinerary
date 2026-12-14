import { crmAppendWhatsAppLog } from './workspaceStore';
import type { AuthUser, WhatsAppIntegrationConfig } from '../types';

export function normalizeWhatsAppDigits(rawPhone: string, countryCode = '91'): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `${countryCode}${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `${countryCode}${digits.slice(1)}`;
  return digits;
}

export function interpolateWhatsAppTemplate(
  template: string,
  vars: Record<string, string | number | undefined>
): string {
  return String(template || '').replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => {
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function buildWhatsAppWebUrl(
  rawPhone: string,
  message: string,
  countryCode = '91'
): string {
  const digits = normalizeWhatsAppDigits(rawPhone, countryCode);
  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export async function dispatchWhatsAppMessage(params: {
  user: AuthUser;
  config: WhatsAppIntegrationConfig;
  recipientType: 'client' | 'hotel' | 'driver' | 'staff';
  recipientName: string;
  recipientPhone: string;
  relatedCode: string;
  message: string;
}): Promise<{ ok: boolean; mode: 'cloud_api' | 'whatsapp_web'; error?: string }> {
  const { user, config, recipientType, recipientName, recipientPhone, relatedCode, message } = params;
  const digits = normalizeWhatsAppDigits(recipientPhone, config.default_country_code || '91');

  if (
    config.connection_mode === 'cloud_api' &&
    config.cloud_phone_number_id.trim() &&
    config.cloud_access_token.trim() &&
    digits
  ) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(config.cloud_phone_number_id.trim())}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.cloud_access_token.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: digits,
            type: 'text',
            text: { preview_url: false, body: message },
          }),
        }
      );

      if (res.ok) {
        await crmAppendWhatsAppLog(user, {
          recipient_type: recipientType,
          recipient_name: recipientName,
          recipient_phone: recipientPhone,
          related_code: relatedCode,
          mode_used: 'cloud_api',
          message_text: message,
          status: 'sent_via_api',
        });
        return { ok: true, mode: 'cloud_api' };
      }
      const errBody = await res.text().catch(() => '');
      await crmAppendWhatsAppLog(user, {
        recipient_type: recipientType,
        recipient_name: recipientName,
        recipient_phone: recipientPhone,
        related_code: relatedCode,
        mode_used: 'cloud_api',
        message_text: message,
        status: 'failed',
      });
      // Fall through or report cleanly
      return {
        ok: false,
        mode: 'cloud_api',
        error: `Cloud API error (${res.status}): ${errBody.slice(0, 140) || 'Check token & phone number ID.'}`,
      };
    } catch (err) {
      return {
        ok: false,
        mode: 'cloud_api',
        error: err instanceof Error ? err.message : 'Cloud API network request failed.',
      };
    }
  }

  const url = buildWhatsAppWebUrl(recipientPhone, message, config.default_country_code || '91');
  window.open(url, '_blank', 'noopener,noreferrer');
  await crmAppendWhatsAppLog(user, {
    recipient_type: recipientType,
    recipient_name: recipientName,
    recipient_phone: recipientPhone || 'Manual select in WhatsApp',
    related_code: relatedCode,
    mode_used: 'whatsapp_web',
    message_text: message,
    status: 'opened_whatsapp',
  });
  return { ok: true, mode: 'whatsapp_web' };
}
