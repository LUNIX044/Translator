import React, { useState } from "react";
import { Language } from "../languages";
import { Copy, Check, Volume2, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface TranslationCardProps {
  key?: string | number;
  language: Language;
  text?: string;
  pronunciation?: string;
  loading: boolean;
  error?: string;
}

export default function TranslationCard({
  language,
  text,
  pronunciation,
  loading,
  error,
}: TranslationCardProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleSpeak = () => {
    if (!text || !('speechSynthesis' in window)) return;
    
    setIsSpeaking(true);
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Map custom codes to standard language tags
    let speakCode = language.code;
    if (speakCode === "en") speakCode = "en-US";
    else if (speakCode === "ja") speakCode = "ja-JP";
    else if (speakCode === "ko") speakCode = "ko-KR";
    else if (speakCode === "zh-CN") speakCode = "zh-CN";
    else if (speakCode === "zh-TW") speakCode = "zh-TW";
    else if (speakCode === "es") speakCode = "es-ES";
    else if (speakCode === "fr") speakCode = "fr-FR";
    else if (speakCode === "de") speakCode = "de-DE";
    else if (speakCode === "vn") speakCode = "vi-VN";
    else if (speakCode === "th") speakCode = "th-TH";
    else if (speakCode === "id") speakCode = "id-ID";
    else if (speakCode === "ru") speakCode = "ru-RU";
    else if (speakCode === "it") speakCode = "it-IT";
    else if (speakCode === "pt") speakCode = "pt-PT";
    else if (speakCode === "ar") speakCode = "ar-SA";
    else if (speakCode === "tl") speakCode = "fil-PH";
    else if (speakCode === "hi") speakCode = "hi-IN";
    else if (speakCode === "tr") speakCode = "tr-TR";
    
    utterance.lang = speakCode;
    utterance.rate = 0.9; // Slightly slower speed for better understanding
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      className={`relative bg-white border rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 ${
        loading ? "border-indigo-150 bg-indigo-50/5/30" : "border-zinc-200/70 hover:border-zinc-300"
      }`}
      id={`translation-card-${language.code}`}
    >
      {/* Card Header: Language Info */}
      <div className="flex items-center justify-between mb-4" id={`card-header-${language.code}`}>
        <div className="flex items-center gap-2">
          <span className="text-xl" id={`card-emoji-${language.code}`}>{language.emoji}</span>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900" id={`card-lang-name-${language.code}`}>
              {language.name}
            </h3>
            <span className="text-[10px] text-zinc-400 font-mono" id={`card-lang-native-${language.code}`}>
              {language.nativeName}
            </span>
          </div>
        </div>

        {text && !loading && !error && (
          <div className="flex items-center gap-1.5" id={`card-actions-${language.code}`}>
            <button
              onClick={handleSpeak}
              className={`p-1.5 rounded-lg border text-zinc-500 hover:text-indigo-600 transition cursor-pointer ${
                isSpeaking ? "bg-indigo-50 border-indigo-100 text-indigo-600" : "bg-zinc-50 border-zinc-200/60 hover:bg-zinc-100"
              }`}
              title="들어보기 (TTS)"
              id={`speak-btn-${language.code}`}
            >
              <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? "animate-pulse" : ""}`} />
            </button>
            <button
              onClick={handleCopy}
              className="p-1.5 bg-zinc-50 border border-zinc-200/60 hover:bg-zinc-100 text-zinc-500 hover:text-indigo-600 rounded-lg transition cursor-pointer"
              title="복사하기"
              id={`copy-btn-${language.code}`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 min-h-[60px] flex flex-col justify-center" id={`card-content-${language.code}`}>
        {loading ? (
          <div className="space-y-2 py-1" id={`shimmer-${language.code}`}>
            <div className="h-4 bg-zinc-100 rounded-md animate-pulse w-3/4"></div>
            <div className="h-3 bg-zinc-50 rounded-md animate-pulse w-1/2"></div>
          </div>
        ) : error ? (
          <div className="text-xs text-red-500 flex items-start gap-1.5 bg-red-50/50 p-2.5 rounded-xl border border-red-100" id={`card-error-${language.code}`}>
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : text ? (
          <div className="space-y-2">
            <p className="text-zinc-800 text-[15px] font-sans font-medium break-words leading-relaxed select-all" id={`translated-text-${language.code}`}>
              {text}
            </p>
            {pronunciation && pronunciation.trim() !== "" && (
              <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50/70 border border-amber-100 text-[10.5px] text-amber-800 rounded-md font-mono" id={`pronunciation-${language.code}`}>
                <span className="text-[9px] text-amber-500 tracking-wide uppercase font-bold">発音</span>
                <span>{pronunciation}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-zinc-400 font-sans italic py-1" id={`waiting-${language.code}`}>
            단어/문장을 입력해주세요
          </div>
        )}
      </div>

      {/* Footer Copy Pill confirmation */}
      {copied && (
        <span className="absolute bottom-2.5 right-3 px-2 py-0.5 bg-zinc-900 text-white rounded-md text-[9px] font-medium tracking-tight shadow-lg" id={`copy-indicator-${language.code}`}>
          복사됨!
        </span>
      )}
    </motion.div>
  );
}
