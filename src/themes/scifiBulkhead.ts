import type { ThemeConfig } from './index';

/**
 * 3. 赛博/科幻基地舱壁 (Sci-Fi / Cyberpunk Bulkhead) — 17 Authentic Parts
 */
export const scifiBulkheadTheme: ThemeConfig = {
  id: 'scifi',
  slug: 'scifi',
  defaultPrimaryColor: 72, // Dark Bluish Gray
  defaultAccentColor: 43, // Trans-Light Blue
  palette: [72, 0, 71, 14, 43, 36, 57],
  parts: [
    // Base & Grille (7) — intentionally 17 parts total (no 3622.dat / 3623.dat)
    '3005.dat',
    '3004.dat',
    '3010.dat',
    '3024.dat',
    '3023.dat',
    '3710.dat',
    '2877.dat',
    // SNOT & Sci-Fi Relief (10)
    '87087.dat',
    '4070.dat',
    '11211.dat',
    '2412b.dat',
    '98138.dat',
    '3070b.dat',
    '3069b.dat',
    '54200.dat',
    '15573.dat',
    '4073.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: true,
  plateStackChance: 0.26,
  snotChance: 0.4,
  headlightChance: 0.22,
  doubleSnotChance: 0.58,

  pickBaseColor({ col, brickRow, primaryColor, isPlinth, isTopRow, isLintel, rand }) {
    // Bottom hazard stripe / dark armored plinth
    if (isPlinth) {
      return col % 3 === 0 ? 0 : primaryColor;
    }
    if (isTopRow || isLintel) {
      return rand() < 0.6 ? 0 : primaryColor;
    }
    // Modular panel blocks every 4 studs
    const panelGroup = Math.floor(col / 4) + Math.floor(brickRow / 2);
    if (panelGroup % 3 === 0) {
      return rand() < 0.7 ? primaryColor : 71;
    }
    const r = rand();
    if (r < 0.58) return primaryColor;
    if (r < 0.8) return 71;
    return 0;
  },

  pickPlateStackColors({ col, brickRow, primaryColor, rand }) {
    // Black-Yellow industrial hazard stripe band near lower bulkhead
    if (brickRow === 1) {
      return [0, col % 2 === 0 ? 14 : 0, 72];
    }
    return [primaryColor, rand() < 0.5 ? 0 : 71, primaryColor];
  },

  pickTexturedBrick({ isLintel, col, brickRow, rand }, spanWidth) {
    if (spanWidth !== 2 || isLintel) return null;
    // Rhythmic cooling vents
    if ((col + brickRow) % 4 === 0 || rand() < 0.34) {
      return '2877.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, col, brickRow, primaryColor, accentColor, rand }) {
    if (hostSnotType === '4070.dat' && rand() < 0.18) {
      return null;
    }

    if (spanWidth === 2) {
      // Paired ventilation grilles & armor hatches
      const r = rand();
      if (r < 0.46) {
        return { partId: '2412b.dat', colorCode: rand() < 0.65 ? 71 : 0 };
      }
      if (r < 0.72) {
        return { partId: '3069b.dat', colorCode: rand() < 0.6 ? primaryColor : 71 };
      }
      return { partId: '15573.dat', colorCode: rand() < 0.55 ? 0 : primaryColor };
    }

    // 1-stud sci-fi relief: neon indicator LEDs, hazard tile, or armor slope
    const neonColors = [accentColor, 43, 36, 57];
    const r = rand();
    if (r < 0.34) {
      const neon = rand() < 0.55 ? accentColor : neonColors[Math.floor(rand() * neonColors.length)];
      return {
        partId: rand() < 0.58 ? '98138.dat' : '4073.dat',
        colorCode: neon,
      };
    }
    if (brickRow === 1 && r < 0.68) {
      return {
        partId: '3070b.dat',
        colorCode: col % 2 === 0 ? 14 : 0,
      };
    }
    if (r < 0.74) {
      return {
        partId: '54200.dat',
        colorCode: rand() < 0.6 ? primaryColor : 71,
      };
    }
    return {
      partId: '3070b.dat',
      colorCode: rand() < 0.5 ? 71 : 0,
    };
  },
};
