import { Linking } from 'react-native';

// ==============================================================================
// Utilitário de Intents Externas Nativas — CaráFood Mobile
// Encaminha URLs de mapas (Google Maps / Waze), WhatsApp (wa.me), telefone e
// e-mail diretamente aos aplicativos nativos do sistema via Linking.openURL.
// ==============================================================================

const PRODUCTION_WEB_URL =
  process.env.EXPO_PUBLIC_WEB_URL || 'https://foddtech.vercel.app';

const EXTERNAL_INTENT_SCHEMES = [
  'tel:',
  'mailto:',
  'sms:',
  'geo:',
  'whatsapp:',
  'waze:',
  'comgooglemaps:',
  'intent:',
  'market:',
];

const EXTERNAL_INTENT_HOSTS = [
  'maps.google.com',
  'www.google.com/maps',
  'google.com/maps',
  'maps.app.goo.gl',
  'goo.gl/maps',
  'waze.com',
  'www.waze.com',
  'ul.waze.com',
  'wa.me',
  'api.whatsapp.com',
  'web.whatsapp.com',
  'chat.whatsapp.com',
];

export function isExternalIntentUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  const lower = rawUrl.trim().toLowerCase();

  if (EXTERNAL_INTENT_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    return true;
  }

  if (EXTERNAL_INTENT_HOSTS.some((host) => lower.includes(host))) {
    return true;
  }

  try {
    const parsed = new URL(rawUrl);
    const appHost = new URL(PRODUCTION_WEB_URL).hostname.toLowerCase();
    const targetHost = parsed.hostname.toLowerCase();
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      targetHost !== appHost &&
      targetHost !== 'localhost' &&
      targetHost !== '127.0.0.1' &&
      !targetHost.endsWith('.vercel.app')
    ) {
      return true;
    }
  } catch {
    return true;
  }

  return false;
}

export async function openExternalIntent(url: string): Promise<void> {
  if (!url) return;
  await Linking.openURL(url);
}
