export interface TranslationResult {
  lang: string;
  text: string;
  pronunciation: string;
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  sourceLang: string;
  timestamp: number;
  translations: TranslationResult[];
}

export interface LanguageState {
  code: string;
  loading: boolean;
  translatedText?: string;
  pronunciation?: string;
  error?: string;
}
