'use client';

import { useState, useRef } from 'react';

type Props = {
  onFiles: (files: FileList | File[]) => void;
};

export default function DropZone({ onFiles }: Props) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`
        relative border-2 border-dashed min-h-[400px]
        flex items-center justify-center cursor-pointer
        transition-all duration-300
        ${over ? 'border-ink bg-ink/[0.04]' : 'border-ink/20 hover:border-ink/40'}
      `}
    >
      <div className="text-center px-8 py-16">
        <div className={`text-6xl mb-6 transition-opacity ${over ? 'opacity-60' : 'opacity-20'}`}>
          墨
        </div>
        <div className="font-mono text-sm text-muted tracking-wider mb-2">
          {over ? 'Release to upload' : 'Drop images here or click to upload'}
        </div>
        <div className="font-mono text-[11px] text-faded tracking-wider">
          JPG, PNG, WebP &middot; Multiple files supported
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />
    </div>
  );
}
