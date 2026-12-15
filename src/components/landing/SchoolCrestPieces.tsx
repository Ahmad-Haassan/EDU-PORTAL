import React, { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { EducatorsCrestSvg } from '../ui/EducatorsLogo';

interface DisassemblingCrestProps {
  progress: MotionValue<number>;
}

const SVG_GPU: React.CSSProperties = {
  transformBox: 'fill-box',
  transformOrigin: 'center',
  willChange: 'transform, opacity',
};

/**
 * 60fps Modular Official Crest & Wordmark for
 * "The Educators — Al Ghafoor Campus, Faisalabad" (A Project of Beaconhouse).
 * Matches the exact official logo: green top header bar, white-framed pointed shield,
 * royal blue sky with 17 alternating long/short golden rays, 3-tiered green hills with
 * bold 3-step white ascending road, and floating swallowtail blue ribbon below the tip.
 */
export const DisassemblingCrest: React.FC<DisassemblingCrestProps> = ({ progress }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  // 1. Top Green Header Bar ("THE EDUCATORS")
  const capY = useTransform(progress, [0.02, 0.58], [0, -135]);
  const capScale = useTransform(progress, [0.02, 0.58], [1, 0.88]);
  const capOpacity = useTransform(progress, [0.08, 0.56], [1, 0]);

  // 2 & 3. Left & Right Shield Frame Halves
  const leftShieldX = useTransform(progress, [0.04, 0.64], [0, -165]);
  const leftShieldY = useTransform(progress, [0.04, 0.64], [0, 22]);
  const leftShieldRotate = useTransform(progress, [0.04, 0.64], [0, -14]);
  const shieldOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  const rightShieldX = useTransform(progress, [0.04, 0.64], [0, 165]);
  const rightShieldY = useTransform(progress, [0.04, 0.64], [0, 22]);
  const rightShieldRotate = useTransform(progress, [0.04, 0.64], [0, 14]);

  // 4. Upper Royal-Blue Sky & Golden Rising Sun
  const skySunY = useTransform(progress, [0.05, 0.6], [0, -68]);
  const skySunScale = useTransform(progress, [0.05, 0.6], [1, 0.78]);
  const skySunOpacity = useTransform(progress, [0.1, 0.58], [1, 0]);

  // 5, 6, 7. Golden Sunbeams (Left, Center, Right)
  const beamsLeftX = useTransform(progress, [0.02, 0.56], [0, -155]);
  const beamsSideY = useTransform(progress, [0.02, 0.56], [0, -110]);
  const beamsLeftRotate = useTransform(progress, [0.02, 0.56], [0, -18]);
  const beamsRightX = useTransform(progress, [0.02, 0.56], [0, 155]);
  const beamsRightRotate = useTransform(progress, [0.02, 0.56], [0, 18]);
  const beamCenterY = useTransform(progress, [0.02, 0.56], [0, -172]);
  const beamCenterScale = useTransform(progress, [0.02, 0.56], [1, 0.74]);
  const beamsOpacity = useTransform(progress, [0.06, 0.54], [1, 0]);

  // 8. 3-Tiered Emerald Hills & 3-Step White Ascending Road
  const hillsY = useTransform(progress, [0.05, 0.64], [0, 118]);
  const hillsScale = useTransform(progress, [0.05, 0.64], [1, 0.84]);
  const hillsOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  // 9. Floating Curved Royal-Blue Swallowtail Ribbon
  const ribbonY = useTransform(progress, [0.05, 0.64], [0, 158]);
  const ribbonScale = useTransform(progress, [0.05, 0.64], [1, 0.86]);
  const ribbonOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  // 10 & 11. Wordmark Top & Subtitle Lockup
  const wordmarkY = useTransform(progress, [0.04, 0.6], [0, 44]);
  const wordmarkScale = useTransform(progress, [0.04, 0.6], [1, 0.94]);
  const wordmarkOpacity = useTransform(progress, [0.1, 0.58], [1, 0]);

  const subtitleY = useTransform(progress, [0.06, 0.64], [0, 92]);
  const subtitleScale = useTransform(progress, [0.06, 0.64], [1, 0.92]);
  const subtitleOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  // 17 alternating long & short rays matching official logo
  const sunCx = 150;
  const sunCy = 150;
  const rays = Array.from({ length: 17 }, (_, i) => {
    const angleDeg = -170 + (i * 160) / 16;
    const rad = (angleDeg * Math.PI) / 180;
    const isLong = i % 2 === 0;
    const rStart = 32;
    const rEnd = isLong ? 128 : 54;
    return {
      idx: i,
      x1: sunCx + Math.cos(rad) * rStart,
      y1: sunCy + Math.sin(rad) * rStart,
      x2: sunCx + Math.cos(rad) * rEnd,
      y2: sunCy + Math.sin(rad) * rEnd,
      width: isLong ? 4.4 : 3.2,
    };
  });

  const leftRays = rays.slice(0, 7);
  const centerRays = rays.slice(7, 10);
  const rightRays = rays.slice(10);

  return (
    <div className="relative flex flex-col items-center justify-center select-none pointer-events-none">
      <svg
        viewBox="0 0 300 356"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
        role="img"
        aria-label="The Educators Official Crest — Al Ghafoor Campus Faisalabad"
        className="w-[210px] sm:w-[250px] md:w-[278px] h-auto overflow-visible"
      >
        <defs>
          <clipPath id={id('inner-shield')}>
            <path d="M 60 66 L 240 66 L 240 198 C 240 236, 202 264, 150 280 C 98 264, 60 236, 60 198 Z" />
          </clipPath>
          <path id={id('motto')} d="M 56 320 Q 150 347 244 320" />
        </defs>

        {/* 2. Left Shield Backing + Border */}
        <motion.g style={{ ...SVG_GPU, x: leftShieldX, y: leftShieldY, rotate: leftShieldRotate, opacity: shieldOpacity }}>
          <path
            d="M 150 16 L 52 16 L 52 201 C 52 242, 93 271, 150 288 Z"
            fill="#FFFFFF"
            stroke="#2F9D79"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* 3. Right Shield Backing + Border */}
        <motion.g style={{ ...SVG_GPU, x: rightShieldX, y: rightShieldY, rotate: rightShieldRotate, opacity: shieldOpacity }}>
          <path
            d="M 150 16 L 248 16 L 248 201 C 248 242, 207 271, 150 288 Z"
            fill="#FFFFFF"
            stroke="#2F9D79"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* Clipped Interior Artwork */}
        <g clipPath={`url(#${id('inner-shield')})`}>
          {/* 4. Royal Blue Sky & Golden Rising Sun */}
          <motion.g style={{ ...SVG_GPU, y: skySunY, scale: skySunScale, opacity: skySunOpacity }}>
            <rect x="56" y="64" width="188" height="114" fill="#215DA8" />
            <circle cx={sunCx} cy={sunCy} r="32" fill="#F6C915" />
          </motion.g>

          {/* 5. Left Sunbeams */}
          <motion.g
            style={{ ...SVG_GPU, x: beamsLeftX, y: beamsSideY, rotate: beamsLeftRotate, opacity: beamsOpacity }}
            stroke="#F6C915"
            strokeLinecap="butt"
          >
            {leftRays.map((ray) => (
              <line
                key={ray.idx}
                x1={ray.x1.toFixed(1)}
                y1={ray.y1.toFixed(1)}
                x2={ray.x2.toFixed(1)}
                y2={ray.y2.toFixed(1)}
                strokeWidth={ray.width}
              />
            ))}
          </motion.g>

          {/* 6. Center Sunbeams */}
          <motion.g
            style={{ ...SVG_GPU, y: beamCenterY, scale: beamCenterScale, opacity: beamsOpacity }}
            stroke="#F6C915"
            strokeLinecap="butt"
          >
            {centerRays.map((ray) => (
              <line
                key={ray.idx}
                x1={ray.x1.toFixed(1)}
                y1={ray.y1.toFixed(1)}
                x2={ray.x2.toFixed(1)}
                y2={ray.y2.toFixed(1)}
                strokeWidth={ray.width}
              />
            ))}
          </motion.g>

          {/* 7. Right Sunbeams */}
          <motion.g
            style={{ ...SVG_GPU, x: beamsRightX, y: beamsSideY, rotate: beamsRightRotate, opacity: beamsOpacity }}
            stroke="#F6C915"
            strokeLinecap="butt"
          >
            {rightRays.map((ray) => (
              <line
                key={ray.idx}
                x1={ray.x1.toFixed(1)}
                y1={ray.y1.toFixed(1)}
                x2={ray.x2.toFixed(1)}
                y2={ray.y2.toFixed(1)}
                strokeWidth={ray.width}
              />
            ))}
          </motion.g>

          {/* 8. 3-Tiered Emerald Hills + 3-Step White Ascending Road */}
          <motion.g style={{ ...SVG_GPU, y: hillsY, scale: hillsScale, opacity: hillsOpacity }}>
            <path
              d="M 56 164 Q 108 156, 150 144 Q 198 134, 244 142 L 244 284 L 56 284 Z"
              fill="#39A47F"
            />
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
            {/* Step 1 (Top tier) */}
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
            {/* Step 3 (Bottom tier) */}
            <path
              d="M 106 223 Q 149 211, 198 212 C 194 236, 194 260, 200 282 L 106 282 C 100 262, 100 242, 106 223 Z"
              fill="#FFFFFF"
              stroke="#2F9D79"
              strokeWidth="1.2"
            />
          </motion.g>
        </g>

        {/* Crisp Inner Green Hairline */}
        <motion.path
          style={{ ...SVG_GPU, opacity: shieldOpacity }}
          d="M 60 66 L 240 66 L 240 198 C 240 236, 202 264, 150 280 C 98 264, 60 236, 60 198 Z"
          stroke="#2F9D79"
          strokeWidth="1.4"
          fill="none"
        />

        {/* 1. Top Rectangular Emerald Bar ("THE EDUCATORS") */}
        <motion.g style={{ ...SVG_GPU, y: capY, scale: capScale, opacity: capOpacity }}>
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
        </motion.g>

        {/* 9. Floating Curved Royal-Blue Swallowtail Ribbon BELOW Shield */}
        <motion.g style={{ ...SVG_GPU, y: ribbonY, scale: ribbonScale, opacity: ribbonOpacity }}>
          <path d="M 56 306 L 14 296 L 28 313 L 10 328 L 58 334 Z" fill="#1D559B" />
          <path d="M 244 306 L 286 296 L 272 313 L 290 328 L 242 334 Z" fill="#1D559B" />
          <polygon points="48,332 60,334 56,342" fill="#123A6E" />
          <polygon points="252,332 240,334 244,342" fill="#123A6E" />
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
            <textPath href={`#${id('motto')}`} startOffset="50%" textAnchor="middle">
              Commitment, Quality, Dedication
            </textPath>
          </text>
        </motion.g>
      </svg>

      {/* Official Wordmark & Campus Lockup */}
      <div className="mt-1 sm:mt-2 flex flex-col items-center text-center">
        {/* 10. Condensed Oswald "THE EDUCATORS" */}
        <motion.h1
          style={{ y: wordmarkY, scale: wordmarkScale, opacity: wordmarkOpacity, willChange: 'transform, opacity' }}
          className="font-educators-wordmark text-4xl sm:text-5xl md:text-[3.5rem] font-bold uppercase leading-none tracking-[0.06em] text-[#39A47F] dark:text-[#5ec2b1]"
        >
          THE EDUCATORS
        </motion.h1>

        {/* 11. "A Project of Beaconhouse" & Campus Lockup */}
        <motion.div
          style={{ y: subtitleY, scale: subtitleScale, opacity: subtitleOpacity, willChange: 'transform, opacity' }}
          className="flex flex-col items-center"
        >
          <div className="mt-1 inline-flex items-baseline justify-center gap-1.5 sm:gap-2 text-[#215DA8] dark:text-[#82b0e6]">
            <span className="font-serif-editorial text-lg sm:text-xl md:text-2xl font-bold tracking-wide text-[#215DA8] dark:text-[#82b0e6]">
              A Project of
            </span>
            <span className="font-beaconhouse text-2xl sm:text-3xl md:text-[2rem] leading-none">
              Beaconhouse
            </span>
          </div>
          <div className="my-2.5 flex items-center justify-center gap-2.5 w-48 sm:w-64">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#39A47F]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#d99b00] dark:bg-[#e0b95a]" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#215DA8]/70" />
          </div>
          <p className="font-mono-code text-[11px] sm:text-xs font-semibold tracking-[0.24em] pl-[0.24em] text-[#0e2c62] dark:text-slate-200 uppercase">
            AL GHAFOOR CAMPUS <span className="text-[#d99b00] dark:text-[#e0b95a] mx-0.5">&middot;</span> FAISALABAD
          </p>
        </motion.div>
      </div>
    </div>
  );
};

interface MiniSchoolCrestProps {
  className?: string;
}

/** Compact static official emblem for portal headers, sidebars, and ID cards. */
export const MiniSchoolCrest: React.FC<MiniSchoolCrestProps> = ({ className = 'w-9 h-10' }) => (
  <EducatorsCrestSvg className={className} showRibbon />
);
