import type { ThemeConfig } from './index';

/**
 * 2. 欧式复古街景红砖墙 (Vintage Street Brick) — 16 Authentic Parts
 * Cohesive warm terracotta/red-brown brick palette inspired by European modular streets:
 * ~82% unified primary terracotta brick, subtle dark-brown/reddish-brown depth,
 * and sparse 1-plate-thick horizontal accent strips (Dark Red / Orange / Dark Brown / rare Tan).
 */
export const vintageBrickTheme: ThemeConfig = {
  id: 'vintage',
  slug: 'vintage',
  defaultPrimaryColor: 484, // Dark Orange (Warm Terracotta Brick)
  defaultAccentColor: 320, // Dark Red (restrained accent brick & thin plate strips)
  palette: [484, 70, 320, 308, 25, 19, 72],
  parts: [
    // Base & Masonry (8) — 16 authentic parts total (no 3623.dat)
    '98283.dat',
    '3005.dat',
    '3004.dat',
    '3622.dat',
    '3010.dat',
    '3024.dat',
    '3023.dat',
    '3710.dat',
    // Texture & 2.5D Relief (8)
    '2877.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    '3070b.dat',
    '3069b.dat',
    '15573.dat',
    '99563.dat',
  ],
  plinthRows: 1,
  hasCorniceTop: false,
  plateStackChance: 0.36, // Signature thin 1-plate horizontal accent strips like Fig. 2
  snotChance: 0.2,
  headlightChance: 0.25,
  doubleSnotChance: 0.62,

  pickBaseColor({ primaryColor, accentColor, isLintel, rand }) {
    // Keep lintels and full-height bricks highly cohesive — no chaotic color confetti!
    if (isLintel) {
      return rand() < 0.78 ? primaryColor : 70;
    }
    const r = rand();
    if (r < 0.8) return primaryColor; // Dominant warm terracotta brick
    if (r < 0.94) return 70; // Harmonious reddish-brown brick
    return accentColor; // Restrained dark-red accent brick
  },

  pickPlateStackColors({ brickRow, primaryColor, accentColor, rand }) {
    // Bottom course: subtle dark gray/brown curb on the very bottom plate, then warm brick above
    if (brickRow === 0) {
      return [72, primaryColor, primaryColor];
    }

    // Middle wall: 2 plates in primary terracotta + 1 sparse thin horizontal accent plate (exact Fig. 2 look!)
    const accentRoll = rand();
    let stripColor = accentColor; // Dark Red (320)
    if (accentRoll < 0.34) {
      stripColor = accentColor;
    } else if (accentRoll < 0.58) {
      stripColor = 25; // Crisp warm Orange highlight strip
    } else if (accentRoll < 0.86) {
      stripColor = 308; // Deep Dark Brown brick shadow strip
    } else {
      stripColor = 19; // Rare single Tan mortar/stone highlight strip
    }

    // Place the single thin accent strip on bottom, middle, or top plate slot
    const slot = Math.floor(rand() * 3);
    const baseAlt = rand() < 0.82 ? primaryColor : 70;
    if (slot === 0) return [stripColor, primaryColor, baseAlt];
    if (slot === 1) return [primaryColor, stripColor, baseAlt];
    return [baseAlt, primaryColor, stripColor];
  },

  pickTexturedBrick({ isLintel, rand }, spanWidth) {
    if (spanWidth !== 2 || isLintel) return null;
    const r = rand();
    if (r < 0.66) return '98283.dat'; // Rich running-bond masonry brick lines
    if (r < 0.74) return '2877.dat';
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, primaryColor, accentColor, rand }) {
    if (hostSnotType === '4070.dat' && rand() < 0.35) {
      return null;
    }

    // Keep 2.5D relief strictly within the cohesive warm brick family (no clashing gray/tan blocks)
    const brickColor =
      rand() < 0.72 ? primaryColor : rand() < 0.9 ? 70 : accentColor;

    if (spanWidth === 2) {
      const r = rand();
      if (r < 0.45) {
        return { partId: '99563.dat', colorCode: brickColor };
      }
      if (r < 0.78) {
        return { partId: '3069b.dat', colorCode: brickColor };
      }
      return { partId: '15573.dat', colorCode: brickColor };
    }

    return {
      partId: '3070b.dat',
      colorCode: brickColor,
    };
  },
};
