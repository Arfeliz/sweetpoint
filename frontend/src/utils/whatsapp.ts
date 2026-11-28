/**
 * Construye un enlace `wa.me` con mensaje prellenado.
 * Devuelve `null` si el número no es válido.
 */
export function buildWhatsAppUrl(rawNumber: string | null | undefined, message: string): string | null {
  if (rawNumber === null || rawNumber === undefined) return null;
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
