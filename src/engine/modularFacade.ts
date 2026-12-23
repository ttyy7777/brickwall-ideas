import {
  BomEntry,
  GeneratedWall,
  Matrix3x3,
  OpeningRect,
  PlacedBrick,
  WallConfig,
} from '../types/lego';
import { createPrng, hashMix } from './prng';
import { planOpenings } from './openings';
import { validateWall } from './validator';

const IDENTITY_MATRIX: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const RELIEF_MATRIX: Matrix3x3 = [1, 0, 0, 0, 0, -1, 0, 1, 0];

const BRICK_PART_BY_WIDTH: Record<number, string> = {
  1: '3005.dat',
  2: '3004.dat',
  3: '3622.dat',
  4: '3010.dat',
};

interface BuiltInWindowSpec {
  /** 2-stud glass opening left column */
  winCol: number;
  /** Row directly under the window (protruding sill + flower box) */
  sillRow: number;
  /** Bottom row of the 2-brick-tall window (occupies winRowBottom and winRowBottom+1) */
  winRowBottom: number;
  /** Row directly above the window (arch / awning / pediment) */
  headerRow: number;
}

type ModularArchetype = 'parisian_arch' | 'jazz_stained' | 'boutique_awning';

function computeBaseX(col: number, widthStuds: number): number {
  return (col + (widthStuds - 1) / 2) * 20;
}

function computeBaseY(plateBottom: number, heightPlates: number): number {
  return -(plateBottom + heightPlates) * 8;
}

