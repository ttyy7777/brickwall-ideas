import { GeneratedWall } from '../types/lego';
import { buildBomBaseName } from './bomExporter';
import { triggerFileDownload } from './ldrExporter';

/**
 * Rasterize the live 2.5D SVG preview element into a crisp 3x high-resolution PNG.
 */
export async function downloadWallPng(
  svgElement: SVGSVGElement | null,
  wall: GeneratedWall
): Promise<void> {
  if (!svgElement) return;

  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const viewBox = svgElement.viewBox.baseVal;
  const vbWidth = viewBox && viewBox.width > 0 ? viewBox.width : 800;
  const vbHeight = viewBox && viewBox.height > 0 ? viewBox.height : 520;

  const scale = 3;
  const targetW = Math.round(vbWidth * scale);
  const targetH = Math.round(vbHeight * scale);

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(targetW));
  clone.setAttribute('height', String(targetH));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clean LEGO Ideas studio white card backdrop
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0)
    );
    if (pngBlob) {
      triggerFileDownload(pngBlob, `${buildBomBaseName(wall)}-preview.png`);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
