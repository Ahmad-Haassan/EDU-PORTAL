import React, { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

interface DisassemblingCrestProps {
  progress: MotionValue<number>;
}

interface SunbeamSpec {
  id: string;
  path: string;
  targetX: number;
  targetY: number;
  rotateTo: number;
  startAt: number;
  endAt: number;
}

// 7 individual golden sunbeams fanning across the royal-blue upper sky from (210, 195)
const SUNBEAMS: SunbeamSpec[] = [
  {
    id: 'ray-1',
    path: 'M 176 186 L 102 150 L 102 174 L 175 193 Z',
    targetX: -225,
    targetY: -52,
    rotateTo: -26,
    startAt: 0.04,
    endAt: 0.56,
  },
  {
    id: 'ray-2',
    path: 'M 181 174 L 102 98 L 102 128 L 177 182 Z',
    targetX: -205,
    targetY: -135,
    rotateTo: -20,
    startAt: 0.05,
    endAt: 0.58,
  },
  {
    id: 'ray-3',
    path: 'M 192 164 L 130 85 L 166 85 L 185 170 Z',
    targetX: -125,
    targetY: -198,
    rotateTo: -14,
    startAt: 0.06,
    endAt: 0.6,
  },
  {
    id: 'ray-4',
    path: 'M 204 160 L 192 85 L 228 85 L 216 160 Z',
    targetX: 0,
    targetY: -228,
    rotateTo: 0,
    startAt: 0.05,
    endAt: 0.62,
  },
  {
    id: 'ray-5',
    path: 'M 228 164 L 254 85 L 290 85 L 235 170 Z',
    targetX: 125,
    targetY: -198,
    rotateTo: 14,
    startAt: 0.06,
    endAt: 0.6,
  },
  {
    id: 'ray-6',
    path: 'M 239 174 L 318 98 L 318 128 L 243 182 Z',
    targetX: 205,
    targetY: -135,
    rotateTo: 20,
    startAt: 0.05,
    endAt: 0.58,
  },
  {
    id: 'ray-7',
    path: 'M 244 186 L 318 150 L 318 174 L 245 193 Z',
    targetX: 225,
    targetY: -52,
    rotateTo: 26,
    startAt: 0.04,
    endAt: 0.56,
  },
];

const SVG_PIECE_ORIGIN: React.CSSProperties = {
  transformBox: 'fill-box',
  transformOrigin: 'center',
};

interface SunbeamPieceProps {
  beam: SunbeamSpec;
  progress: MotionValue<number>;
  fillUrl: string;
}

const SunbeamPiece: React.FC<SunbeamPieceProps> = ({ beam, progress, fillUrl }) => {
  const x = useTransform(progress, [beam.startAt, beam.endAt], [0, beam.targetX]);
  const y = useTransform(progress, [beam.startAt, beam.endAt], [0, beam.targetY]);
  const rotate = useTransform(progress, [beam.startAt, beam.endAt], [0, beam.rotateTo]);
  const scale = useTransform(progress, [beam.startAt, beam.startAt + 0.22, beam.endAt], [1, 1.16, 0.52]);
  const opacity = useTransform(progress, [beam.startAt + 0.05, beam.endAt], [1, 0]);

  return (
    <motion.path
      d={beam.path}
      fill={fillUrl}
      style={{
        ...SVG_PIECE_ORIGIN,
        x,
        y,
        rotate,
        scale,
        opacity,
      }}
    />
  );
};

/**
 * Official modular SVG crest + authentic typography lockup for
 * "The Educators — Al Ghafoor Campus, Faisalabad" (A Project of Beaconhouse).
 *
 * 26 independently choreographed pieces faithfully assemble the real
 * Educators shield emblem at progress === 0 and disassemble radially
 * with layered depth, rotation, scale, and opacity across progress 0.04 -> 0.78.
 */
export const DisassemblingCrest: React.FC<DisassemblingCrestProps> = ({ progress }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  // Ambient teal / royal-blue / sun-gold backlight aura behind the crest
  const auraScale = useTransform(progress, [0, 0.45, 0.72], [1, 1.38, 1.62]);
  const auraOpacity = useTransform(progress, [0, 0.16, 0.6], [0.88, 0.58, 0]);

  // 1. Top Teal Header Plate ("THE EDUCATORS")
  const capY = useTransform(progress, [0.06, 0.66], [0, -162]);
  const capScale = useTransform(progress, [0.06, 0.34, 0.66], [1, 1.06, 0.84]);
  const capOpacity = useTransform(progress, [0.14, 0.64], [1, 0]);

  // 2 & 3. Outer Teal Shield Frame — Left & Right Halves
  const outerLeftX = useTransform(progress, [0.09, 0.74], [0, -210]);
  const outerLeftY = useTransform(progress, [0.09, 0.74], [0, 32]);
  const outerLeftRotate = useTransform(progress, [0.09, 0.74], [0, -19]);
  const outerLeftScale = useTransform(progress, [0.09, 0.74], [1, 0.82]);
  const outerLeftOpacity = useTransform(progress, [0.18, 0.72], [1, 0]);

  const outerRightX = useTransform(progress, [0.09, 0.74], [0, 210]);
  const outerRightY = useTransform(progress, [0.09, 0.74], [0, 32]);
  const outerRightRotate = useTransform(progress, [0.09, 0.74], [0, 19]);
  const outerRightScale = useTransform(progress, [0.09, 0.74], [1, 0.82]);
  const outerRightOpacity = useTransform(progress, [0.18, 0.72], [1, 0]);

  // 4 & 5. Crisp White Inner Shield Border — Left & Right Halves
  const whiteLeftX = useTransform(progress, [0.07, 0.68], [0, -168]);
  const whiteLeftY = useTransform(progress, [0.07, 0.68], [0, -18]);
  const whiteLeftRotate = useTransform(progress, [0.07, 0.68], [0, -17]);
  const whiteLeftOpacity = useTransform(progress, [0.15, 0.66], [1, 0]);

  const whiteRightX = useTransform(progress, [0.07, 0.68], [0, 168]);
  const whiteRightY = useTransform(progress, [0.07, 0.68], [0, -18]);
  const whiteRightRotate = useTransform(progress, [0.07, 0.68], [0, 17]);
  const whiteRightOpacity = useTransform(progress, [0.15, 0.66], [1, 0]);

  // 6. Upper Royal-Blue Sky Panel (drifts softly into depth)
  const skyY = useTransform(progress, [0.11, 0.74], [0, -64]);
  const skyScale = useTransform(progress, [0.11, 0.74], [1, 0.72]);
  const skyOpacity = useTransform(progress, [0.16, 0.7], [1, 0]);

  // 7. Golden Rising Half-Sun Core
  const sunY = useTransform(progress, [0.06, 0.68], [0, -168]);
  const sunScale = useTransform(progress, [0.06, 0.32, 0.68], [1, 1.28, 0.5]);
  const sunOpacity = useTransform(progress, [0.16, 0.66], [1, 0]);

  // 15 & 16. Lower Green Rolling Hills — Left & Right
  const hillLeftX = useTransform(progress, [0.1, 0.72], [0, -175]);
  const hillLeftY = useTransform(progress, [0.1, 0.72], [0, 96]);
  const hillLeftRotate = useTransform(progress, [0.1, 0.72], [0, -22]);
  const hillLeftScale = useTransform(progress, [0.1, 0.72], [1, 0.78]);
  const hillLeftOpacity = useTransform(progress, [0.18, 0.7], [1, 0]);

  const hillRightX = useTransform(progress, [0.1, 0.72], [0, 175]);
  const hillRightY = useTransform(progress, [0.1, 0.72], [0, 96]);
  const hillRightRotate = useTransform(progress, [0.1, 0.72], [0, 22]);
  const hillRightScale = useTransform(progress, [0.1, 0.72], [1, 0.78]);
  const hillRightOpacity = useTransform(progress, [0.18, 0.7], [1, 0]);

  // 17. Central Winding White Pathway
  const pathY = useTransform(progress, [0.11, 0.74], [0, 162]);
  const pathScale = useTransform(progress, [0.11, 0.38, 0.74], [1, 1.12, 0.74]);
  const pathOpacity = useTransform(progress, [0.2, 0.72], [1, 0]);

  // 18, 19, 20. Bottom Curved Royal-Blue Scroll Ribbon (Left Tail, Right Tail, Center)
  const ribLeftX = useTransform(progress, [0.08, 0.7], [0, -195]);
  const ribLeftY = useTransform(progress, [0.08, 0.7], [0, 128]);
  const ribLeftRotate = useTransform(progress, [0.08, 0.7], [0, -28]);
  const ribLeftOpacity = useTransform(progress, [0.16, 0.68], [1, 0]);

  const ribRightX = useTransform(progress, [0.08, 0.7], [0, 195]);
  const ribRightY = useTransform(progress, [0.08, 0.7], [0, 128]);
  const ribRightRotate = useTransform(progress, [0.08, 0.7], [0, 28]);
  const ribRightOpacity = useTransform(progress, [0.16, 0.68], [1, 0]);

  const ribCenterY = useTransform(progress, [0.09, 0.74], [0, 188]);
  const ribCenterScale = useTransform(progress, [0.09, 0.36, 0.74], [1, 1.1, 0.8]);
  const ribCenterOpacity = useTransform(progress, [0.18, 0.72], [1, 0]);

  // 21, 22, 23. Official Wordmark: "THE" + "EDUCA" + "TORS"
  const wordTheX = useTransform(progress, [0.07, 0.68], [0, -160]);
  const wordTheY = useTransform(progress, [0.07, 0.68], [0, -42]);
  const wordTheRotate = useTransform(progress, [0.07, 0.68], [0, -10]);
  const wordTheOpacity = useTransform(progress, [0.16, 0.66], [1, 0]);

  const wordEduLeftX = useTransform(progress, [0.08, 0.74], [0, -135]);
  const wordEduLeftY = useTransform(progress, [0.08, 0.74], [0, 34]);
  const wordEduLeftRotate = useTransform(progress, [0.08, 0.74], [0, -6]);
  const wordEduLeftScale = useTransform(progress, [0.08, 0.74], [1, 1.06]);
  const wordEduLeftOpacity = useTransform(progress, [0.18, 0.72], [1, 0]);

  const wordEduRightX = useTransform(progress, [0.08, 0.74], [0, 165]);
  const wordEduRightY = useTransform(progress, [0.08, 0.74], [0, -24]);
  const wordEduRightRotate = useTransform(progress, [0.08, 0.74], [0, 7]);
  const wordEduRightScale = useTransform(progress, [0.08, 0.74], [1, 1.06]);
  const wordEduRightOpacity = useTransform(progress, [0.18, 0.72], [1, 0]);

  // 24. "A Project of Beaconhouse"
  const wordBeaconX = useTransform(progress, [0.1, 0.76], [0, -96]);
  const wordBeaconY = useTransform(progress, [0.1, 0.76], [0, 96]);
  const wordBeaconRotate = useTransform(progress, [0.1, 0.76], [0, -4]);
  const wordBeaconScale = useTransform(progress, [0.1, 0.76], [1, 0.9]);
  const wordBeaconOpacity = useTransform(progress, [0.2, 0.74], [1, 0]);

  // 25. Subtle Teal-Gold Divider
  const dividerScaleX = useTransform(progress, [0.09, 0.7], [1, 2.35]);
  const dividerY = useTransform(progress, [0.09, 0.7], [0, 114]);
  const dividerOpacity = useTransform(progress, [0.16, 0.66], [1, 0]);

  // 26. Campus Lockup: "AL GHAFOOR CAMPUS · FAISALABAD"
  const wordCampusX = useTransform(progress, [0.11, 0.78], [0, 108]);
  const wordCampusY = useTransform(progress, [0.11, 0.78], [0, 138]);
  const wordCampusRotate = useTransform(progress, [0.11, 0.78], [0, 4]);
  const wordCampusOpacity = useTransform(progress, [0.22, 0.76], [1, 0]);

  return (
    <div className="relative flex flex-col items-center justify-center select-none pointer-events-none">
      {/* Centered Signature Teal + Royal-Blue + Sun-Gold Backlight Aura (Light & Dark Adaptive) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: auraScale, opacity: auraOpacity }}
        className="absolute -inset-12 sm:-inset-20 rounded-full pointer-events-none"
      >
        <div
          className="w-full h-full rounded-full blur-3xl dark:hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(254,201,7,0.15) 0%, rgba(0,169,141,0.13) 36%, rgba(0,102,179,0.09) 58%, rgba(246,249,252,0) 76%)',
          }}
        />
        <div
          className="hidden dark:block w-full h-full rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(254,201,7,0.22) 0%, rgba(0,169,141,0.3) 34%, rgba(0,102,179,0.26) 56%, rgba(4,10,22,0) 76%)',
          }}
        />
      </motion.div>

      {/* Official Modular "The Educators" Crest Emblem */}
      <svg
        viewBox="0 0 420 374"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
        role="img"
        aria-label="The Educators Official Crest — Al Ghafoor Campus Faisalabad"
        className="relative z-10 w-[238px] sm:w-[292px] md:w-[332px] lg:w-[356px] h-auto overflow-visible drop-shadow-[0_18px_36px_rgba(14,44,98,0.18)] dark:drop-shadow-[0_24px_50px_rgba(0,0,0,0.68)]"
      >
        <defs>
          {/* Signature Teal Header Cap Gradient */}
          <linearGradient id={id('tealCap')} x1="84" y1="26" x2="336" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00b99b" />
            <stop offset="50%" stopColor="#00a98d" />
            <stop offset="100%" stopColor="#008f77" />
          </linearGradient>

          {/* Outer Teal Shield Frame Gradient */}
          <linearGradient id={id('tealFrameL')} x1="86" y1="76" x2="210" y2="328" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00bb9c" />
            <stop offset="55%" stopColor="#00a98d" />
            <stop offset="100%" stopColor="#007f6a" />
          </linearGradient>
          <linearGradient id={id('tealFrameR')} x1="210" y1="76" x2="334" y2="328" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00a98d" />
            <stop offset="55%" stopColor="#00957c" />
            <stop offset="100%" stopColor="#007360" />
          </linearGradient>

          {/* Upper Royal-Blue Sky Gradient */}
          <linearGradient id={id('skyBlue')} x1="210" y1="84" x2="210" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e2c62" />
            <stop offset="55%" stopColor="#0066b3" />
            <stop offset="100%" stopColor="#0c82d6" />
          </linearGradient>

          {/* Golden Rising Sun & Radiating Beams Gradient */}
          <radialGradient id={id('sunCore')} cx="210" cy="195" r="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="48%" stopColor="#fec907" />
            <stop offset="100%" stopColor="#f5a800" />
          </radialGradient>

          <radialGradient id={id('sunRayGrad')} cx="210" cy="195" r="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffdb4d" />
            <stop offset="52%" stopColor="#fec907" />
            <stop offset="100%" stopColor="#f0ad00" />
          </radialGradient>

          {/* Lower Green Rolling Hills Gradients */}
          <linearGradient id={id('hillLeft')} x1="100" y1="190" x2="200" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00ba9b" />
            <stop offset="55%" stopColor="#00a98d" />
            <stop offset="100%" stopColor="#047a66" />
          </linearGradient>
          <linearGradient id={id('hillRight')} x1="320" y1="190" x2="220" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00ad90" />
            <stop offset="55%" stopColor="#00977e" />
            <stop offset="100%" stopColor="#036e5c" />
          </linearGradient>

          {/* Central Winding White Pathway Gradient */}
          <linearGradient id={id('pathwayWhite')} x1="210" y1="195" x2="210" y2="312" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="32%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e8f4f2" />
          </linearGradient>

          {/* Bottom Royal-Blue Scroll Ribbon Gradients */}
          <linearGradient id={id('ribbonCenter')} x1="96" y1="316" x2="324" y2="316" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b4682" />
            <stop offset="28%" stopColor="#0066b3" />
            <stop offset="50%" stopColor="#0a7dd1" />
            <stop offset="72%" stopColor="#0066b3" />
            <stop offset="100%" stopColor="#0b4682" />
          </linearGradient>

          <linearGradient id={id('ribbonTail')} x1="58" y1="286" x2="112" y2="332" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#083463" />
            <stop offset="100%" stopColor="#005596" />
          </linearGradient>

          {/* Soft Glow for Rising Sun */}
          <filter id={id('sunGlow')} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Curved Path for Bottom Ribbon Motto */}
          <path id={id('mottoPath')} d="M 106 321 Q 210 361 314 321" />
        </defs>

        {/* PIECE 6: Upper Royal-Blue Sky Panel */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            y: skyY,
            scale: skyScale,
            opacity: skyOpacity,
          }}
        >
          <path
            d="M 100 84 L 320 84 L 320 186 C 320 190, 319.8 193, 319.5 196 L 100.5 196 C 100.2 193, 100 190, 100 186 Z"
            fill={`url(#${id('skyBlue')})`}
          />
        </motion.g>

        {/* PIECES 8–14: 7 Individual Radiating Golden Sunbeams */}
        {SUNBEAMS.map((beam) => (
          <SunbeamPiece
            key={beam.id}
            beam={beam}
            progress={progress}
            fillUrl={`url(#${id('sunRayGrad')})`}
          />
        ))}

        {/* PIECE 7: Golden Rising Half-Sun Core */}
        <motion.g
          filter={`url(#${id('sunGlow')})`}
          style={{
            ...SVG_PIECE_ORIGIN,
            y: sunY,
            scale: sunScale,
            opacity: sunOpacity,
          }}
        >
          <motion.g
            style={SVG_PIECE_ORIGIN}
            animate={{ scale: [1, 1.045, 1] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 176 196 A 34 34 0 0 1 244 196 Z" fill={`url(#${id('sunCore')})`} />
            <path d="M 186 196 A 24 24 0 0 1 234 196 Z" fill="#fff7cc" opacity="0.55" />
          </motion.g>
        </motion.g>

        {/* PIECE 15: Lower Green Rolling Hill — LEFT */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: hillLeftX,
            y: hillLeftY,
            rotate: hillLeftRotate,
            scale: hillLeftScale,
            opacity: hillLeftOpacity,
          }}
        >
          <path
            d="M 100 194 Q 148 184, 206 195 C 216 208, 184 224, 174 246 C 165 266, 194 282, 187 301 C 138 279, 101 244, 100 194 Z"
            fill={`url(#${id('hillLeft')})`}
          />
          {/* Subtle Rolling Hill Contour Depth */}
          <path
            d="M 102 214 Q 146 205, 188 219"
            stroke="#047a66"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 110 242 Q 144 235, 174 249"
            stroke="#036e5c"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>

        {/* PIECE 16: Lower Green Rolling Hill — RIGHT */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: hillRightX,
            y: hillRightY,
            rotate: hillRightRotate,
            scale: hillRightScale,
            opacity: hillRightOpacity,
          }}
        >
          <path
            d="M 214 195 Q 272 183, 320 194 C 319 244, 282 279, 235 299 C 245 280, 212 264, 224 244 C 235 224, 228 208, 214 195 Z"
            fill={`url(#${id('hillRight')})`}
          />
          {/* Subtle Rolling Hill Contour Depth */}
          <path
            d="M 230 218 Q 274 205, 318 214"
            stroke="#047a66"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 225 248 Q 270 236, 310 243"
            stroke="#036e5c"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>

        {/* PIECE 17: Central Winding White S-Pathway with Perspective Bands */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            y: pathY,
            scale: pathScale,
            opacity: pathOpacity,
          }}
        >
          <path
            d="M 205 195 C 216 208, 184 224, 174 246 C 165 266, 194 282, 186 301 Q 198 307 210 312 Q 223 306 236 299 C 246 280, 212 264, 224 244 C 235 224, 228 208, 215 195 Z"
            fill={`url(#${id('pathwayWhite')})`}
          />
          {/* Subtle Horizontal Perspective Steps/Bands like Official Emblem */}
          <path d="M 206 205 Q 213 207 221 205" stroke="#99cfc4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M 196 218 Q 211 221 227 218" stroke="#99cfc4" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 183 234 Q 204 238 227 234" stroke="#8dc8bc" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M 176 254 Q 199 259 221 254" stroke="#85c2b6" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M 185 276 Q 210 282 232 276" stroke="#7cbab0" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 190 296 Q 210 303 231 296" stroke="#75b3a9" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </motion.g>

        {/* PIECE 4: Crisp White Inner Shield Border — LEFT HALF */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: whiteLeftX,
            y: whiteLeftY,
            rotate: whiteLeftRotate,
            opacity: whiteLeftOpacity,
          }}
        >
          <path
            d="M 210 81.5 L 97.5 81.5 L 97.5 186.5 C 97.5 250, 143 289, 210 315.5"
            stroke="#ffffff"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </motion.g>

        {/* PIECE 5: Crisp White Inner Shield Border — RIGHT HALF */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: whiteRightX,
            y: whiteRightY,
            rotate: whiteRightRotate,
            opacity: whiteRightOpacity,
          }}
        >
          <path
            d="M 210 81.5 L 322.5 81.5 L 322.5 186.5 C 322.5 250, 277 289, 210 315.5"
            stroke="#ffffff"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </motion.g>

        {/* PIECE 2: Outer Teal Shield Frame — LEFT HALF */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: outerLeftX,
            y: outerLeftY,
            rotate: outerLeftRotate,
            scale: outerLeftScale,
            opacity: outerLeftOpacity,
          }}
        >
          <path
            d="M 210 75 L 87 75 L 87 188 C 87 258, 138 300, 210 328 L 210 318.2 C 144.5 292, 95 252, 95 186.5 L 95 79 L 210 79 Z"
            fill={`url(#${id('tealFrameL')})`}
            stroke="#34d8bc"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </motion.g>

        {/* PIECE 3: Outer Teal Shield Frame — RIGHT HALF */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: outerRightX,
            y: outerRightY,
            rotate: outerRightRotate,
            scale: outerRightScale,
            opacity: outerRightOpacity,
          }}
        >
          <path
            d="M 210 75 L 333 75 L 333 188 C 333 258, 282 300, 210 328 L 210 318.2 C 275.5 292, 325 252, 325 186.5 L 325 79 L 210 79 Z"
            fill={`url(#${id('tealFrameR')})`}
            stroke="#34d8bc"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </motion.g>

        {/* PIECE 1: Top Teal Header Plate ("THE EDUCATORS") */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            y: capY,
            scale: capScale,
            opacity: capOpacity,
          }}
        >
          <rect
            x="84"
            y="26"
            width="252"
            height="50"
            rx="5"
            fill={`url(#${id('tealCap')})`}
            stroke="#5eead4"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          {/* Subtle Top Architectural Bevel Highlight */}
          <line x1="90" y1="28.5" x2="330" y2="28.5" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1" />
          {/* Crisp White Condensed Header Text */}
          <text
            x="210"
            y="62"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="30"
            fontWeight="700"
            letterSpacing="2.2"
            fontFamily="'Oswald', 'Syne', sans-serif"
          >
            THE EDUCATORS
          </text>
        </motion.g>

        {/* PIECE 18: Bottom Royal-Blue Scroll Ribbon — LEFT SWALLOWTAIL */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: ribLeftX,
            y: ribLeftY,
            rotate: ribLeftRotate,
            opacity: ribLeftOpacity,
          }}
        >
          <path
            d="M 106 303 L 58 286 L 73 308 L 56 328 L 106 333 Z"
            fill={`url(#${id('ribbonTail')})`}
            stroke="#38bdf8"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          {/* Deep Ribbon Fold Triangle */}
          <polygon points="98,331 112,334 109,343" fill="#062247" />
        </motion.g>

        {/* PIECE 19: Bottom Royal-Blue Scroll Ribbon — RIGHT SWALLOWTAIL */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            x: ribRightX,
            y: ribRightY,
            rotate: ribRightRotate,
            opacity: ribRightOpacity,
          }}
        >
          <path
            d="M 314 303 L 362 286 L 347 308 L 364 328 L 314 333 Z"
            fill={`url(#${id('ribbonTail')})`}
            stroke="#38bdf8"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          {/* Deep Ribbon Fold Triangle */}
          <polygon points="322,331 308,334 311,343" fill="#062247" />
        </motion.g>

        {/* PIECE 20: Bottom Royal-Blue Scroll Ribbon — CENTER BANNER */}
        <motion.g
          style={{
            ...SVG_PIECE_ORIGIN,
            y: ribCenterY,
            scale: ribCenterScale,
            opacity: ribCenterOpacity,
          }}
        >
          <path
            d="M 96 300 Q 210 342 324 300 L 318 332 Q 210 374 102 332 Z"
            fill={`url(#${id('ribbonCenter')})`}
            stroke="#ffffff"
            strokeOpacity="0.72"
            strokeWidth="1.5"
          />
          {/* Subtle Inner White Accent Piping */}
          <path
            d="M 101 305 Q 210 346 319 305"
            stroke="#ffffff"
            strokeOpacity="0.32"
            strokeWidth="0.8"
            fill="none"
          />
          <path
            d="M 105 328 Q 210 369 315 328"
            stroke="#ffffff"
            strokeOpacity="0.32"
            strokeWidth="0.8"
            fill="none"
          />
          {/* Curved Motto Inscription */}
          <text
            fill="#ffffff"
            fontSize="8.8"
            fontWeight="700"
            letterSpacing="2.1"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            <textPath href={`#${id('mottoPath')}`} startOffset="50%" textAnchor="middle">
              COMMITMENT · QUALITY · DEDICATION
            </textPath>
          </text>
        </motion.g>
      </svg>

      {/* Official Wordmark Lockup Below the Crest */}
      <div className="relative z-10 mt-2 sm:mt-3 flex flex-col items-center text-center">
        {/* PIECES 21, 22, 23: "THE EDUCATORS" in tall condensed Oswald signature teal */}
        <div className="inline-flex items-baseline justify-center font-educators-wordmark text-4xl sm:text-5xl md:text-[3.75rem] font-bold uppercase leading-none tracking-[0.06em]">
          <motion.span
            style={{
              x: wordTheX,
              y: wordTheY,
              rotate: wordTheRotate,
              opacity: wordTheOpacity,
            }}
            className="inline-block mr-2.5 sm:mr-3.5 bg-gradient-to-b from-[#00a98d] via-[#00987e] to-[#007a65] dark:from-[#2be7c7] dark:via-[#00c9a7] dark:to-[#00a98d] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,152,126,0.14)] dark:drop-shadow-[0_6px_22px_rgba(0,169,141,0.4)]"
          >
            THE
          </motion.span>
          <motion.span
            style={{
              x: wordEduLeftX,
              y: wordEduLeftY,
              rotate: wordEduLeftRotate,
              scale: wordEduLeftScale,
              opacity: wordEduLeftOpacity,
            }}
            className="inline-block bg-gradient-to-b from-[#00a98d] via-[#00987e] to-[#007a65] dark:from-[#2be7c7] dark:via-[#00c9a7] dark:to-[#00a98d] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,152,126,0.14)] dark:drop-shadow-[0_6px_22px_rgba(0,169,141,0.4)]"
          >
            EDUCA
          </motion.span>
          <motion.span
            style={{
              x: wordEduRightX,
              y: wordEduRightY,
              rotate: wordEduRightRotate,
              scale: wordEduRightScale,
              opacity: wordEduRightOpacity,
            }}
            className="inline-block bg-gradient-to-b from-[#00a98d] via-[#00987e] to-[#007a65] dark:from-[#2be7c7] dark:via-[#00c9a7] dark:to-[#00a98d] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,152,126,0.14)] dark:drop-shadow-[0_6px_22px_rgba(0,169,141,0.4)]"
          >
            TORS
          </motion.span>
        </div>

        {/* PIECE 24: "A Project of Beaconhouse" in authentic royal blue with Blackletter Beaconhouse */}
        <motion.div
          style={{
            x: wordBeaconX,
            y: wordBeaconY,
            rotate: wordBeaconRotate,
            scale: wordBeaconScale,
            opacity: wordBeaconOpacity,
          }}
          className="mt-1 sm:mt-1.5 inline-flex items-baseline justify-center gap-1.5 sm:gap-2 text-[#0066b3] dark:text-[#4cb3ff] dark:drop-shadow-[0_4px_16px_rgba(0,102,179,0.45)]"
        >
          <span className="font-serif-editorial text-lg sm:text-xl md:text-2xl font-bold tracking-wide text-[#00589c] dark:text-[#7ac5ff]">
            A Project of
          </span>
          <span className="font-beaconhouse text-2xl sm:text-3xl md:text-[2rem] leading-none text-[#0066b3] dark:text-[#4cb3ff]">
            Beaconhouse
          </span>
        </motion.div>

        {/* PIECE 25: Architectural Teal-Gold Divider */}
        <motion.div
          style={{
            scaleX: dividerScaleX,
            y: dividerY,
            opacity: dividerOpacity,
          }}
          className="my-2 sm:my-2.5 flex items-center justify-center gap-2.5 w-52 sm:w-72 origin-center"
        >
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#00a98d]/60 to-[#00a98d] dark:via-[#00a98d]/80" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#e6ae00] dark:bg-[#fec907] shadow-[0_0_8px_rgba(254,201,7,0.65)] dark:shadow-[0_0_10px_rgba(254,201,7,0.9)]" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#0066b3]/60 to-[#0066b3] dark:via-[#0066b3]/80" />
        </motion.div>

        {/* PIECE 26: Campus Lockup: "AL GHAFOOR CAMPUS · FAISALABAD" */}
        <motion.p
          style={{
            x: wordCampusX,
            y: wordCampusY,
            rotate: wordCampusRotate,
            opacity: wordCampusOpacity,
          }}
          className="font-mono-code text-[11px] sm:text-xs md:text-[13px] font-semibold tracking-[0.26em] pl-[0.26em] text-[#0e2c62] dark:text-slate-200 uppercase"
        >
          AL GHAFOOR CAMPUS{' '}
          <span className="text-[#d99b00] dark:text-[#fec907] mx-0.5">&middot;</span> FAISALABAD
        </motion.p>
      </div>
    </div>
  );
};

