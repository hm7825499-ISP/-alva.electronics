'use client';

import { Instagram, Facebook, Linkedin, Youtube, Twitter, Music2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

const DEFS = [
  { key: 'instagram', icon: Instagram, label: 'Instagram' },
  { key: 'facebook', icon: Facebook, label: 'Facebook' },
  { key: 'linkedin', icon: Linkedin, label: 'LinkedIn' },
  { key: 'youtube', icon: Youtube, label: 'YouTube' },
  { key: 'tiktok', icon: Music2, label: 'TikTok' },
  { key: 'twitter', icon: Twitter, label: 'Twitter / X' },
] as const;

export function SocialIcons({ className, itemClass }: { className?: string; itemClass?: string }) {
  const socials = useStore((s) => s.brand.socials);
  const active = DEFS.filter((d) => socials[d.key]?.trim());
  if (active.length === 0) return null;
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {active.map(({ key, icon: Icon, label }) => (
        <a
          key={key}
          href={socials[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-amber-400 hover:text-amber-400',
            itemClass,
          )}
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
