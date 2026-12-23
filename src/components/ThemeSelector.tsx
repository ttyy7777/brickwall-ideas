import { Check, Layers } from 'lucide-react';
import { ThemeId } from '../types/lego';
import { THEMES } from '../themes';
import { getLDrawColor } from '../data/ldrawColors';
import { fmt, useI18n } from '../i18n';

interface ThemeSelectorProps {
  selectedThemeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
}

export function ThemeSelector({ selectedThemeId, onSelectTheme }: ThemeSelectorProps) {
  const { t } = useI18n();

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFCF00] text-[#1E293B]">
            <Layers className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-sm font-extrabold text-[#1E293B]">{t.themes.sectionTitle}</h2>
        </div>
        <p className="text-xs text-slate-500">{t.themes.sectionHint}</p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {THEMES.map((theme) => {
          const isSelected = theme.id === selectedThemeId;
          const meta = t.themes[theme.id];

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              data-testid={`theme-card-${theme.id}`}
              className={`group relative flex flex-col rounded-xl border p-3 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#FFCF00] bg-amber-50/40 shadow-md ring-2 ring-[#FFCF00]'
                  : 'border-slate-200/90 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              {/* Brick-studded color swatch bar */}
              <div className="mb-2.5 flex h-5 w-full overflow-hidden rounded-lg border border-slate-900/10 shadow-inner">
                {theme.palette.map((code) => {
                  const c = getLDrawColor(code);
                  return (
                    <span
                      key={code}
                      className="relative flex-1"
                      style={{
                        backgroundColor: c.hex,
                        opacity: c.isTransparent ? 0.85 : 1,
                      }}
                    >
                      <span
                        className="absolute inset-x-1 top-1 h-1 rounded-full bg-white/30"
                        aria-hidden="true"
                      />
                    </span>
                  );
                })}
              </div>

              {/* Title + parts count badge */}
              <div className="mb-1 flex items-start justify-between gap-1.5">
                <span className="text-xs font-extrabold leading-snug text-[#1E293B]">
                  {meta.name}
                </span>
                {isSelected && (
                  <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#FFCF00] text-[#1E293B] shadow-xs">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <p className="mb-2.5 line-clamp-2 flex-1 text-[11px] leading-relaxed text-slate-500">
                {meta.desc}
              </p>

              {/* Footer badge */}
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    isSelected
                      ? 'bg-[#FFCF00] text-[#1E293B]'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                  }`}
                >
                  {fmt(t.themes.partsBadge, { count: theme.parts.length })}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  #{theme.slug}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
