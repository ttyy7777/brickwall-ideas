import { GeneratedWall, ValidationResult } from '../types/lego';
import { getPartMeta } from '../data/ldrawParts';
import { getTheme } from '../themes';

export function validateWall(wall: Omit<GeneratedWall, 'validation'>): ValidationResult {
  const { width: W, height: H, themeId } = wall.config;
  const theme = getTheme(themeId);
  const totalPlates = H * 3;
  const errors: string[] = [];

  let noNaN = true;
  let withinBounds = true;
  let noOverlap = true;
  let noVoidIntrusion = true;
  let lintelsIntact = true;
  let snotAnchored = true;

  // Build void plate grid
  const voidPlates: boolean[][] = Array.from({ length: totalPlates }, () => Array(W).fill(false));
  for (const op of wall.openings) {
    for (let p = op.brickStart * 3; p < op.brickEnd * 3; p++) {
      for (let c = op.colStart; c < op.colEnd; c++) {
        voidPlates[p][c] = true;
      }
    }
  }

  // Occupancy grids
  const baseOcc: boolean[][] = Array.from({ length: totalPlates }, () => Array(W).fill(false));
  const reliefOccByDepth = new Set<string>();
  const reliefStudSupport = new Set<string>(); // cells where a studded plate provides forward studs at z
  const snotZGrid: (number | null)[][] = Array.from({ length: H }, () => Array(W).fill(null));
  const STUDDED_RELIEF_PLATES = new Set(['3024.dat', '3023.dat', '3623.dat', '3710.dat', '35480.dat']);

  const minXBound = -10;
  const maxXBound = W * 20 - 10;

  // First pass: check NaN, part pool, bounds, base occupancy, voids, collect SNOT anchors
  for (const brick of wall.bricks) {
    const { x, y, z, matrix } = brick.ldraw;
    const nums = [x, y, z, ...matrix];
    if (nums.some((n) => !Number.isFinite(n))) {
      noNaN = false;
      errors.push(`Non-finite LDraw coordinate/matrix on ${brick.uid} (${brick.partId})`);
    }

    if (!theme.parts.includes(brick.partId)) {
      errors.push(`Part ${brick.partId} is not in theme ${themeId}'s authentic part pool`);
    }

    // Horizontal & vertical bounds
    const halfWidthLdu = brick.widthStuds * 10;
    if (
      brick.col < 0 ||
      brick.col + brick.widthStuds > W ||
      x - halfWidthLdu < minXBound - 0.001 ||
      x + halfWidthLdu > maxXBound + 0.001 ||
      brick.plateBottom < 0 ||
      brick.plateBottom + brick.heightPlates > totalPlates
    ) {
      withinBounds = false;
      errors.push(
        `Out-of-bounds part ${brick.uid} (${brick.partId}) at col=${brick.col}, w=${brick.widthStuds}, x=${x}`
      );
    }

    if (brick.layer === 'base') {
      const meta = getPartMeta(brick.partId);
      if (!brick.isGlassInsert) {
        for (let p = brick.plateBottom; p < brick.plateBottom + brick.heightPlates; p++) {
          for (let c = brick.col; c < brick.col + brick.widthStuds; c++) {
            if (p >= 0 && p < totalPlates && c >= 0 && c < W) {
              if (voidPlates[p][c]) {
                noVoidIntrusion = false;
                errors.push(`Base part ${brick.uid} (${brick.partId}) intrudes VOID at plate=${p}, col=${c}`);
              }
              if (baseOcc[p][c]) {
                noOverlap = false;
                errors.push(`Base overlap at plate=${p}, col=${c} with ${brick.uid}`);
              }
              baseOcc[p][c] = true;
            }
          }
        }
      }

      if (meta.isSnot && meta.snotZOffset) {
        const brickRow = Math.floor(brick.plateBottom / 3);
        for (let c = brick.col; c < brick.col + brick.widthStuds; c++) {
          if (brickRow >= 0 && brickRow < H && c >= 0 && c < W) {
            snotZGrid[brickRow][c] = meta.snotZOffset;
          }
        }
      }
    }
  }

  // Second pass: check relief overlap (per depth plane), void intrusion, and SNOT/plate-stack anchoring
  const reliefBricks = wall.bricks
    .filter((b) => b.layer === 'relief')
    .sort((a, b) => b.ldraw.z - a.ldraw.z); // check inner layers (-14, -18) before outer stacked layers (-26, -34)

  for (const brick of reliefBricks) {
    const brickRow = Math.floor(brick.plateBottom / 3);
    const expectedY = -(brickRow + 1) * 24 + 12;

    if (Math.abs(brick.ldraw.y - expectedY) > 0.001) {
      snotAnchored = false;
      errors.push(`Relief ${brick.uid} Y=${brick.ldraw.y} != expected ${expectedY}`);
    }

    for (let c = brick.col; c < brick.col + brick.widthStuds; c++) {
      if (brickRow < 0 || brickRow >= H || c < 0 || c >= W) continue;
      for (let p = brickRow * 3; p < brickRow * 3 + 3; p++) {
        if (voidPlates[p][c]) {
          noVoidIntrusion = false;
          errors.push(`Relief ${brick.uid} intrudes VOID at row=${brickRow}, col=${c}`);
        }
      }
      const occKey = `${brickRow}:${c}:${brick.ldraw.z}`;
      if (reliefOccByDepth.has(occKey)) {
        noOverlap = false;
        errors.push(`Relief overlap at row=${brickRow}, col=${c}, z=${brick.ldraw.z} with ${brick.uid}`);
      }
      reliefOccByDepth.add(occKey);

      const hostZ = snotZGrid[brickRow][c];
      const backLayerKey = `${brickRow}:${c}:${brick.ldraw.z + 8}`;
      const supportedByBaseSnot = hostZ !== null && hostZ === brick.ldraw.z;
      const supportedByStackedPlate = hostZ !== null && reliefStudSupport.has(backLayerKey);

      if (!supportedByBaseSnot && !supportedByStackedPlate) {
        snotAnchored = false;
        errors.push(
          `Relief ${brick.uid} at row=${brickRow}, col=${c} Z=${brick.ldraw.z} lacks matching SNOT or studded-plate anchor (base=${hostZ})`
        );
      }

      if (STUDDED_RELIEF_PLATES.has(brick.partId)) {
        reliefStudSupport.add(occKey);
      }
    }
  }

  // Third pass: verify lintels above every opening
  for (const op of wall.openings) {
    if (op.brickEnd >= H) {
      lintelsIntact = false;
      errors.push(`Opening ${op.id} reaches top of wall without lintel`);
      continue;
    }
    const lintelPlateStart = op.brickEnd * 3;
    for (let c = op.colStart; c < op.colEnd; c++) {
      for (let p = lintelPlateStart; p < lintelPlateStart + 3; p++) {
        if (!baseOcc[p][c]) {
          lintelsIntact = false;
          errors.push(`Missing lintel support above ${op.id} at plate=${p}, col=${c}`);
        }
      }
    }
  }

  return {
    valid:
      noNaN &&
      withinBounds &&
      noOverlap &&
      noVoidIntrusion &&
      lintelsIntact &&
      snotAnchored &&
      errors.length === 0,
    checks: {
      noNaN,
      withinBounds,
      noOverlap,
      noVoidIntrusion,
      lintelsIntact,
      snotAnchored,
    },
    errors,
  };
}
