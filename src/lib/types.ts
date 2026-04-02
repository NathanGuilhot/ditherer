export type DitherMode = 'halftone' | 'crosshatch' | 'stipple' | 'lines' | 'floyd' | 'ordered';

export type ImageItem = {
  id: string;
  name: string;
  originalUrl: string;
  processedUrl: string | null;
  status: 'pending' | 'processing' | 'done';
};

export const MODES: { id: DitherMode; name: string; desc: string }[] = [
  { id: 'halftone', name: 'Screentone', desc: 'Classic manga halftone dots' },
  { id: 'crosshatch', name: 'Crosshatch', desc: 'Pen & ink hatching layers' },
  { id: 'stipple', name: 'Stipple', desc: 'Pointillist ink dots' },
  { id: 'lines', name: 'Scan Lines', desc: 'Variable-weight line work' },
  { id: 'floyd', name: 'Error Diffusion', desc: 'Floyd-Steinberg dithering' },
  { id: 'ordered', name: 'Bayer Matrix', desc: 'Structured ordered pattern' },
];

export const DEFAULTS: Record<DitherMode, number> = {
  halftone: 6, crosshatch: 5, stipple: 8, lines: 4, floyd: 1, ordered: 2,
};

export const PARAM_LABELS: Record<DitherMode, string> = {
  halftone: 'Dot Size', crosshatch: 'Line Gap', stipple: 'Density',
  lines: 'Line Gap', floyd: '', ordered: 'Pixel Scale',
};

export const PARAM_RANGES: Record<DitherMode, [number, number]> = {
  halftone: [3, 16], crosshatch: [3, 12], stipple: [2, 20],
  lines: [3, 12], floyd: [1, 1], ordered: [1, 5],
};
