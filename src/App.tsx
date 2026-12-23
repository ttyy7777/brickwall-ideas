import { useMemo, useRef, useState } from 'react';
import {
  DoorWidth,
  OpeningAlign,
  OpeningMode,
  ThemeId,
  WallConfig,
  WallSlot,
  WindowPreset,
} from './types/lego';
import { getTheme } from './themes';
import { generateWall } from './engine/generator';
import { downloadLdrFile } from './exporters/ldrExporter';
import { downloadBomCsv, downloadBrickLinkXml } from './exporters/bomExporter';
import { downloadWallPng } from './exporters/pngExporter';
import { useI18n } from './i18n';
import { Header } from './components/Header';
import { ThemeSelector } from './components/ThemeSelector';
import { ControlPanel } from './components/ControlPanel';
import { WallPreviewSVG } from './components/WallPreviewSVG';
import { PartsDrawer } from './components/PartsDrawer';
import { ExportModal } from './components/ExportModal';
import { GuideModal } from './components/GuideModal';

interface WallSlotState {
  width: number;
  seed: number;
  openingMode: OpeningMode;
  openingAlign: OpeningAlign;
  doorWidth: DoorWidth;
  doorHeight: number;
  windowPreset: WindowPreset;
  windowSillBricks: number;
}

const DEFAULT_THEME = getTheme('izakaya');

const INITIAL_ROOM_WALLS: Record<WallSlot, WallSlotState> = {
  A: {
    width: 12,
    seed: 42,
    openingMode: 'none',
    openingAlign: 'center',
    doorWidth: 4,
    doorHeight: 6,
    windowPreset: '4x3',
    windowSillBricks: 2,
  },
  B: {
    width: 10,
    seed: 43,
    openingMode: 'single_window',
    openingAlign: 'center',
    doorWidth: 4,
    doorHeight: 6,
    windowPreset: '4x3',
    windowSillBricks: 2,
  },
  C: {
    width: 12,
    seed: 44,
    openingMode: 'single_window',
    openingAlign: 'center',
    doorWidth: 4,
    doorHeight: 6,
    windowPreset: '4x3',
    windowSillBricks: 2,
  },
  D: {
    width: 10,
    seed: 45,
    openingMode: 'single_door',
    openingAlign: 'center',
    doorWidth: 4,
    doorHeight: 6,
    windowPreset: '4x3',
    windowSillBricks: 2,
  },
};

