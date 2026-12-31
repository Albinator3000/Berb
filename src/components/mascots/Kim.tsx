'use client';
import Image from 'next/image';

interface KimProps {
  size?: number;
}

export function Kim({ size = 120 }: KimProps) {
  // kim.png is 48×80 (portrait), preserve that ratio
  const w = Math.round(size * 0.6);
  const h = size;
  return (
    <div className="kim-float inline-block" style={{ width: w, height: h }}>
      <Image
        src="/mascots/kim.png"
        alt="Kim the duck"
        width={w}
        height={h}
        style={{ imageRendering: 'pixelated' }}
        priority
      />
    </div>
  );
}
