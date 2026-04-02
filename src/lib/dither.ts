export function getGrayscale(imageData: ImageData): Float32Array {
  const { data, width, height } = imageData;
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    const j = i * 4;
    gray[i] = (0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2]) / 255;
  }
  return gray;
}

export function halftone(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number, dotSize: number, angle = 15,
) {
  ctx.fillStyle = '#f5f0e8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1a1a1a';
  const step = dotSize;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const diagonal = Math.sqrt(w * w + h * h);
  for (let gy = -diagonal; gy < diagonal; gy += step) {
    for (let gx = -diagonal; gx < diagonal; gx += step) {
      const x = Math.round(cos * gx - sin * gy + w / 2);
      const y = Math.round(sin * gx + cos * gy + h / 2);
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const sx = Math.max(0, Math.min(w - 1, x));
      const sy = Math.max(0, Math.min(h - 1, y));
      let sum = 0, count = 0;
      const r = Math.floor(step / 2);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const px = sx + dx, py = sy + dy;
          if (px >= 0 && px < w && py >= 0 && py < h) {
            sum += gray[py * w + px];
            count++;
          }
        }
      }
      const brightness = count > 0 ? sum / count : 1;
      const darkness = 1 - brightness;
      const radius = (step / 2) * Math.sqrt(darkness) * 0.95;
      if (radius > 0.4) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function crosshatch(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number, lineSpacing: number,
) {
  ctx.fillStyle = '#f5f0e8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1a1a1a';
  const angles = [45, -45, 0, 90];
  const thresholds = [0.75, 0.55, 0.35, 0.18];
  const step = lineSpacing;
  const blockSize = Math.max(3, Math.floor(step * 1.5));
  for (let layerIdx = 0; layerIdx < angles.length; layerIdx++) {
    const angle = (angles[layerIdx] * Math.PI) / 180;
    const threshold = thresholds[layerIdx];
    ctx.lineWidth = Math.max(0.6, step * 0.12);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const diagonal = Math.sqrt(w * w + h * h);
    for (let offset = -diagonal; offset < diagonal; offset += step) {
      const segments: { sx: number; sy: number; ex: number; ey: number }[] = [];
      let inStroke = false;
      let startX = 0, startY = 0;
      for (let t = -diagonal; t < diagonal; t += 2) {
        const x = Math.round(w / 2 + cos * t - sin * offset);
        const y = Math.round(h / 2 + sin * t + cos * offset);
        if (x < 0 || x >= w || y < 0 || y >= h) {
          if (inStroke) { segments.push({ sx: startX, sy: startY, ex: x, ey: y }); inStroke = false; }
          continue;
        }
        let sum = 0, count = 0;
        const r = Math.floor(blockSize / 2);
        for (let dy = -r; dy <= r; dy += 2) {
          for (let dx = -r; dx <= r; dx += 2) {
            const px = Math.min(w - 1, Math.max(0, x + dx));
            const py = Math.min(h - 1, Math.max(0, y + dy));
            sum += gray[py * w + px]; count++;
          }
        }
        const brightness = sum / count;
        if (brightness < threshold) {
          if (!inStroke) { startX = x; startY = y; inStroke = true; }
        } else {
          if (inStroke) { segments.push({ sx: startX, sy: startY, ex: x, ey: y }); inStroke = false; }
        }
      }
      if (inStroke) segments.push({ sx: startX, sy: startY, ex: startX, ey: startY });
      for (const seg of segments) {
        ctx.beginPath();
        ctx.moveTo(seg.sx, seg.sy);
        ctx.lineTo(seg.ex, seg.ey);
        ctx.stroke();
      }
    }
  }
}

export function stipple(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number, density: number,
) {
  ctx.fillStyle = '#f5f0e8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1a1a1a';
  const totalDots = w * h * density * 0.003;
  const dotRadius = Math.max(0.5, Math.min(1.4, w / 600));
  for (let i = 0; i < totalDots; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const ix = Math.min(w - 1, Math.floor(x));
    const iy = Math.min(h - 1, Math.floor(y));
    const brightness = gray[iy * w + ix];
    const darkness = 1 - brightness;
    if (Math.random() < darkness * darkness * 1.8) {
      const r = dotRadius * (0.5 + darkness * 0.8);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function scanLines(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number, lineGap: number,
) {
  ctx.fillStyle = '#f5f0e8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineCap = 'round';
  for (let y = 0; y < h; y += lineGap) {
    ctx.beginPath();
    let moved = false;
    for (let x = 0; x < w; x += 1) {
      let sum = 0, count = 0;
      const r = Math.floor(lineGap / 2);
      for (let dy = -r; dy <= r; dy++) {
        const py = Math.min(h - 1, Math.max(0, y + dy));
        sum += gray[py * w + x]; count++;
      }
      const brightness = sum / count;
      const thickness = (1 - brightness) * lineGap * 0.85;
      if (thickness < 0.3) {
        if (moved) { ctx.stroke(); ctx.beginPath(); moved = false; }
        continue;
      }
      ctx.lineWidth = thickness;
      if (!moved) { ctx.moveTo(x, y); moved = true; }
      else ctx.lineTo(x, y);
    }
    if (moved) ctx.stroke();
  }
}

export function floydSteinberg(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number,
) {
  const buf = new Float32Array(gray);
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const old = buf[i];
      const nw = old < 0.5 ? 0 : 1;
      const err = old - nw;
      const oi = i * 4;
      const v = nw === 1 ? 245 : 26;
      out[oi] = v;
      out[oi + 1] = v === 245 ? 240 : 26;
      out[oi + 2] = v === 245 ? 232 : 26;
      out[oi + 3] = 255;
      if (x + 1 < w) buf[i + 1] += err * 7 / 16;
      if (y + 1 < h) {
        if (x > 0) buf[i + w - 1] += err * 3 / 16;
        buf[i + w] += err * 5 / 16;
        if (x + 1 < w) buf[i + w + 1] += err * 1 / 16;
      }
    }
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

export function orderedDither(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  gray: Float32Array, w: number, h: number, scale: number,
) {
  const bayer8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
  ];
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const bx = Math.floor(x / scale) % 8;
      const by = Math.floor(y / scale) % 8;
      const threshold = bayer8[by][bx] / 64;
      const nw = gray[i] > threshold ? 1 : 0;
      const oi = i * 4;
      const v = nw === 1 ? 245 : 26;
      out[oi] = v;
      out[oi + 1] = v === 245 ? 240 : 26;
      out[oi + 2] = v === 245 ? 232 : 26;
      out[oi + 3] = 255;
    }
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}
