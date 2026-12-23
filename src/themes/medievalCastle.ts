import type { ThemeConfig } from './index';

/**
 * 1. 中世纪风化古堡石墙 (Medieval Castle Stone) — 18 Authentic Parts
 */
export const medievalCastleTheme: ThemeConfig = {
  id: 'medieval',
  slug: 'castle',
  defaultPrimaryColor: 71, // Light Bluish Gray
  defaultAccentColor: 326, // Olive Green (Moss)
  palette: [71, 72, 19, 28, 326, 288],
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
    // Texture & SNOT (5)
    '98283.dat',
    '3062b.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    // 2.5D Surface Relief (5)
    '99563.dat',
    '3070b.dat',
    '3069b.dat',
    '54200.dat',
    '24866.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: false,
  plateStackChance: 0.24,
  snotChance: 0.34,
  headlightChance: 0.32,
  doubleSnotChance: 0.48,

  pickBaseColor({ brickRow, primaryColor, accentColor, isPlinth, isLintel, rand }) {
    if (isPlinth) {
      const r = rand();
      if (r < 0.55) return 72; // Dark Bluish Gray sturdy base
      if (r < 0.8) return primaryColor;
      return 28; // Dark Tan weathered base
    }
    if (isLintel) {
      return rand() < 0.65 ? 72 : primaryColor;
    }
    const r = rand();
    if (r < 0.48) return primaryColor;
    if (r < 0.74) return 72; // Dark Bluish Gray
    if (r < 0.85) return 19; // Tan weathered stone
    if (r < 0.93) return 28; // Dark Tan
    if (brickRow <= 2 && r < 0.98) return accentColor; // Moss near bottom
    return 71;
  },

  pickPlateStackColors({ primaryColor, accentColor, brickRow, rand }) {
    const stonePool = [primaryColor, 72, 19, 28];
    const c1 = stonePool[Math.floor(rand() * stonePool.length)];
    const c2 =
      brickRow <= 2 && rand() < 0.3
        ? accentColor
        : stonePool[Math.floor(rand() * stonePool.length)];
    const c3 = rand() < 0.6 ? primaryColor : 72;
    return [c1, c2, c3];
  },

  pickTexturedBrick({ isLintel, isJamb, rand }, spanWidth) {
    if (isLintel) return null;
    if (spanWidth === 2) {
      return rand() < 0.48 ? '98283.dat' : null;
    }
    if (!isJamb && rand() < 0.24) {
      return '3062b.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, brickRow, primaryColor, accentColor, rand }) {
    // Occasionally leave 4070 headlight open as a dark recessed stone gap
    if (hostSnotType === '4070.dat' && rand() < 0.35) {
      return null;
    }

    if (spanWidth === 2) {
      const color =
        rand() < 0.55 ? primaryColor : rand() < 0.8 ? 72 : rand() < 0.92 ? 28 : 19;
      return {
        partId: rand() < 0.65 ? '99563.dat' : '3069b.dat',
        colorCode: color,
      };
    }

    // 1-stud relief: creeping moss flower, cheese slope bevel, or 1x1 stone tile
    const mossBias = brickRow <= 2 ? 0.42 : 0.2;
    const r = rand();
    if (r < mossBias) {
      return {
        partId: '24866.dat',
        colorCode: rand() < 0.72 ? accentColor : 288,
      };
    }
    if (r < mossBias + 0.32) {
      return {
        partId: '54200.dat',
        colorCode: rand() < 0.5 ? primaryColor : 72,
      };
    }
    return {
      partId: '3070b.dat',
      colorCode: rand() < 0.5 ? primaryColor : rand() < 0.8 ? 72 : 19,
    };
  },
};
