export const ADMIN_WHATSAPP = normalizeWaNumber(process.env.PUBLIC_WHATSAPP_ADMIN || '6287830023175');
export const ADMIN_WHATSAPP_DISPLAY = '0878-3002-3175';
export const ADMIN_WHATSAPP_INTL = '+62 878-3002-3175';
export const ADMIN_WHATSAPP_TEL = '+62-878-3002-3175';

export function normalizeWaNumber(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function waLink(phoneRaw: string, message: string): string {
  return `https://wa.me/${normalizeWaNumber(phoneRaw)}?text=${encodeURIComponent(message)}`;
}

export function adminWaLink(message: string): string {
  return waLink(ADMIN_WHATSAPP, message);
}