interface MiniSchoolCrestProps {
  className?: string;
}

/**
 * Compact static official emblem matching The Educators shield silhouette
 * (Teal cap + Teal shield + White inner border + Royal-blue sky + Golden sun & rays +
 * Green hills + Winding white S-pathway + Royal-blue bottom ribbon)
 * for portal sidebars, headers, and digital campus ID cards.
 */
export const MiniSchoolCrest: React.FC<MiniSchoolCrestProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-mini-${name}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="The Educators Official Crest"
    >
      <defs>
        <linearGradient id={id('sky')} x1="32" y1="14" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0e2c62" />
          <stop offset="100%" stopColor="#0066b3" />
        </linearGradient>
        <linearGradient id={id('teal')} x1="12" y1="6" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00ba9b" />
          <stop offset="100%" stopColor="#008a73" />
        </linearGradient>
        <clipPath id={id('innerClip')}>
          <path d="M 16 15 L 48 15 L 48 31 C 48 41, 41 47, 32 51 C 23 47, 16 41, 16 31 Z" />
        </clipPath>
      </defs>

      {/* Top Teal Header Cap */}
      <rect x="12" y="5" width="40" height="8.5" rx="1.5" fill={`url(#${id('teal')})`} />
      <line x1="18" y1="9.2" x2="46" y2="9.2" stroke="#ffffff" strokeOpacity="0.88" strokeWidth="1.6" strokeLinecap="round" />

      {/* Outer Teal Shield Body */}
      <path
        d="M 13 13 L 51 13 L 51 31.5 C 51 43, 43 49.5, 32 54.2 C 21 49.5, 13 43, 13 31.5 Z"
        fill={`url(#${id('teal')})`}
      />

      {/* Clipped Interior Artwork: Sky + Sun + Rays + Green Hills + Winding White Pathway */}
      <g clipPath={`url(#${id('innerClip')})`}>
        {/* Royal-Blue Upper Sky */}
        <rect x="15" y="14" width="34" height="19.5" fill={`url(#${id('sky')})`} />

        {/* Radiating Golden Sunbeams */}
        <polygon points="32,33 15,24 15,28" fill="#fec907" />
        <polygon points="32,33 16,15 21,15" fill="#fec907" />
        <polygon points="32,33 29,15 35,15" fill="#fec907" />
        <polygon points="32,33 43,15 48,15" fill="#fec907" />
        <polygon points="32,33 49,24 49,28" fill="#fec907" />

        {/* Rising Golden Half-Sun */}
        <path d="M 26 33.5 A 6 6 0 0 1 38 33.5 Z" fill="#fec907" />

        {/* Lower Teal-Green Rolling Hills */}
        <path d="M 15 33 Q 24 31 32 33 Q 40 31 49 33 L 49 52 L 15 52 Z" fill="#00a98d" />

        {/* Central Winding White S-Pathway */}
        <path
          d="M 31 33 C 33 35.5, 27.5 38, 26.5 41.5 C 25.5 44.5, 29.5 47, 28.5 51 L 35.5 51 C 37 47, 32.5 44.5, 34 41.5 C 35.5 38, 34.5 35.5, 33 33 Z"
          fill="#ffffff"
        />
      </g>

      {/* Crisp White Inner Shield Border */}
      <path
        d="M 16 15 L 48 15 L 48 31 C 48 41, 41 47, 32 51 C 23 47, 16 41, 16 31 Z"
        stroke="#ffffff"
        strokeWidth="1.6"
        fill="none"
      />

      {/* Bottom Royal-Blue Scroll Ribbon */}
      <path d="M 14 49.5 L 7.5 47.2 L 9.8 50.8 L 7.2 53.8 L 14.5 54.4 Z" fill="#083d73" />
      <path d="M 50 49.5 L 56.5 47.2 L 54.2 50.8 L 56.8 53.8 L 49.5 54.4 Z" fill="#083d73" />
      <path
        d="M 13.5 49 Q 32 56.2 50.5 49 L 49.5 54.6 Q 32 61.6 14.5 54.6 Z"
        fill="#0066b3"
        stroke="#ffffff"
        strokeOpacity="0.8"
        strokeWidth="0.7"
      />
    </svg>
  );
};
