'use client';

import { useRef, useState } from 'react';
import { Upload, X, Box, Film } from 'lucide-react';
import { saveFile, useFileURL } from '@/lib/files';

export function FileField({
  label, accept, fileId, onChange, kind = 'image', hint,
}: {
  label: string;
  accept: string;
  fileId?: string;
  onChange: (id: string | undefined) => void;
  kind?: 'image' | 'video' | 'model';
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = useFileURL(kind !== 'model' ? fileId : undefined);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      onChange(await saveFile(file));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input ref={inputRef} type="file" accept={accept} onChange={pick} className="hidden" />

      {fileId ? (
        <div className="flex items-center gap-3 rounded-xl border border-black/10 p-2.5 dark:border-white/10">
          {kind === 'image' && url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="preview" className="h-14 w-14 rounded-lg object-cover" />
          ) : kind === 'video' && url ? (
            <video src={url} className="h-14 w-20 rounded-lg object-cover" muted />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-50 dark:bg-white/5">
              {kind === 'model' ? <Box className="h-6 w-6 text-brand-600" /> : <Film className="h-6 w-6 text-brand-600" />}
            </span>
          )}
          <span className="flex-1 truncate text-sm text-black/60 dark:text-white/60">
            {kind === 'model' ? '3D model attached (.glb)' : kind === 'video' ? 'Video attached' : 'Image attached'}
          </span>
          <button type="button" onClick={() => onChange(undefined)} className="rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10" aria-label="Remove file">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-black/15 py-4 text-sm text-black/55 transition hover:border-brand-400 hover:text-brand-700 dark:border-white/15 dark:text-white/55"
        >
          <Upload className="h-4 w-4" />
          {busy ? 'Uploading…' : `Upload ${kind === 'model' ? '.glb file' : kind}`}
        </button>
      )}
      {hint && <p className="mt-1 text-xs text-black/45 dark:text-white/45">{hint}</p>}
    </div>
  );
}
