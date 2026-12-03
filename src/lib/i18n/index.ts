/**
 * i18n: estado en `app-i18n.svelte.ts` (runes) + stores derivados para que
 * `$t` y `$locale` sigan funcionando en toda la plantilla (Svelte 5).
 */
import { derived, writable } from 'svelte/store';
import {
  applyLocale,
  getLocale,
  t as translate,
  type ApplyLocaleOptions
} from './app-i18n.svelte.ts';

const tick = writable(0);

/** Cambia el locale y espera la persistencia en `/api/locale` cuando `persist: true`. */
export async function setLocale(
  lang: string,
  options: ApplyLocaleOptions = { persist: true }
): Promise<void> {
  const promise = applyLocale(lang, options);
  tick.update((n) => n + 1);
  await promise;
}

/** Sincroniza el locale cliente con SSR sin marcar `lang_manual` ni disparar POST `/api/locale`. */
export function syncLocale(lang: string): void {
  void applyLocale(lang, { persist: false });
  tick.update((n) => n + 1);
}

/** Compatible con `$locale` en plantillas. */
export const locale = derived(tick, () => getLocale());

/** Compatible con `$t('clave')` — al cambiar `tick` se emite un traductor nuevo y el UI se actualiza. */
export const t = derived(tick, () => (key: string) => translate(key));

export { applyLocale } from './app-i18n.svelte.ts';
