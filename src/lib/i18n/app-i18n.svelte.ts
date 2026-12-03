import en from './en.json';
import es from './es.json';

export type AppLocale = 'en' | 'es';

const translations: Record<AppLocale, typeof en> = { en, es };

export interface ApplyLocaleOptions {
  /** Cuando es `true`, marca preferencia manual en localStorage y sincroniza cookie vía `/api/locale`. */
  persist?: boolean;
}

function normalizeLocale(lang: string | null | undefined): AppLocale {
  if (!lang) return 'es';
  const lower = lang.toLowerCase();
  if (lower.startsWith('en')) return 'en';
  return 'es';
}

let currentLocale = $state<AppLocale>('es');

/** Lectura reactiva del locale (Svelte 5 / runes). */
export function getLocale(): AppLocale {
  return currentLocale;
}

export async function applyLocale(
  lang: string,
  options: ApplyLocaleOptions = { persist: true }
): Promise<void> {
  const normalized = normalizeLocale(lang);
  currentLocale = normalized;

  if (typeof document !== 'undefined') {
    document.documentElement.lang = normalized;
  }

  if (!options.persist) {
    return;
  }

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('lang', normalized);
    localStorage.setItem('lang_manual', '1');
  }

  /**
   * Propaga el cambio manual al servidor antes de invalidar loaders SSR para evitar
   * condiciones de carrera con `Set-Cookie`. Si la red falla, el cliente sigue OK.
   */
  if (typeof fetch !== 'undefined' && typeof window !== 'undefined') {
    try {
      await fetch('/api/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: normalized })
      });
    } catch {
      // Sin red: mantenemos el idioma aplicado en cliente
    }
  }
}

/** Traducción; al leer `currentLocale` reacciona el UI que llame a `t(...)`. */
export function t(key: string): string {
  const keys = key.split('.');
  let value: unknown = translations[currentLocale];
  for (const k of keys) {
    value = (value as Record<string, unknown>)?.[k];
  }
  return typeof value === 'string' ? value : key;
}