export function App() {
  const { lang } = useI18n();
  const [themeId, setThemeId] = useState<ThemeId>(DEFAULT_THEME.id);
  const [height, setHeight] = useState<number>(8);
  const [primaryColor, setPrimaryColor] = useState<number>(DEFAULT_THEME.defaultPrimaryColor);
  const [accentColor, setAccentColor] = useState<number>(DEFAULT_THEME.defaultAccentColor);

  const [activeWall, setActiveWall] = useState<WallSlot>('A');
  const [syncOppositeWalls, setSyncOppositeWalls] = useState<boolean>(true);
  const [roomWalls, setRoomWalls] = useState<Record<WallSlot, WallSlotState>>(INITIAL_ROOM_WALLS);

  const [showRelief, setShowRelief] = useState<boolean>(true);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [guideModalOpen, setGuideModalOpen] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeSlotState = roomWalls[activeWall];

  const config: WallConfig = useMemo(
    () => ({
      themeId,
      wallSlot: activeWall,
      width: activeSlotState.width,
      height,
      seed: activeSlotState.seed,
      primaryColor,
      accentColor,
      openingMode: activeSlotState.openingMode,
      openingAlign: activeSlotState.openingAlign,
      doorWidth: activeSlotState.doorWidth,
      doorHeight: activeSlotState.doorHeight,
      windowPreset: activeSlotState.windowPreset,
      windowSillBricks: activeSlotState.windowSillBricks,
    }),
    [themeId, activeWall, activeSlotState, height, primaryColor, accentColor]
  );

  const wallWidths: Record<WallSlot, number> = useMemo(
    () => ({
      A: roomWalls.A.width,
      B: roomWalls.B.width,
      C: roomWalls.C.width,
      D: roomWalls.D.width,
    }),
    [roomWalls]
  );

  const wall = useMemo(() => generateWall(config), [config]);

  const handleSelectTheme = (nextId: ThemeId) => {
    const nextTheme = getTheme(nextId);
    setThemeId(nextId);
    setPrimaryColor(nextTheme.defaultPrimaryColor);
    setAccentColor(nextTheme.defaultAccentColor);
  };

  const handleToggleSyncOpposite = (sync: boolean) => {
    setSyncOppositeWalls(sync);
    if (sync) {
      // Align opposite walls cleanly to form a closed rectangle
      setRoomWalls((prev) => ({
        ...prev,
        C: { ...prev.C, width: prev.A.width },
        D: { ...prev.D, width: prev.B.width },
      }));
    }
  };

  const handleChangePairWidth = (pair: 'AC' | 'BD', nextW: number) => {
    setRoomWalls((prev) =>
      pair === 'AC'
        ? {
            ...prev,
            A: { ...prev.A, width: nextW },
            C: { ...prev.C, width: nextW },
          }
        : {
            ...prev,
            B: { ...prev.B, width: nextW },
            D: { ...prev.D, width: nextW },
          }
    );
  };

  const handleApplyRoomPreset = (frontBackW: number, leftRightW: number, nextH: number) => {
    setHeight(nextH);
    setRoomWalls((prev) => ({
      A: { ...prev.A, width: frontBackW },
      B: { ...prev.B, width: leftRightW },
      C: { ...prev.C, width: frontBackW },
      D: { ...prev.D, width: leftRightW },
    }));
  };

  const handlePatchConfig = (patch: Partial<WallConfig>) => {
    if (patch.height !== undefined) setHeight(patch.height);
    if (patch.primaryColor !== undefined) setPrimaryColor(patch.primaryColor);
    if (patch.accentColor !== undefined) setAccentColor(patch.accentColor);

    const slotPatch: Partial<WallSlotState> = {};
    if (patch.width !== undefined) slotPatch.width = patch.width;
    if (patch.seed !== undefined) slotPatch.seed = patch.seed;
    if (patch.openingMode !== undefined) slotPatch.openingMode = patch.openingMode;
    if (patch.openingAlign !== undefined) slotPatch.openingAlign = patch.openingAlign;
    if (patch.doorWidth !== undefined) slotPatch.doorWidth = patch.doorWidth;
    if (patch.doorHeight !== undefined) slotPatch.doorHeight = patch.doorHeight;
    if (patch.windowPreset !== undefined) slotPatch.windowPreset = patch.windowPreset;
    if (patch.windowSillBricks !== undefined) slotPatch.windowSillBricks = patch.windowSillBricks;

    if (Object.keys(slotPatch).length > 0) {
      setRoomWalls((prev) => {
        const next = {
          ...prev,
          [activeWall]: { ...prev[activeWall], ...slotPatch },
        };
        if (syncOppositeWalls && slotPatch.width !== undefined) {
          const opposite: Record<WallSlot, WallSlot> = { A: 'C', C: 'A', B: 'D', D: 'B' };
          const opp = opposite[activeWall];
          next[opp] = { ...prev[opp], width: slotPatch.width };
        }
        return next;
      });
    }
  };

  const handleResetColors = () => {
    const currentTheme = getTheme(themeId);
    setPrimaryColor(currentTheme.defaultPrimaryColor);
    setAccentColor(currentTheme.defaultAccentColor);
  };

  const handleReroll = () => {
    const nextSeed = Math.floor(Math.random() * 8999) + 100;
    handlePatchConfig({ seed: nextSeed });
  };

  const handleSeedChange = (seed: number) => {
    handlePatchConfig({ seed });
  };

  const handleExportLdr = () => downloadLdrFile(wall);
  const handleExportCsv = () => downloadBomCsv(wall, lang);
  const handleExportXml = () => downloadBrickLinkXml(wall);
  const handleExportPng = () => {
    void downloadWallPng(svgRef.current, wall);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#1E293B]">
      <Header
        seed={config.seed}
        onReroll={handleReroll}
        onSeedChange={handleSeedChange}
        onExportLdr={handleExportLdr}
        onOpenExportModal={() => setExportModalOpen(true)}
        onOpenGuideModal={() => setGuideModalOpen(true)}
      />

      <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-4 lg:px-6 lg:py-5">
        {/* Top LEGO Ideas Card-Style Theme Selector */}
        <ThemeSelector
          selectedThemeId={config.themeId}
          onSelectTheme={handleSelectTheme}
        />

        {/* 3-Column Workbench: Left Controls · Center 2.5D Wall Hero · Right Parts/BOM Drawer */}
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[310px_minmax(0,1fr)_330px]">
          <ControlPanel
            config={config}
            activeWall={activeWall}
            wallWidths={wallWidths}
            syncOppositeWalls={syncOppositeWalls}
            openingWarningKey={wall.openingWarningKey}
            onSelectWall={setActiveWall}
            onToggleSyncOpposite={handleToggleSyncOpposite}
            onChangePairWidth={handleChangePairWidth}
            onApplyRoomPreset={handleApplyRoomPreset}
            onChange={handlePatchConfig}
            onResetColors={handleResetColors}
          />

          <WallPreviewSVG
            wall={wall}
            activeWall={activeWall}
            wallWidths={wallWidths}
            showRelief={showRelief}
            onToggleRelief={() => setShowRelief((v) => !v)}
            onSelectWall={setActiveWall}
            svgRef={svgRef}
          />

          <PartsDrawer
            wall={wall}
            onExportCsv={handleExportCsv}
            onExportXml={handleExportXml}
            onExportPng={handleExportPng}
          />
        </div>
      </main>

      <ExportModal
        open={exportModalOpen}
        wall={wall}
        onClose={() => setExportModalOpen(false)}
        onDownloadLdr={handleExportLdr}
        onDownloadCsv={handleExportCsv}
        onDownloadXml={handleExportXml}
        onDownloadPng={handleExportPng}
      />

      <GuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
      />
    </div>
  );
}

export default App;
