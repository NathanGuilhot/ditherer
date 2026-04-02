'use client';

import { DitherMode, MODES } from '@/lib/types';

type Props = {
  mode: DitherMode;
  onModeChange: (mode: DitherMode) => void;
};

export default function ModeSelector({ mode, onModeChange }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
      {MODES.map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className={`
              group relative px-3 py-3 text-left border transition-all duration-200
              font-mono text-xs tracking-wide
              ${active
                ? 'bg-ink text-paper border-ink'
                : 'bg-transparent text-ink border-ink/30 hover:border-ink'
              }
            `}
          >
            <div className="font-bold mb-0.5">{m.name}</div>
            <div className={`text-[10px] ${active ? 'text-paper/50' : 'text-muted'}`}>
              {m.desc}
            </div>
          </button>
        );
      })}
    </div>
  );
}
