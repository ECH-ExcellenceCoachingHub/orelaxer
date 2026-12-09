/**
 * Internationalisation configuration.
 *
 * English is the default and only *enabled* locale today. French and
 * Kinyarwanda are prepared: once their dictionaries are translated (by a
 * professional translator, not machine translation), set `enabled: true` and
 * follow docs/04-i18n.md to switch routes to the `app/[lang]` pattern.
 */
export const locales = [
  { code: "en", label: "English", htmlLang: "en", enabled: true },
  { code: "fr", label: "Français", htmlLang: "fr", enabled: false },
  { code: "rw", label: "Ikinyarwanda", htmlLang: "rw", enabled: false },
] as const;

export type Locale = (typeof locales)[number]["code"];
export const defaultLocale: Locale = "en";
export const enabledLocales = locales.filter((l) => l.enabled).map((l) => l.code);

export const isLocale = (v: string): v is Locale => locales.some((l) => l.code === v);
