import React, { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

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
 * 11 GPU-composited transform/opacity groups with zero SVG filters or blur passes.
 */
export const DisassemblingCrest: React.FC<DisassemblingCrestProps> = ({ progress }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  // 1. Top Teal Cap
  const capY = useTransform(progress, [0.02, 0.58], [0, -135]);
  const capScale = useTransform(progress, [0.02, 0.58], [1, 0.88]);
  const capOpacity = useTransform(progress, [0.08, 0.56], [1, 0]);

  // 2 & 3. Left & Right Shield Halves (Teal Frame + White Inner Border)
  const leftShieldX = useTransform(progress, [0.04, 0.64], [0, -165]);
  const leftShieldY = useTransform(progress, [0.04, 0.64], [0, 22]);
  const leftShieldRotate = useTransform(progress, [0.04, 0.64], [0, -14]);
  const shieldOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  const rightShieldX = useTransform(progress, [0.04, 0.64], [0, 165]);
  const rightShieldY = useTransform(progress, [0.04, 0.64], [0, 22]);
  const rightShieldRotate = useTransform(progress, [0.04, 0.64], [0, 14]);

  // 4. Upper Royal-Blue Sky & Golden Rising Half-Sun
  const skySunY = useTransform(progress, [0.05, 0.6], [0, -68]);
  const skySunScale = useTransform(progress, [0.05, 0.6], [1, 0.78]);
  const skySunOpacity = useTransform(progress, [0.1, 0.58], [1, 0]);

  // 5, 6, 7. Golden Sunbeams (Left Cluster, Center Beam, Right Cluster)
  const beamsLeftX = useTransform(progress, [0.02, 0.56], [0, -155]);
  const beamsSideY = useTransform(progress, [0.02, 0.56], [0, -110]);
  const beamsLeftRotate = useTransform(progress, [0.02, 0.56], [0, -18]);
  const beamsRightX = useTransform(progress, [0.02, 0.56], [0, 155]);
  const beamsRightRotate = useTransform(progress, [0.02, 0.56], [0, 18]);
  const beamCenterY = useTransform(progress, [0.02, 0.56], [0, -172]);
  const beamCenterScale = useTransform(progress, [0.02, 0.56], [1, 0.74]);
  const beamsOpacity = useTransform(progress, [0.06, 0.54], [1, 0]);

  // 8. Green Rolling Hills & Winding White S-Pathway
  const hillsY = useTransform(progress, [0.05, 0.64], [0, 118]);
  const hillsScale = useTransform(progress, [0.05, 0.64], [1, 0.84]);
  const hillsOpacity = useTransform(progress, [0.12, 0.62], [1, 0]);

  // 9. Bottom Curved Royal-Blue Scroll Ribbon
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

  return (
    <div className="relative flex flex-col items-center justify-center select-none pointer-events-none">
      <svg
        viewBox="0 0 420 374"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
        role="img"
        aria-label="The Educators Official Crest — Al Ghafoor Campus Faisalabad"
        className="w-[228px] sm:w-[276px] md:w-[312px] h-auto overflow-visible"
      >
        <defs>
          <linearGradient id={id('teal')} x1="84" y1="26" x2="336" y2="328" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00ba9b" />
            <stop offset="55%" stopColor="#00a98d" />
            <stop offset="100%" stopColor="#007d68" />
          </linearGradient>
          <linearGradient id={id('sky')} x1="210" y1="84" x2="210" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e2c62" />
            <stop offset="55%" stopColor="#0066b3" />
            <stop offset="100%" stopColor="#0c82d6" />
          </linearGradient>
          <radialGradient id={id('sun')} cx="210" cy="195" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff6c2" />
            <stop offset="55%" stopColor="#fec907" />
            <stop offset="100%" stopColor="#f2a900" />
          </radialGradient>
          <linearGradient id={id('ribbon')} x1="96" y1="316" x2="324" y2="316" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0a4480" />
            <stop offset="50%" stopColor="#0066b3" />
            <stop offset="100%" stopColor="#0a4480" />
          </linearGradient>
          <path id={id('motto')} d="M 106 321 Q 210 361 314 321" />
        </defs>

        {/* 4. Upper Royal-Blue Sky & Golden Rising Half-Sun */}
        <motion.g style={{ ...SVG_GPU, y: skySunY, scale: skySunScale, opacity: skySunOpacity }}>
          <path d="M 100 84 L 320 84 L 320 186 C 320 190, 319.8 193, 319.5 196 L 100.5 196 C 100.2 193, 100 190, 100 186 Z" fill={`url(#${id('sky')})`} />
          <path d="M 176 196 A 34 34 0 0 1 244 196 Z" fill={`url(#${id('sun')})`} />
          <path d="M 186 196 A 24 24 0 0 1 234 196 Z" fill="#fff7cc" opacity="0.55" />
        </motion.g>

        {/* 5. Left Sunbeams Cluster */}
        <motion.g style={{ ...SVG_GPU, x: beamsLeftX, y: beamsSideY, rotate: beamsLeftRotate, opacity: beamsOpacity }}>
          <path d="M 176 186 L 102 150 L 102 174 L 175 193 Z" fill="#fec907" />
          <path d="M 181 174 L 102 98 L 102 128 L 177 182 Z" fill="#fec907" />
          <path d="M 192 164 L 130 85 L 166 85 L 185 170 Z" fill="#fec907" />
        </motion.g>

        {/* 6. Center Golden Sunbeam */}
        <motion.g style={{ ...SVG_GPU, y: beamCenterY, scale: beamCenterScale, opacity: beamsOpacity }}>
          <path d="M 204 160 L 192 85 L 228 85 L 216 160 Z" fill="#fec907" />
        </motion.g>

        {/* 7. Right Sunbeams Cluster */}
        <motion.g style={{ ...SVG_GPU, x: beamsRightX, y: beamsSideY, rotate: beamsRightRotate, opacity: beamsOpacity }}>
          <path d="M 228 164 L 254 85 L 290 85 L 235 170 Z" fill="#fec907" />
          <path d="M 239 174 L 318 98 L 318 128 L 243 182 Z" fill="#fec907" />
          <path d="M 244 186 L 318 150 L 318 174 L 245 193 Z" fill="#fec907" />
        </motion.g>

        {/* 8. Green Rolling Hills + Winding White S-Pathway */}
        <motion.g style={{ ...SVG_GPU, y: hillsY, scale: hillsScale, opacity: hillsOpacity }}>
          <path d="M 100 194 Q 148 184, 206 195 C 216 208, 184 224, 174 246 C 165 266, 194 282, 187 301 C 138 279, 101 244, 100 194 Z" fill="#00a98d" />
          <path d="M 214 195 Q 272 183, 320 194 C 319 244, 282 279, 235 299 C 245 280, 212 264, 224 244 C 235 224, 228 208, 214 195 Z" fill="#00967d" />
          <path d="M 104 216 Q 146 207, 186 220" stroke="#047a66" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 232 218 Q 274 206, 316 215" stroke="#036e5c" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 205 195 C 216 208, 184 224, 174 246 C 165 266, 194 282, 186 301 Q 198 307 210 312 Q 223 306 236 299 C 246 280, 212 264, 224 244 C 235 224, 228 208, 215 195 Z" fill="#ffffff" />
          <path d="M 196 218 Q 211 221 227 218" stroke="#8dc8bc" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 183 236 Q 204 240 227 236" stroke="#85c2b6" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 178 258 Q 200 263 222 258" stroke="#7cbab0" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 188 282 Q 210 288 231 282" stroke="#75b3a9" strokeWidth="3" strokeLinecap="round" />
        </motion.g>

        {/* 2. Left Shield Half */}
        <motion.g style={{ ...SVG_GPU, x: leftShieldX, y: leftShieldY, rotate: leftShieldRotate, opacity: shieldOpacity }}>
          <path d="M 210 81.5 L 97.5 81.5 L 97.5 186.5 C 97.5 250, 143 289, 210 315.5" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 210 75 L 87 75 L 87 188 C 87 258, 138 300, 210 328 L 210 318.2 C 144.5 292, 95 252, 95 186.5 L 95 79 L 210 79 Z" fill={`url(#${id('teal')})`} />
        </motion.g>

        {/* 3. Right Shield Half */}
        <motion.g style={{ ...SVG_GPU, x: rightShieldX, y: rightShieldY, rotate: rightShieldRotate, opacity: shieldOpacity }}>
          <path d="M 210 81.5 L 322.5 81.5 L 322.5 186.5 C 322.5 250, 277 289, 210 315.5" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 210 75 L 333 75 L 333 188 C 333 258, 282 300, 210 328 L 210 318.2 C 275.5 292, 325 252, 325 186.5 L 325 79 L 210 79 Z" fill={`url(#${id('teal')})`} />
        </motion.g>

        {/* 1. Top Teal Cap ("THE EDUCATORS") */}
        <motion.g style={{ ...SVG_GPU, y: capY, scale: capScale, opacity: capOpacity }}>
          <rect x="84" y="26" width="252" height="50" rx="5" fill={`url(#${id('teal')})`} />
          <line x1="90" y1="28.5" x2="330" y2="28.5" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1" />
          <text x="210" y="62" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="700" letterSpacing="2.2" fontFamily="'Oswald', 'Syne', sans-serif">
            THE EDUCATORS
          </text>
        </motion.g>

        {/* 9. Bottom Curved Royal-Blue Scroll Ribbon */}
        <motion.g style={{ ...SVG_GPU, y: ribbonY, scale: ribbonScale, opacity: ribbonOpacity }}>
          <path d="M 106 303 L 58 286 L 73 308 L 56 328 L 106 333 Z" fill="#083d73" />
          <path d="M 314 303 L 362 286 L 347 308 L 364 328 L 314 333 Z" fill="#083d73" />
          <polygon points="98,331 112,334 109,343" fill="#062247" />
          <polygon points="322,331 308,334 311,343" fill="#062247" />
          <path d="M 96 300 Q 210 342 324 300 L 318 332 Q 210 374 102 332 Z" fill={`url(#${id('ribbon')})`} stroke="#ffffff" strokeOpacity="0.78" strokeWidth="1.4" />
          <text fill="#ffffff" fontSize="7.4" fontWeight="700" letterSpacing="1.35" fontFamily="'Plus Jakarta Sans', system-ui, sans-serif">
            <textPath href={`#${id('motto')}`} startOffset="50%" textAnchor="middle">
              COMMITMENT · QUALITY · DEDICATION
            </textPath>
          </text>
        </motion.g>
      </svg>

      {/* Official Wordmark & Campus Lockup */}
      <div className="mt-2 sm:mt-3 flex flex-col items-center text-center">
        {/* 10. Condensed Oswald "THE EDUCATORS" */}
        <motion.h1
          style={{ y: wordmarkY, scale: wordmarkScale, opacity: wordmarkOpacity, willChange: 'transform, opacity' }}
          className="font-educators-wordmark text-4xl sm:text-5xl md:text-[3.5rem] font-bold uppercase leading-none tracking-[0.07em] text-[#008f77] dark:text-[#1ce0be]"
        >
          THE EDUCATORS
        </motion.h1>

        {/* 11. "A Project of Beaconhouse" & Campus Lockup */}
        <motion.div
          style={{ y: subtitleY, scale: subtitleScale, opacity: subtitleOpacity, willChange: 'transform, opacity' }}
          className="flex flex-col items-center"
        >
          <div className="mt-1 inline-flex items-baseline justify-center gap-1.5 sm:gap-2 text-[#0066b3] dark:text-[#5bb8ff]">
            <span className="font-serif-editorial text-lg sm:text-xl md:text-2xl font-bold tracking-wide text-[#00589c] dark:text-[#86cbff]">
              A Project of
            </span>
            <span className="font-beaconhouse text-2xl sm:text-3xl md:text-[2rem] leading-none">
              Beaconhouse
            </span>
          </div>
          <div className="my-2.5 flex items-center justify-center gap-2.5 w-48 sm:w-64">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#00a98d]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#d99b00] dark:bg-[#fec907]" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#0066b3]/70" />
          </div>
          <p className="font-mono-code text-[11px] sm:text-xs font-semibold tracking-[0.24em] pl-[0.24em] text-[#0e2c62] dark:text-slate-200 uppercase">
            AL GHAFOOR CAMPUS <span className="text-[#d99b00] dark:text-[#fec907] mx-0.5">&middot;</span> FAISALABAD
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
export const MiniSchoolCrest: React.FC<MiniSchoolCrestProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-mini-${name}`;

  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="The Educators Official Crest">
      <defs>
        <linearGradient id={id('sky')} x1="32" y1="14" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0e2c62" />
          <stop offset="100%" stopColor="#0066b3" />
        </linearGradient>
        <linearGradient id={id('teal')} x1="12" y1="6" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00ba9b" />
          <stop offset="100%" stopColor="#008a73" />
        </linearGradient>
        <clipPath id={id('clip')}>
          <path d="M 16 15 L 48 15 L 48 31 C 48 41, 41 47, 32 51 C 23 47, 16 41, 16 31 Z" />
        </clipPath>
      </defs>
      <rect x="12" y="5" width="40" height="8.5" rx="1.5" fill={`url(#${id('teal')})`} />
      <line x1="18" y1="9.2" x2="46" y2="9.2" stroke="#ffffff" strokeOpacity="0.88" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 13 13 L 51 13 L 51 31.5 C 51 43, 43 49.5, 32 54.2 C 21 49.5, 13 43, 13 31.5 Z" fill={`url(#${id('teal')})`} />
      <g clipPath={`url(#${id('clip')})`}>
        <rect x="15" y="14" width="34" height="19.5" fill={`url(#${id('sky')})`} />
        <polygon points="32,33 15,24 15,28" fill="#fec907" />
        <polygon points="32,33 16,15 21,15" fill="#fec907" />
        <polygon points="32,33 29,15 35,15" fill="#fec907" />
        <polygon points="32,33 43,15 48,15" fill="#fec907" />
        <polygon points="32,33 49,24 49,28" fill="#fec907" />
        <path d="M 26 33.5 A 6 6 0 0 1 38 33.5 Z" fill="#fec907" />
        <path d="M 15 33 Q 24 31 32 33 Q 40 31 49 33 L 49 52 L 15 52 Z" fill="#00a98d" />
        <path d="M 31 33 C 33 35.5, 27.5 38, 26.5 41.5 C 25.5 44.5, 29.5 47, 28.5 51 L 35.5 51 C 37 47, 32.5 44.5, 34 41.5 C 35.5 38, 34.5 35.5, 33 33 Z" fill="#ffffff" />
      </g>
      <path d="M 16 15 L 48 15 L 48 31 C 48 41, 41 47, 32 51 C 23 47, 16 41, 16 31 Z" stroke="#ffffff" strokeWidth="1.6" fill="none" />
      <path d="M 14 49.5 L 7.5 47.2 L 9.8 50.8 L 7.2 53.8 L 14.5 54.4 Z" fill="#083d73" />
      <path d="M 50 49.5 L 56.5 47.2 L 54.2 50.8 L 56.8 53.8 L 49.5 54.4 Z" fill="#083d73" />
      <path d="M 13.5 49 Q 32 56.2 50.5 49 L 49.5 54.6 Q 32 61.6 14.5 54.6 Z" fill="#0066b3" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.7" />
    </svg>
  );
};
