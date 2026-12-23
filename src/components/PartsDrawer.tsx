import { useState } from 'react';
import { BookOpen, ClipboardList, FileSpreadsheet, FileCode2, Image } from 'lucide-react';
import { GeneratedWall, PartCategory } from '../types/lego';
import { getTheme } from '../themes';
import { getPartMeta } from '../data/ldrawParts';
import { getLDrawColor } from '../data/ldrawColors';
import { fmt, useI18n } from '../i18n';

interface PartsDrawerProps {
  wall: GeneratedWall;
  onExportCsv: () => void;
  onExportXml: () => void;
  onExportPng: () => void;
}

const CATEGORY_ORDER: PartCategory[] = [
  'brick',
  'plate',
  'texture_brick',
  'snot',
  'relief',
];

export function PartsDrawer({
  wall,
  onExportCsv,
  onExportXml,
  onExportPng,
}: PartsDrawerProps) {
  const { lang, t } = useI18n();
  const [activeTab, setActiveTab] = useState<'catalog' | 'bom'>('bom');

  const theme = getTheme(wall.config.themeId);

  // Group theme parts by category
  const groupedParts = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: theme.parts
      .map((id) => getPartMeta(id))
      .filter((meta) => meta.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <aside className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Drawer Tab Header */}
      <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('bom')}
          data-testid="tab-bom"
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'bom'
              ? 'bg-white text-[#006CB7] shadow-xs ring-1 ring-slate-200/80'
              : 'text-slate-500 hover:text-[#1E293B]'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          <span>{t.drawer.tabBom}</span>
          <span className="rounded-full bg-blue-50 px-1.5 py-0.2 font-mono text-[10px] text-[#006CB7]">
            {wall.stats.totalParts}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          data-testid="tab-catalog"
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-white text-[#1E293B] shadow-xs ring-1 ring-slate-200/80'
              : 'text-slate-500 hover:text-[#1E293B]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-amber-600" />
          <span>{t.drawer.tabCatalog}</span>
          <span className="rounded-full bg-[#FFCF00]/40 px-1.5 py-0.2 font-mono text-[10px] text-amber-950">
            {theme.parts.length}
          </span>
        </button>
      </div>

      {/* Tab Body */}
      {activeTab === 'bom' ? (
        <div className="flex flex-1 flex-col">
          <div className="border-b border-slate-100 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">
              {fmt(t.drawer.bomSubtitle, {
                lots: wall.stats.uniqueLots,
                total: wall.stats.totalParts,
              })}
            </p>
          </div>

          <div className="lego-scroll max-h-[520px] flex-1 overflow-y-auto px-2 py-2">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-2 py-1.5">{t.drawer.colPart}</th>
                  <th className="px-2 py-1.5">{t.drawer.colColor}</th>
                  <th className="px-2 py-1.5 text-right">{t.drawer.colQty}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {wall.bom.map((entry) => {
                  const meta = getPartMeta(entry.partId);
                  const color = getLDrawColor(entry.colorCode);
                  return (
                    <tr
                      key={`${entry.partId}-${entry.colorCode}`}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-2 py-2">
                        <div className="font-bold text-[#1E293B]">
                          {lang === 'zh' ? meta.nameZh : meta.nameEn}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {entry.partId}
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/15"
                            style={{
                              backgroundColor: color.hex,
                              opacity: color.isTransparent ? 0.8 : 1,
                            }}
                          />
                          <div className="leading-tight">
                            <div className="text-[11px] font-medium text-slate-700">
                              {lang === 'zh' ? color.nameZh : color.nameEn}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              #{color.code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2 text-right">
                        <span className="inline-flex min-w-[28px] justify-center rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-extrabold text-[#1E293B]">
                          ×{entry.count}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quick Export Footer */}
          <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 bg-slate-50/70 p-2.5">
            <button
              type="button"
              onClick={onExportCsv}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#006CB7]/40 hover:text-[#006CB7] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t.drawer.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={onExportXml}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#006CB7]/40 hover:text-[#006CB7] cursor-pointer"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#006CB7]" />
              <span>{t.drawer.exportXml}</span>
            </button>
            <button
              type="button"
              onClick={onExportPng}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#006CB7]/40 hover:text-[#006CB7] cursor-pointer"
            >
              <Image className="h-3.5 w-3.5 text-amber-600" />
              <span>{t.drawer.exportPng}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          <div className="border-b border-slate-100 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">
              {fmt(t.drawer.catalogSubtitle, { count: theme.parts.length })}
            </p>
          </div>

          <div className="lego-scroll max-h-[590px] flex-1 space-y-3 overflow-y-auto p-3">
            {groupedParts.map((group) => (
              <div key={group.category}>
                <div className="mb-1.5 flex items-center justify-between">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    {t.drawer.categories[group.category]}
                  </h4>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-500">
                    {group.items.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {group.items.map((part) => (
                    <div
                      key={part.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2 transition hover:border-slate-200 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1E293B]">
                          {lang === 'zh' ? part.nameZh : part.nameEn}
                        </span>
                        <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#006CB7] ring-1 ring-slate-200">
                          {part.id}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {lang === 'zh' ? part.roleZh : part.roleEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
