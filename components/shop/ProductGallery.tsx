'use client';

import { useMemo, useState } from 'react';
import { Box, Play, ImageIcon } from 'lucide-react';
import { useFileURL } from '@/lib/files';
import { ModelViewer } from '@/components/canvas/ModelViewer';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductImage } from './ProductImage';

type Item =
  | { type: 'image'; fileId?: string; url?: string }
  | { type: 'video'; fileId: string }
  | { type: 'model' };

function VideoMain({ fileId }: { fileId: string }) {
  const url = useFileURL(fileId);
  if (!url) return <div className="flex h-full items-center justify-center text-sm text-black/40">Loading video…</div>;
  return <video src={url} controls className="h-full w-full bg-black object-contain" />;
}

function ImgThumb({ fileId, url, name }: { fileId?: string; url?: string; name: string }) {
  const fileUrl = useFileURL(fileId);
  const src = fileUrl || url;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className="h-full w-full object-cover" />;
  }
  return <span className="flex h-full w-full items-center justify-center bg-[#eef0f5]"><ImageIcon className="h-4 w-4 text-black/30" /></span>;
}

export function ProductGallery({ product }: { product: Product }) {
  const items = useMemo<Item[]>(() => {
    const arr: Item[] = [];
    product.imageFileIds.forEach((id) => arr.push({ type: 'image', fileId: id }));
    if (product.imageUrl && product.imageFileIds.length === 0) arr.push({ type: 'image', url: product.imageUrl });
    product.videoFileIds.forEach((id) => arr.push({ type: 'video', fileId: id }));
    if (product.modelFileId) arr.push({ type: 'model' });
    if (arr.length === 0) arr.push({ type: 'image' });
    return arr;
  }, [product]);

  const [sel, setSel] = useState(0);
  const current = items[Math.min(sel, items.length - 1)];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
        {current.type === 'model' ? (
          <ModelViewer modelFileId={product.modelFileId!} />
        ) : current.type === 'video' ? (
          <VideoMain fileId={current.fileId} />
        ) : (
          <ProductImage name={product.name} imageUrl={current.url ?? product.imageUrl} imageFileId={current.fileId} />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {items.map((it, i) => (
            <button
              key={i}
              onClick={() => setSel(i)}
              aria-label={`Media ${i + 1}`}
              className={cn(
                'relative h-16 w-16 overflow-hidden rounded-xl border-2 transition',
                i === sel ? 'border-brand-600' : 'border-black/10 hover:border-brand-300',
              )}
            >
              {it.type === 'image' ? (
                <ImgThumb fileId={it.fileId} url={it.url} name={product.name} />
              ) : it.type === 'video' ? (
                <span className="flex h-full w-full items-center justify-center bg-cocoa-900 text-white"><Play className="h-5 w-5" /></span>
              ) : (
                <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-brand-50 text-brand-700">
                  <Box className="h-5 w-5" /><span className="text-[9px] font-bold">3D</span>
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
