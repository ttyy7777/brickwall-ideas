import { OpeningRect } from '../types/lego';
import type { ThemeConfig } from './index';

/**
 * Compute deterministic vertical timber pillar columns (真壁造 Shinkabe-zukuri)
 * matching traditional Japanese white-plaster + wood-frame walls:
 * - Always places 1-stud timber posts at left (0) and right (W-1) edges
 * - Always flanks door/window openings with 1-stud timber jamb posts
 * - Subdivides wide interior plaster spans symmetrically (e.g., W=12 -> [0, 3, 8, 11] => 2 | 4 | 2 white bays)
 */
function computeJapanesePillarCols(width: number, openings: OpeningRect[]): number[] {
  const cols = new Set<number>([0, width - 1]);

  for (const op of openings) {
    if (op.colStart - 1 >= 0) cols.add(op.colStart - 1);
    if (op.colEnd < width) cols.add(op.colEnd);
  }

  const sorted = Array.from(cols).sort((a, b) => a - b);

  // Check if a gap [left+1, right-1] overlaps an opening (don't place pillars inside openings!)
  const hasOpeningInSpan = (left: number, right: number) =>
    openings.some((op) => op.colStart < right && op.colEnd > left + 1);

  for (let i = 0; i < sorted.length - 1; i++) {
    const left = sorted[i];
    const right = sorted[i + 1];
    if (hasOpeningInSpan(left, right)) continue;

    const gap = right - left - 1; // interior plaster width
    if (gap >= 8 && gap <= 12) {
      // Classic Japanese narrow 2-stud outer bays + wide central bay (e.g. W=12: 2 | 4 | 2)
      cols.add(left + 3);
      cols.add(right - 3);
    } else if (gap >= 13) {
      const innerLeft = left + 3;
      const innerRight = right - 3;
      cols.add(innerLeft);
      cols.add(innerRight);

      // Subdivide the remaining wide middle section evenly into 4–5 stud bays
      const midGap = innerRight - innerLeft - 1;
      const numBays = Math.max(2, Math.round(midGap / 5));
      for (let b = 1; b < numBays; b++) {
        const pos = innerLeft + Math.round((b * (innerRight - innerLeft)) / numBays);
        if (pos > innerLeft + 1 && pos < innerRight - 1) {
          cols.add(pos);
        }
      }
    } else if (gap === 7) {
      // Split 7-stud span into symmetric 3 | 3 bays
      cols.add(left + 4);
    }
  }

  return Array.from(cols).sort((a, b) => a - b);
}

/**
 * 4. 日式木格栅居酒屋 (Japanese Timber-Frame Shinkabe Wall) — 18 Authentic Parts
 * Styled after classic white-plaster bays framed by fixed-algorithm timber posts,
 * lower wooden wainscoting, and a continuous upper timber tie beam.
 */
export const japaneseIzakayaTheme: ThemeConfig = {
  id: 'izakaya',
  slug: 'izakaya',
  defaultPrimaryColor: 70, // Reddish Brown (timber frame, pillars & wainscoting)
  defaultAccentColor: 15, // White (clean shikkui plaster wall panels)
  palette: [15, 70, 308, 19, 84, 72, 46, 320],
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
    // Wood texture & base detail (3)
    '30136.dat',
    '2877.dat',
    '98283.dat',
    // SNOT & Japanese Relief (7)
    '87087.dat',
    '4070.dat',
    '11211.dat',
    '2412b.dat',
    '3069b.dat',
    '2431.dat',
    '98138.dat',
  ],
  plinthRows: 2,
  getPlinthRows: (height) => (height >= 7 ? 2 : 1),
  getFixedPillarCols: computeJapanesePillarCols,
  hasCorniceTop: true,
  plateStackChance: 0.0, // Keep white plaster bays and wood rails clean & architectural
  snotChance: 0.32,
  headlightChance: 0.72, // Recessed 4070 panels for subtle recessed white plaster depth
  doubleSnotChance: 0.55,
  allowFourStudBeam: true,

  pickBaseColor({ primaryColor, accentColor, isPlinth, isTopRow, isLintel, isPillar }) {
    // Bottom wood wainscoting, top horizontal timber tie beam, opening lintels, and fixed vertical wood pillars
    if (isPlinth || isTopRow || isLintel || isPillar) {
      return primaryColor;
    }
    // Pure, clean white plaster bays between the timber posts
    return accentColor;
  },

  pickPlateStackColors({ primaryColor }) {
    return [primaryColor, primaryColor, primaryColor];
  },

  pickTexturedBrick({ isPlinth, isTopRow, isLintel, isPillar, brickRow, rand }, spanWidth) {
    if (spanWidth !== 2 || isLintel || isPillar || isTopRow) return null;
    // Keep white plaster bays completely clean and smooth (no wood grooves inside white bays)
    if (!isPlinth) return null;
    // Subtle wooden plank / stone-wood base texture on the lower wainscoting only
    if (brickRow === 0 && rand() < 0.22) {
      return '98283.dat';
    }
    if (rand() < 0.16) {
      return rand() < 0.5 ? '30136.dat' : '2877.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, isPlinth, isTopRow, isPillar, primaryColor, accentColor, rand }) {
    // 4-stud horizontal timber beam (2431.dat) along top rail or wainscoting
    if (spanWidth === 4) {
      if (isTopRow || isPlinth) {
        return {
          partId: '2431.dat',
          colorCode: rand() < 0.85 ? primaryColor : 308,
        };
      }
      // Smooth 4-stud white plaster tile in wide white bays
      return {
        partId: '2431.dat',
        colorCode: accentColor,
      };
    }

    if (spanWidth === 2) {
      if (isPlinth || isTopRow) {
        return {
          partId: rand() < 0.65 ? '3069b.dat' : '2412b.dat',
          colorCode: primaryColor,
        };
      }
      // Inside white plaster bay: clean smooth white plaster panel tile (matching Fig. 1)
      return {
        partId: '3069b.dat',
        colorCode: accentColor,
      };
    }

    // 1-stud relief:
    if (isPillar) {
      // Keep vertical wood pillars crisp (leave 87087/4070 clean or subtle dark-wood cap, no random bright dots)
      return null;
    }
    if (hostSnotType === '4070.dat') {
      return null;
    }
    if (isTopRow && rand() < 0.25) {
      // Occasional warm lantern/stud ornament under the eaves
      return {
        partId: '98138.dat',
        colorCode: 46,
      };
    }
    return null;
  },
};
