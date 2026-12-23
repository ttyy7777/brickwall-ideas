import {
  BomEntry,
  GeneratedWall,
  Matrix3x3,
  OpeningRect,
  PlacedBrick,
  WallConfig,
} from '../types/lego';
import { getTheme, ThemeConfig } from '../themes';
import { createPrng, hashMix } from './prng';
import { planOpenings } from './openings';
import { validateWall } from './validator';
import { generateModularFacadeWall } from './modularFacade';

const IDENTITY_MATRIX: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const RELIEF_MATRIX: Matrix3x3 = [1, 0, 0, 0, 0, -1, 0, 1, 0];

const BRICK_PART_BY_WIDTH: Record<number, string> = {
  1: '3005.dat',
  2: '3004.dat',
  3: '3622.dat',
  4: '3010.dat',
};

const PLATE_PART_BY_WIDTH: Record<number, string> = {
  1: '3024.dat',
  2: '3023.dat',
  3: '3623.dat',
  4: '3710.dat',
};

interface SnotAnchor {
  col: number;
  brickRow: number;
  partId: '87087.dat' | '4070.dat' | '11211.dat';
  zOffset: -18 | -14;
  groupId: number;
  isPillar: boolean;
}

function getAllowedWidths(theme: ThemeConfig, isPlate: boolean): number[] {
  const partMap = isPlate ? PLATE_PART_BY_WIDTH : BRICK_PART_BY_WIDTH;
  const widths: number[] = [];
  for (const w of [4, 3, 2, 1]) {
    if (theme.parts.includes(partMap[w])) {
      widths.push(w);
    }
  }
  return widths;
}

function computeBaseX(col: number, widthStuds: number): number {
  return (col + (widthStuds - 1) / 2) * 20;
}

function computeBaseY(plateBottom: number, heightPlates: number): number {
  return -(plateBottom + heightPlates) * 8;
}

/**
 * Partition a contiguous horizontal run [start, end) into brick/plate widths
 * while enforcing running-bond staggering and respecting the theme's allowed part widths.
 */
function partitionRun(
  start: number,
  end: number,
  brickRow: number,
  allowedWidths: number[],
  preferLong: boolean,
  rand: () => number
): Array<{ col: number; width: number }> {
  const segments: Array<{ col: number; width: number }> = [];
  let cursor = start;
  const has3 = allowedWidths.includes(3);
  const has4 = allowedWidths.includes(4);

  // Stagger odd rows so seams don't stack vertically
  if (brickRow % 2 === 1 && end - cursor >= 2) {
    const rem = end - cursor;
    let firstW = 1;
    if (has3 && rem >= 4 && rand() < 0.45) {
      firstW = 3;
    } else if (rem === 2) {
      firstW = 2;
    } else {
      firstW = 1;
    }
    segments.push({ col: cursor, width: firstW });
    cursor += firstW;
  }

  while (cursor < end) {
    const rem = end - cursor;
    const candidates = allowedWidths.filter((w) => w <= rem);
    let chosen = candidates[candidates.length - 1] ?? 1;

    if (preferLong) {
      if (has4 && rem >= 4) {
        chosen = 4;
      } else if (has3 && rem >= 3) {
        chosen = 3;
      } else if (rem >= 2) {
        chosen = 2;
      } else {
        chosen = 1;
      }
    } else {
      const r = rand();
      if (rem >= 4 && has4 && r < 0.28) {
        chosen = 4;
      } else if (rem >= 3 && has3 && r < 0.48) {
        chosen = 3;
      } else if (rem >= 2 && r < 0.84) {
        chosen = 2;
      } else if (rem >= 2 && r < 0.92 && has4 && rem >= 4) {
        chosen = 4;
      } else {
        chosen = 1;
      }
    }

    if (rem === 4 && chosen === 3 && !preferLong) {
      chosen = 2;
    }

    segments.push({ col: cursor, width: chosen });
    cursor += chosen;
  }

  return segments;
}

