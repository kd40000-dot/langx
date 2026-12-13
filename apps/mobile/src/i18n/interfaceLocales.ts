import { DEFAULT_LOCALE, LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from '@langx/shared'

/** Vietnamese is opt-in while its client catalogue is incomplete.
 * Do not add it to the shared server contract until all catalogues are ready.
 */
export const INTERFACE_LOCALES = [...SUPPORTED_LOCALES, 'vi'] as const
export type InterfaceLocale = (typeof INTERFACE_LOCALES)[number]
export const INTERFACE_LOCALE_NAMES: Record<InterfaceLocale, string> = {
  ...LOCALE_NAMES,
  vi: 'Tiếng Việt (Beta)',
}

export function serverLocaleFor(locale: InterfaceLocale): Locale {
  return locale === 'vi' ? DEFAULT_LOCALE : locale
}
