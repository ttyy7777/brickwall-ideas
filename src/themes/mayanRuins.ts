import type { ReliefChoice, ThemeConfig } from './index';

/**
 * 8. 玛雅遗迹 (Mayan Jungle Temple) — 19 Authentic Parts
 * Faithfully inspired by Reference Fig. 2:
 * - Thick, sculptural MULTI-LAYER PROTRUDING STONE RELIEF (up to 3 stacked SNOT layers: z=-18 -> -26 -> -34!)
 *   using real studded plates (3023 / 3024 / 3710) behind beveled stone ingots (99563) & pyramid slopes (54200)
 * - Sun-bleached Light Bluish Gray (#71) & Dark Bluish Gray (#72) temple limestone with recessed dark shadow niches
 * - Overgrown jungle moss & creeping foliage in Olive Green (#326), Dark Green (#288), Green (#2) & rare Red (#4) blossoms
 */
export const mayanRuinsTheme: ThemeConfig = {
  id: 'mayan',
  slug: 'mayan',
  defaultPrimaryColor: 71, // Light Bluish Gray weathered limestone (matching Fig. 2)
  defaultAccentColor: 326, // Olive Green mossy stone & jungle foliage
  palette: [71, 72, 326, 288, 2, 10, 70, 4],
  parts: [
    // Basic structure & stackable SNOT stone plates (8)
    '3005.dat',
    '3004.dat',
    '3622.dat',
    '3010.dat',
    '3024.dat',
    '3023.dat',
    '3623.dat',
    '3710.dat',
    // Carved stone masonry, roots & SNOT anchors (5)
    '98283.dat',
    '3062b.dat',
    '87087.dat',
    '4070.dat',
    '11211.dat',
    // Multi-Layer Stepped Stone Relief & Jungle Overgrowth (6)
    '99563.dat',
    '3070b.dat',
    '3069b.dat',
    '54200.dat',
    '24866.dat',
    '4073.dat',
  ],
  plinthRows: 2,
  hasCorniceTop: false,
  plateStackChance: 0.26,
  snotChance: 0.56, // High SNOT coverage so the Mayan wall feels massive & deeply sculpted, never thin!
  headlightChance: 0.24,
  doubleSnotChance: 0.64,
  allowFourStudBeam: true,

  pickBaseColor({ brickRow, primaryColor, accentColor, isPlinth, isLintel, rand }) {
    if (isPlinth) {
      const r = rand();
      if (r < 0.62) return primaryColor;
      if (r < 0.88) return 72; // Heavy dark limestone shadow stones
      return accentColor; // Moss-stained base block
    }
    if (isLintel) {
      return rand() < 0.72 ? primaryColor : 72;
    }
    const r = rand();
    if (r < 0.7) return primaryColor;
    if (r < 0.88) return 72;
    if (r < 0.96) return accentColor; // Weathered olive moss stone (seen in Fig. 2)
    return brickRow <= 3 ? 70 : 71; // Occasional creeping tree root color near base
  },

  pickPlateStackColors({ primaryColor, accentColor, rand }) {
    const c1 = rand() < 0.7 ? primaryColor : 72;
    const c2 = rand() < 0.28 ? accentColor : rand() < 0.7 ? primaryColor : 72;
    const c3 = primaryColor;
    return [c1, c2, c3];
  },

  pickTexturedBrick({ isLintel, isJamb, rand }, spanWidth) {
    if (isLintel) return null;
    if (spanWidth === 2) {
      return rand() < 0.58 ? '98283.dat' : null;
    }
    if (!isJamb && rand() < 0.22) {
      return '3062b.dat';
    }
    return null;
  },

  pickRelief({ spanWidth, hostSnotType, primaryColor, accentColor, rand }) {
    if (hostSnotType === '4070.dat' && rand() < 0.45) {
      return null; // Deep dark carved temple shadow pocket
    }
    if (spanWidth === 4) {
      return { partId: '3710.dat', colorCode: rand() < 0.75 ? primaryColor : 72 };
    }
    if (spanWidth === 2) {
      return {
        partId: rand() < 0.65 ? '99563.dat' : '3069b.dat',
        colorCode: rand() < 0.72 ? primaryColor : 72,
      };
    }
    if (rand() < 0.35) {
      return { partId: '24866.dat', colorCode: rand() < 0.5 ? accentColor : 288 };
    }
    return {
      partId: rand() < 0.6 ? '54200.dat' : '3070b.dat',
      colorCode: rand() < 0.7 ? primaryColor : 72,
    };
  },

  /**
   * Multi-Layer Stepped Mayan Stone Relief:
   * - Lower courses (rows 0-2): heavy 2 to 3-layer protruding stone buttresses (z=-18 -> -26 -> -34)
   * - Mid courses (rows 3..H-3): sculpted 1 to 2-layer protruding temple blocks (z=-18 -> -26) + jungle vines
   * - Upper courses: stepped stone ledges & overhanging moss
   */
  pickReliefStack({ spanWidth, hostSnotType, brickRow, height, primaryColor, accentColor, rand }) {
    // Deep recessed carved shadow pockets on 4070 headlight bricks
    if (hostSnotType === '4070.dat') {
      const r = rand();
      if (r < 0.42) return null; // Open dark recessed temple crevice
      if (spanWidth === 2) {
        return [{ partId: '99563.dat', colorCode: rand() < 0.6 ? 72 : primaryColor }];
      }
      // Jungle foliage sprouting from stone crack
      if (r < 0.75) {
        return [{ partId: '24866.dat', colorCode: rand() < 0.5 ? 288 : rand() < 0.85 ? accentColor : 2 }];
      }
      return [{ partId: '54200.dat', colorCode: 72 }];
    }

    const plateForSpan =
      spanWidth === 4 ? '3710.dat' : spanWidth === 2 ? '3023.dat' : '3024.dat';

    const stoneColor = () => (rand() < 0.72 ? primaryColor : rand() < 0.92 ? 72 : accentColor);
    const jungleColor = () => {
      const jr = rand();
      if (jr < 0.34) return accentColor; // Olive Green
      if (jr < 0.64) return 288; // Dark Green
      if (jr < 0.84) return 2; // Green
      if (jr < 0.94) return 10; // Bright Green
      return 4; // Rare bright red tropical flower blossom (seen in Fig. 2!)
    };

    const isLowerButtress = brickRow <= 2;
    const isUpperTier = brickRow >= height - 2;

    // 4-stud stepped horizontal Mayan stone ledge (2-layer protrusion)
    if (spanWidth === 4) {
      const stack: ReliefChoice[] = [{ partId: '3710.dat', colorCode: stoneColor() }];
      if (!isUpperTier && rand() < 0.75) {
        stack.push({ partId: '3710.dat', colorCode: stoneColor() });
      }
      return stack;
    }

    // 2-stud massive protruding temple stone blocks (1 to 3 layers!)
    if (spanWidth === 2) {
      const capPart = rand() < 0.68 ? '99563.dat' : '3069b.dat';
      if (isLowerButtress && rand() < 0.52) {
        // 3-layer heavy stepped pyramid buttress (z=-18 -> -26 -> -34)
        return [
          { partId: plateForSpan, colorCode: stoneColor() },
          { partId: plateForSpan, colorCode: stoneColor() },
          { partId: capPart, colorCode: stoneColor() },
        ];
      }
      if (!isUpperTier && rand() < 0.68) {
        // 2-layer thick protruding carved block (z=-18 -> -26)
        return [
          { partId: plateForSpan, colorCode: stoneColor() },
          { partId: capPart, colorCode: stoneColor() },
        ];
      }
      // 1-layer stone relief
      return [{ partId: capPart, colorCode: stoneColor() }];
    }

    // 1-stud stepped bevel stone, thick buttress corner, or creeping jungle foliage
    const foliageChance = brickRow <= 4 ? 0.36 : 0.22;
    if (rand() < foliageChance) {
      const fColor = jungleColor();
      const fPart = fColor === 4 ? '4073.dat' : rand() < 0.78 ? '24866.dat' : '4073.dat';
      if (isLowerButtress && rand() < 0.55) {
        // Foliage perched on a protruding stone ledge (2 layers: stone plate -> flower/moss)
        return [
          { partId: '3024.dat', colorCode: stoneColor() },
          { partId: fPart, colorCode: fColor },
        ];
      }
      return [{ partId: fPart, colorCode: fColor }];
    }

    const cap1 = rand() < 0.62 ? '54200.dat' : '3070b.dat';
    if (isLowerButtress && rand() < 0.45) {
      // 3-layer stepped sloped stone block
      return [
        { partId: '3024.dat', colorCode: stoneColor() },
        { partId: '3024.dat', colorCode: stoneColor() },
        { partId: cap1, colorCode: stoneColor() },
      ];
    }
    if (!isUpperTier && rand() < 0.62) {
      // 2-layer protruding sloped stone
      return [
        { partId: '3024.dat', colorCode: stoneColor() },
        { partId: cap1, colorCode: stoneColor() },
      ];
    }
    return [{ partId: cap1, colorCode: stoneColor() }];
  },
};
