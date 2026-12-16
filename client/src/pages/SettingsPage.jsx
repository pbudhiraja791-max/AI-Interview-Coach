import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';
import { api } from '../services/api.js';
import { Key, ShieldCheck, Check, Sparkles } from 'lucide-react';

export default function SettingsPage() {
  const { apiKey, saveApiKey } = useTheme();
  const [inputKey, setInputKey] = useState(apiKey);
  const [isSaved, setIsSaved] = useState(false);
  const [healthInfo, setHealthInfo] = useState(null);

  useEffect(() => {
    async function checkBackend() {
      try {
        const res = await api.checkHealth();
        setHealthInfo(res);
      } catch (e) {
        console.warn('Health check error:', e);
      }
    }
    checkBackend();
  }, []);

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveApiKey(inputKey.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[680px] h-[220px] bg-sky-500/[0.06] blur-[110px]" />

      <section className="hero-reveal-item space-y-2">
        <p className="text-xs font-medium text-sky-300/85">Settings</p>
        <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
          Preferences
        </h1>
        <p className="text-sm text-slate-400">
          Connect an optional Gemini API key or stay on built-in offline practice mode.
        </p>
      </section>

      {/* Engine Status */}
      <section className="hero-reveal-item p-5 sm:p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Coach Status</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {healthInfo?.aiMode || 'Built-in Practice Engine Ready'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          Online
        </span>
      </section>

      {/* Optional Gemini Key */}
      <section className="hero-reveal-item p-6 sm:p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-white flex items-center gap-2">
            <Key className="w-4 h-4 text-sky-300" />
            Gemini API Key (Optional)
          </h2>
          <span className="text-xs text-slate-400">
            {apiKey ? 'Custom key active' : 'Built-in mode'}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Add your own Google Gemini key to generate live dynamic follow-ups, or leave this blank to practice offline with no limits.
        </p>

        <form onSubmit={handleSaveKey} className="space-y-4">
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
              <span>Stored locally in your browser only.</span>
            </div>
            <button
              type="submit"
              className="lumine-pill-primary px-6 py-2 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Saved
                </>
              ) : (
                'Save Key'
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
