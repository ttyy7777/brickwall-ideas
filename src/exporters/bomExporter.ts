import { GeneratedWall, Language } from '../types/lego';
import { getLDrawColor } from '../data/ldrawColors';
import { getPartMeta } from '../data/ldrawParts';
import { getTheme } from '../themes';
import { triggerFileDownload } from './ldrExporter';

function csvEscape(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildBomBaseName(wall: GeneratedWall): string {
  const theme = getTheme(wall.config.themeId);
  const slotPart = wall.config.wallSlot ? `wall${wall.config.wallSlot}` : 'wall';
  return `${theme.slug}-${slotPart}-${wall.config.width}x${wall.config.height}-seed${wall.config.seed}`;
}

export function generateBomCsv(wall: GeneratedWall, lang: Language): string {
  const header =
    lang === 'zh'
      ? ['LDraw 零件号', 'BrickLink 零件号', '零件名称', 'LDraw 色号', 'BrickLink 色号', '颜色名称', '层级', '数量']
      : ['LDraw Part ID', 'BrickLink Item ID', 'Part Name', 'LDraw Color', 'BrickLink Color', 'Color Name', 'Layer', 'Quantity'];

  const rows = wall.bom.map((entry) => {
    const part = getPartMeta(entry.partId);
    const color = getLDrawColor(entry.colorCode);
    return [
      entry.partId,
      part.bricklinkId,
      lang === 'zh' ? part.nameZh : part.nameEn,
      entry.colorCode,
      color.bricklinkId,
      lang === 'zh' ? color.nameZh : color.nameEn,
      entry.layer,
      entry.count,
    ]
      .map(csvEscape)
      .join(',');
  });

  // Prepend UTF-8 BOM for clean Excel CJK rendering
  return '\uFEFF' + [header.map(csvEscape).join(','), ...rows].join('\r\n');
}

export function generateBrickLinkXml(wall: GeneratedWall): string {
  const items = wall.bom.map((entry) => {
    const part = getPartMeta(entry.partId);
    const color = getLDrawColor(entry.colorCode);
    return [
      '  <ITEM>',
      '    <ITEMTYPE>P</ITEMTYPE>',
      `    <ITEMID>${part.bricklinkId}</ITEMID>`,
      `    <COLOR>${color.bricklinkId}</COLOR>`,
      `    <MINQTY>${entry.count}</MINQTY>`,
      '  </ITEM>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<INVENTORY>',
    ...items,
    '</INVENTORY>',
    '',
  ].join('\n');
}

export function downloadBomCsv(wall: GeneratedWall, lang: Language): void {
  const csv = generateBomCsv(wall, lang);
  triggerFileDownload(csv, `${buildBomBaseName(wall)}-bom.csv`, 'text/csv;charset=utf-8');
}

export function downloadBrickLinkXml(wall: GeneratedWall): void {
  const xml = generateBrickLinkXml(wall);
  triggerFileDownload(
    xml,
    `${buildBomBaseName(wall)}-bricklink-wanted.xml`,
    'application/xml;charset=utf-8'
  );
}
