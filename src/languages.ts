export interface Language {
  code: string;
  name: string;
  nativeName: string;
  emoji: string;
}

export const LANGUAGES: Language[] = [
  { code: "ko", name: "한국어", nativeName: "한국어", emoji: "🇰🇷" },
  { code: "en", name: "영어", nativeName: "English", emoji: "🇺🇸" },
  { code: "ja", name: "일본어", nativeName: "日本語", emoji: "🇯🇵" },
  { code: "zh-CN", name: "중국어 (간체)", nativeName: "简体中文", emoji: "🇨🇳" },
  { code: "zh-TW", name: "중국어 (번체)", nativeName: "繁體中文", emoji: "🇹🇼" },
  { code: "es", name: "스페인어", nativeName: "Español", emoji: "🇪🇸" },
  { code: "fr", name: "프랑스어", nativeName: "Français", emoji: "🇫🇷" },
  { code: "de", name: "독일어", nativeName: "Deutsch", emoji: "🇩🇪" },
  { code: "vn", name: "베트남어", nativeName: "Tiếng Việt", emoji: "🇻🇳" },
  { code: "th", name: "태국어", nativeName: "ไทย", emoji: "🇹🇭" },
  { code: "id", name: "인도네시아어", nativeName: "Bahasa Indonesia", emoji: "🇮🇩" },
  { code: "ru", name: "러시아어", nativeName: "Русский", emoji: "🇷🇺" },
  { code: "it", name: "이탈리아어", nativeName: "Italiano", emoji: "🇮🇹" },
  { code: "pt", name: "포르투갈어", nativeName: "Português", emoji: "🇵🇹" },
  { code: "ar", name: "아랍어", nativeName: "العربية", emoji: "🇸🇦" },
  { code: "tl", name: "타갈로그어 (필리핀)", nativeName: "Tagalog", emoji: "🇵🇭" },
  { code: "hi", name: "힌디어", nativeName: "हिन्दी", emoji: "🇮🇳" },
  { code: "tr", name: "터키어", nativeName: "Türkçe", emoji: "🇹🇷" }
];

export interface LanguagePackage {
  id: string;
  name: string;
  description: string;
  languages: string[]; // List of language codes
}

export const LANGUAGE_PACKAGES: LanguagePackage[] = [
  {
    id: "essential",
    name: "자주 쓰는 기본 3개국어",
    description: "영어, 일본어, 중국어(간체)를 리스트에 바로 추가합니다.",
    languages: ["en", "ja", "zh-CN"]
  },
  {
    id: "asia",
    name: "아시아 여행 & 비즈니스 코스",
    description: "자주 교류하는 주요 아시안 국가들의 언어를 추가합니다.",
    languages: ["ja", "zh-CN", "zh-TW", "vn", "th"]
  },
  {
    id: "europe",
    name: "유럽 대륙 필수 팩",
    description: "스페인어, 프랑스어, 독일어, 이탈리아어를 원클릭으로 추가합니다.",
    languages: ["es", "fr", "de", "it"]
  },
  {
    id: "americas",
    name: "글로벌 헤비 히터",
    description: "전 세계적으로 가장 많은 모국어 사용자를 보유한 언어들을 추가합니다.",
    languages: ["en", "es", "pt", "ru"]
  }
];
