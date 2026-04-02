import type { DitherMode } from './types';
import {
  getGrayscale, halftone, crosshatch, stipple,
  scanLines, floydSteinberg, orderedDither,
} from './dither';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export async function processImage(
  originalUrl: string,
  mode: DitherMode,
  param: number,
  contrast: number,
): Promise<string> {
  const img = await loadImage(originalUrl);

  const maxDim = 1200;
  let w = img.naturalWidth, h = img.naturalHeight;
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(img, 0, 0, w, h);
  const srcData = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < srcData.data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      let v = srcData.data[i + c] / 255;
      v = (v - 0.5) * contrast + 0.5;
      srcData.data[i + c] = Math.max(0, Math.min(255, v * 255));
    }
  }
  ctx.putImageData(srcData, 0, 0);

  const gray = getGrayscale(ctx.getImageData(0, 0, w, h));

  switch (mode) {
    case 'halftone': halftone(ctx, gray, w, h, param); break;
    case 'crosshatch': crosshatch(ctx, gray, w, h, param); break;
    case 'stipple': stipple(ctx, gray, w, h, param); break;
    case 'lines': scanLines(ctx, gray, w, h, param); break;
    case 'floyd': floydSteinberg(ctx, gray, w, h); break;
    case 'ordered': orderedDither(ctx, gray, w, h, param); break;
  }

  return new Promise<string>((resolve) => {
    canvas.toBlob((blob) => {
      resolve(URL.createObjectURL(blob!));
    }, 'image/png');
  });
}
