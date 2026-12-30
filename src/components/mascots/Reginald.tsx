'use client';

interface ReginaldProps {
  size?: number;
}

export function Reginald({ size = 110 }: ReginaldProps) {
  return (
    <div className="reginald-wobble inline-block" style={{ width: size * 0.72, height: size }}>
      <svg
        width={size * 0.72}
        height={size}
        viewBox="0 0 72 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Green stem nub on top */}
        <rect x="31" y="2" width="10" height="14" rx="5" fill="#27AE60" />
        <ellipse cx="36" cy="14" rx="8" ry="5" fill="#2ECC71" />

        {/* Banana body — fat banana silhouette */}
        <path
          d="M18 42 Q12 65 14 88 Q22 108 42 106 Q62 104 60 80 Q58 55 52 28 Q46 14 36 16 Q24 18 18 42Z"
          fill="#F4D03F"
        />

        {/* Highlight stripe down left side */}
        <path
          d="M24 45 Q20 65 22 85 Q28 102 40 100 Q28 96 26 80 Q24 60 28 42Z"
          fill="#F9E870"
          opacity="0.65"
        />

        {/* Shadow edge right side */}
        <path
          d="M54 35 Q58 55 56 78 Q54 95 42 103 Q52 98 54 82 Q58 60 52 32Z"
          fill="#D4AC0D"
          opacity="0.35"
        />

        {/* Large white eyes */}
        <circle cx="30" cy="46" r="11" fill="white" />
        <circle cx="48" cy="43" r="11" fill="white" />

        {/* Pupils */}
        <circle cx="31" cy="47" r="7" fill="#1a1a1a" />
        <circle cx="49" cy="44" r="7" fill="#1a1a1a" />

        {/* Eye shine */}
        <circle cx="33" cy="45" r="3" fill="white" />
        <circle cx="51" cy="42" r="3" fill="white" />

        {/* Tiny second shine */}
        <circle cx="30" cy="49" r="1.5" fill="white" opacity="0.6" />
        <circle cx="48" cy="46" r="1.5" fill="white" opacity="0.6" />

        {/* Tiny red beak */}
        <path d="M32 60 L36 65 L40 60 Q36 57 32 60Z" fill="#E74C3C" />

        {/* Cheek blush */}
        <circle cx="20" cy="58" r="6" fill="#FF8A80" opacity="0.4" />
        <circle cx="52" cy="56" r="6" fill="#FF8A80" opacity="0.4" />

        {/* Tiny red feet at bottom */}
        <path d="M22 100 L16 106 L14 109 L20 109 L22 103 L26 109 L30 109 L28 103" fill="#E74C3C" />
        <path d="M46 98 L40 104 L38 107 L44 107 L46 101 L50 107 L54 107 L52 101" fill="#E74C3C" />
      </svg>
    </div>
  );
}
