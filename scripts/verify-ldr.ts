import { generateWall } from '../src/engine/generator';
import { generateLdrContent, buildLdrFilename } from '../src/exporters/ldrExporter';
import { THEMES } from '../src/themes';
import { OpeningMode, OpeningAlign, DoorWidth, WindowPreset } from '../src/types/lego';

interface TestCase {
  width: number;
  height: number;
  openingMode: OpeningMode;
  openingAlign: OpeningAlign;
  doorWidth: DoorWidth;
  windowPreset: WindowPreset;
  windowSillBricks: number;
  seed: number;
}

const TEST_CASES: TestCase[] = [
  { width: 8, height: 6, openingMode: 'none', openingAlign: 'center', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 2, seed: 42 },
  { width: 8, height: 6, openingMode: 'single_window', openingAlign: 'center', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 2, seed: 101 },
  { width: 12, height: 8, openingMode: 'none', openingAlign: 'center', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 2, seed: 42 },
  { width: 12, height: 8, openingMode: 'single_door', openingAlign: 'left', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 2, seed: 77 },
  { width: 12, height: 8, openingMode: 'single_window', openingAlign: 'right', doorWidth: 4, windowPreset: '4x4', windowSillBricks: 2, seed: 88 },
  { width: 12, height: 8, openingMode: 'double_window', openingAlign: 'center', doorWidth: 4, windowPreset: '2x3', windowSillBricks: 2, seed: 99 },
  { width: 12, height: 8, openingMode: 'door_and_window', openingAlign: 'left', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 2, seed: 123 },
  { width: 16, height: 10, openingMode: 'double_window', openingAlign: 'center', doorWidth: 4, windowPreset: '4x3', windowSillBricks: 3, seed: 2026 },
  { width: 16, height: 10, openingMode: 'door_and_window', openingAlign: 'right', doorWidth: 4, windowPreset: '4x4', windowSillBricks: 2, seed: 555 },
  { width: 6, height: 5, openingMode: 'single_door', openingAlign: 'center', doorWidth: 2, windowPreset: '2x3', windowSillBricks: 1, seed: 7 },
  { width: 24, height: 16, openingMode: 'door_and_window', openingAlign: 'center', doorWidth: 4, windowPreset: '4x4', windowSillBricks: 3, seed: 9001 },
];

let totalRuns = 0;
let totalPartsChecked = 0;
let failures = 0;

for (const theme of THEMES) {
  for (const tc of TEST_CASES) {
    totalRuns++;
    const wall = generateWall({
      themeId: theme.id,
      width: tc.width,
      height: tc.height,
      seed: tc.seed,
      primaryColor: theme.defaultPrimaryColor,
      accentColor: theme.defaultAccentColor,
      openingMode: tc.openingMode,
      openingAlign: tc.openingAlign,
      doorWidth: tc.doorWidth,
      doorHeight: 6,
      windowPreset: tc.windowPreset,
      windowSillBricks: tc.windowSillBricks,
    });

    const ldr = generateLdrContent(wall);
    const filename = buildLdrFilename(wall);
    const partLines = ldr
      .split(/\r?\n/)
      .filter((line) => line.startsWith('1 '));

    totalPartsChecked += partLines.length;

    const lineErrors: string[] = [];

    if (!wall.validation.valid) {
      lineErrors.push(`Engine validation failed: ${wall.validation.errors.join('; ')}`);
    }
    if (partLines.length !== wall.bricks.length) {
      lineErrors.push(`LDR line count (${partLines.length}) != brick count (${wall.bricks.length})`);
    }

    const minX = -10;
    const maxX = tc.width * 20 - 10;

    for (const line of partLines) {
      const tokens = line.trim().split(/\s+/);
      if (tokens.length !== 15) {
        lineErrors.push(`Invalid LDR line token count (${tokens.length}): ${line}`);
        continue;
      }
      const nums = tokens.slice(1, 14).map(Number);
      if (nums.some((n) => !Number.isFinite(n))) {
        lineErrors.push(`NaN or Infinity detected in LDR line: ${line}`);
        continue;
      }
      const x = nums[1];
      const y = nums[2];
      const z = nums[3];
      if (x < minX || x > maxX) {
        lineErrors.push(`LDR X=${x} outside [${minX}, ${maxX}]: ${line}`);
      }
      if (y > 0 || y < -tc.height * 24) {
        lineErrors.push(`LDR Y=${y} outside [${-tc.height * 24}, 0]: ${line}`);
      }
      if (![0, -14, -18, -22, -26, -34].includes(z)) {
        lineErrors.push(`Unexpected LDR Z=${z}: ${line}`);
      }
    }

    if (lineErrors.length > 0) {
      failures++;
      console.error(`FAIL [${theme.id} ${tc.width}x${tc.height} ${tc.openingMode} -> ${filename}]:`);
      for (const e of lineErrors.slice(0, 5)) {
        console.error(`  - ${e}`);
      }
    }
  }
}

console.log('===============================================');
console.log(`BrickWall Ideas LDR Automated Verification`);
console.log(`Themes verified : ${THEMES.length} (${THEMES.map((t) => `${t.id}:${t.parts.length}p`).join(', ')})`);
console.log(`Scenarios tested: ${totalRuns}`);
console.log(`LDR lines parsed: ${totalPartsChecked}`);
console.log(`Failures        : ${failures}`);
console.log('===============================================');

if (failures > 0) {
  process.exit(1);
}
