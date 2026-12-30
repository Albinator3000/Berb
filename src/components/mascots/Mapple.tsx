'use client';

interface MappleProps {
  size?: number;
}

export function Mapple({ size = 120 }: MappleProps) {
  return (
    <div className="mapple-bounce inline-block" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 110 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Brown stem */}
        <rect x="52" y="2" width="6" height="16" rx="3" fill="#8B4513" />

        {/* Small green leaf on stem */}
        <path d="M58 4 Q74 0 72 12 Q64 8 58 10Z" fill="#2ECC71" />
        <path d="M52 5 Q40 1 42 11 Q48 8 52 10Z" fill="#27AE60" />

        {/* Round green body — very round */}
        <circle cx="55" cy="66" r="44" fill="#27AE60" />

        {/* Lighter belly */}
        <ellipse cx="55" cy="74" rx="30" ry="24" fill="#2ECC71" />

        {/* Dark green wing suggestions */}
        <path d="M12 60 Q18 46 32 50 Q22 62 12 64Z" fill="#1e8c4e" />
        <path d="M98 60 Q92 46 78 50 Q88 62 98 64Z" fill="#1e8c4e" />

        {/* Pink circular cheeks */}
        <circle cx="30" cy="64" r="10" fill="#FF69B4" opacity="0.7" />
        <circle cx="80" cy="64" r="10" fill="#FF69B4" opacity="0.7" />

        {/* Eyes */}
        <circle cx="43" cy="54" r="8.5" fill="#1a1a1a" />
        <circle cx="67" cy="54" r="8.5" fill="#1a1a1a" />

        {/* Eye shine */}
        <circle cx="45.5" cy="51.5" r="3.5" fill="white" />
        <circle cx="69.5" cy="51.5" r="3.5" fill="white" />

        {/* Tiny second shine */}
        <circle cx="42" cy="56" r="1.8" fill="white" opacity="0.6" />
        <circle cx="66" cy="56" r="1.8" fill="white" opacity="0.6" />

        {/* Yellow beak */}
        <path d="M47 67 L55 74 L63 67 Q55 62 47 67Z" fill="#F4D03F" />
        <line x1="47" y1="67" x2="63" y2="67" stroke="#D4A500" strokeWidth="0.8" />

        {/* Happy blush dots on cheeks */}
        <circle cx="27" cy="66" r="3" fill="#FF69B4" opacity="0.5" />
        <circle cx="31" cy="70" r="2" fill="#FF69B4" opacity="0.4" />
        <circle cx="83" cy="66" r="3" fill="#FF69B4" opacity="0.5" />
        <circle cx="79" cy="70" r="2" fill="#FF69B4" opacity="0.4" />

        {/* Yellow webbed feet */}
        <path d="M34 108 L26 114 L23 117 L29 118 L34 110 L39 118 L43 118 L40 110" fill="#F4D03F" />
        <path d="M76 108 L84 114 L87 117 L81 118 L76 110 L71 118 L67 118 L70 110" fill="#F4D03F" />
      </svg>
    </div>
  );
}
