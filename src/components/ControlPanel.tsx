import {
  AlertTriangle,
  DoorOpen,
  Link2,
  Palette,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Unlink2,
} from 'lucide-react';
import {
  DoorWidth,
  OpeningAlign,
  OpeningMode,
  WallConfig,
  WallSlot,
  WindowPreset,
} from '../types/lego';
import {
  ACCENT_COLOR_CHOICES,
  getLDrawColor,
  PRIMARY_COLOR_CHOICES,
} from '../data/ldrawColors';
import { getTheme } from '../themes';
import {
  getEffectiveDoorHeight,
  getMinWidthForMode,
} from '../engine/openings';
import { fmt, useI18n } from '../i18n';

interface ControlPanelProps {
  config: WallConfig;
  activeWall: WallSlot;
  wallWidths: Record<WallSlot, number>;
  syncOppositeWalls: boolean;
  openingWarningKey?: string;
  onSelectWall: (slot: WallSlot) => void;
  onToggleSyncOpposite: (sync: boolean) => void;
  onChangePairWidth: (pair: 'AC' | 'BD', width: number) => void;
  onApplyRoomPreset: (frontBackW: number, leftRightW: number, height: number) => void;
  onChange: (patch: Partial<WallConfig>) => void;
  onResetColors: () => void;
}

const OPENING_MODES: OpeningMode[] = [
  'none',
  'single_window',
  'double_window',
  'single_door',
  'door_and_window',
];

const ALIGNS: OpeningAlign[] = ['left', 'center', 'right'];
const WINDOW_PRESETS: WindowPreset[] = ['2x3', '4x3', '4x4'];
const DOOR_WIDTHS: DoorWidth[] = [2, 4];
const WALL_SLOTS: WallSlot[] = ['A', 'B', 'C', 'D'];

