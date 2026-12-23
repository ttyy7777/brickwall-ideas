import type { ThemeConfig } from './index';

/**
 * 5. 沙漠废土泥砖墙 (Desert Wasteland Adobe) — 18 Authentic Parts
 */
export const desertAdobeTheme: ThemeConfig = {
  id: 'desert',
  slug: 'desert',
  defaultPrimaryColor: 19, // Tan (sun-baked adobe)
  defaultAccentColor: 484, // Dark Orange (rust / red clay)
  palette: [19, 28, 84, 484, 70, 72],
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
    // Adobe & exposed timber (5)
    '98283.dat',
    '3062b.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    // 2.5D Wasteland weathering relief (5)
    '99563.dat',
    '3070b.dat',
    '3069b.dat',
    '54200.dat',
    '2412b.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: false,
  plateStackChance: 0.25,
  snotChance: 0.34,
  headlightChance: 0.36,
  doubleSnotChance: 0.48,

  pickBaseColor({ brickRow, height, primaryColor, accentColor, isPlinth, isLintel, rand }) {
    if (isLintel) {
      // Exposed weathered wooden lintel beam
      return rand() < 0.65 ? 70 : 28;
    }
    if (isPlinth) {
      return rand() < 0.55 ? 28 : rand() < 0.85 ? primaryColor : 84;
    }
    // Near top: occasional exposed timber beam ends
    if (brickRow === height - 2 && rand() < 0.14) {
      return 70;
    }
    const r = rand();
    if (r < 0.5) return primaryColor;
    if (r < 0.74) return 28; // Dark Tan weathered patch
    if (r < 0.88) return 84; // Medium Nougat mud brick
    if (r < 0.96) return accentColor; // Dark Orange red clay / rust
    return 70;
  },

  pickPlateStackColors({ primaryColor, accentColor, rand }) {
    const c1 = rand() < 0.6 ? primaryColor : 28;
    const c2 = rand() < 0.5 ? 84 : accentColor;
    const c3 = rand() < 0.7 ? primaryColor : 28;
    return [c1, c2, c3];
  },

  pickTexturedBrick({ brickRow, height, isLintel, isJamb, rand }, spanWidth) {
    if (isLintel) return null;
    if (spanWidth === 2) {
      // Exposed adobe mud brick patches
      return rand() < 0.38 ? '98283.dat' : null;
    }
    // Exposed timber purlins / pipe stubs near upper wall
    if (!isJamb && brickRow >= height - 3 && rand() < 0.32) {
      return '3062b.dat';
    }
    if (!isJamb && rand() < 0.12) {
      return '3062b.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, primaryColor, accentColor, rand }) {
    // Peeling plaster cavity exposing inner mud wall
    if (hostSnotType === '4070.dat' && rand() < 0.4) {
      return null;
    }

    if (spanWidth === 2) {
      const r = rand();
      // Scrap metal vent patch (Dark Bluish Gray grille)
      if (r < 0.26) {
        return { partId: '2412b.dat', colorCode: rand() < 0.78 ? 72 : 70 };
      }
      if (r < 0.68) {
        return {
          partId: '99563.dat',
          colorCode: rand() < 0.5 ? primaryColor : rand() < 0.8 ? 28 : 84,
        };
      }
      return {
        partId: '3069b.dat',
        colorCode: rand() < 0.55 ? primaryColor : rand() < 0.82 ? 28 : accentColor,
      };
    }

    // 1-stud relief: chipped bevel / drifted sand (54200) or adobe plaster patch (3070b)
    if (rand() < 0.52) {
      return {
        partId: '54200.dat',
        colorCode: rand() < 0.5 ? primaryColor : rand() < 0.8 ? 28 : accentColor,
      };
    }
    return {
      partId: '3070b.dat',
      colorCode: rand() < 0.55 ? primaryColor : rand() < 0.85 ? 84 : 72,
    };
  },
};
