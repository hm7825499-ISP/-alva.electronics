import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stars({ rating, reviews, className }: { rating: number; reviews?: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      <span className="text-xs font-semibold">{rating.toFixed(1)}</span>
      {reviews !== undefined && <span className="text-xs text-black/40 dark:text-white/40">({reviews})</span>}
    </div>
  );
}
