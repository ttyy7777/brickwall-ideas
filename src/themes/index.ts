import { OpeningRect, ThemeId } from '../types/lego';
import { medievalCastleTheme } from './medievalCastle';
import { vintageBrickTheme } from './vintageBrick';
import { scifiBulkheadTheme } from './scifiBulkhead';
import { japaneseIzakayaTheme } from './japaneseIzakaya';
import { desertAdobeTheme } from './desertAdobe';
import { macaronStreetTheme } from './macaronStreet';
import { westernSaloonTheme } from './westernSaloon';
import { mayanRuinsTheme } from './mayanRuins';
import { modularClassicTheme } from './modularClassic';

export interface ThemeColorContext {
  col: number;
  brickRow: number; // 0 = bottom, height-1 = top
  width: number;
  height: number;
  primaryColor: number;
  accentColor: number;
  isLintel: boolean;
  isJamb: boolean;
  isPlinth: boolean;
  isTopRow: boolean;
  isPillar: boolean;
  rand: () => number;
}

export interface ReliefChoiceContext extends ThemeColorContext {
  spanWidth: 1 | 2 | 4;
  hostSnotType: '87087.dat' | '4070.dat' | '11211.dat';
}

export interface ReliefChoice {
  partId: string;
  colorCode: number;
}

export interface ThemeConfig {
  id: ThemeId;
  slug: string;
  defaultPrimaryColor: number;
  defaultAccentColor: number;
  palette: number[];
  /** Authentic LDraw parts enabled for this architectural style */
  parts: string[];
  plinthRows: number;
  /** Optional dynamic plinth / wainscoting row count based on wall height */
  getPlinthRows?: (height: number) => number;
  /** Optional deterministic vertical pillar column indices (e.g. Japanese timber posts / Western framing) */
  getFixedPillarCols?: (width: number, openings: OpeningRect[]) => number[];
  hasCorniceTop: boolean;
  plateStackChance: number;
  snotChance: number;
  headlightChance: number;
  doubleSnotChance: number;
  allowFourStudBeam?: boolean;
  /** Choose structural brick color */
  pickBaseColor: (ctx: ThemeColorContext) => number;
  /** Choose 3 colors for a 3-plate stack (bottom, middle, top) */
  pickPlateStackColors: (ctx: ThemeColorContext) => [number, number, number];
  /** Optionally choose a textured brick (from theme.parts) for a given width (1 or 2) */
  pickTexturedBrick: (ctx: ThemeColorContext, spanWidth: 1 | 2) => string | null;
  /** Choose a single 2.5D relief part + color mounted on SNOT stud(s), or null */
  pickRelief: (ctx: ReliefChoiceContext) => ReliefChoice | null;
  /**
   * Optional multi-layer relief stack (e.g. Mayan multi-depth stepped stone buttresses).
   * Non-final layers MUST be studded plates (3024 / 3023 / 3710) so outer layers snap physically.
   */
  pickReliefStack?: (ctx: ReliefChoiceContext) => ReliefChoice[] | null;
}

export const THEMES: ThemeConfig[] = [
  medievalCastleTheme,
  vintageBrickTheme,
  scifiBulkheadTheme,
  japaneseIzakayaTheme,
  desertAdobeTheme,
  macaronStreetTheme,
  westernSaloonTheme,
  mayanRuinsTheme,
  modularClassicTheme,
];

export const THEME_MAP: Record<ThemeId, ThemeConfig> = {
  medieval: medievalCastleTheme,
  vintage: vintageBrickTheme,
  scifi: scifiBulkheadTheme,
  izakaya: japaneseIzakayaTheme,
  desert: desertAdobeTheme,
  macaron: macaronStreetTheme,
  western: westernSaloonTheme,
  mayan: mayanRuinsTheme,
  modular: modularClassicTheme,
};

export function getTheme(id: ThemeId): ThemeConfig {
  return THEME_MAP[id];
}
