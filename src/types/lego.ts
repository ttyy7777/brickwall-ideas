export type Language = 'zh' | 'en';

export type ThemeId =
  | 'medieval'
  | 'vintage'
  | 'scifi'
  | 'izakaya'
  | 'desert'
  | 'macaron'
  | 'western'
  | 'mayan'
  | 'modular';

export type WallSlot = 'A' | 'B' | 'C' | 'D';

export type OpeningMode =
  | 'none'
  | 'single_window'
  | 'double_window'
  | 'single_door'
  | 'door_and_window';

export type OpeningAlign = 'left' | 'center' | 'right';

export type DoorWidth = 2 | 4;

export type WindowPreset = '2x3' | '4x3' | '4x4';

export type PartCategory =
  | 'brick'
  | 'plate'
  | 'texture_brick'
  | 'snot'
  | 'relief';

export type TextureStyle =
  | 'plain'
  | 'masonry'
  | 'round_brick'
  | 'fluted'
  | 'log'
  | 'snot_single'
  | 'snot_headlight'
  | 'snot_double'
  | 'ingot'
  | 'tile'
  | 'jumper'
  | 'grille'
  | 'slope'
  | 'round_tile'
  | 'round_plate'
  | 'flower_plate'
  | 'window_frame'
  | 'window_glass'
  | 'arch'
  | 'curved_slope'
  | 'inverted_corbel'
  | 'awning_slope'
  | 'half_circle_tile'
  | 'rounded_plate'
  | 'open_round_stud'
  | 'inverted_slope';

export interface LDrawColor {
  code: number;
  bricklinkId: number;
  hex: string;
  edgeHex: string;
  isTransparent?: boolean;
  opacity?: number;
  nameZh: string;
  nameEn: string;
}

export interface LDrawPartMeta {
  id: string;
  partNum: string;
  bricklinkId: string;
  widthStuds: number;
  heightPlates: number;
  category: PartCategory;
  texture: TextureStyle;
  isSnot?: boolean;
  snotStuds?: number;
  snotZOffset?: -18 | -14;
  nameZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
}

export interface WallConfig {
  themeId: ThemeId;
  wallSlot?: WallSlot;
  width: number; // 6..24 studs
  height: number; // 5..16 bricks
  seed: number;
  primaryColor: number;
  accentColor: number;
  openingMode: OpeningMode;
  openingAlign: OpeningAlign;
  doorWidth: DoorWidth;
  doorHeight: number; // default 6, clamped to height - 1
  windowPreset: WindowPreset;
  windowSillBricks: number; // 1..3, default 2
}

export interface OpeningRect {
  id: string;
  kind: 'door' | 'window';
  colStart: number; // inclusive, 0-based
  colEnd: number; // exclusive
  brickStart: number; // inclusive, 0-based from bottom
  brickEnd: number; // exclusive
  widthStuds: number;
  heightBricks: number;
}

export type Matrix3x3 = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface LDrawPlacement {
  x: number;
  y: number;
  z: number;
  matrix: Matrix3x3;
}

export interface PlacedBrick {
  uid: string;
  partId: string;
  colorCode: number;
  layer: 'base' | 'relief';
  /** For relief layer: 1 = first layer (z=-14/-18), 2 = stacked (z=-26), 3 = heavy buttress/flower (z=-34) */
  reliefDepth?: 1 | 2 | 3;
  /** True when glass pane (60601.dat) sits intentionally nested inside its host window frame (60592.dat) */
  isGlassInsert?: boolean;
  col: number;
  widthStuds: number;
  plateBottom: number; // 0-based plate layer from bottom
  heightPlates: number; // 1, 3, or 6 (for 1x2x2 window frame/glass)
  isLintel?: boolean;
  hostSnotType?: '87087.dat' | '4070.dat' | '11211.dat';
  ldraw: LDrawPlacement;
}

export interface ValidationChecks {
  noNaN: boolean;
  withinBounds: boolean;
  noOverlap: boolean;
  noVoidIntrusion: boolean;
  lintelsIntact: boolean;
  snotAnchored: boolean;
}

export interface ValidationResult {
  valid: boolean;
  checks: ValidationChecks;
  errors: string[];
}

export interface BomEntry {
  partId: string;
  colorCode: number;
  count: number;
  layer: 'base' | 'relief' | 'mixed';
}

export interface WallStats {
  totalParts: number;
  baseParts: number;
  reliefParts: number;
  uniqueLots: number;
  snotCount: number;
  plateStackCount: number;
}

export interface GeneratedWall {
  config: WallConfig;
  openings: OpeningRect[];
  openingWarningKey?: string;
  bricks: PlacedBrick[];
  bom: BomEntry[];
  stats: WallStats;
  validation: ValidationResult;
}