export function ControlPanel({
  config,
  activeWall,
  wallWidths,
  syncOppositeWalls,
  openingWarningKey,
  onSelectWall,
  onToggleSyncOpposite,
  onChangePairWidth,
  onApplyRoomPreset,
  onChange,
  onResetColors,
}: ControlPanelProps) {
  const { lang, t } = useI18n();
  const theme = getTheme(config.themeId);
  const effDoorH = getEffectiveDoorHeight(config.height, config.doorHeight);

  const hasDoor =
    config.openingMode === 'single_door' || config.openingMode === 'door_and_window';
  const hasWindow =
    config.openingMode === 'single_window' ||
    config.openingMode === 'double_window' ||
    config.openingMode === 'door_and_window';
  const showAlign =
    config.openingMode === 'single_window' ||
    config.openingMode === 'single_door' ||
    config.openingMode === 'door_and_window';

  const isCustomColor =
    config.primaryColor !== theme.defaultPrimaryColor ||
    config.accentColor !== theme.defaultAccentColor;

  const isOppositeEqual = wallWidths.A === wallWidths.C && wallWidths.B === wallWidths.D;
  const isSquare = isOppositeEqual && wallWidths.A === wallWidths.B;
  const shapeLabel = isSquare
    ? t.controls.shapeSquare
    : isOppositeEqual
      ? t.controls.shapeRect
      : t.controls.shapeCustom;

  const frontBackActive = activeWall === 'A' || activeWall === 'C';
  const leftRightActive = activeWall === 'B' || activeWall === 'D';

  // Proportional visual box dimensions for top-down footprint schematic
  const maxDim = Math.max(wallWidths.A, wallWidths.C, wallWidths.B, wallWidths.D, 12);
  const boxW = Math.max(82, Math.round((Math.max(wallWidths.A, wallWidths.C) / maxDim) * 144));
  const boxH = Math.max(46, Math.round((Math.max(wallWidths.B, wallWidths.D) / maxDim) * 86));

  return (
    <aside className="flex flex-col gap-4">
      {/* 1. Room Footprint & Dimensions Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-[#006CB7]">
              <Ruler className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              {t.controls.dimensionsTitle}
            </h3>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            {shapeLabel}
          </span>
        </div>

        {/* Interactive Top-Down Room Footprint Schematic */}
        <div className="mb-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5">
          <p className="mb-2 text-center text-[10px] font-semibold text-slate-500">
            {t.controls.roomPlanTitle}
          </p>
          <div className="flex flex-col items-center justify-center">
            {/* Top Wall C (Back) */}
            <button
              type="button"
              onClick={() => onSelectWall('C')}
              data-testid="footprint-wall-C"
              className={`mb-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                activeWall === 'C'
                  ? 'bg-[#FFCF00] text-[#1E293B] shadow-2xs ring-1 ring-amber-400'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              C({t.controls.wallSides.C}) {wallWidths.C}
            </button>

            <div className="flex items-center justify-center gap-1.5">
              {/* Left Wall D */}
              <button
                type="button"
                onClick={() => onSelectWall('D')}
                data-testid="footprint-wall-D"
                className={`rounded-md px-1.5 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
                  activeWall === 'D'
                    ? 'bg-[#FFCF00] text-[#1E293B] shadow-2xs ring-1 ring-amber-400'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                D({t.controls.wallSides.D}) {wallWidths.D}
              </button>

              {/* Proportional Room Footprint Rectangle */}
              <div
                className="relative flex items-center justify-center rounded-lg border-2 border-slate-300 bg-white transition-all duration-200"
                style={{ width: `${boxW}px`, height: `${boxH}px` }}
              >
                {/* Active edge highlight bar */}
                {activeWall === 'C' && (
                  <span className="absolute inset-x-0 -top-0.5 h-1.5 rounded-t bg-[#006CB7]" />
                )}
                {activeWall === 'A' && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-1.5 rounded-b bg-[#006CB7]" />
                )}
                {activeWall === 'D' && (
                  <span className="absolute inset-y-0 -left-0.5 w-1.5 rounded-l bg-[#006CB7]" />
                )}
                {activeWall === 'B' && (
                  <span className="absolute inset-y-0 -right-0.5 w-1.5 rounded-r bg-[#006CB7]" />
                )}
                <span className="font-mono text-[11px] font-extrabold text-slate-600">
                  {wallWidths.A}×{wallWidths.B}
                </span>
              </div>

              {/* Right Wall B */}
              <button
                type="button"
                onClick={() => onSelectWall('B')}
                data-testid="footprint-wall-B"
                className={`rounded-md px-1.5 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
                  activeWall === 'B'
                    ? 'bg-[#FFCF00] text-[#1E293B] shadow-2xs ring-1 ring-amber-400'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                B({t.controls.wallSides.B}) {wallWidths.B}
              </button>
            </div>

            {/* Bottom Wall A (Front) */}
            <button
              type="button"
              onClick={() => onSelectWall('A')}
              data-testid="footprint-wall-A"
              className={`mt-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                activeWall === 'A'
                  ? 'bg-[#FFCF00] text-[#1E293B] shadow-2xs ring-1 ring-amber-400'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              A({t.controls.wallSides.A}) {wallWidths.A}
            </button>
          </div>
        </div>

        {/* Sync vs Independent Width Mode Switch */}
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onToggleSyncOpposite(true)}
            data-testid="width-mode-sync"
            className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-extrabold transition cursor-pointer ${
              syncOppositeWalls
                ? 'bg-white text-[#006CB7] shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Link2 className="h-3 w-3 shrink-0" />
            <span className="truncate">{t.controls.syncOppositeLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleSyncOpposite(false)}
            data-testid="width-mode-independent"
            className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-extrabold transition cursor-pointer ${
              !syncOppositeWalls
                ? 'bg-white text-[#006CB7] shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Unlink2 className="h-3 w-3 shrink-0" />
            <span className="truncate">{t.controls.independentWidthLabel}</span>
          </button>
        </div>

        {/* Width Sliders */}
        {syncOppositeWalls ? (
          <div className="mb-3 space-y-2.5">
            {/* Front/Back Width (A & C) */}
            <div
              className={`rounded-xl border p-2 transition ${
                frontBackActive
                  ? 'border-[#006CB7]/40 bg-blue-50/40'
                  : 'border-slate-100 bg-slate-50/40'
              }`}
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {t.controls.frontBackWidthLabel}
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#1E293B] ring-1 ring-slate-200">
                  {wallWidths.A} {t.controls.studsUnit}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={24}
                step={1}
                value={wallWidths.A}
                data-testid="slider-width-ac"
                onChange={(e) => onChangePairWidth('AC', Number(e.target.value))}
                className="lego-range h-2 w-full cursor-pointer rounded-lg bg-slate-200"
              />
            </div>

            {/* Left/Right Width (B & D) */}
            <div
              className={`rounded-xl border p-2 transition ${
                leftRightActive
                  ? 'border-[#006CB7]/40 bg-blue-50/40'
                  : 'border-slate-100 bg-slate-50/40'
              }`}
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {t.controls.leftRightWidthLabel}
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#1E293B] ring-1 ring-slate-200">
                  {wallWidths.B} {t.controls.studsUnit}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={24}
                step={1}
                value={wallWidths.B}
                data-testid="slider-width-bd"
                onChange={(e) => onChangePairWidth('BD', Number(e.target.value))}
                className="lego-range h-2 w-full cursor-pointer rounded-lg bg-slate-200"
              />
            </div>
          </div>
        ) : (
          <div className="mb-3 space-y-2">
            <div className="grid grid-cols-4 gap-1">
              {WALL_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSelectWall(slot)}
                  className={`rounded-lg border py-1 font-mono text-[11px] font-bold transition cursor-pointer ${
                    activeWall === slot
                      ? 'border-[#FFCF00] bg-[#FFCF00]/40 text-[#1E293B]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {slot}:{wallWidths[slot]}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-[#006CB7]/40 bg-blue-50/40 p-2">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {fmt(t.controls.activeWallWidthLabel, { slot: activeWall })}
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#1E293B] ring-1 ring-slate-200">
                  {config.width} {t.controls.studsUnit}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={24}
                step={1}
                value={config.width}
                data-testid="slider-width-active"
                onChange={(e) => onChange({ width: Number(e.target.value) })}
                className="lego-range h-2 w-full cursor-pointer rounded-lg bg-slate-200"
              />
            </div>
          </div>
        )}

        {/* Shared Height Slider */}
        <div className="mb-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">{t.controls.heightLabel}</span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-[#1E293B]">
              {config.height} {t.controls.bricksUnit} ({config.height * 3}{' '}
              {t.controls.platesUnit})
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={16}
            step={1}
            value={config.height}
            onChange={(e) => onChange({ height: Number(e.target.value) })}
            className="lego-range h-2 w-full cursor-pointer rounded-lg bg-slate-200"
          />
          <div className="mt-0.5 flex justify-between font-mono text-[10px] text-slate-400">
            <span>5</span>
            <span>8</span>
            <span>12</span>
            <span>16</span>
          </div>
        </div>

        {/* Quick Room Presets */}
        <div className="mb-3">
          <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
            {t.controls.quickPresets}
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {[
              { label: t.controls.presetMini, ac: 10, bd: 8, h: 6 },
              { label: t.controls.presetNinjago, ac: 12, bd: 10, h: 8 },
              { label: t.controls.presetModular, ac: 16, bd: 12, h: 10 },
              { label: t.controls.presetSquare, ac: 12, bd: 12, h: 8 },
            ].map((p) => {
              const active =
                wallWidths.A === p.ac &&
                wallWidths.C === p.ac &&
                wallWidths.B === p.bd &&
                wallWidths.D === p.bd &&
                config.height === p.h;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onApplyRoomPreset(p.ac, p.bd, p.h)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-[#006CB7] bg-blue-50/70 text-[#006CB7]'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{p.label}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {p.ac}×{p.bd}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-800">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>{t.controls.cornerFriendlyTip}</span>
        </div>
      </div>

      {/* 2. Openings (Door / Window Cutouts) Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <DoorOpen className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              {t.controls.openingsTitle}
            </h3>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
            {t.app.wallSlotPrefix} {activeWall}
          </span>
        </div>

        <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
          {t.controls.openingModeLabel}
        </p>
        <div className="mb-3 grid grid-cols-1 gap-1.5">
          {OPENING_MODES.map((mode) => {
            const minW = getMinWidthForMode(mode, config.doorWidth, config.windowPreset);
            const disabled = config.width < minW;
            const active = config.openingMode === mode;

            return (
              <button
                key={mode}
                type="button"
                disabled={disabled}
                data-testid={`opening-mode-${mode}`}
                onClick={() => onChange({ openingMode: mode })}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  disabled
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                    : active
                      ? 'cursor-pointer border-[#FFCF00] bg-amber-50 text-[#1E293B] ring-1 ring-[#FFCF00]'
                      : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{t.controls.modes[mode]}</span>
                {disabled && (
                  <span className="text-[10px] font-medium text-slate-400">
                    {fmt(t.controls.openingMinWidthHint, { min: minW })}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {openingWarningKey && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-900">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{t.controls.openingWidthWarning}</span>
          </div>
        )}

        {/* Horizontal Alignment */}
        {showAlign && (
          <div className="mb-3">
            <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
              {t.controls.alignLabel}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ALIGNS.map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => onChange({ openingAlign: al })}
                  className={`rounded-lg border py-1.5 text-xs font-bold transition cursor-pointer ${
                    config.openingAlign === al
                      ? 'border-[#006CB7] bg-[#006CB7] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t.controls.aligns[al]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Door Options */}
        {hasDoor && (
          <div className="mb-3 rounded-xl bg-slate-50 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
              {t.controls.doorWidthLabel}
            </p>
            <div className="mb-2 grid grid-cols-2 gap-1.5">
              {DOOR_WIDTHS.map((dw) => (
                <button
                  key={dw}
                  type="button"
                  onClick={() => onChange({ doorWidth: dw })}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    config.doorWidth === dw
                      ? 'border-[#006CB7] bg-white text-[#006CB7] shadow-2xs'
                      : 'border-slate-200 bg-slate-100/60 text-slate-600 hover:bg-white'
                  }`}
                >
                  {dw === 2 ? t.controls.doorWidth2 : t.controls.doorWidth4}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              {fmt(t.controls.doorHeightInfo, { h: effDoorH })}
            </p>
          </div>
        )}

        {/* Window Options */}
        {hasWindow && (
          <div className="rounded-xl bg-slate-50 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
              {t.controls.windowSizeLabel}
            </p>
            <div className="mb-2.5 grid grid-cols-3 gap-1.5">
              {WINDOW_PRESETS.map((wp) => (
                <button
                  key={wp}
                  type="button"
                  onClick={() => onChange({ windowPreset: wp })}
                  className={`rounded-lg border px-1.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    config.windowPreset === wp
                      ? 'border-[#006CB7] bg-white text-[#006CB7] shadow-2xs'
                      : 'border-slate-200 bg-slate-100/60 text-slate-600 hover:bg-white'
                  }`}
                >
                  {wp}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-600">
                {t.controls.windowSillLabel}
              </span>
              <span className="font-mono font-bold text-[#1E293B]">
                {config.windowSillBricks} {t.controls.bricksUnit}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={config.windowSillBricks}
              onChange={(e) => onChange({ windowSillBricks: Number(e.target.value) })}
              className="lego-range mt-1 h-1.5 w-full cursor-pointer rounded-lg bg-slate-200"
            />
          </div>
        )}
      </div>

      {/* 3. LDraw Color Tuning Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-50 text-[#D01012]">
              <Palette className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              {t.controls.colorsTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onResetColors}
            disabled={!isCustomColor}
            data-testid="reset-colors-btn"
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
              isCustomColor
                ? 'cursor-pointer bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'cursor-not-allowed text-slate-300'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t.controls.resetColors}</span>
          </button>
        </div>

        {/* Primary color picker */}
        <div className="mb-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">
              {t.controls.primaryColorLabel}
            </span>
            <span className="font-medium text-slate-500">
              {lang === 'zh'
                ? getLDrawColor(config.primaryColor).nameZh
                : getLDrawColor(config.primaryColor).nameEn}{' '}
              <span className="font-mono text-[10px]">({config.primaryColor})</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRIMARY_COLOR_CHOICES.map((code) => {
              const c = getLDrawColor(code);
              const selected = config.primaryColor === code;
              return (
                <button
                  key={code}
                  type="button"
                  title={`${lang === 'zh' ? c.nameZh : c.nameEn} (LDraw ${code})`}
                  data-testid={`primary-color-${code}`}
                  onClick={() => onChange({ primaryColor: code })}
                  className={`h-6 w-6 rounded-lg border transition cursor-pointer ${
                    selected
                      ? 'scale-110 border-[#1E293B] ring-2 ring-[#FFCF00]'
                      : 'border-slate-900/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Accent color picker */}
        <div className="mb-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">
              {t.controls.accentColorLabel}
            </span>
            <span className="font-medium text-slate-500">
              {lang === 'zh'
                ? getLDrawColor(config.accentColor).nameZh
                : getLDrawColor(config.accentColor).nameEn}{' '}
              <span className="font-mono text-[10px]">({config.accentColor})</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ACCENT_COLOR_CHOICES.map((code) => {
              const c = getLDrawColor(code);
              const selected = config.accentColor === code;
              return (
                <button
                  key={code}
                  type="button"
                  title={`${lang === 'zh' ? c.nameZh : c.nameEn} (LDraw ${code})`}
                  data-testid={`accent-color-${code}`}
                  onClick={() => onChange({ accentColor: code })}
                  className={`relative h-6 w-6 rounded-lg border transition cursor-pointer ${
                    selected
                      ? 'scale-110 border-[#1E293B] ring-2 ring-[#FFCF00]'
                      : 'border-slate-900/15 hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: c.hex,
                    opacity: c.isTransparent ? 0.82 : 1,
                  }}
                >
                  {c.isTransparent && (
                    <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-white/80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active theme curated palette summary */}
        <div className="border-t border-slate-100 pt-2.5">
          <p className="mb-1.5 text-[11px] font-semibold text-slate-400">
            {t.controls.defaultPaletteLabel}
          </p>
          <div className="flex flex-wrap gap-1">
            {theme.palette.map((code) => {
              const c = getLDrawColor(code);
              return (
                <span
                  key={code}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-xs border border-black/10"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{lang === 'zh' ? c.nameZh : c.nameEn}</span>
                  <span className="font-mono text-slate-400">{code}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
