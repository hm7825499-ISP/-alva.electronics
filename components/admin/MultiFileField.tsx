'use client';

import { useRef, useState } from 'react';
import { Plus, X, Film } from 'lucide-react';
import { saveFile, useFileURL } from '@/lib/files';

function Thumb({ id, kind, onRemove }: { id: string; kind: 'image' | 'video'; onRemove: () => void }) {
  const url = useFileURL(id);
  return (
    <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
      {kind === 'image' && url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : kind === 'video' && url ? (
        <video src={url} className="h-full w-full object-cover" muted />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-brand-50 dark:bg-white/5">
          <Film className="h-5 w-5 text-brand-600" />
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
        aria-label="Remove"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function MultiFileField({
  label, accept, ids, onChange, kind, hint,
}: {
  label: string;
  accept: string;
  ids: string[];
  onChange: (ids: string[]) => void;
  kind: 'image' | 'video';
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    try {
      const newIds: string[] = [];
      for (const f of files) newIds.push(await saveFile(f));
      onChange([...ids, ...newIds]);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input ref={inputRef} type="file" accept={accept} multiple onChange={pick} className="hidden" />
      <div className="flex flex-wrap gap-2.5">
        {ids.map((id) => (
          <Thumb key={id} id={id} kind={kind} onRemove={() => onChange(ids.filter((x) => x !== id))} />
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/15 text-xs text-black/50 transition hover:border-brand-400 hover:text-brand-700 dark:border-white/15 dark:text-white/50"
        >
          <Plus className="h-5 w-5" />
          {busy ? '…' : 'Add'}
        </button>
      </div>
      {hint && <p className="mt-1 text-xs text-black/45 dark:text-white/45">{hint}</p>}
    </div>
  );
}
