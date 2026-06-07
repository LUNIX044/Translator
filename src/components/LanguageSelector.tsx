import React, { useState } from "react";
import { LANGUAGES, LANGUAGE_PACKAGES, Language } from "../languages";
import { Search, Plus, X, Sparkles, Languages, Check, ArrowRightLeft } from "lucide-react";

interface LanguageSelectorProps {
  nativeLangCode: string;
  onChangeNativeLang: (code: string) => void;
  selectedTargetCodes: string[];
  onAddTargetLang: (code: string) => void;
  onRemoveTargetLang: (code: string) => void;
  onLoadPackage: (languages: string[]) => void;
  onClearTargets: () => void;
}

export default function LanguageSelector({
  nativeLangCode,
  onChangeNativeLang,
  selectedTargetCodes,
  onAddTargetLang,
  onRemoveTargetLang,
  onChangeTargetLangs, // Allow full replacement sometimes (not strictly in interface but we can handle custom)
  onLoadPackage,
  onClearTargets,
}: LanguageSelectorProps & { onChangeTargetLangs?: (codes: string[]) => void }) {
  const [searchQuery, setSearchQuery] = useState("");

  const nativeLanguage = LANGUAGES.find((l) => l.code === nativeLangCode) || LANGUAGES[0];

  // Candidates for target languages (exclude current native language)
  const targetCandidates = LANGUAGES.filter((lang) => lang.code !== nativeLangCode);

  // Filtered target candidates based on search
  const filteredCandidates = targetCandidates.filter(
    (lang) =>
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-xs flex flex-col gap-6" id="lang-selector-panel">
      {/* 1. Native Language Selector */}
      <div id="native-language-section">
        <div className="flex items-center gap-2 mb-3">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">1</span>
          <h2 className="text-sm font-semibold text-zinc-800 font-sans">모국어 (번역 기준 언어)</h2>
        </div>
        <div className="relative" id="native-dropdown-container">
          <select
            id="native-lang-select"
            value={nativeLangCode}
            onChange={(e) => {
              const newCode = e.target.value;
              onChangeNativeLang(newCode);
              // Auto remove from selected targets if it's now the native language
              if (selectedTargetCodes.includes(newCode)) {
                onRemoveTargetLang(newCode);
              }
            }}
            className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 rounded-2xl text-sm font-medium text-zinc-800 transition duration-150 cursor-pointer appearance-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.emoji} {lang.name} ({lang.nativeName})
              </option>
            ))}
          </select>
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
            <ArrowRightLeft className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 flex items-center px-1 text-zinc-400">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
            </svg>
          </div>
        </div>
      </div>

      <hr className="border-zinc-100" />

      {/* 2. Target Languages Added List & Addition Option */}
      <div id="target-languages-section">
        <div className="flex items-center justify-between mb-3" id="target-header">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">2</span>
            <h2 className="text-sm font-semibold text-zinc-800 font-sans">번역할 타겟 언어 리스트 ({selectedTargetCodes.length})</h2>
          </div>
          {selectedTargetCodes.length > 0 && (
            <button
              onClick={onClearTargets}
              className="text-xs text-red-500 hover:text-red-600 font-medium transition cursor-pointer"
              id="clear-targets-btn"
            >
              모두 비우기
            </button>
          )}
        </div>

        {/* Current Added Languages Pills */}
        <div className="min-h-[50px] p-3.5 bg-zinc-50 border border-zinc-200/60 rounded-2xl mb-4" id="target-pills-box">
          {selectedTargetCodes.length === 0 ? (
            <div className="h-8 flex items-center justify-center text-xs text-zinc-400 font-sans italic text-center">
              아래 목록에서 번역하고 싶은 타겟 언어들을 추가해주세요.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2" id="targets-pill-container">
              {selectedTargetCodes.map((code) => {
                const lang = LANGUAGES.find((l) => l.code === code);
                if (!lang) return null;
                return (
                  <span
                    key={lang.code}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-white border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700 shadow-xs transition hover:border-zinc-300"
                    id={`target-pill-${lang.code}`}
                  >
                    <span>{lang.emoji} {lang.name}</span>
                    <button
                      onClick={() => onRemoveTargetLang(lang.code)}
                      className="p-0.5 hover:bg-zinc-100 text-zinc-400 hover:text-red-500 rounded-lg transition"
                      title={`${lang.name} 제거`}
                      id={`remove-target-btn-${lang.code}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Recommended Packages */}
        <div className="mb-5" id="packages-section">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>추천 번역 패키지 원클릭 추가</span>
          </div>
          <div className="grid grid-cols-2 gap-2" id="packages-grid">
            {LANGUAGE_PACKAGES.map((pkg) => {
              // Check if all languages in this package are already added
              const isPackageLoaded = pkg.languages.every((code) => selectedTargetCodes.includes(code));
              return (
                <button
                  key={pkg.id}
                  onClick={() => {
                    if (isPackageLoaded) {
                      // Remove them all
                      if (onChangeTargetLangs) {
                        const nextCodes = selectedTargetCodes.filter((c) => !pkg.languages.includes(c));
                        onChangeTargetLangs(nextCodes);
                      } else {
                        pkg.languages.forEach((code) => onRemoveTargetLang(code));
                      }
                    } else {
                      // Add them all
                      pkg.languages.forEach((code) => {
                        if (!selectedTargetCodes.includes(code) && code !== nativeLangCode) {
                          onAddTargetLang(code);
                        }
                      });
                    }
                  }}
                  className={`flex flex-col text-left p-3 rounded-2xl border text-xs transition duration-150 cursor-pointer ${
                    isPackageLoaded
                      ? "bg-indigo-50/50 border-indigo-200 text-indigo-900"
                      : "bg-white border-zinc-100 hover:border-zinc-200 text-zinc-600"
                  }`}
                  id={`pkg-btn-${pkg.id}`}
                >
                  <span className="font-semibold flex items-center justify-between w-full">
                    {pkg.name}
                    {isPackageLoaded && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </span>
                  <span className="text-[10px] text-zinc-400 mt-1 leading-snug line-clamp-1">{pkg.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* List of Languages with Search */}
        <div id="search-selector-section">
          <div className="relative mb-3.5" id="search-box-container">
            <input
              type="text"
              id="search-lang-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="타겟 국가 또는 언어 검색 (예: 일본어, fr...)"
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 rounded-xl text-xs text-zinc-700 transition"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[190px] overflow-y-auto pr-1 select-none" id="languages-scroll-grid">
            {filteredCandidates.map((lang) => {
              const isAdded = selectedTargetCodes.includes(lang.code);
              return (
                <button
                  key={lang.code}
                  onClick={() => (isAdded ? onRemoveTargetLang(lang.code) : onAddTargetLang(lang.code))}
                  className={`flex items-center justify-between px-3 py-2 border rounded-xl text-xs text-left cursor-pointer transition ${
                    isAdded
                      ? "bg-indigo-500 border-indigo-500 text-white font-medium"
                      : "bg-white hover:bg-zinc-50 border-zinc-150 hover:border-zinc-200 text-zinc-700"
                  }`}
                  id={`candidate-btn-${lang.code}`}
                >
                  <span className="truncate">
                    {lang.emoji} {lang.name}
                  </span>
                  <span>
                    {isAdded ? (
                      <Check className="w-3 h-3 text-white" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </span>
                </button>
              );
            })}
            {filteredCandidates.length === 0 && (
              <div className="col-span-full py-4 text-center text-xs text-zinc-400 font-sans italic">
                검색된 타겟 언어가 없습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