function buildBom(bricks: PlacedBrick[]): BomEntry[] {
  const map = new Map<string, BomEntry>();
  for (const b of bricks) {
    const key = `${b.partId}::${b.colorCode}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      if (existing.layer !== b.layer) {
        existing.layer = 'mixed';
      }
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

export function generateWall(config: WallConfig): GeneratedWall {
  if (config.themeId === 'modular') {
    return generateModularFacadeWall(config);
  }
  const theme = getTheme(config.themeId);
  const { width: W, height: H, seed, primaryColor, accentColor } = config;
  const rand = createPrng(hashMix(seed, W * 131 + H * 37 + config.themeId.charCodeAt(0)));

  const { openings, warningKey } = planOpenings(config);

  const plinthRows = theme.getPlinthRows ? theme.getPlinthRows(H) : theme.plinthRows;
  const fixedPillarSet = new Set<number>(
    theme.getFixedPillarCols ? theme.getFixedPillarCols(W, openings) : []
  );

  // 1. Mark VOID cells and lintel/jamb cells
  const voidGrid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
  const lintelGrid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
  const jambGrid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));

  for (const op of openings) {
    for (let r = op.brickStart; r < op.brickEnd; r++) {
      for (let c = op.colStart; c < op.colEnd; c++) {
        voidGrid[r][c] = true;
      }
      if (op.colStart - 1 >= 0) jambGrid[r][op.colStart - 1] = true;
      if (op.colEnd < W) jambGrid[r][op.colEnd] = true;
    }
    if (op.brickEnd < H) {
      for (let c = op.colStart; c < op.colEnd; c++) {
        lintelGrid[op.brickEnd][c] = true;
      }
    }
  }

  const allowedBrickWidths = getAllowedWidths(theme, false);
  const allowedPlateWidths = getAllowedWidths(theme, true);

  const bricks: PlacedBrick[] = [];
  const snotGrid: (SnotAnchor | null)[][] = Array.from({ length: H }, () => Array(W).fill(null));

  let uidCounter = 1;
  let snotGroupCounter = 1;
  let snotCount = 0;
  let plateStackCount = 0;

  const pushBaseBrick = (
    partId: string,
    colorCode: number,
    col: number,
    widthStuds: number,
    plateBottom: number,
    heightPlates: number,
    isLintel = false
  ) => {
    bricks.push({
      uid: `b-${uidCounter++}`,
      partId,
      colorCode,
      layer: 'base',
      col,
      widthStuds,
      plateBottom,
      heightPlates,
      isLintel,
      ldraw: {
        x: computeBaseX(col, widthStuds),
        y: computeBaseY(plateBottom, heightPlates),
        z: 0,
        matrix: IDENTITY_MATRIX,
      },
    });
  };

  // 2. Generate Base Skeleton Layer course by course (brickRow = 0 .. H-1)
  for (let brickRow = 0; brickRow < H; brickRow++) {
    const isPlinth = brickRow < plinthRows;
    const isTopRow = brickRow === H - 1;
    const useFixedPillars = fixedPillarSet.size > 0 && !isPlinth && !isTopRow;

    const lintelsHere: OpeningRect[] = openings.filter((op) => op.brickEnd === brickRow);

    // Build contiguous non-VOID horizontal runs on this brickRow
    const runs: Array<{ start: number; end: number }> = [];
    let c = 0;
    while (c < W) {
      if (voidGrid[brickRow][c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < W && !voidGrid[brickRow][c]) {
        c++;
      }
      runs.push({ start, end: c });
    }

    for (const run of runs) {
      // Reserve continuous solid lintel spans directly over any opening on this row
      const forcedSpans: Array<{ start: number; end: number; isLintel: boolean }> = [];
      for (const op of lintelsHere) {
        if (op.colStart >= run.start && op.colEnd <= run.end) {
          const spanStart = Math.max(run.start, op.colStart - 1);
          const spanEnd = Math.min(run.end, op.colEnd + 1);
          forcedSpans.push({ start: spanStart, end: spanEnd, isLintel: true });
        }
      }
      forcedSpans.sort((a, b) => a.start - b.start);

      const mergedLintels: Array<{ start: number; end: number; isLintel: boolean }> = [];
      for (const sp of forcedSpans) {
        const last = mergedLintels[mergedLintels.length - 1];
        if (last && sp.start <= last.end) {
          last.end = Math.max(last.end, sp.end);
        } else {
          mergedLintels.push({ ...sp });
        }
      }

      const subRanges: Array<{ start: number; end: number; isLintel: boolean; isPillar: boolean }> =
        [];
      let cur = run.start;

      const pushNonLintelRange = (rStart: number, rEnd: number) => {
        if (!useFixedPillars) {
          subRanges.push({ start: rStart, end: rEnd, isLintel: false, isPillar: false });
          return;
        }
        // Split around fixed vertical timber pillar columns so every pillar stays a crisp 1-stud vertical line
        let segStart = rStart;
        for (let colPos = rStart; colPos < rEnd; colPos++) {
          if (fixedPillarSet.has(colPos)) {
            if (segStart < colPos) {
              subRanges.push({ start: segStart, end: colPos, isLintel: false, isPillar: false });
            }
            subRanges.push({ start: colPos, end: colPos + 1, isLintel: false, isPillar: true });
            segStart = colPos + 1;
          }
        }
        if (segStart < rEnd) {
          subRanges.push({ start: segStart, end: rEnd, isLintel: false, isPillar: false });
        }
      };

      for (const ln of mergedLintels) {
        if (cur < ln.start) {
          pushNonLintelRange(cur, ln.start);
        }
        subRanges.push({ ...ln, isPillar: false });
        cur = ln.end;
      }
      if (cur < run.end) {
        pushNonLintelRange(cur, run.end);
      }

      for (const sub of subRanges) {
        const segments = sub.isPillar
          ? [{ col: sub.start, width: 1 }]
          : partitionRun(
              sub.start,
              sub.end,
              brickRow,
              allowedBrickWidths,
              sub.isLintel || isTopRow,
              rand
            );

        for (const seg of segments) {
          const isJamb =
            jambGrid[brickRow][seg.col] || jambGrid[brickRow][seg.col + seg.width - 1];
          const colorCtx = {
            col: seg.col,
            brickRow,
            width: W,
            height: H,
            primaryColor,
            accentColor,
            isLintel: sub.isLintel,
            isJamb,
            isPlinth,
            isTopRow,
            isPillar: sub.isPillar,
            rand,
          };

          // Lintel spans: always solid full-height structural bricks
          if (sub.isLintel) {
            const partId = BRICK_PART_BY_WIDTH[seg.width] ?? '3004.dat';
            const color = theme.pickBaseColor(colorCtx);
            pushBaseBrick(partId, color, seg.col, seg.width, brickRow * 3, 3, true);
            continue;
          }

          // Fixed vertical timber pillars (e.g. Japanese Shinkabe posts): always solid 1x1 wood bricks
          if (sub.isPillar) {
            const color = theme.pickBaseColor(colorCtx);
            pushBaseBrick('3005.dat', color, seg.col, 1, brickRow * 3, 3, false);
            continue;
          }

          // Special 4-stud horizontal timber beam / Mayan stone ledge / Western clapboard support
          const allowFourStudRow =
            theme.id === 'izakaya'
              ? isTopRow || (isPlinth && brickRow === plinthRows - 1)
              : theme.id === 'western'
                ? !isPlinth && !sub.isPillar
                : theme.id === 'mayan'
                  ? !isTopRow
                  : false;

          if (theme.allowFourStudBeam && seg.width === 4 && allowFourStudRow && rand() < 0.45) {
            const beamSupportColor = theme.pickBaseColor(colorCtx);
            for (const offset of [0, 2]) {
              const colPos = seg.col + offset;
              pushBaseBrick('11211.dat', beamSupportColor, colPos, 2, brickRow * 3, 3, false);
              const gid = snotGroupCounter++;
              snotGrid[brickRow][colPos] = {
                col: colPos,
                brickRow,
                partId: '11211.dat',
                zOffset: -18,
                groupId: gid,
                isPillar: false,
              };
              snotGrid[brickRow][colPos + 1] = {
                col: colPos + 1,
                brickRow,
                partId: '11211.dat',
                zOffset: -18,
                groupId: gid,
                isPillar: false,
              };
              snotCount++;
            }
            continue;
          }

          // Local 3-plate stack replacement for fine color strata
          const sciFiHazardBoost = theme.id === 'scifi' && brickRow === 1 ? 0.55 : 0;
          const vintageCurbBoost = theme.id === 'vintage' && brickRow === 0 ? 0.7 : 0;
          const westernTrimBoost = theme.id === 'western' && brickRow === H - 2 ? 0.65 : 0;
          if (
            !isTopRow &&
            seg.width >= 2 &&
            rand() < theme.plateStackChance + sciFiHazardBoost + vintageCurbBoost + westernTrimBoost
          ) {
            const [c0, c1, c2] = theme.pickPlateStackColors(colorCtx);
            const layerColors = [c0, c1, c2];
            for (let p = 0; p < 3; p++) {
              const plateSegs = partitionRun(
                seg.col,
                seg.col + seg.width,
                brickRow + p,
                allowedPlateWidths,
                false,
                rand
              );
              for (const ps of plateSegs) {
                const plateId = PLATE_PART_BY_WIDTH[ps.width] ?? '3024.dat';
                pushBaseBrick(
                  plateId,
                  layerColors[p],
                  ps.col,
                  ps.width,
                  brickRow * 3 + p,
                  1,
                  false
                );
              }
            }
            plateStackCount++;
            continue;
          }

          // SNOT side-stud brick pre-embedding
          const allowSnotHere =
            (!isTopRow || theme.hasCorniceTop) &&
            !(isPlinth && theme.id === 'izakaya' && brickRow === 0);

          if (allowSnotHere && seg.width === 2 && rand() < theme.snotChance * theme.doubleSnotChance) {
            // In Japanese white plaster bays, use recessed 4070 pairs with white tiles so white panels look subtly recessed inside timber frames
            if (theme.id === 'izakaya' && !isPlinth && !isTopRow) {
              const bayColor = theme.pickBaseColor(colorCtx);
              for (let k = 0; k < 2; k++) {
                const colPos = seg.col + k;
                pushBaseBrick('4070.dat', bayColor, colPos, 1, brickRow * 3, 3, false);
                snotGrid[brickRow][colPos] = {
                  col: colPos,
                  brickRow,
                  partId: '4070.dat',
                  zOffset: -14,
                  groupId: snotGroupCounter++,
                  isPillar: false,
                };
                snotCount++;
              }
            } else {
              const cCode = theme.pickBaseColor(colorCtx);
              pushBaseBrick('11211.dat', cCode, seg.col, 2, brickRow * 3, 3, false);
              const gid = snotGroupCounter++;
              snotGrid[brickRow][seg.col] = {
                col: seg.col,
                brickRow,
                partId: '11211.dat',
                zOffset: -18,
                groupId: gid,
                isPillar: false,
              };
              snotGrid[brickRow][seg.col + 1] = {
                col: seg.col + 1,
                brickRow,
                partId: '11211.dat',
                zOffset: -18,
                groupId: gid,
                isPillar: false,
              };
              snotCount++;
            }
            continue;
          }

          if (
            allowSnotHere &&
            seg.width === 1 &&
            theme.id !== 'izakaya' &&
            rand() < theme.snotChance * 1.15
          ) {
            const useHeadlight = rand() < theme.headlightChance;
            const partId: '4070.dat' | '87087.dat' = useHeadlight ? '4070.dat' : '87087.dat';
            const cCode = theme.pickBaseColor(colorCtx);
            pushBaseBrick(partId, cCode, seg.col, 1, brickRow * 3, 3, false);
            snotGrid[brickRow][seg.col] = {
              col: seg.col,
              brickRow,
              partId,
              zOffset: useHeadlight ? -14 : -18,
              groupId: snotGroupCounter++,
              isPillar: false,
            };
            snotCount++;
            continue;
          }

          // For 3-stud or 4-stud spans, occasionally split out an embedded SNOT brick
          if (
            allowSnotHere &&
            seg.width >= 3 &&
            !(theme.id === 'izakaya' && seg.width === 3) &&
            rand() < theme.snotChance * 0.72
          ) {
            const subParts: Array<{ col: number; width: number; makeSnot: boolean }> =
              seg.width === 4
                ? rand() < 0.5
                  ? [
                      { col: seg.col, width: 1, makeSnot: false },
                      { col: seg.col + 1, width: 2, makeSnot: true },
                      { col: seg.col + 3, width: 1, makeSnot: false },
                    ]
                  : [
                      { col: seg.col, width: 2, makeSnot: true },
                      { col: seg.col + 2, width: 2, makeSnot: false },
                    ]
                : [
                    { col: seg.col, width: 1, makeSnot: true },
                    { col: seg.col + 1, width: 2, makeSnot: false },
                  ];

            for (const sp of subParts) {
              const subColor = theme.pickBaseColor({ ...colorCtx, col: sp.col });
              if (sp.makeSnot && sp.width === 2) {
                if (theme.id === 'izakaya' && !isPlinth && !isTopRow) {
                  for (let k = 0; k < 2; k++) {
                    const colPos = sp.col + k;
                    pushBaseBrick('4070.dat', subColor, colPos, 1, brickRow * 3, 3, false);
                    snotGrid[brickRow][colPos] = {
                      col: colPos,
                      brickRow,
                      partId: '4070.dat',
                      zOffset: -14,
                      groupId: snotGroupCounter++,
                      isPillar: false,
                    };
                    snotCount++;
                  }
                } else {
                  pushBaseBrick('11211.dat', subColor, sp.col, 2, brickRow * 3, 3, false);
                  const gid = snotGroupCounter++;
                  snotGrid[brickRow][sp.col] = {
                    col: sp.col,
                    brickRow,
                    partId: '11211.dat',
                    zOffset: -18,
                    groupId: gid,
                    isPillar: false,
                  };
                  snotGrid[brickRow][sp.col + 1] = {
                    col: sp.col + 1,
                    brickRow,
                    partId: '11211.dat',
                    zOffset: -18,
                    groupId: gid,
                    isPillar: false,
                  };
                  snotCount++;
                }
              } else if (sp.makeSnot && sp.width === 1) {
                const useHeadlight = rand() < theme.headlightChance;
                const pId: '4070.dat' | '87087.dat' = useHeadlight ? '4070.dat' : '87087.dat';
                pushBaseBrick(pId, subColor, sp.col, 1, brickRow * 3, 3, false);
                snotGrid[brickRow][sp.col] = {
                  col: sp.col,
                  brickRow,
                  partId: pId,
                  zOffset: useHeadlight ? -14 : -18,
                  groupId: snotGroupCounter++,
                  isPillar: false,
                };
                snotCount++;
              } else {
                const tex =
                  sp.width === 1 || sp.width === 2
                    ? theme.pickTexturedBrick({ ...colorCtx, col: sp.col }, sp.width)
                    : null;
                const pId = tex ?? BRICK_PART_BY_WIDTH[sp.width] ?? '3004.dat';
                pushBaseBrick(pId, subColor, sp.col, sp.width, brickRow * 3, 3, false);
              }
            }
            continue;
          }

          // Standard or Textured structural brick
          const textured =
            seg.width === 1 || seg.width === 2
              ? theme.pickTexturedBrick(colorCtx, seg.width)
              : null;
          const partId = textured ?? BRICK_PART_BY_WIDTH[seg.width] ?? '3004.dat';
          const color = theme.pickBaseColor(colorCtx);
          pushBaseBrick(partId, color, seg.col, seg.width, brickRow * 3, 3, false);
        }
      }
    }
  }

  // 3. Attach 2.5D Surface Relief Elements (single or multi-layer stacked relief) strictly onto SNOT anchors
  const reliefUsed: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));

  const pushReliefStack = (
    stack: Array<{ partId: string; colorCode: number }>,
    colStart: number,
    spanWidth: 1 | 2 | 4,
    brickRow: number,
    reliefY: number,
    anchor: SnotAnchor
  ): boolean => {
    const validStack = stack.filter((item) => theme.parts.includes(item.partId));
    if (validStack.length === 0) return false;

    for (let d = 0; d < validStack.length; d++) {
      const layerItem = validStack[d];
      const depth = (d + 1) as 1 | 2 | 3;
      const zPos = anchor.zOffset - d * 8;
      bricks.push({
        uid: `r-${uidCounter++}`,
        partId: layerItem.partId,
        colorCode: layerItem.colorCode,
        layer: 'relief',
        reliefDepth: depth,
        col: colStart,
        widthStuds: spanWidth,
        plateBottom: brickRow * 3,
        heightPlates: 3,
        hostSnotType: anchor.partId,
        ldraw: {
          x: computeBaseX(colStart, spanWidth),
          y: reliefY,
          z: zPos,
          matrix: RELIEF_MATRIX,
        },
      });
    }

    for (let k = 0; k < spanWidth; k++) {
      reliefUsed[brickRow][colStart + k] = true;
    }
    return true;
  };

  for (let brickRow = 0; brickRow < H; brickRow++) {
    const isPlinth = brickRow < plinthRows;
    const isTopRow = brickRow === H - 1;
    const brickY = -(brickRow + 1) * 24;
    const reliefY = brickY + 12;

    let col = 0;
    while (col < W) {
      const anchor = snotGrid[brickRow][col];
      if (!anchor || reliefUsed[brickRow][col] || voidGrid[brickRow][col]) {
        col++;
        continue;
      }

      const resolveReliefStack = (spanWidth: 1 | 2 | 4) => {
        const ctx = {
          col,
          brickRow,
          width: W,
          height: H,
          primaryColor,
          accentColor,
          isLintel: false,
          isJamb: false,
          isPlinth,
          isTopRow,
          isPillar: anchor.isPillar,
          rand,
          spanWidth,
          hostSnotType: anchor.partId,
        };
        if (theme.pickReliefStack) {
          return theme.pickReliefStack(ctx);
        }
        const single = theme.pickRelief(ctx);
        return single ? [single] : null;
      };

      // Check for 4-stud horizontal relief beam / Mayan stepped ledge
      if (
        theme.allowFourStudBeam &&
        col + 3 < W &&
        anchor.zOffset === -18 &&
        !reliefUsed[brickRow][col + 1] &&
        !reliefUsed[brickRow][col + 2] &&
        !reliefUsed[brickRow][col + 3] &&
        snotGrid[brickRow][col + 1]?.zOffset === -18 &&
        snotGrid[brickRow][col + 2]?.zOffset === -18 &&
        snotGrid[brickRow][col + 3]?.zOffset === -18 &&
        !voidGrid[brickRow][col + 1] &&
        !voidGrid[brickRow][col + 2] &&
        !voidGrid[brickRow][col + 3] &&
        snotGrid[brickRow][col + 1]?.isPillar === anchor.isPillar &&
        snotGrid[brickRow][col + 2]?.isPillar === anchor.isPillar &&
        snotGrid[brickRow][col + 3]?.isPillar === anchor.isPillar
      ) {
        const stack4 = resolveReliefStack(4);
        if (stack4 && pushReliefStack(stack4, col, 4, brickRow, reliefY, anchor)) {
          col += 4;
          continue;
        }
      }

      // Check for 2-stud relief span (strictly requires matching Z offset, same pillar/bay zone, & non-void neighbor)
      const nextAnchor = col + 1 < W ? snotGrid[brickRow][col + 1] : null;
      const canSpanTwo =
        nextAnchor !== null &&
        !reliefUsed[brickRow][col + 1] &&
        !voidGrid[brickRow][col + 1] &&
        nextAnchor.zOffset === anchor.zOffset &&
        nextAnchor.isPillar === anchor.isPillar;

      if (
        canSpanTwo &&
        (anchor.partId === '11211.dat' ||
          theme.id === 'izakaya' ||
          theme.id === 'western' ||
          theme.id === 'mayan' ||
          rand() < 0.65)
      ) {
        const stack2 = resolveReliefStack(2);
        if (stack2 && pushReliefStack(stack2, col, 2, brickRow, reliefY, anchor)) {
          col += 2;
          continue;
        }
      }

      // 1-stud relief piece or stack
      const stack1 = resolveReliefStack(1);
      if (stack1) {
        pushReliefStack(stack1, col, 1, brickRow, reliefY, anchor);
      }

      col += 1;
    }
  }

  const bom = buildBom(bricks);
  const baseParts = bricks.filter((b) => b.layer === 'base').length;
  const reliefParts = bricks.length - baseParts;

  const partialWall: Omit<GeneratedWall, 'validation'> = {
    config,
    openings,
    openingWarningKey: warningKey,
    bricks,
    bom,
    stats: {
      totalParts: bricks.length,
      baseParts,
      reliefParts,
      uniqueLots: bom.length,
      snotCount,
      plateStackCount,
    },
  };

  const validation = validateWall(partialWall);

  return {
    ...partialWall,
    validation,
  };
}
