'use client';
import Image from 'next/image';

interface MappleProps {
  size?: number;
}

export function Mapple({ size = 120 }: MappleProps) {
  return (
    <div className="kim-float inline-block" style={{ width: size, height: size }}>
      <Image
        src="/mascots/mapple.png"
        alt="Mapple the duck"
        width={size}
        height={size}
        style={{ imageRendering: 'pixelated' }}
        priority
      />
    </div>
  );
}
