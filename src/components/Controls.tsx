'use client';

import { DitherMode, PARAM_LABELS, PARAM_RANGES } from '@/lib/types';

type Props = {
  mode: DitherMode;
  param: number;
  contrast: number;
  onParamChange: (v: number) => void;
  onContrastChange: (v: number) => void;
  onDownloadAll: () => void;
  onClearAll: () => void;
  onAddMore: () => void;
  imageCount: number;
  doneCount: number;
};

export default function Controls({
  mode, param, contrast,
  onParamChange, onContrastChange,
  onDownloadAll, onClearAll, onAddMore,
  imageCount, doneCount,
}: Props) {
  const showParam = mode !== 'floyd';
  const allDone = doneCount === imageCount;

  return (
    <div className="mb-6 p-5 bg-ink/[0.03] border border-ink/[0.08]">
      <div className="flex flex-wrap gap-x-8 gap-y-5 items-end">
        {showParam && (
          <div className="flex-1 min-w-[180px]">
            <label className="block font-mono text-[11px] tracking-[0.08em] uppercase text-muted mb-3">
              {PARAM_LABELS[mode]} &mdash; {param}
            </label>
            <input
              type="range"
              min={PARAM_RANGES[mode][0]}
              max={PARAM_RANGES[mode][1]}
              step={1}
              value={param}
              onChange={(e) => onParamChange(Number(e.target.value))}
              className="slider-ink"
            />
          </div>
        )}

        <div className="flex-1 min-w-[180px]">
          <label className="block font-mono text-[11px] tracking-[0.08em] uppercase text-muted mb-3">
            Contrast &mdash; {contrast.toFixed(1)}
          </label>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={contrast}
            onChange={(e) => onContrastChange(Number(e.target.value))}
            className="slider-ink"
          />
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!allDone && (
            <div className="font-mono text-[10px] text-muted tracking-wider mr-2">
              {doneCount}/{imageCount}
            </div>
          )}
          <button
            onClick={onAddMore}
            className="px-4 py-2.5 border border-ink/20 font-mono text-[11px] tracking-[0.06em]
                       uppercase text-muted hover:border-ink hover:text-ink transition-colors"
          >
            + Add
          </button>
          <button
            onClick={onDownloadAll}
            disabled={!allDone}
            className="px-4 py-2.5 bg-ink text-paper font-mono text-[11px] tracking-[0.06em]
                       uppercase disabled:opacity-30 hover:bg-ink/80 transition-colors"
          >
            &#8595; Save All
          </button>
          <button
            onClick={onClearAll}
            className="px-4 py-2.5 border border-ink/20 font-mono text-[11px] tracking-[0.06em]
                       uppercase text-muted hover:border-red-500 hover:text-red-600 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
