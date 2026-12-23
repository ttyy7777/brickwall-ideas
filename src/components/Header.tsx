import { BookOpen, Download, Globe, Shuffle, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../i18n';

interface HeaderProps {
  seed: number;
  onReroll: () => void;
  onSeedChange: (seed: number) => void;
  onExportLdr: () => void;
  onOpenExportModal: () => void;
  onOpenGuideModal: () => void;
}

export function Header({
  seed,
  onReroll,
  onSeedChange,
  onExportLdr,
  onOpenExportModal,
  onOpenGuideModal,
}: HeaderProps) {
  const { t, toggleLang } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      {/* Subtle LEGO 3-color signature top bar */}
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#FFCF00]" />
        <div className="w-28 bg-[#006CB7]" />
        <div className="w-16 bg-[#D01012]" />
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Brand mark */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFCF00] shadow-sm ring-1 ring-amber-400/70">
            <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
              <rect x="6" y="7" width="10" height="6" rx="2" fill="#FFF4B8" stroke="#1E293B" strokeWidth="2" />
              <rect x="24" y="7" width="10" height="6" rx="2" fill="#FFF4B8" stroke="#1E293B" strokeWidth="2" />
              <rect x="3" y="13" width="34" height="21" rx="4" fill="#FFCF00" stroke="#1E293B" strokeWidth="2.2" />
              <line x1="3" y1="23.5" x2="37" y2="23.5" stroke="#1E293B" strokeWidth="1.5" strokeOpacity="0.35" />
              <line x1="20" y1="13" x2="20" y2="23.5" stroke="#1E293B" strokeWidth="1.5" strokeOpacity="0.35" />
              <line x1="12" y1="23.5" x2="12" y2="34" stroke="#1E293B" strokeWidth="1.5" strokeOpacity="0.35" />
              <line x1="28" y1="23.5" x2="28" y2="34" stroke="#1E293B" strokeWidth="1.5" strokeOpacity="0.35" />
            </svg>
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#D01012] ring-2 ring-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-[#1E293B] sm:text-xl">
                {t.app.brand}
              </h1>
              <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 sm:inline-block">
                {t.app.pureFrontendBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.app.subtitle}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Seed lock + reroll */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            <label
              htmlFor="seed-input"
              className="px-2 text-xs font-semibold text-slate-500"
            >
              {t.app.seedLabel}
            </label>
            <input
              id="seed-input"
              type="number"
              min={1}
              max={999999}
              value={seed}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed > 0) {
                  onSeedChange(parsed);
                }
              }}
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-bold text-[#1E293B] focus:border-[#006CB7] focus:outline-none"
            />
            <button
              type="button"
              onClick={onReroll}
              title={t.app.rerollTitle}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-[#FFCF00] px-2.5 py-1.5 text-xs font-bold text-[#1E293B] shadow-xs transition hover:bg-[#f2c400] active:scale-[0.98] cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{t.app.reroll}</span>
            </button>
          </div>

          {/* Guides & Studio 2.0 Tutorial Modal */}
          <button
            type="button"
            onClick={onOpenGuideModal}
            title={t.app.guidesBtnTitle}
            data-testid="open-guide-modal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 shadow-xs transition hover:bg-amber-100 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-700" />
            <span>{t.app.guidesBtn}</span>
          </button>

          {/* Language Switch */}
          <button
            type="button"
            onClick={toggleLang}
            title={t.app.langSwitchTitle}
            data-testid="lang-toggle"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1E293B] shadow-xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
          >
            <Globe className="h-4 w-4 text-[#006CB7]" />
            <span>{t.app.langSwitch}</span>
          </button>

          {/* Export Suite Modal */}
          <button
            type="button"
            onClick={onOpenExportModal}
            data-testid="open-export-modal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1E293B] shadow-xs transition hover:border-[#006CB7]/40 hover:bg-blue-50/50 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#006CB7]" />
            <span>{t.app.exportSuite}</span>
          </button>

          {/* Primary LEGO Blue Export .ldr */}
          <button
            type="button"
            onClick={onExportLdr}
            data-testid="export-ldr-btn"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#006CB7] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#005a99] active:scale-[0.98] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{t.app.exportLdrPrimary}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
