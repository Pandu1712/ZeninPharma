import env from '../config/env.js';
import { logger } from '../utils/logger.js';

/**
 * Builds an official WhatsApp click-to-chat URL.
 */
export function buildWhatsAppClickToChatUrl({
  phone = env.whatsapp.businessNumber,
  message = 'Hello Zenin Pharmaceuticals, I need assistance with my order.',
} = {}) {
  const digits = String(phone || '').replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function createWhatsAppService(cfg = env.whatsapp, fetchImpl = fetch) {
  return {
    isConfigured() {
      return Boolean(cfg.phoneNumberId && cfg.accessToken);
    },

    buildClickToChatUrl(options) {
      return buildWhatsAppClickToChatUrl({ phone: cfg.businessNumber, ...options });
    },

    /**
     * Sends an approved WhatsApp Business Cloud API template message.
     * Never fabricates success if credentials are missing.
     */
    async sendTemplateMessage({
      toPhone,
      templateName,
      languageCode = 'en',
      components = [],
    }) {
      if (!this.isConfigured()) {
        logger.warn('WhatsApp Business Cloud API credentials not configured', { templateName });
        return {
          sent: false,
          configured: false,
          reason: 'WhatsApp Business Cloud API credentials not configured',
        };
      }

      const url = `https://graph.facebook.com/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`;
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.accessToken}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: String(toPhone).replace(/\D/g, ''),
          type: 'template',
          template: {
            name: templateName,
            language: { code: languageCode },
            ...(components.length > 0 && { components }),
          },
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        return {
          sent: false,
          configured: true,
          error: body?.error?.message || `WhatsApp API error (${res.status})`,
        };
      }

      return { sent: true, configured: true, messageId: body?.messages?.[0]?.id };
    },
  };
}

export const whatsappService = createWhatsAppService();
