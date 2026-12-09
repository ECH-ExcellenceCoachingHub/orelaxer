import type { Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { rw } from "./dictionaries/rw";

const dictionaries: Record<Locale, Dictionary> = { en, fr, rw };

export function getDictionary(locale: Locale = "en"): Dictionary {
  return dictionaries[locale] ?? en;
}

export { locales, defaultLocale, enabledLocales, isLocale, type Locale } from "./config";
export type { Dictionary };
