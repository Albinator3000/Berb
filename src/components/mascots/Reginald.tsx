'use client';
import Image from 'next/image';

interface ReginaldProps {
  size?: number;
}

export function Reginald({ size = 120 }: ReginaldProps) {
  return (
    <div className="kim-float inline-block" style={{ width: size, height: size }}>
      <Image
        src="/mascots/reginald.png"
        alt="Reginald the duck"
        width={size}
        height={size}
        style={{ imageRendering: 'pixelated' }}
        priority
      />
    </div>
  );
}
