import React, { useState, useEffect, useRef } from "react";
import { LANGUAGES, LANGUAGE_PACKAGES, Language } from "./languages";
import { TranslationResult, TranslationHistoryItem, LanguageState } from "./types";
import Header from "./components/Header";
import LanguageSelector from "./components/LanguageSelector";
import TranslationCard from "./components/TranslationCard";
import HistoryList from "./components/HistoryList";
import { 
  Languages, 
  Trash2, 
  Sparkles, 
  ChevronRight, 
  ArrowRight,
  ClipboardCheck, 
  VolumeX, 
  RefreshCw,
  XSquare, 
  CheckCircle2, 
  HelpCircle,
  Copy,
  ChevronDown,
  Globe2,
  BookmarkCheck,
  AlertCircle
} from "lucide-react";

export default function App() {
  // Input states
  const [nativeLangCode, setNativeLangCode] = useState<string>(() => {
    return localStorage.getItem("preferred_native_lang") || "ko";
  });
  
  // Default Target Languages: English, Japanese, Chinese (Simplified)
  const [selectedTargetCodes, setSelectedTargetCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("selected_target_langs");
      return saved ? JSON.parse(saved) : ["en", "ja", "zh-CN"];
    } catch {
      return ["en", "ja", "zh-CN"];
    }
  });

  const [sourceText, setSourceText] = useState<string>("");
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isApiConfigError, setIsApiConfigError] = useState<boolean>(false);
  
  // Keeps track of the translation result map: langCode -> { text, pronunciation }
  const [translationsMap, setTranslationsMap] = useState<Record<string, { text?: string; pronunciation?: string; loading: boolean; error?: string }>>({});
  
  // Translation History List
  const [historyItems, setHistoryItems] = useState<TranslationHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("translation_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Keep track of the debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Persistence triggers
  useEffect(() => {
    localStorage.setItem("preferred_native_lang", nativeLangCode);
  }, [nativeLangCode]);

  useEffect(() => {
    localStorage.setItem("selected_target_langs", JSON.stringify(selectedTargetCodes));
  }, [selectedTargetCodes]);

  useEffect(() => {
    localStorage.setItem("translation_history", JSON.stringify(historyItems));
  }, [historyItems]);

  // Adjust translation cards loading state when target languages list changes
  useEffect(() => {
    setTranslationsMap(prev => {
      const nextMap = { ...prev };
      // Retain only currently selected ones
      Object.keys(nextMap).forEach(key => {
        if (!selectedTargetCodes.includes(key)) {
          delete nextMap[key];
        }
      });
      // Ensure all selected ones exist in map
      selectedTargetCodes.forEach(code => {
        if (!nextMap[code]) {
          nextMap[code] = { loading: false };
        }
      });
      return nextMap;
    });
  }, [selectedTargetCodes]);

  // The Translation invocation function
  const triggerTranslation = async (textToTranslate: string, sourceCode: string, targetCodes: string[]) => {
    if (!textToTranslate.trim() || targetCodes.length === 0) {
      return;
    }

    setIsTranslating(true);
    setApiError(null);
    setIsApiConfigError(false);

    // Set loading for all selected target languages
    setTranslationsMap(prev => {
      const nextMap = { ...prev };
      targetCodes.forEach(code => {
        nextMap[code] = { ...nextMap[code], loading: true, error: undefined };
      });
      return nextMap;
    });

    const sourceLangName = LANGUAGES.find(l => l.code === sourceCode)?.name || sourceCode;
    const targetLangNames = targetCodes.map(code => LANGUAGES.find(l => l.code === code)?.name || code);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: textToTranslate,
          sourceLang: sourceLangName,
          targetLangs: targetLangNames,
        }),
      });

      const responseText = await response.text();
      let responseData: any = null;
      try {
        if (responseText) {
          responseData = JSON.parse(responseText);
        }
      } catch (parseErr) {
        throw new Error(`서버 응답 파싱 실패 (HTTP ${response.status}): ${responseText.substring(0, 200)}`);
      }

      if (!response.ok) {
        throw new Error(responseData?.error || `번역 오류가 발생했습니다. (HTTP ${response.status})`);
      }

      const data = responseData;
      
      if (data && Array.isArray(data.translations)) {
        const nextMap: Record<string, { text: string; pronunciation: string; loading: boolean }> = {};
        
        // Map the results back by language name or language match
        data.translations.forEach((item: TranslationResult) => {
          // Find language by name or match
          const foundLang = LANGUAGES.find(l => l.name === item.lang || l.code === item.lang || item.lang.includes(l.name));
          const code = foundLang ? foundLang.code : item.lang;
          
          nextMap[code] = {
            text: item.text,
            pronunciation: item.pronunciation,
            loading: false
          };
        });

        // Fill remaining missing ones as empty or stop loading
        targetCodes.forEach(code => {
          if (!nextMap[code]) {
            nextMap[code] = {
              text: "",
              pronunciation: "",
              loading: false
            };
          }
        });

        setTranslationsMap(prev => ({ ...prev, ...nextMap }));

        // Add to history list (limit to 20 items to avoid localStorage overflow)
        const newHistoryItem: TranslationHistoryItem = {
          id: Math.random().toString(36).substring(2, 11),
          sourceText: textToTranslate,
          sourceLang: sourceCode,
          timestamp: Date.now(),
          translations: data.translations
        };

        setHistoryItems(prev => {
          const filtered = prev.filter(item => item.sourceText.trim() !== textToTranslate.trim());
          return [newHistoryItem, ...filtered].slice(0, 20);
        });
      } else {
        throw new Error("Invalid translation response structure received from server.");
      }
    } catch (err: any) {
      console.error(err);
      
      const errMsg = err.message || "번역 처리 중 예기치 않은 오류가 발생했습니다.";
      const isMissingKey = errMsg.includes("GEMINI_API_KEY") || err.isConfigError;

      setApiError(errMsg);
      setIsApiConfigError(isMissingKey);

      // Set errors on individual cards as well
      setTranslationsMap(prev => {
        const nextMap = { ...prev };
        targetCodes.forEach(code => {
          nextMap[code] = { 
            loading: false, 
            error: isMissingKey ? "Gemini API Key missing in UI/Secrets" : "번역에 실패했습니다." 
          };
        });
        return nextMap;
      });
    } finally {
      setIsTranslating(false);
    }
  };

  // Real-time listener: triggers debounced translation when text, native, or targets list changes
  useEffect(() => {
    // Clear existing timeout
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!sourceText.trim()) {
      // If empty statement, clear active results without calling API
      setTranslationsMap(prev => {
        const nextMap = { ...prev };
        Object.keys(nextMap).forEach(key => {
          nextMap[key] = { loading: false, text: undefined, pronunciation: undefined, error: undefined };
        });
        return nextMap;
      });
      return;
    }

    // Debounce for 800ms for excellent real-time responsiveness.
    debounceTimerRef.current = setTimeout(() => {
      triggerTranslation(sourceText, nativeLangCode, selectedTargetCodes);
    }, 800);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [sourceText, nativeLangCode, selectedTargetCodes]);

  // Handle addition of a target language
  const handleAddTargetLang = (code: string) => {
    if (code === nativeLangCode) return;
    if (!selectedTargetCodes.includes(code)) {
      setSelectedTargetCodes(prev => [...prev, code]);
    }
  };

  // Handle subtraction of a target language
  const handleRemoveTargetLang = (code: string) => {
    setSelectedTargetCodes(prev => prev.filter(c => c !== code));
  };

  // Clears targets
  const handleClearTargets = () => {
    setSelectedTargetCodes([]);
  };

  // Re-loads package helper
  const handleLoadPackage = (languages: string[]) => {
    const nextList = [...selectedTargetCodes];
    languages.forEach(code => {
      if (!nextList.includes(code) && code !== nativeLangCode) {
        nextList.push(code);
      }
    });
    setSelectedTargetCodes(nextList);
  };

  // Handle restoration of history items
  const handleSelectHistoryItem = (item: TranslationHistoryItem) => {
    setNativeLangCode(item.sourceLang);
    setSourceText(item.sourceText);
    
    // Reconstruct loaded map from history immediately, avoiding redundant API calls if available
    const nextMap: Record<string, { text: string; pronunciation: string; loading: boolean }> = {};
    const restoredTargetCodes: string[] = [];

    item.translations.forEach(trans => {
      const foundLang = LANGUAGES.find(l => l.name === trans.lang || l.code === trans.lang || trans.lang.includes(l.name));
      if (foundLang) {
        restoredTargetCodes.push(foundLang.code);
        nextMap[foundLang.code] = {
          text: trans.text,
          pronunciation: trans.pronunciation,
          loading: false
        };
      }
    });

    if (restoredTargetCodes.length > 0) {
      setSelectedTargetCodes(restoredTargetCodes);
    }
    setTranslationsMap(nextMap);
  };

  // History delete individual helper
  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems(prev => prev.filter(item => item.id !== id));
  };

  // History wholesale purge helper
  const handleClearHistory = () => {
    if (window.confirm("번역 기록 전체를 삭제하시겠습니까?")) {
      setHistoryItems([]);
    }
  };

  // Preset example phrases to help the user get started
  const SAMPLE_PHRASES = [
    { text: "오늘 날씨가 정말 화창해서 산책하기 좋은 날이네요.", label: "날씨 & 산책" },
    { text: "실례합니다, 근처에 맛있는 한식당이 어디에 있나요?", label: "길 찾기" },
    { text: "이 제품은 면세 혜택을 받을 수 있는 물건인가요?", label: "쇼핑 면세" },
    { text: "만나서 반갑습니다. 앞으로 정기적으로 협력하여 멋진 서비스를 만들었으면 합니다.", label: "비즈니스 인사" }
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans flex flex-col" id="app-root-container">
      {/* Brand Header */}
      <Header />

      {/* Main Grid Viewport */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8" id="app-workspace-grid">
        
        {/* Left Side: Setup, Controller and State Input */}
        <div className="w-full lg:w-[420px] shrink-0 flex flex-col gap-6" id="left-control-board">
          
          {/* Section 1: Selector Panel */}
          <LanguageSelector
            nativeLangCode={nativeLangCode}
            onChangeNativeLang={setNativeLangCode}
            selectedTargetCodes={selectedTargetCodes}
            onAddTargetLang={handleAddTargetLang}
            onRemoveTargetLang={handleRemoveTargetLang}
            onLoadPackage={handleLoadPackage}
            onClearTargets={handleClearTargets}
            onChangeTargetLangs={setSelectedTargetCodes}
          />

          {/* Section 2: Input Box with character counts */}
          <div className="bg-white border border-zinc-150 rounded-3xl p-6 shadow-xs flex flex-col gap-4" id="native-input-card">
            <div className="flex items-center justify-between" id="native-input-header">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">3</span>
                <h2 className="text-sm font-semibold text-zinc-800 font-sans">원문 입력</h2>
              </div>
              
              {sourceText && (
                <button
                  onClick={() => setSourceText("")}
                  className="text-xs text-zinc-400 hover:text-zinc-600 cursor-pointer transition"
                  id="clear-input-btn"
                >
                  입력창 비우기
                </button>
              )}
            </div>

            <div className="relative" id="textarea-relative-wrapper">
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="여기에 모국어로 번역할 단어 혹은 글을 입력하면 즉시 실시간으로 번역이 구동됩니다..."
                rows={5}
                className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 rounded-2xl p-4 text-sm text-zinc-800 placeholder-zinc-400 resize-none outline-none leading-relaxed transition"
                id="source-textarea"
              />
              
              {/* Spinning/pulsating status overlay inside text area when compiling */}
              {isTranslating && (
                <div className="absolute right-3.5 bottom-3.5 flex items-center gap-1.5 px-2 py-1 bg-indigo-50/90 border border-indigo-100 text-[10px] text-indigo-700 font-semibold rounded-lg shadow-sm" id="textarea-loader-badge">
                  <RefreshCw className="w-3 h-3 animate-spin text-indigo-500" />
                  <span>실시간 번역 동기화 중...</span>
                </div>
              )}
            </div>

            {/* Quick Starter Example Recommendations */}
            <div id="quick-starter-phrases">
              <span className="text-[10px] text-zinc-400 font-semibold tracking-wider block mb-1.5 uppercase font-mono">추천 예문 클릭해 보기</span>
              <div className="flex flex-wrap gap-1.5" id="starter-badges-container">
                {SAMPLE_PHRASES.map((phrase, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSourceText(phrase.text);
                      triggerTranslation(phrase.text, nativeLangCode, selectedTargetCodes);
                    }}
                    className="px-2.5 py-1.5 bg-zinc-50 hover:bg-indigo-50 hover:text-indigo-700 border border-zinc-200/50 hover:border-indigo-200 rounded-xl text-[10.5px] text-zinc-600 cursor-pointer text-left transition duration-150 font-medium"
                    id={`starter-phrase-btn-${idx}`}
                  >
                    💡 {phrase.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400 mt-2 pt-2 border-t border-zinc-50" id="input-stats-footer">
              <span>{sourceText.length} 자 국어 입력됨</span>
              <button
                onClick={() => triggerTranslation(sourceText, nativeLangCode, selectedTargetCodes)}
                disabled={!sourceText.trim() || isTranslating || selectedTargetCodes.length === 0}
                className="flex items-center gap-1 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-100 text-white disabled:text-zinc-400 rounded-xl text-xs font-semibold cursor-pointer transition shadow-xs"
                id="btn-explicit-translate"
              >
                <span>지금 번역</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Section 3: History List */}
          <HistoryList
            items={historyItems}
            onSelect={handleSelectHistoryItem}
            onDelete={handleDeleteHistoryItem}
            onClear={handleClearHistory}
          />
        </div>

        {/* Right Side: Translation Cards Workspace */}
        <div className="flex-1 flex flex-col gap-6" id="right-workspace-board">
          
          {/* Missing Setup API Key Alert Banner */}
          {apiError && (
            <div className={`p-4 border rounded-2xl flex items-start gap-3 ${
              isApiConfigError 
                ? "bg-amber-50 border-amber-200 text-amber-900" 
                : "bg-red-50 border-red-200 text-red-900"
            }`} id="api-error-alert">
              <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${isApiConfigError ? "text-amber-600" : "text-red-500"}`} />
              <div>
                <h4 className="text-sm font-semibold">
                  {isApiConfigError ? "Gemini API Secrets 설정 필요" : "번역에 오류가 생겼습니다"}
                </h4>
                <p className="text-xs mt-1 text-slate-600 leading-relaxed">
                  {isApiConfigError 
                    ? "이 프로그램은 구글 Gemini 인공지능을 통해 다국어들을 실시간 초정밀 번역합니다. 좌측 상단의 Settings/Secrets 패널에서 GEMINI_API_KEY 신뢰 자격 증명이 등록되어 있는지 점검해 주세요."
                    : apiError}
                </p>
              </div>
            </div>
          )}

          {/* Heading with Active target languages summary counts */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs" id="right-workspace-header">
            <div>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">가시적 다국어 동시 번역 스트림</h2>
              <p className="text-zinc-600 text-xs mt-0.5" id="active-summary-text">
                선택된 모국어 <span className="font-semibold text-zinc-800">[{LANGUAGES.find(l => l.code === nativeLangCode)?.name || nativeLangCode}]</span>에서 총 <span className="font-semibold text-indigo-600">{selectedTargetCodes.length}개 국어</span>로 실시간 자동 번역합니다.
              </p>
            </div>
            
            {/* Quick Bulk Action Button: Copy all results if they exist */}
            {selectedTargetCodes.length > 0 && (
              <button
                onClick={() => {
                  const itemsToCopy = selectedTargetCodes
                    .map(code => {
                      const lang = LANGUAGES.find(l => l.code === code);
                      const result = translationsMap[code];
                      if (!lang || !result || !result.text) return null;
                      return `[${lang.name}] ${result.text}`;
                    })
                    .filter(Boolean)
                    .join("\n");
                    
                  if (itemsToCopy) {
                    navigator.clipboard.writeText(itemsToCopy);
                    alert("모든 대상 국가 번역 텍스트를 클립보드에 바인딩 하였습니다.");
                  } else {
                    alert("복사할 준비가 완료된 번역 텍스트가 아직 없습니다.");
                  }
                }}
                className="shrink-0 flex items-center justify-center gap-1 px-3 py-1.5 hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300 text-zinc-600 rounded-xl text-xs font-medium cursor-pointer transition duration-150"
                id="copy-all-btn"
              >
                <Copy className="w-3.5 h-3.5 text-zinc-400" />
                <span>전체 결과 한 번에 복사</span>
              </button>
            )}
          </div>

          {/* Main simultaneous translations grid */}
          {selectedTargetCodes.length === 0 ? (
            <div className="flex-1 bg-white border border-dashed border-zinc-300 rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[350px]" id="no-languages-placeholder">
              <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4" id="placeholder-avatar">
                <Globe2 className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-800 font-sans">선택된 타겟 언어가 없습니다</h3>
              <p className="text-xs text-zinc-500 mt-2 max-w-[280px] leading-relaxed">
                좌측의 <span className="font-medium text-zinc-700">추천 번역 패키지</span>를 누르거나, 검색 목록에서 실시간 모니터링을 동기화하여 동시에 받아볼 국가 언어리스트를 추가해 보세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="translation-grid-container">
              {selectedTargetCodes.map((code) => {
                const lang = LANGUAGES.find((l) => l.code === code);
                const state = translationsMap[code] || { loading: false };
                if (!lang) return null;

                return (
                  <TranslationCard
                    key={lang.code}
                    language={lang}
                    text={state.text}
                    pronunciation={state.pronunciation}
                    loading={state.loading}
                    error={state.error}
                  />
                );
              })}
            </div>
          )}

          {/* Floating Minimalist Brand footer legend */}
          <div className="mt-auto pt-6 text-center text-[10px] text-slate-400 font-medium tracking-widest font-mono" id="app-footer-credit text-center">
            POWERED BY GEMINI NEURAL LANGUAGE REASONING ENGINE • CLEAN MINIMALISM LAYOUT
          </div>
        </div>

      </div>
    </div>
  );
}