function buildBom(bricks: PlacedBrick[]): BomEntry[] {
  const map = new Map<string, BomEntry>();
  for (const b of bricks) {
    const key = `${b.partId}::${b.colorCode}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      if (existing.layer !== b.layer) existing.layer = 'mixed';
    } else {
      map.set(key, {
        partId: b.partId,
        colorCode: b.colorCode,
        count: 1,
        layer: b.layer,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    if (a.partId !== b.partId) return a.partId.localeCompare(b.partId);
    return a.colorCode - b.colorCode;
  });
}

/**
 * Determine clean horizontal 2-stud window core columns inside available solid spans.
 * Each window bay spans [winCol - 1, winCol + 3) = 4 studs (1 surround + 2 window + 1 surround).
 */
function planModularWindowCols(
  W: number,
  doorOpenings: OpeningRect[],
  plannedWindowOpenings: OpeningRect[],
  mode: WallConfig['openingMode']
): number[] {
  // Check if a 4-stud bay [winCol - 1, winCol + 3) is clear of doors and strictly inside [0, W)
  const bayFits = (winCol: number) => {
    const bayStart = winCol - 1;
    const bayEnd = winCol + 3;
    if (bayStart < 0 || bayEnd > W) return false;
    for (const d of doorOpenings) {
      if (bayStart < d.colEnd && bayEnd > d.colStart) return false;
    }
    return true;
  };

  // If user explicitly picked a window mode, honor those planned window positions as ornate built-in windows!
  if (
    plannedWindowOpenings.length > 0 &&
    (mode === 'single_window' || mode === 'double_window' || mode === 'door_and_window')
  ) {
    const cols: number[] = [];
    for (const op of plannedWindowOpenings) {
      const centerWinCol = op.colStart + Math.floor((op.widthStuds - 2) / 2);
      if (bayFits(centerWinCol)) {
        cols.push(centerWinCol);
      }
    }
    if (cols.length > 0) return cols;
  }

  // Otherwise auto-populate grand symmetrical modular windows across solid facade spans
  const cols: number[] = [];
  if (doorOpenings.length === 0) {
    if (W >= 18) {
      // 3 evenly spaced grand windows
      const gap = Math.floor((W - 12) / 4);
      const c1 = Math.max(1, gap) + 1;
      const c2 = Math.floor(W / 2) - 1;
      const c3 = W - Math.max(1, gap) - 3;
      for (const c of [c1, c2, c3]) {
        if (bayFits(c) && cols.every((prev) => Math.abs(prev - c) >= 4)) {
          cols.push(c);
        }
      }
    } else if (W >= 11) {
      // 2 paired modular windows (e.g. W=12 -> winCols 2 and 8 => bays [1..4] & [7..10], exact Fig. 1!)
      const sideMargin = W >= 14 ? 2 : 1;
      const c1 = sideMargin + 1;
      const c2 = W - sideMargin - 3;
      if (bayFits(c1) && bayFits(c2) && c2 - c1 >= 4) {
        cols.push(c1, c2);
      } else {
        const mid = Math.floor((W - 2) / 2);
        if (bayFits(mid)) cols.push(mid);
      }
    } else {
      // 1 centered ornate window
      const mid = Math.floor((W - 2) / 2);
      if (bayFits(mid)) cols.push(mid);
    }
    return cols;
  }

  // Door present: place an ornate window in any remaining solid span >= 4 studs wide
  const blocked = Array(W).fill(false);
  for (const d of doorOpenings) {
    for (let c = d.colStart; c < d.colEnd; c++) blocked[c] = true;
  }
  let cur = 0;
  while (cur < W) {
    if (blocked[cur]) {
      cur++;
      continue;
    }
    const start = cur;
    while (cur < W && !blocked[cur]) cur++;
    const spanLen = cur - start;
    if (spanLen >= 4) {
      const winCol = start + Math.floor((spanLen - 2) / 2);
      if (bayFits(winCol)) cols.push(winCol);
    }
  }
  return cols;
}

/**
 * Generate a complete, multi-layer LEGO Creator Modular Facade with built-in ornate windows,
 * classical arches / stained-glass pediments / fabric awnings, flower boxes, and sculpted roof cornice.
 */
export function generateModularFacadeWall(config: WallConfig): GeneratedWall {
  const { width: W, height: H, seed, primaryColor, accentColor } = config;
  const rand = createPrng(hashMix(seed, W * 197 + H * 53 + 777));

  const archetypes: ModularArchetype[] = ['parisian_arch', 'jazz_stained', 'boutique_awning'];
  const archetype = archetypes[Math.abs(seed) % archetypes.length];

  const { openings: rawOpenings, warningKey } = planOpenings(config);
  // Keep door openings as hollow VOIDs; turn window slots into built-in ornate modular windows!
  const doorOpenings = rawOpenings.filter((o) => o.kind === 'door');
  const plannedWindows = rawOpenings.filter((o) => o.kind === 'window');

  const winCols = planModularWindowCols(W, doorOpenings, plannedWindows, config.openingMode);

  // Determine vertical tiers (1 story for H <= 10, 2 stacked stories for H >= 11!)
  const builtInWindows: BuiltInWindowSpec[] = [];
  const corniceRow = H - 1;
  const beltRow = H >= 11 ? 5 : -1;

  if (H >= 11) {
    // 2-story modular facade (like Fig. 3 Jazz Club / Fig. 5 Detective's Office)
    for (const winCol of winCols) {
      builtInWindows.push({ winCol, sillRow: 1, winRowBottom: 2, headerRow: 4 });
      builtInWindows.push({ winCol, sillRow: 6, winRowBottom: 7, headerRow: 9 });
    }
  } else {
    const sillRow = H >= 7 ? 2 : H === 6 ? 1 : 0;
    const winRowBottom = sillRow + 1;
    const headerRow = sillRow + 3;
    if (headerRow < corniceRow || (H === 5 && headerRow === 3)) {
      for (const winCol of winCols) {
        builtInWindows.push({ winCol, sillRow, winRowBottom, headerRow });
      }
    }
  }

  // Filter out any upper/lower window overlapping a door void
  const safeWindows = builtInWindows.filter((w) => {
    const bayStart = w.winCol - 1;
    const bayEnd = w.winCol + 3;
    return !doorOpenings.some(
      (d) =>
        bayStart < d.colEnd &&
        bayEnd > d.colStart &&
        w.sillRow < d.brickEnd &&
        w.headerRow + 1 > d.brickStart
    );
  });

  // Track occupied base cells (brick-row level) and SNOT cells
  const baseCellUsed: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
  const voidGrid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
  const lintelGrid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));

  for (const d of doorOpenings) {
    for (let r = d.brickStart; r < d.brickEnd; r++) {
      for (let c = d.colStart; c < d.colEnd; c++) {
        voidGrid[r][c] = true;
        baseCellUsed[r][c] = true;
      }
    }
    if (d.brickEnd < H) {
      for (let c = d.colStart; c < d.colEnd; c++) {
        lintelGrid[d.brickEnd][c] = true;
      }
    }
  }

  const bricks: PlacedBrick[] = [];
  const reliefUsed: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
  let uidCounter = 1;
  let snotCount = 0;

  const pushBase = (
    partId: string,
    colorCode: number,
    col: number,
    widthStuds: number,
    brickRowBottom: number,
    heightBricks: number,
    opts?: { isLintel?: boolean; isGlassInsert?: boolean }
  ) => {
    const plateBottom = brickRowBottom * 3;
    const heightPlates = heightBricks * 3;
    bricks.push({
      uid: `m-${uidCounter++}`,
      partId,
      colorCode,
      layer: 'base',
      isGlassInsert: opts?.isGlassInsert,
      col,
      widthStuds,
      plateBottom,
      heightPlates,
      isLintel: opts?.isLintel,
      ldraw: {
        x: computeBaseX(col, widthStuds),
        y: computeBaseY(plateBottom, heightPlates),
        z: 0,
        matrix: IDENTITY_MATRIX,
      },
    });
    if (!opts?.isGlassInsert) {
      for (let r = brickRowBottom; r < brickRowBottom + heightBricks; r++) {
        for (let c = col; c < col + widthStuds; c++) {
          if (r >= 0 && r < H && c >= 0 && c < W) {
            baseCellUsed[r][c] = true;
          }
        }
      }
    }
  };

  const pushSnotWithStack = (
    col: number,
    brickRow: number,
    widthStuds: 1 | 2,
    baseColor: number,
    stack: Array<{ partId: string; colorCode: number }>,
    subReliefAtCol?: Array<{ offset: 0 | 1; depth: 2 | 3; partId: string; colorCode: number }>
  ) => {
    if (brickRow < 0 || brickRow >= H || col < 0 || col + widthStuds > W) return;
    for (let c = col; c < col + widthStuds; c++) {
      if (baseCellUsed[brickRow][c] || voidGrid[brickRow][c] || reliefUsed[brickRow][c]) return;
    }

    const hostPart: '87087.dat' | '11211.dat' = widthStuds === 2 ? '11211.dat' : '87087.dat';
    pushBase(hostPart, baseColor, col, widthStuds, brickRow, 1);
    snotCount++;

    const reliefY = -(brickRow + 1) * 24 + 12;
    for (let d = 0; d < stack.length; d++) {
      const item = stack[d];
      bricks.push({
        uid: `mr-${uidCounter++}`,
        partId: item.partId,
        colorCode: item.colorCode,
        layer: 'relief',
        reliefDepth: (d + 1) as 1 | 2 | 3,
        col,
        widthStuds,
        plateBottom: brickRow * 3,
        heightPlates: 3,
        hostSnotType: hostPart,
        ldraw: {
          x: computeBaseX(col, widthStuds),
          y: reliefY,
          z: -18 - d * 8,
          matrix: RELIEF_MATRIX,
        },
      });
    }

    // Optional 1-stud outer accents (e.g. twin blooming flowers on a 2-stud window box!)
    if (subReliefAtCol) {
      for (const sub of subReliefAtCol) {
        const subCol = col + sub.offset;
        bricks.push({
          uid: `mr-${uidCounter++}`,
          partId: sub.partId,
          colorCode: sub.colorCode,
          layer: 'relief',
          reliefDepth: sub.depth,
          col: subCol,
          widthStuds: 1,
          plateBottom: brickRow * 3,
          heightPlates: 3,
          hostSnotType: hostPart,
          ldraw: {
            x: computeBaseX(subCol, 1),
            y: reliefY,
            z: -18 - (sub.depth - 1) * 8,
            matrix: RELIEF_MATRIX,
          },
        });
      }
    }

    for (let c = col; c < col + widthStuds; c++) {
      reliefUsed[brickRow][c] = true;
    }
  };

  // Palette roles driven by user's primary & accent colors
  const trimColor = archetype === 'jazz_stained' ? 15 : accentColor; // White for Jazz Club, Tan/Accent for Parisian & Boutique
  const corniceColor = archetype === 'boutique_awning' ? 72 : archetype === 'jazz_stained' ? 15 : 72;
  const awningColor = primaryColor === 320 ? 288 : 320; // Contrasting Dark Red or Dark Green boutique awning

  // =========================================================================
  // STEP 1: Build every Built-In Ornate Multi-Layer Modular Window Assembly!
  // =========================================================================
  for (const w of safeWindows) {
    const { winCol, sillRow, winRowBottom, headerRow } = w;
    const winRowTop = winRowBottom + 1;
    const leftJamb = winCol - 1;
    const rightJamb = winCol + 2;

    // 1A. Window Core (2 studs wide × 2 bricks tall)
    if (archetype === 'jazz_stained') {
      // Iconic Jazz Club colorful stained-glass panes (Fig. 3: Trans-Yellow, Trans-Dark Pink, Trans-Light Blue)
      pushBase('3005.dat', 43, winCol, 1, winRowBottom, 1);
      pushBase('3005.dat', 37, winCol + 1, 1, winRowBottom, 1);
      pushBase('3005.dat', 46, winCol, 1, winRowTop, 1);
      pushBase('3005.dat', 43, winCol + 1, 1, winRowTop, 1);
    } else {
      // Authentic LEGO 1x2x2 Window Frame (60592.dat) + Trans-Clear Glass Insert (60601.dat)
      const frameColor = archetype === 'parisian_arch' && trimColor === 19 ? 15 : 15;
      pushBase('60592.dat', frameColor, winCol, 2, winRowBottom, 2);
      pushBase('60601.dat', 47, winCol, 2, winRowBottom, 2, { isGlassInsert: true });
    }

    // 1B. Flanking Multi-Layer Window Jambs & Scroll Volutes (leftJamb & rightJamb)
    if (archetype === 'parisian_arch') {
      // Lower jamb: protruding stone pilaster (z=-18)
      pushSnotWithStack(leftJamb, winRowBottom, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(rightJamb, winRowBottom, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
      // Upper jamb: Iconic Parisian scroll volute eyelets (Fig. 2: 3024 -> 85861 open round stud at z=-26!)
      pushSnotWithStack(leftJamb, winRowTop, 1, primaryColor, [
        { partId: '3024.dat', colorCode: trimColor },
        { partId: '85861.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(rightJamb, winRowTop, 1, primaryColor, [
        { partId: '3024.dat', colorCode: trimColor },
        { partId: '85861.dat', colorCode: trimColor },
      ]);
    } else if (archetype === 'jazz_stained') {
      // Crisp protruding white window frame pilasters
      pushSnotWithStack(leftJamb, winRowBottom, 1, trimColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(rightJamb, winRowBottom, 1, trimColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(leftJamb, winRowTop, 1, trimColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(rightJamb, winRowTop, 1, trimColor, [
        { partId: '3070b.dat', colorCode: trimColor },
      ]);
    } else {
      // Boutique Awning (Fig. 4): protruding ingot cladding right beside the crisp white window!
      pushSnotWithStack(leftJamb, winRowBottom, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: primaryColor },
      ]);
      pushSnotWithStack(rightJamb, winRowBottom, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: primaryColor },
      ]);
      pushSnotWithStack(leftJamb, winRowTop, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: primaryColor },
      ]);
      pushSnotWithStack(rightJamb, winRowTop, 1, primaryColor, [
        { partId: '3070b.dat', colorCode: primaryColor },
      ]);
    }

    // 1C. Window Header (Arch / Pediment / Multi-Layer Sloped Fabric Awning)
    if (headerRow < corniceRow) {
      if (archetype === 'parisian_arch') {
        // Authentic 1x4 Classical Brick Arch (3659.dat) spanning the entire 4-stud window bay!
        pushBase('3659.dat', trimColor, leftJamb, 4, headerRow, 1, { isLintel: true });
      } else if (archetype === 'jazz_stained') {
        // White protruding pediment + twin half-circle medallion crown (Fig. 3: z=-18 -> z=-26!)
        pushSnotWithStack(
          winCol,
          headerRow,
          2,
          trimColor,
          [{ partId: '3023.dat', colorCode: trimColor }],
          [
            { offset: 0, depth: 2, partId: '24246.dat', colorCode: trimColor },
            { offset: 1, depth: 2, partId: '24246.dat', colorCode: trimColor },
          ]
        );
        pushSnotWithStack(leftJamb, headerRow, 1, trimColor, [
          { partId: '3070b.dat', colorCode: trimColor },
        ]);
        pushSnotWithStack(rightJamb, headerRow, 1, trimColor, [
          { partId: '3070b.dat', colorCode: trimColor },
        ]);
      } else {
        // Boutique Shop Protruding Sloped Fabric Awning (Fig. 4: 3023 plate z=-18 -> 85984 awning z=-26!)
        pushSnotWithStack(winCol, headerRow, 2, awningColor, [
          { partId: '3023.dat', colorCode: awningColor },
          { partId: '85984.dat', colorCode: awningColor },
        ]);
      }
    }

    // 1D. Protruding Multi-Layer Window Sill & Blooming Flower Box (sillRow)
    const flowerColor = rand() < 0.45 ? 29 : rand() < 0.78 ? 14 : 4; // Bright Pink / Yellow / Red blossom
    if (archetype === 'parisian_arch') {
      // 3-layer protruding Parisian flower box (Fig. 2: 35480 rounded sill z=-18 -> 3023 box z=-26 -> flowers z=-34!)
      pushSnotWithStack(
        winCol,
        sillRow,
        2,
        trimColor,
        [
          { partId: '35480.dat', colorCode: trimColor },
          { partId: '3023.dat', colorCode: trimColor },
        ],
        [
          { offset: 0, depth: 3, partId: '24866.dat', colorCode: 10 }, // Bright Green foliage
          { offset: 1, depth: 3, partId: '4073.dat', colorCode: flowerColor }, // Blooming flower
        ]
      );
      // Flanking curved sill endcaps
      pushSnotWithStack(leftJamb, sillRow, 1, primaryColor, [
        { partId: '24246.dat', colorCode: trimColor },
      ]);
      pushSnotWithStack(rightJamb, sillRow, 1, primaryColor, [
        { partId: '24246.dat', colorCode: trimColor },
      ]);
    } else if (archetype === 'jazz_stained') {
      // Rounded white sill (35480.dat z=-18) topped with green leaf & flower (z=-26)
      pushSnotWithStack(
        winCol,
        sillRow,
        2,
        primaryColor,
        [{ partId: '35480.dat', colorCode: trimColor }],
        [
          { offset: 0, depth: 2, partId: '24866.dat', colorCode: 10 },
          { offset: 1, depth: 2, partId: '4073.dat', colorCode: flowerColor },
        ]
      );
    } else {
      // Boutique curved stone sill (11477.dat z=-18) flanked by stone jumper bosses (15573.dat)
      pushSnotWithStack(winCol, sillRow, 2, 72, [
        { partId: '11477.dat', colorCode: 72 },
      ]);
      pushSnotWithStack(leftJamb, sillRow, 1, 71, [
        { partId: '85861.dat', colorCode: 71 },
      ]);
      pushSnotWithStack(rightJamb, sillRow, 1, 71, [
        { partId: '85861.dat', colorCode: 71 },
      ]);
    }

    // 1E. Under-Sill Sculpted Inverted Corbel Bracket (sillRow - 1, if clear & above floor)
    if (sillRow >= 1 && sillRow - 1 !== beltRow) {
      pushSnotWithStack(winCol, sillRow - 1, 2, primaryColor, [
        { partId: '24201.dat', colorCode: archetype === 'boutique_awning' ? 71 : trimColor },
      ]);
    }
  }

  // =========================================================================
  // STEP 2: Heavy Sculpted Multi-Layer Roof Cornice (Top Row = H - 1, Fig. 5!)
  // =========================================================================
  {
    let c = 0;
    while (c < W) {
      if (baseCellUsed[corniceRow][c]) {
        c++;
        continue;
      }
      if (c + 1 < W && !baseCellUsed[corniceRow][c + 1]) {
        // 2-layer overhanging cantilevered cornice corbels (z=-18 plate -> z=-26 inverted slope/corbel!)
        const corniceProfile =
          archetype === 'boutique_awning'
            ? '3665.dat'
            : archetype === 'parisian_arch'
              ? '24201.dat'
              : '11477.dat';
        pushSnotWithStack(c, corniceRow, 2, corniceColor, [
          { partId: '3023.dat', colorCode: corniceColor },
          { partId: corniceProfile, colorCode: corniceColor },
        ]);
        c += 2;
      } else {
        pushSnotWithStack(c, corniceRow, 1, corniceColor, [
          { partId: '3024.dat', colorCode: corniceColor },
          { partId: '24246.dat', colorCode: corniceColor },
        ]);
        c += 1;
      }
    }
  }

  // =========================================================================
  // STEP 3: Fill Remaining Facade Masonry, Belt Courses, Corner Quoins & Door Lintels
  // =========================================================================
  for (let brickRow = 0; brickRow < H; brickRow++) {
    const isPlinth = brickRow === 0;
    const isBelt = brickRow === beltRow;

    let col = 0;
    while (col < W) {
      if (baseCellUsed[brickRow][col] || voidGrid[brickRow][col]) {
        col++;
        continue;
      }

      // Measure contiguous unfilled horizontal span
      const start = col;
      while (col < W && !baseCellUsed[brickRow][col] && !voidGrid[brickRow][col]) {
        col++;
      }
      const end = col;

      // Handle door lintels with solid continuous bricks first
      const hasLintel = Array.from({ length: end - start }, (_, i) => lintelGrid[brickRow][start + i]).some(
        Boolean
      );

      let cursor = start;
      while (cursor < end) {
        const rem = end - cursor;
        const isEdge = cursor === 0 || cursor === W - 1;

        if (hasLintel) {
          const w = rem >= 4 ? 4 : rem >= 3 ? 3 : rem >= 2 ? 2 : 1;
          pushBase(BRICK_PART_BY_WIDTH[w], trimColor, cursor, w, brickRow, 1, { isLintel: true });
          cursor += w;
          continue;
        }

        // Floor dividing belt course on 2-story facades (protruding stone molding!)
        if (isBelt) {
          if (rem >= 2) {
            pushSnotWithStack(cursor, brickRow, 2, 71, [
              { partId: '15573.dat', colorCode: 71 },
            ]);
            cursor += 2;
          } else {
            pushSnotWithStack(cursor, brickRow, 1, 71, [
              { partId: '3070b.dat', colorCode: 71 },
            ]);
            cursor += 1;
          }
          continue;
        }

        // Ground plinth stone molding (row 0)
        if (isPlinth) {
          if (rem >= 2 && rand() < 0.55) {
            pushSnotWithStack(cursor, brickRow, 2, 71, [
              { partId: rand() < 0.6 ? '15573.dat' : '99563.dat', colorCode: 71 },
            ]);
            cursor += 2;
          } else {
            const w = rem >= 4 ? 4 : rem >= 2 ? 2 : 1;
            pushBase(
              w === 2 ? '98283.dat' : BRICK_PART_BY_WIDTH[w],
              rand() < 0.75 ? 71 : 72,
              cursor,
              w,
              brickRow,
              1
            );
            cursor += w;
          }
          continue;
        }

        // Alternating protruding corner stone quoins on outer edges (Fig. 3 Jazz Club!)
        if (isEdge && brickRow % 2 === 1 && !reliefUsed[brickRow][cursor]) {
          const quoinColor =
            archetype === 'jazz_stained' ? 84 : trimColor;
          pushSnotWithStack(cursor, brickRow, 1, primaryColor, [
            { partId: '3070b.dat', colorCode: quoinColor },
          ]);
          cursor += 1;
          continue;
        }

        // Boutique ingot cladding or rich 98283 European masonry between windows (Fig. 1 & Fig. 4!)
        if (rem >= 2) {
          if (archetype === 'boutique_awning' && rand() < 0.65) {
            pushSnotWithStack(cursor, brickRow, 2, primaryColor, [
              { partId: '99563.dat', colorCode: primaryColor },
            ]);
            cursor += 2;
          } else {
            const w = rem >= 4 && rand() < 0.25 ? 4 : 2;
            const partId = w === 2 ? '98283.dat' : '3010.dat';
            pushBase(partId, primaryColor, cursor, w, brickRow, 1);
            cursor += w;
          }
          continue;
        }

        // 1-stud masonry filler
        pushBase('3005.dat', primaryColor, cursor, 1, brickRow, 1);
        cursor += 1;
      }
    }
  }

  const bom = buildBom(bricks);
  const baseParts = bricks.filter((b) => b.layer === 'base').length;
  const reliefParts = bricks.length - baseParts;

  const partialWall: Omit<GeneratedWall, 'validation'> = {
    config,
    openings: doorOpenings,
    openingWarningKey: warningKey,
    bricks,
    bom,
    stats: {
      totalParts: bricks.length,
      baseParts,
      reliefParts,
      uniqueLots: bom.length,
      snotCount,
      plateStackCount: 0,
    },
  };

  const validation = validateWall(partialWall);

  return {
    ...partialWall,
    validation,
  };
}
