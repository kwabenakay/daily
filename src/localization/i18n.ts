import { I18n } from "i18n-js";
import * as Localization from "expo-localization";

import en from "../locales/en.json";
import fr from "../locales/fr.json";
import es from "../locales/es.json";

const i18n = new I18n({
  en,
  fr,
  es,
});

// Get the device locale safely
const getDeviceLanguage = (): string => {
  try {
    const locale =
      Localization.locale ||
      Localization.getLocales?.()?.[0]?.languageCode ||
      "en";
    return typeof locale === "string" ? locale.split("-")[0] : "en";
  } catch {
    return "en";
  }
};

// Set the locale once at the beginning of your app
i18n.locale = getDeviceLanguage();

// Enable fallbacks to 'en' for missing translations
i18n.enableFallback = true;
i18n.defaultLocale = "en";

/**
 * Translates a key with optional interpolation
 */
export const t = (
  key: string,
  options?: Record<string, string | number>
): string => {
  return i18n.t(key, options);
};

/**
 * Changes the current locale
 */
export const setLocale = (locale: string): void => {
  i18n.locale = locale;
};

/**
 * Gets the current locale
 */
export const getLocale = (): string => {
  return i18n.locale;
};

/**
 * Gets all available locales
 */
export const getAvailableLocales = (): { code: string; name: string }[] => {
  return [
    { code: "en", name: "English" },
    { code: "fr", name: "Français" },
    { code: "es", name: "Español" },
  ];
};

/**
 * Gets the device's preferred locale
 */
export const getDeviceLocale = (): string => {
  try {
    return (
      Localization.locale ||
      Localization.getLocales?.()?.[0]?.languageTag ||
      "en"
    );
  } catch {
    return "en";
  }
};

export default i18n;
