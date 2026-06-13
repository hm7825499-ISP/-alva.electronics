'use client';

import { useFileURL } from '@/lib/files';
import { cn } from '@/lib/utils';

export function ProductImage({
  name, imageUrl, imageFileId, className, emoji,
}: {
  name: string;
  imageUrl?: string;
  imageFileId?: string;
  className?: string;
  emoji?: string;
}) {
  const uploaded = useFileURL(imageFileId);
  const src = uploaded || imageUrl;

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={cn('h-full w-full object-cover', className)} />;
  }

  return (
    <div
      className={cn('flex h-full w-full items-center justify-center bg-gradient-to-br from-[#eef4f0] to-[#cfe3d8]', className)}
    >
      <span className="select-none text-3xl font-semibold text-brand-700/40">
        {emoji || name.charAt(0).toUpperCase()}
      </span>
    </div>
  );
}
