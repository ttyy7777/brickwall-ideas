import type { ThemeConfig } from './index';

/**
 * 6. 欧式马卡龙街景 (European Macaron Street) — 17 Authentic Parts
 * Inspired by Parisian / pastel LEGO Modular Buildings:
 * Clean cohesive pastel facade (Light Aqua / Pink / Buttercream / Light Blue / Lavender / Sand Green)
 * framed by crisp white stucco moldings, dentil cornices, and a warm limestone plinth.
 */
export const macaronStreetTheme: ThemeConfig = {
  id: 'macaron',
  slug: 'macaron',
  defaultPrimaryColor: 323, // Light Aqua (Macaron Mint Blue)
  defaultAccentColor: 15, // Crisp White stucco molding & cornice trim
  palette: [323, 15, 29, 226, 212, 30, 19, 71],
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
    // Parisian masonry plinth, fluted pilasters & SNOT (5)
    '98283.dat',
    '2877.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    // 2.5D European Stucco & Cornice Relief (4)
    '99563.dat',
    '3070b.dat',
    '3069b.dat',
    '15573.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: true,
  plateStackChance: 0.16,
  snotChance: 0.28,
  headlightChance: 0.2,
  doubleSnotChance: 0.65,

  pickBaseColor({ col, width, brickRow, height, primaryColor, accentColor, isPlinth, isTopRow, isLintel, rand }) {
    // Bottom limestone stone plinth
    if (isPlinth) {
      return rand() < 0.72 ? 19 : 71;
    }
    // Top white Parisian cornice & opening lintel moldings
    if (isTopRow || isLintel) {
      return accentColor;
    }
    // Subtle corner quoin accent on alternating rows at left/right edges
    if ((col === 0 || col === width - 1) && brickRow % 2 === 1) {
      return accentColor;
    }
    // Crisp, unified macaron pastel stucco wall
    if (brickRow === height - 2 && rand() < 0.12) {
      return accentColor;
    }
    return primaryColor;
  },

  pickPlateStackColors({ brickRow, isPlinth, primaryColor, accentColor }) {
    // Clean white architectural belt course right above plinth or at mid-wall
    if (isPlinth) {
      return [71, 19, accentColor];
    }
    if (brickRow === 1) {
      return [accentColor, primaryColor, primaryColor];
    }
    return [primaryColor, accentColor, primaryColor];
  },

  pickTexturedBrick({ isPlinth, isTopRow, isLintel, rand }, spanWidth) {
    if (spanWidth !== 2 || isLintel) return null;
    if (isPlinth) {
      return rand() < 0.55 ? '98283.dat' : null;
    }
    if (isTopRow) {
      return rand() < 0.45 ? '2877.dat' : null;
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, isPlinth, isTopRow, col, width, primaryColor, accentColor, rand }) {
    if (hostSnotType === '4070.dat' && rand() < 0.25) {
      return null;
    }
    const isCorner = col === 0 || col + spanWidth >= width;

    if (spanWidth === 2) {
      if (isTopRow) {
        // White European cornice dentils & molding
        return {
          partId: rand() < 0.55 ? '15573.dat' : '99563.dat',
          colorCode: accentColor,
        };
      }
      if (isPlinth) {
        return {
          partId: '99563.dat',
          colorCode: rand() < 0.7 ? 19 : 71,
        };
      }
      // Subtle pastel/white decorative facade panels
      return {
        partId: rand() < 0.55 ? '3069b.dat' : '99563.dat',
        colorCode: isCorner || rand() < 0.35 ? accentColor : primaryColor,
      };
    }

    // 1-stud relief: white stucco quoin or crisp decorative tile
    return {
      partId: '3070b.dat',
      colorCode: isTopRow || isCorner || rand() < 0.45 ? accentColor : primaryColor,
    };
  },
};
