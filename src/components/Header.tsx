import React from "react";
import { Languages, KeyRound } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-zinc-100 bg-white/70 backdrop-blur-md sticky top-0 z-40" id="app-header">
      <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl shadow-xs" id="header-logo-container">
            <Languages className="w-6 h-6" id="header-logo-icon" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 font-sans flex items-center justify-center sm:justify-start gap-2" id="header-title">
              실시간 다국어 번역기
            </h1>
            <p className="text-xs text-zinc-500 font-sans mt-0.5" id="header-subtitle">
              Native language input translated instantly into multiple lists simultaneously
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 border border-zinc-200/60 rounded-full text-xs text-zinc-600 font-mono" id="header-api-badge">
          <KeyRound className="w-3.5 h-3.5 text-zinc-400" id="header-api-badge-icon" />
          <span>Gemini-3.5-Flash Active</span>
        </div>
      </div>
    </header>
  );
}
