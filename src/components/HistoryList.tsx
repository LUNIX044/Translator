import React, { useState } from "react";
import { TranslationHistoryItem } from "../types";
import { LANGUAGES } from "../languages";
import { Clock, Trash2, ChevronDown, ChevronUp, Copy, Check, RotateCcw, Bookmark, ChevronRight } from "lucide-react";

interface HistoryListProps {
  items: TranslationHistoryItem[];
  onSelect: (item: TranslationHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export default function HistoryList({
  items,
  onSelect,
  onDelete,
  onClear,
}: HistoryListProps) {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedItemId(expandedItemId === id ? null : id);
  };

  const handleCopyHistoryText = async (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  if (items.length === 0) {
    return (
      <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-xs text-center" id="history-empty-container">
        <div className="flex flex-col items-center justify-center py-6">
          <div className="w-12 h-12 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 mb-3" id="history-empty-icon-box">
            <Clock className="w-5 h-5 text-zinc-300" />
          </div>
          <h3 className="text-xs font-semibold text-zinc-700 font-sans">최근 번역 기록 없음</h3>
          <p className="text-[11px] text-zinc-400 mt-1 max-w-[200px] leading-relaxed">
            원하는 구문을 번역기에서 입력해 보세요. 번역 결과가 여기에 자동 누적 저장됩니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-xs flex flex-col gap-4" id="history-panel">
      <div className="flex items-center justify-between" id="history-header">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4.5 h-4.5 text-zinc-500" />
          <h2 className="text-sm font-semibold text-zinc-800 font-sans">최근 번역 저장 기록 ({items.length})</h2>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-red-500 hover:text-red-600 font-medium cursor-pointer transition"
          id="clear-all-history-btn"
        >
          기록 전체 삭제
        </button>
      </div>

      <div className="flex flex-col gap-2.5 max-h-[350px] overflow-y-auto pr-1" id="history-scroll-container">
        {items.map((item) => {
          const isExpanded = expandedItemId === item.id;
          const sourceLangObj = LANGUAGES.find((l) => l.code === item.sourceLang);
          const sourceFlag = sourceLangObj?.emoji || "🌐";
          const sourceName = sourceLangObj?.name || item.sourceLang;

          return (
            <div
              key={item.id}
              className={`border rounded-2xl overflow-hidden transition-all duration-150 ${
                isExpanded ? "border-indigo-150 bg-indigo-50/5/20" : "border-zinc-150 bg-white hover:border-zinc-200"
              }`}
              id={`history-item-box-${item.id}`}
            >
              {/* Item Header */}
              <div
                onClick={() => toggleExpand(item.id)}
                className="p-3.5 flex items-center justify-between gap-3 cursor-pointer select-none"
                id={`history-item-header-${item.id}`}
              >
                <div className="flex-1 min-w-0" id={`history-item-meta-${item.id}`}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 bg-zinc-100 text-zinc-500 border border-zinc-200/40 rounded-full font-mono">
                      {sourceFlag} {sourceName}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-sans">{formatTime(item.timestamp)}</span>
                  </div>
                  <p className="text-xs text-zinc-800 font-medium font-sans truncate pr-2" id={`history-source-text-${item.id}`}>
                    {item.sourceText}
                  </p>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()} id={`history-item-actions-${item.id}`}>
                  <button
                    onClick={() => onSelect(item)}
                    className="p-1.5 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                    title="번역 창으로 불러오기"
                    id={`restore-history-btn-${item.id}`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleCopyHistoryText(e, item.sourceText, item.id)}
                    className="p-1.5 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-700 rounded-lg transition-colors cursor-pointer"
                    title="원본 텍스트 복사"
                    id={`copy-history-btn-${item.id}`}
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-1.5 hover:bg-zinc-100 text-zinc-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                    title="기록 삭제"
                    id={`delete-history-btn-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-px h-4 bg-zinc-200 mx-1"></div>
                  <button
                    onClick={() => toggleExpand(item.id)}
                    className="p-1.5 text-zinc-400 hover:text-zinc-600 rounded-lg transition cursor-pointer"
                    id={`expand-history-btn-${item.id}`}
                  >
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Expandable Translation Results details */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1.5 border-t border-zinc-100/60 bg-zinc-50/50 flex flex-col gap-2.5" id={`history-expanded-${item.id}`}>
                  <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
                    번역된 결과 리스트
                  </div>
                  <div className="flex flex-col gap-1.5" id={`history-results-list-${item.id}`}>
                    {item.translations.map((trans, idx) => {
                      const matchedLang = LANGUAGES.find((l) => l.name === trans.lang || l.code === trans.lang);
                      return (
                        <div
                          key={idx}
                          className="flex items-start gap-2 bg-white border border-zinc-200/50 p-2.5 rounded-xl text-xs"
                          id={`history-det-row-${item.id}-${idx}`}
                        >
                          <span className="text-base leading-none shrink-0" id={`history-det-flag-${item.id}-${idx}`}>
                            {matchedLang?.emoji || "🌐"}
                          </span>
                          <div className="flex-1 min-w-0" id={`history-det-content-${item.id}-${idx}`}>
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="font-semibold text-zinc-700">{trans.lang}</span>
                              {trans.pronunciation && (
                                <span className="text-[10px] text-amber-600 font-mono italic px-1.5 bg-amber-50 rounded-md">
                                  {trans.pronunciation}
                                </span>
                              )}
                            </div>
                            <p className="text-zinc-600 font-medium break-all">{trans.text}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
