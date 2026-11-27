import it from './it.json';
import en from './en.json';

export const locales = ['it', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'it';

/** Etiqueta BCP 47 para og:locale. */
export const ogLocales: Record<Locale, string> = { it: 'it_IT', en: 'en_US' };

/** Las claves válidas son las del diccionario italiano (idioma de referencia). */
export type TKey = keyof typeof it;

/** Entrada del diccionario: cadena final, o borrador pendiente de revisión. */
type Entry = string | { text: string; _status?: string };

// Comprobación en compilación: el diccionario EN debe tener todas las claves del IT.
const dictionaries: Record<Locale, Record<TKey, Entry>> = { it, en };

export function t(locale: Locale, key: TKey): string {
  const entry = dictionaries[locale][key] ?? dictionaries[defaultLocale][key];
  return typeof entry === 'string' ? entry : entry.text;
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Prefijo de ruta de un idioma: '' para el italiano, '/en' para el inglés. */
export function localePrefix(locale: Locale): string {
  return locale === defaultLocale ? '' : `/${locale}`;
}

/** Ruta localizada a partir de una ruta "neutra" (p. ej. '/magazine/'). */
export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${localePrefix(locale)}${clean}` || '/';
}

/** Quita el prefijo de idioma de una ruta: '/en/magazine/' → '/magazine/'. */
export function stripLocale(pathname: string): string {
  for (const locale of locales) {
    if (locale === defaultLocale) continue;
    const prefix = `/${locale}`;
    if (pathname === prefix) return '/';
    if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length);
  }
  return pathname;
}

/** Rutas equivalentes de la página actual en cada idioma. */
export function alternatePaths(pathname: string): Record<Locale, string> {
  const neutral = stripLocale(pathname);
  return Object.fromEntries(
    locales.map((locale) => [locale, localizePath(neutral, locale)]),
  ) as Record<Locale, string>;
}
