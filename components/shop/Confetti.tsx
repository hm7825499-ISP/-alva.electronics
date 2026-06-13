'use client';

import { useMemo } from 'react';

const COLORS = ['#0e5e4e', '#c9a227', '#1f8268', '#cda537', '#3f9e83', '#a8851d'];

export function Confetti() {
  const pieces = useMemo(
    () => Array.from({ length: 60 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.7,
      dur: 2 + Math.random() * 1.8,
      color: COLORS[i % COLORS.length],
      rot: Math.random() * 360,
      size: 6 + Math.random() * 7,
    })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute -top-4 rounded-[2px]"
          style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, background: p.color, width: p.size, height: p.size, transform: `rotate(${p.rot}deg)` }}
        />
      ))}
    </div>
  );
}
