import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { findBestLanguageTag } from 'react-native-localize';
import en from './locales/en';
import hi from './locales/hi';

const SUPPORTED_LANGUAGES = ['en', 'hi'] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

const deviceTag = findBestLanguageTag(SUPPORTED_LANGUAGES);
const fallbackLng: SupportedLanguage = 'en';
const detectedLng: SupportedLanguage =
  (deviceTag?.languageTag as SupportedLanguage) ?? fallbackLng;

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
    },
    lng:        detectedLng,
    fallbackLng,
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });

export default i18n;
