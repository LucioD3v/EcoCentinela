import { en, type Messages } from "./en";
import { es } from "./es";

export type Locale = "en" | "es";

export const LOCALES: readonly Locale[] = ["en", "es"] as const;
export const DEFAULT_LOCALE: Locale = "en";

const catalogs: Record<Locale, Messages> = { en, es };

export function getMessages(locale: Locale): Messages {
  return catalogs[locale] ?? catalogs[DEFAULT_LOCALE];
}

export type { Messages };
