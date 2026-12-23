import { OpeningRect } from '../types/lego';
import type { ThemeConfig } from './index';

/**
 * Deterministic vertical brown timber framing columns for Western Saloon facades (matching Fig. 1):
 * - Left (0) & right (W-1) solid timber corner columns
 * - Timber jamb posts flanking openings
 * - Central vertical timber divider post on wider bays (like Fig. 1's saloon bay divider)
 */
function computeWesternTimberCols(width: number, openings: OpeningRect[]): number[] {
  const cols = new Set<number>([0, width - 1]);

  for (const op of openings) {
    if (op.colStart - 1 >= 0) cols.add(op.colStart - 1);
    if (op.colEnd < width) cols.add(op.colEnd);
  }

  const sorted = Array.from(cols).sort((a, b) => a - b);
  const hasOpeningInSpan = (left: number, right: number) =>
    openings.some((op) => op.colStart < right && op.colEnd > left + 1);

  for (let i = 0; i < sorted.length - 1; i++) {
    const left = sorted[i];
    const right = sorted[i + 1];
    if (hasOpeningInSpan(left, right)) continue;

    const gap = right - left - 1;
    // Subdivide wide clapboard wall bays with vertical reddish-brown saloon columns
    if (gap >= 9 && gap <= 14) {
      cols.add(Math.floor((left + right) / 2));
    } else if (gap >= 15) {
      cols.add(left + Math.round((right - left) / 3));
      cols.add(left + Math.round((2 * (right - left)) / 3));
    }
  }

  return Array.from(cols).sort((a, b) => a - b);
}

/**
 * 7. 西部牛仔风 (Wild West Saloon Timber) — 17 Authentic Parts
 * Faithfully styled after Reference Fig. 1:
 * - Dark Tan (#28) horizontal clapboard timber siding with crisp layered horizontal shadow lines
 * - Reddish Brown (#70) vertical framing posts, lower timber sill, and tall upper saloon parapet fascia
 * - Signature thin Dark Bluish Gray (#72) trim strip below the parapet & subtle Dark Green (#288) accents
 */
export const westernSaloonTheme: ThemeConfig = {
  id: 'western',
  slug: 'western',
  defaultPrimaryColor: 28, // Dark Tan (horizontal clapboard siding)
  defaultAccentColor: 70, // Reddish Brown (saloon timber posts & parapet fascia)
  palette: [28, 70, 308, 19, 84, 72, 288],
  parts: [
    // Basic structure (8)
    '3005.dat',
    '3004.dat',
    '3622.dat',
    '3010.dat',
    '3024.dat',
    '3023.dat',
    '3623.dat',
    '3710.dat',
    // Timber planking & SNOT (5)
    '2877.dat',
    '30136.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    // 2.5D Horizontal Clapboard & Fascia Boards (4)
    '99563.dat',
    '3069b.dat',
    '2431.dat',
    '3070b.dat',
  ],
  plinthRows: 1,
  getFixedPillarCols: computeWesternTimberCols,
  hasCorniceTop: true,
  plateStackChance: 0.42, // Horizontal clapboard plank stratification across Dark Tan bays
  snotChance: 0.36,
  headlightChance: 0.16,
  doubleSnotChance: 0.72,
  allowFourStudBeam: true,

  pickBaseColor({ brickRow, height, primaryColor, accentColor, isPlinth, isTopRow, isLintel, isPillar, rand }) {
    // Bottom wood deck sill, top saloon parapet fascia (top 1-2 rows), opening headers, and fixed vertical framing columns
    if (isPlinth || isTopRow || isLintel || isPillar) {
      return accentColor;
    }
    // Tall saloon front parapet second row on taller walls (H >= 9)
    if (height >= 9 && brickRow === height - 2) {
      return accentColor;
    }
    // Horizontal clapboard siding bays: cohesive Dark Tan with subtle weathered Tan/Nougat variation
    const r = rand();
    if (r < 0.86) return primaryColor;
    if (r < 0.95) return 19;
    return 84;
  },

  pickPlateStackColors({ brickRow, height, primaryColor, accentColor, isPlinth }) {
    // Bottom timber porch skirt
    if (isPlinth) {
      return [308, accentColor, accentColor];
    }
    // Signature thin Dark Bluish Gray trim stripe just under the top saloon parapet (seen in Fig. 1!)
    if (brickRow === height - 2) {
      return [primaryColor, primaryColor, 72];
    }
    // Horizontal clapboard plank shadow stratification
    return [primaryColor, primaryColor, primaryColor];
  },

  pickTexturedBrick({ isPlinth, isTopRow, isLintel, isPillar, rand }, spanWidth) {
    if (spanWidth !== 2 || isLintel || isPillar) return null;
    if (isPlinth) {
      return rand() < 0.45 ? '30136.dat' : null;
    }
    if (isTopRow) {
      return rand() < 0.3 ? '2877.dat' : null;
    }
    // Occasional vertical board siding panel accent
    return rand() < 0.12 ? '2877.dat' : null;
  },

  pickRelief({ spanWidth, hostSnotType, isPlinth, isTopRow, isPillar, primaryColor, accentColor, rand }) {
    if (hostSnotType === '4070.dat' && rand() < 0.3) {
      return null;
    }
    if (isPillar) return null;

    if (spanWidth === 4) {
      // Long 1x4 horizontal timber fascia or clapboard plank
      return {
        partId: '2431.dat',
        colorCode: isTopRow || isPlinth ? accentColor : primaryColor,
      };
    }

    if (spanWidth === 2) {
      if (isTopRow || isPlinth) {
        return {
          partId: rand() < 0.7 ? '3069b.dat' : '99563.dat',
          colorCode: accentColor,
        };
      }
      // Horizontal beveled clapboard plank siding (99563 ingot gives Fig. 1's angled horizontal shadow!)
      return {
        partId: rand() < 0.68 ? '99563.dat' : '3069b.dat',
        colorCode: rand() < 0.9 ? primaryColor : 19,
      };
    }

    return {
      partId: '3070b.dat',
      colorCode: isTopRow || isPlinth ? accentColor : primaryColor,
    };
  },
};
