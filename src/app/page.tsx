'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { DitherMode, ImageItem } from '@/lib/types';
import { DEFAULTS } from '@/lib/types';
import { processImage } from '@/lib/processing';
import ModeSelector from '@/components/ModeSelector';
import Controls from '@/components/Controls';
import DropZone from '@/components/DropZone';
import ImageCard from '@/components/ImageCard';

export default function Home() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [mode, setMode] = useState<DitherMode>('halftone');
  const [param, setParam] = useState(DEFAULTS.halftone);
  const [contrast, setContrast] = useState(1.0);
  const [dragOver, setDragOver] = useState(false);
  const dragCounterRef = useRef(0);

  // Refs for stable access in async processing
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const paramRef = useRef(param);
  paramRef.current = param;
  const contrastRef = useRef(contrast);
  contrastRef.current = contrast;
  const imagesRef = useRef(images);
  imagesRef.current = images;

  // Processing queue
  const queueRef = useRef<string[]>([]);
  const processingRef = useRef(false);
  const abortRef = useRef(new AbortController());

  const runProcessing = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;
    const signal = abortRef.current.signal;

    while (queueRef.current.length > 0 && !signal.aborted) {
      const id = queueRef.current.shift()!;
      const img = imagesRef.current.find((i) => i.id === id);
      if (!img) continue;

      setImages((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: 'processing' } : i)),
      );

      try {
        const url = await processImage(
          img.originalUrl,
          modeRef.current,
          paramRef.current,
          contrastRef.current,
        );

        if (signal.aborted) {
          URL.revokeObjectURL(url);
          break;
        }

        setImages((prev) =>
          prev.map((i) => {
            if (i.id !== id) return i;
            if (i.processedUrl) URL.revokeObjectURL(i.processedUrl);
            return { ...i, status: 'done', processedUrl: url };
          }),
        );
      } catch {
        setImages((prev) =>
          prev.map((i) => (i.id === id ? { ...i, status: 'done' } : i)),
        );
      }

      // Yield to UI between images
      await new Promise((r) => setTimeout(r, 0));
    }

    processingRef.current = false;
  }, []);

  // Add new images
  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (arr.length === 0) return;

      const newItems: ImageItem[] = arr.map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        originalUrl: URL.createObjectURL(f),
        processedUrl: null,
        status: 'pending' as const,
      }));

      setImages((prev) => [...prev, ...newItems]);
      queueRef.current.push(...newItems.map((i) => i.id));
      runProcessing();
    },
    [runProcessing],
  );

  // Reprocess all when settings change
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (imagesRef.current.length === 0) return;

    // Abort current processing
    abortRef.current.abort();
    abortRef.current = new AbortController();
    processingRef.current = false;

    // Mark all pending, keep old processedUrl visible while reprocessing
    setImages((prev) =>
      prev.map((img) => ({ ...img, status: 'pending' as const })),
    );

    queueRef.current = imagesRef.current.map((i) => i.id);
    setTimeout(() => runProcessing(), 10);
  }, [mode, param, contrast, runProcessing]);

  // Mode change resets param to default
  const handleModeChange = useCallback((newMode: DitherMode) => {
    setMode(newMode);
    setParam(DEFAULTS[newMode]);
  }, []);

  // Remove single image
  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img) {
        URL.revokeObjectURL(img.originalUrl);
        if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
    queueRef.current = queueRef.current.filter((qId) => qId !== id);
  }, []);

  // Clear all
  const clearAll = useCallback(() => {
    abortRef.current.abort();
    abortRef.current = new AbortController();
    processingRef.current = false;
    queueRef.current = [];

    imagesRef.current.forEach((img) => {
      URL.revokeObjectURL(img.originalUrl);
      if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
    });

    setImages([]);
  }, []);

  // Download one
  const downloadOne = useCallback((id: string) => {
    const img = imagesRef.current.find((i) => i.id === id);
    if (!img?.processedUrl) return;
    const a = document.createElement('a');
    a.download = `${img.name.replace(/\.[^.]+$/, '')}_${modeRef.current}.png`;
    a.href = img.processedUrl;
    a.click();
  }, []);

  // Download all as zip
  const downloadAll = useCallback(async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    for (const img of imagesRef.current) {
      if (!img.processedUrl) continue;
      const response = await fetch(img.processedUrl);
      const blob = await response.blob();
      zip.file(
        `${img.name.replace(/\.[^.]+$/, '')}_${modeRef.current}.png`,
        blob,
      );
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = `manga-dither-${modeRef.current}.zip`;
    a.href = url;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  // File input ref for "Add More"
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Count done
  const doneCount = images.filter((i) => i.status === 'done').length;

  // Grid columns based on image count
  const gridCols =
    images.length === 1
      ? 'grid-cols-1 max-w-3xl mx-auto'
      : images.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div
      className="relative min-h-screen"
      onDragEnter={(e) => {
        e.preventDefault();
        dragCounterRef.current++;
        setDragOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        e.preventDefault();
        dragCounterRef.current--;
        if (dragCounterRef.current === 0) setDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragCounterRef.current = 0;
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      {/* Paper texture */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none z-0 paper-texture" />

      {/* Full-page drag overlay */}
      {dragOver && (
        <div className="fixed inset-0 z-50 bg-paper/90 backdrop-blur-sm flex items-center justify-center">
          <div className="border-2 border-dashed border-ink rounded-lg p-16 text-center">
            <div className="text-5xl mb-4 opacity-40">墨</div>
            <div className="font-mono text-sm tracking-widest uppercase text-ink/60">
              Drop images to dither
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10 pb-20">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted mb-3">
            墨 &middot; Image Processing Studio
          </div>
          <h1 className="font-serif text-[clamp(36px,6vw,56px)] font-black leading-none tracking-tight">
            Manga Dither
          </h1>
          <p className="font-mono text-[13px] text-muted mt-2 tracking-wider">
            Transform photographs into ink &amp; screentone artwork
          </p>
        </header>

        <ModeSelector mode={mode} onModeChange={handleModeChange} />

        {images.length > 0 && (
          <Controls
            mode={mode}
            param={param}
            contrast={contrast}
            onParamChange={setParam}
            onContrastChange={setContrast}
            onDownloadAll={downloadAll}
            onClearAll={clearAll}
            onAddMore={() => fileInputRef.current?.click()}
            imageCount={images.length}
            doneCount={doneCount}
          />
        )}

        {images.length === 0 ? (
          <DropZone onFiles={handleFiles} />
        ) : (
          <div className={`grid gap-4 ${gridCols}`}>
            {images.map((img) => (
              <ImageCard
                key={img.id}
                image={img}
                onDownload={() => downloadOne(img.id)}
                onRemove={() => removeImage(img.id)}
              />
            ))}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            if (e.target.files?.length) handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-ink/10 text-center font-mono text-[10px] tracking-[0.15em] text-faded uppercase">
          All processing runs locally in your browser &middot; No uploads
        </footer>
      </div>
    </div>
  );
}
