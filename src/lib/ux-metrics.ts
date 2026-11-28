/** Closed vocabulary: never send DOM text, field values, URLs or visitor identifiers. */
export const metricNames = [
  'home_view',
  'contact_view',
  'card_1_click',
  'card_2_click',
  'card_3_click',
  'card_4_click',
  'card_5_click',
  'card_6_click',
  'section_servizi',
  'section_metodo',
  'section_contatti',
  'contact_under_10s',
  'contact_10_to_30s',
  'contact_over_30s',
  'form_start',
  'field_nome',
  'field_email',
  'field_telefono',
  'field_azienda',
  'field_messaggio',
  'form_attempt',
  'form_success',
  'form_send_error',
  'error_nome',
  'error_email',
  'error_telefono',
  'error_azienda',
  'error_messaggio',
] as const;
export type Metric = (typeof metricNames)[number];
const allowed = new Set<string>(metricNames);
export function isMetric(value: unknown): value is Metric {
  return typeof value === 'string' && allowed.has(value);
}
export function parseMetric(value: unknown): Metric | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const object = value as Record<string, unknown>;
  return Object.keys(object).length === 1 && isMetric(object.metric) ? object.metric : null;
}
