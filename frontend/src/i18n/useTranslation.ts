import { en } from './en';
import type { TxKey } from './en';
import { ta } from './ta';
import { useJobStore } from '../store/useJobStore';

export const translations = { en, ta };

export function useTranslation() {
  const language = useJobStore((state) => state.language);
  const setLanguage = useJobStore((state) => state.setLanguage);

  const t = (key: TxKey, variables?: Record<string, string | number>): string => {
    const translationSet = translations[language] || translations.en;
    let text = (translationSet[key] || translations.en[key] || String(key)) as string;
    
    if (variables) {
      Object.entries(variables).forEach(([k, val]) => {
        text = text.replace(`{${k}}`, String(val));
      });
    }
    return text;
  };

  return { t, language, setLanguage };
}
export type TranslationFunction = ReturnType<typeof useTranslation>['t'];
