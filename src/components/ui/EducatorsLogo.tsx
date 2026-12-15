import React, { useId } from 'react';

interface EducatorsCrestSvgProps {
  className?: string;
  showRibbon?: boolean;
}

/**
 * Exact official "The Educators — A Project of Beaconhouse" crest emblem:
 * - Sharp rectangular emerald-green top bar (#2F9D79) with white "THE EDUCATORS"
 * - Thin green shield outline with crisp white inner frame
 * - Royal blue (#215DA8) sky with golden rising sun (#F6C915) and 17 alternating long/short rays
 * - Three-tiered emerald hills (#39A47F) with white terrace lines & bold 3-step white ascending road
 * - Floating curved royal-blue swallowtail ribbon below the shield tip reading "Commitment, Quality, Dedication"
 */
export const EducatorsCrestSvg: React.FC<EducatorsCrestSvgProps> = ({
  className = 'w-10 h-12',
  showRibbon = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `edu-official-${uid}-${name}`;

  // Sun center at (150, 148), 9 long rays + 8 short rays alternating across the upper semicircle
  const sunCx = 150;
  const sunCy = 150;
  const rayCount = 17;
  const rays = Array.from({ length: rayCount }, (_, i) => {
    const angleDeg = -170 + (i * 160) / (rayCount - 1);
    const rad = (angleDeg * Math.PI) / 180;
    const isLong = i % 2 === 0;
    const rStart = 32;
    const rEnd = isLong ? 128 : 54;
    return {
      x1: sunCx + Math.cos(rad) * rStart,
      y1: sunCy + Math.sin(rad) * rStart,
      x2: sunCx + Math.cos(rad) * rEnd,
      y2: sunCy + Math.sin(rad) * rEnd,
      width: isLong ? 4.4 : 3.2,
    };
  });

  return (
    <svg
      viewBox={showRibbon ? '0 0 300 356' : '42 8 216 280'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="The Educators Official Logo"
    >
      <defs>
        <clipPath id={id('inner-shield')}>
          <path d="M 60 66 L 240 66 L 240 198 C 240 236, 202 264, 150 280 C 98 264, 60 236, 60 198 Z" />
        </clipPath>
        <path id={id('ribbon-arc')} d="M 56 320 Q 150 347 244 320" />
      </defs>

      {/* Outer Shield White Background + Crisp Green Border */}
      <path
        d="M 52 16 L 248 16 L 248 201 C 248 242, 207 271, 150 288 C 93 271, 52 242, 52 201 Z"
        fill="#FFFFFF"
        stroke="#2F9D79"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Top Rectangular Emerald Header Bar ("THE EDUCATORS") */}
      <rect x="52" y="16" width="196" height="42" fill="#2F9D79" />
      <text
        x="150"
        y="46"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="29.5"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily="'Oswald', 'Arial Narrow', sans-serif"
      >
        THE EDUCATORS
      </text>

      {/* Clipped Interior Artwork (Blue Sky, Sun, 17 Rays, 3-Tiered Hills, 3-Step White Road) */}
      <g clipPath={`url(#${id('inner-shield')})`}>
        {/* Royal Blue Sky */}
        <rect x="56" y="64" width="188" height="114" fill="#215DA8" />

        {/* 17 Alternating Long & Short Golden Rays */}
        <g stroke="#F6C915" strokeLinecap="butt">
          {rays.map((ray, idx) => (
            <line
              key={idx}
              x1={ray.x1.toFixed(1)}
              y1={ray.y1.toFixed(1)}
              x2={ray.x2.toFixed(1)}
              y2={ray.y2.toFixed(1)}
              strokeWidth={ray.width}
            />
          ))}
        </g>

        {/* Golden Rising Sun */}
        <circle cx={sunCx} cy={sunCy} r="32" fill="#F6C915" />

        {/* Emerald Green Rolling Hills Base */}
        <path
          d="M 56 164 Q 108 156, 150 144 Q 198 134, 244 142 L 244 284 L 56 284 Z"
          fill="#39A47F"
        />

        {/* Thin White Terrace Contour Lines Across the Hills */}
        <path
          d="M 56 164 Q 108 156, 150 144 Q 198 134, 244 142"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d="M 56 196 Q 112 184, 158 176 Q 204 168, 244 176"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d="M 56 232 Q 116 218, 166 212 Q 208 206, 244 214"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          fill="none"
        />

        {/* Bold 3-Step White Ascending Road Leading Up to the Sun */}
        {/* Step 1 (Top tier, narrowest, touching sun horizon) */}
        <path
          d="M 134 147 Q 158 140, 180 141 C 173 152, 169 164, 170 176 Q 146 177, 126 184 C 127 170, 129 156, 134 147 Z"
          fill="#FFFFFF"
          stroke="#2F9D79"
          strokeWidth="1.2"
        />
        {/* Step 2 (Middle tier) */}
        <path
          d="M 122 182 Q 152 174, 182 175 C 181 189, 182 203, 186 216 Q 148 214, 112 225 C 113 208, 116 194, 122 182 Z"
          fill="#FFFFFF"
          stroke="#2F9D79"
          strokeWidth="1.2"
        />
        {/* Step 3 (Bottom foreground tier, widest) */}
        <path
          d="M 106 223 Q 149 211, 198 212 C 194 236, 194 260, 200 282 L 106 282 C 100 262, 100 242, 106 223 Z"
          fill="#FFFFFF"
          stroke="#2F9D79"
          strokeWidth="1.2"
        />
      </g>

      {/* Crisp Green Inner Shield Hairline */}
      <path
        d="M 60 66 L 240 66 L 240 198 C 240 236, 202 264, 150 280 C 98 264, 60 236, 60 198 Z"
        stroke="#2F9D79"
        strokeWidth="1.4"
        fill="none"
      />

      {/* Floating Curved Royal-Blue Swallowtail Ribbon BELOW the Shield Tip */}
      {showRibbon && (
        <g>
          {/* Left swallowtail wing */}
          <path
            d="M 56 306 L 14 296 L 28 313 L 10 328 L 58 334 Z"
            fill="#1D559B"
          />
          {/* Right swallowtail wing */}
          <path
            d="M 244 306 L 286 296 L 272 313 L 290 328 L 242 334 Z"
            fill="#1D559B"
          />
          {/* Fold shadow triangles */}
          <polygon points="48,332 60,334 56,342" fill="#123A6E" />
          <polygon points="252,332 240,334 244,342" fill="#123A6E" />
          {/* Main curved banner */}
          <path
            d="M 48 302 Q 150 331 252 302 L 246 333 Q 150 361 54 333 Z"
            fill="#215DA8"
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <text
            fill="#FFFFFF"
            fontSize="12.5"
            fontWeight="600"
            letterSpacing="0.35"
            fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          >
            <textPath href={`#${id('ribbon-arc')}`} startOffset="50%" textAnchor="middle">
              Commitment, Quality, Dedication
            </textPath>
          </text>
        </g>
      )}
    </svg>
  );
};

export default EducatorsCrestSvg;
