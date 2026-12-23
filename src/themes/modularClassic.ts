import type { ThemeConfig } from './index';

/**
 * 9. 乐高经典街景立面 (LEGO Creator Modular Facade) — 22 Authentic Parts
 * Inspired by official LEGO Modular Buildings (Parisian Restaurant 10243, Detective's Office 10246,
 * Assembly Square 10255, Bookshop 10270, Jazz Club 10312):
 * - Built-in multi-layer ornate windows (Arched Window w/ Scroll Volutes & Flower Box,
 *   Jazz Stained-Glass Pediment Window, and Boutique Sloped Fabric Awning Window)
 * - Sculpted multi-layer cantilevered roof cornice (z = -18 -> -26 -> -34)
 * - Uses complex architectural LEGO elements: 60592/60601 windows, 3659 arch, 11477 curved slope,
 *   24201 inverted corbel, 85984 awning slope, 24246 medallion, 35480 rounded sill, 85861 scroll stud, 3665 cornice
 */
export const modularClassicTheme: ThemeConfig = {
  id: 'modular',
  slug: 'modular',
  defaultPrimaryColor: 84, // Medium Nougat warm European modular masonry (also great in 320 Dark Red / 378 Sand Blue / 28 Dark Tan)
  defaultAccentColor: 19, // Warm Tan classical stone window surrounds & arches (or 15 White!)
  palette: [84, 19, 15, 320, 72, 71, 47, 10, 29],
  parts: [
    // Basic structure & stackable plates (8)
    '3005.dat',
    '3004.dat',
    '3622.dat',
    '3010.dat',
    '3024.dat',
    '3023.dat',
    '3710.dat',
    '98283.dat',
    // SNOT anchors (2)
    '87087.dat',
    '11211.dat',
    // Built-in ornate window frames, glass & classical arch (3)
    '60592.dat',
    '60601.dat',
    '3659.dat',
    // Complex multi-layer sculpted sills, awnings, corbels, medallions & cornice (9)
    '11477.dat',
    '24201.dat',
    '85984.dat',
    '24246.dat',
    '35480.dat',
    '85861.dat',
    '3665.dat',
    '99563.dat',
    '3070b.dat',
    '15573.dat',
    '24866.dat',
    '4073.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: true,
  plateStackChance: 0.12,
  snotChance: 0.45,
  headlightChance: 0,
  doubleSnotChance: 0.7,

  pickBaseColor({ primaryColor, accentColor, isPlinth, isTopRow, isLintel }) {
    if (isPlinth) return 71;
    if (isTopRow) return 72;
    if (isLintel) return accentColor;
    return primaryColor;
  },

  pickPlateStackColors({ primaryColor, accentColor }) {
    return [71, accentColor, primaryColor];
  },

  pickTexturedBrick({ isPlinth, isTopRow, isLintel }, spanWidth) {
    if (spanWidth === 2 && !isPlinth && !isTopRow && !isLintel) {
      return '98283.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, primaryColor, accentColor }) {
    if (spanWidth === 2) {
      return { partId: '99563.dat', colorCode: primaryColor };
    }
    return { partId: '3070b.dat', colorCode: accentColor };
  },
};
