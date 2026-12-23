import { GeneratedWall, PlacedBrick } from '../types/lego';
import { getTheme } from '../themes';

function formatNum(n: number): string {
  // Avoid -0 and floating noise
  const cleaned = Math.abs(n) < 1e-9 ? 0 : Math.round(n * 1000) / 1000;
  return String(cleaned);
}

export function buildLdrFilename(wall: GeneratedWall): string {
  const theme = getTheme(wall.config.themeId);
  const { width, height, seed, wallSlot } = wall.config;
  const slotPart = wallSlot ? `wall${wallSlot}` : 'wall';
  return `${theme.slug}-${slotPart}-${width}x${height}-seed${seed}.ldr`;
}

function brickToLdrLine(brick: PlacedBrick): string {
  const { x, y, z, matrix } = brick.ldraw;
  const matStr = matrix.map((v) => formatNum(v)).join(' ');
  return `1 ${brick.colorCode} ${formatNum(x)} ${formatNum(y)} ${formatNum(z)} ${matStr} ${brick.partId}`;
}

export function generateLdrContent(wall: GeneratedWall): string {
  const theme = getTheme(wall.config.themeId);
  const { width, height, seed, openingMode } = wall.config;
  const filename = buildLdrFilename(wall);

  const baseBricks = wall.bricks
    .filter((b) => b.layer === 'base')
    .sort((a, b) => a.plateBottom - b.plateBottom || a.col - b.col);

  const reliefBricks = wall.bricks
    .filter((b) => b.layer === 'relief')
    .sort((a, b) => b.ldraw.z - a.ldraw.z || a.plateBottom - b.plateBottom || a.col - b.col);

  const lines: string[] = [
    `0 BrickWall Ideas - ${theme.slug.toUpperCase()} Wall (${width}x${height}, Seed ${seed})`,
    `0 Name: ${filename}`,
    '0 Author: BrickWall Ideas (2.5D Modular LEGO Wall Studio)',
    '0 !LDRAW_ORG Unofficial_Model',
    `0 // Dimensions: ${width} studs wide x ${height} bricks tall (${height * 3} plates)`,
    `0 // Openings: ${openingMode} (${wall.openings.length} cutout${wall.openings.length === 1 ? '' : 's'})`,
    '0 // Coordinate Spec: 1 stud=20 LDU, 1 brick=24 LDU, 1 plate=8 LDU, +Y down, front=-Z',
    '0',
    '0 // --- LAYER 1: BASE SKELETON & SNOT ANCHORS (z = 0) ---',
    ...baseBricks.map(brickToLdrLine),
    '0 STEP',
    '0 // --- LAYER 2: 2.5D SURFACE RELIEF (z = -14 / -18 / -26 / -34) ---',
    ...reliefBricks.map(brickToLdrLine),
    '0 STEP',
    '0 NOFILE',
    '',
  ];

  return lines.join('\r\n');
}

export function triggerFileDownload(content: string | Blob, filename: string, mimeType?: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType ?? 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadLdrFile(wall: GeneratedWall): void {
  const content = generateLdrContent(wall);
  const filename = buildLdrFilename(wall);
  triggerFileDownload(content, filename, 'text/plain;charset=utf-8');
}
