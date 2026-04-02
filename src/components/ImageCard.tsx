'use client';

import { useState } from 'react';
import type { ImageItem } from '@/lib/types';

type Props = {
  image: ImageItem;
  onDownload: () => void;
  onRemove: () => void;
};

export default function ImageCard({ image, onDownload, onRemove }: Props) {
  const [comparing, setComparing] = useState(false);
  const hasResult = !!image.processedUrl;
  const isWorking = image.status === 'pending' || image.status === 'processing';

  return (
    <div className="group relative bg-paper border border-ink/[0.08] overflow-hidden">
      {/* Image area */}
      <div className="relative">
        {hasResult ? (
          <>
            {/* Processed image */}
            <img
              src={image.processedUrl!}
              alt={`${image.name} — dithered`}
              className={`
                w-full block transition-opacity duration-150
                ${comparing ? 'opacity-0' : 'opacity-100'}
                ${isWorking ? 'opacity-40' : ''}
              `}
              draggable={false}
            />
            {/* Original for comparison */}
            <img
              src={image.originalUrl}
              alt={`${image.name} — original`}
              className={`
                absolute inset-0 w-full h-full object-cover grayscale
                transition-opacity duration-150 pointer-events-none
                ${comparing ? 'opacity-100' : 'opacity-0'}
              `}
              draggable={false}
            />
          </>
        ) : (
          /* Loading skeleton */
          <div className="aspect-[4/3] flex items-center justify-center shimmer-bg animate-shimmer">
            <span className="font-mono text-xs text-muted tracking-widest uppercase animate-pulse">
              Processing&hellip;
            </span>
          </div>
        )}

        {/* Processing overlay on reprocess */}
        {isWorking && hasResult && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-[11px] text-ink tracking-widest uppercase animate-pulse">
              Processing&hellip;
            </span>
          </div>
        )}

        {/* Hover action bar */}
        <div
          className="absolute bottom-0 inset-x-0 bg-ink/85 backdrop-blur-sm
                     py-2 px-3 flex items-center justify-between
                     translate-y-full group-hover:translate-y-0
                     transition-transform duration-200 ease-out"
        >
          <span className="font-mono text-[10px] text-paper/50 truncate max-w-[50%]">
            {image.name}
          </span>
          <div className="flex items-center gap-1">
            {/* Compare */}
            <button
              onMouseDown={() => setComparing(true)}
              onMouseUp={() => setComparing(false)}
              onMouseLeave={() => setComparing(false)}
              onTouchStart={() => setComparing(true)}
              onTouchEnd={() => setComparing(false)}
              className="px-2 py-1 text-paper/70 hover:text-paper font-mono text-[10px]
                         uppercase tracking-wider transition-colors select-none"
              title="Hold to compare"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
            {/* Download */}
            <button
              onClick={onDownload}
              disabled={!hasResult}
              className="px-2 py-1 text-paper/70 hover:text-paper font-mono text-[10px]
                         uppercase tracking-wider transition-colors disabled:opacity-30"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
            {/* Remove */}
            <button
              onClick={onRemove}
              className="px-2 py-1 text-paper/70 hover:text-red-400 font-mono text-[10px]
                         uppercase tracking-wider transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
