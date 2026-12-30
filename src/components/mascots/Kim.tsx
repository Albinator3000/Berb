'use client';

interface KimProps {
  size?: number;
  wink?: boolean;
}

export function Kim({ size = 120, wink = false }: KimProps) {
  return (
    <div className="kim-float inline-block" style={{ width: size, height: size * 1.2 }}>
      <svg
        width={size}
        height={size * 1.2}
        viewBox="0 0 100 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Banana peel — back skirt panel */}
        <ellipse cx="50" cy="98" rx="34" ry="20" fill="#F4D03F" />

        {/* Banana peel — left side flap */}
        <path
          d="M36 85 Q16 70 14 55 Q28 68 42 80Z"
          fill="#F4D03F"
          stroke="#E5B800"
          strokeWidth="0.5"
        />

        {/* Banana peel — right side flap */}
        <path
          d="M64 85 Q84 70 86 55 Q72 68 58 80Z"
          fill="#F4D03F"
          stroke="#E5B800"
          strokeWidth="0.5"
        />

        {/* Banana peel — front center flap */}
        <path
          d="M50 82 Q42 62 40 50 Q50 65 60 50 Q58 62 50 82Z"
          fill="#F9D923"
          stroke="#E5B800"
          strokeWidth="0.5"
        />

        {/* Green stem leaf on left peel */}
        <path d="M34 52 Q22 40 26 34 Q36 44 38 56Z" fill="#27AE60" />
        <path d="M36 52 Q28 42 30 37 Q40 46 40 56Z" fill="#2ECC71" opacity="0.7" />

        {/* White fluffy body */}
        <ellipse cx="50" cy="78" rx="22" ry="17" fill="white" />

        {/* White fluffy head */}
        <ellipse cx="50" cy="46" rx="24" ry="22" fill="white" />

        {/* Fluffy cheek texture */}
        <circle cx="30" cy="52" r="8" fill="white" opacity="0.5" />
        <circle cx="70" cy="52" r="8" fill="white" opacity="0.5" />

        {/* Eyes */}
        <g
          className="kim-eyes"
          style={{ transformOrigin: '50px 43px' }}
        >
          {wink ? (
            <>
              {/* Wink — left eye closed */}
              <path d="M35 44 Q39 41 43 44" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* Right eye normal */}
              <circle cx="61" cy="43" r="6" fill="#1a1a1a" />
              <circle cx="63" cy="41" r="2.5" fill="white" />
            </>
          ) : (
            <>
              <circle cx="39" cy="43" r="6" fill="#1a1a1a" />
              <circle cx="61" cy="43" r="6" fill="#1a1a1a" />
              <circle cx="41" cy="41" r="2.5" fill="white" />
              <circle cx="63" cy="41" r="2.5" fill="white" />
            </>
          )}
        </g>

        {/* Orange beak */}
        <path d="M43 55 L50 61 L57 55 Q50 51 43 55Z" fill="#E67E22" />
        <line x1="43" y1="55" x2="57" y2="55" stroke="#CF6D17" strokeWidth="0.8" />

        {/* Wing on body */}
        <path d="M30 74 Q36 66 48 66 Q44 76 30 76Z" fill="#ececec" />

        {/* Orange webbed feet peeking from peel */}
        <path d="M37 110 L29 118 L26 121 L32 122 L37 114 L42 122 L46 122 L43 114" fill="#E67E22" />
        <path d="M63 110 L71 118 L74 121 L68 122 L63 114 L58 122 L54 122 L57 114" fill="#E67E22" />
      </svg>
    </div>
  );
}
