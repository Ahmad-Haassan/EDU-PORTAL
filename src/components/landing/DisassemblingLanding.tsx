import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown, ChevronDown } from 'lucide-react';
import { DisassemblingCrest } from './SchoolCrestPieces';

interface DisassemblingLandingProps {
  children: React.ReactNode;
}

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  shape: 'diamond' | 'dot' | 'shard';
  color: string;
  baseOpacity: number;
  parallaxY: number;
  parallaxX: number;
  rotateTo: number;
  floatDuration: number;
}

// 18 deterministic subtle atmospheric star/shard particles in official Educators hues
const ATMOSPHERE_PARTICLES: ParticleSpec[] = [
  { id: 1, left: '8%', top: '16%', size: 5, shape: 'diamond', color: '#fec907', baseOpacity: 0.45, parallaxY: -120, parallaxX: -35, rotateTo: 65, floatDuration: 6.2 },
  { id: 2, left: '16%', top: '74%', size: 3, shape: 'dot', color: '#00a98d', baseOpacity: 0.44, parallaxY: 95, parallaxX: -50, rotateTo: 0, floatDuration: 7.4 },
  { id: 3, left: '22%', top: '28%', size: 7, shape: 'shard', color: '#38a3ff', baseOpacity: 0.3, parallaxY: -165, parallaxX: -45, rotateTo: -55, floatDuration: 8.1 },
  { id: 4, left: '12%', top: '48%', size: 4, shape: 'diamond', color: '#2be7c7', baseOpacity: 0.36, parallaxY: -75, parallaxX: -60, rotateTo: 90, floatDuration: 5.8 },
  { id: 5, left: '28%', top: '86%', size: 5, shape: 'diamond', color: '#fec907', baseOpacity: 0.34, parallaxY: 130, parallaxX: -30, rotateTo: 45, floatDuration: 6.9 },
  { id: 6, left: '34%', top: '14%', size: 3, shape: 'dot', color: '#e2e8f0', baseOpacity: 0.38, parallaxY: -140, parallaxX: -20, rotateTo: 0, floatDuration: 7.2 },
  { id: 7, left: '42%', top: '82%', size: 6, shape: 'shard', color: '#0066b3', baseOpacity: 0.34, parallaxY: 115, parallaxX: -15, rotateTo: -70, floatDuration: 8.6 },
  { id: 8, left: '54%', top: '11%', size: 4, shape: 'diamond', color: '#fec907', baseOpacity: 0.44, parallaxY: -150, parallaxX: 12, rotateTo: 80, floatDuration: 6.5 },
  { id: 9, left: '63%', top: '88%', size: 3, shape: 'dot', color: '#00c4a3', baseOpacity: 0.42, parallaxY: 125, parallaxX: 25, rotateTo: 0, floatDuration: 7.8 },
  { id: 10, left: '72%', top: '18%', size: 6, shape: 'shard', color: '#fec907', baseOpacity: 0.32, parallaxY: -135, parallaxX: 40, rotateTo: 60, floatDuration: 7.0 },
  { id: 11, left: '78%', top: '68%', size: 5, shape: 'diamond', color: '#38a3ff', baseOpacity: 0.4, parallaxY: 105, parallaxX: 55, rotateTo: -85, floatDuration: 6.1 },
  { id: 12, left: '86%', top: '32%', size: 4, shape: 'dot', color: '#00a98d', baseOpacity: 0.44, parallaxY: -110, parallaxX: 48, rotateTo: 0, floatDuration: 8.3 },
  { id: 13, left: '90%', top: '78%', size: 7, shape: 'shard', color: '#00c4a3', baseOpacity: 0.28, parallaxY: 145, parallaxX: 60, rotateTo: 50, floatDuration: 9.0 },
  { id: 14, left: '84%', top: '52%', size: 3, shape: 'dot', color: '#cbd5e1', baseOpacity: 0.36, parallaxY: -65, parallaxX: 42, rotateTo: 0, floatDuration: 6.7 },
  { id: 15, left: '19%', top: '61%', size: 6, shape: 'shard', color: '#00a98d', baseOpacity: 0.28, parallaxY: 85, parallaxX: -55, rotateTo: -40, floatDuration: 8.4 },
  { id: 16, left: '66%', top: '26%', size: 4, shape: 'diamond', color: '#52b2ff', baseOpacity: 0.36, parallaxY: -125, parallaxX: 30, rotateTo: 75, floatDuration: 5.9 },
  { id: 17, left: '46%', top: '22%', size: 3, shape: 'dot', color: '#fec907', baseOpacity: 0.38, parallaxY: -95, parallaxX: -10, rotateTo: 0, floatDuration: 7.5 },
  { id: 18, left: '92%', top: '15%', size: 5, shape: 'diamond', color: '#ffdb4d', baseOpacity: 0.42, parallaxY: -160, parallaxX: 52, rotateTo: 110, floatDuration: 6.4 },
];

interface ParallaxParticleProps {
  particle: ParticleSpec;
  progress: MotionValue<number>;
}

const ParallaxParticle: React.FC<ParallaxParticleProps> = ({ particle, progress }) => {
  const y = useTransform(progress, [0, 1], [0, particle.parallaxY]);
  const x = useTransform(progress, [0, 1], [0, particle.parallaxX]);
  const rotate = useTransform(progress, [0, 1], [0, particle.rotateTo]);
  const opacity = useTransform(
    progress,
    [0, 0.45, 0.9, 1],
    [particle.baseOpacity, particle.baseOpacity * 1.35, particle.baseOpacity * 0.7, particle.baseOpacity * 0.45]
  );

  return (
    <motion.div
      aria-hidden="true"
      style={{
        left: particle.left,
        top: particle.top,
        x,
        y,
        rotate,
        opacity,
      }}
      className="absolute pointer-events-none"
    >
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{
          duration: particle.floatDuration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {particle.shape === 'diamond' && (
          <div
            style={{
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              boxShadow: `0 0 10px ${particle.color}66`,
            }}
            className="rotate-45 rounded-[1px]"
          />
        )}
        {particle.shape === 'dot' && (
          <div
            style={{
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              boxShadow: `0 0 8px ${particle.color}80`,
            }}
            className="rounded-full"
          />
        )}
        {particle.shape === 'shard' && (
          <div
            style={{
              width: particle.size * 1.9,
              height: 1.5,
              backgroundColor: particle.color,
              boxShadow: `0 0 10px ${particle.color}66`,
            }}
            className="rounded-full -rotate-45"
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export const DisassemblingLanding: React.FC<DisassemblingLandingProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loginInteractive, setLoginInteractive] = useState(false);
  const [activeStage, setActiveStage] = useState<'crest' | 'portal'>('crest');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.45,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const interactive = latest > 0.58;
    setLoginInteractive((prev) => (prev === interactive ? prev : interactive));

    const stage = latest >= 0.54 ? 'portal' : 'crest';
    setActiveStage((prev) => (prev === stage ? prev : stage));
  });

  // Architectural grid subtle depth breathing
  const gridScale = useTransform(smoothProgress, [0, 1], [1, 1.12]);
  const gridOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.58, 0.76, 0.5]);

  // Ambient Signature Teal-Green, Royal-Blue & Sun-Gold Aura Orbs
  const tealOrbScale = useTransform(smoothProgress, [0, 0.55, 1], [1, 1.34, 1.14]);
  const tealOrbX = useTransform(smoothProgress, [0, 1], ['-8%', '8%']);
  const tealOrbY = useTransform(smoothProgress, [0, 1], ['-6%', '10%']);
  const tealOrbOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.34, 0.5, 0.3]);

  const royalOrbScale = useTransform(smoothProgress, [0, 0.55, 1], [0.96, 1.28, 1.12]);
  const royalOrbX = useTransform(smoothProgress, [0, 1], ['8%', '-10%']);
  const royalOrbY = useTransform(smoothProgress, [0, 1], ['8%', '-10%']);
  const royalOrbOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.42, 0.56, 0.36]);

  const sunOrbOpacity = useTransform(smoothProgress, [0, 0.45, 1], [0.16, 0.26, 0.14]);
  const sunOrbScale = useTransform(smoothProgress, [0, 1], [0.9, 1.28]);

  // Bottom scroll cue fades out quickly (0 -> 0.14)
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.14], [1, 0]);
  const scrollHintY = useTransform(smoothProgress, [0, 0.14], [0, 22]);

  // Top-right "Jump to Login" ghost pill fades smoothly once login appears
  const jumpBtnOpacity = useTransform(smoothProgress, [0, 0.52, 0.7], [1, 0.85, 0]);
  const jumpBtnY = useTransform(smoothProgress, [0.52, 0.7], [0, -10]);

  // Login reveal choreography (0.50 -> 0.90)
  const loginOpacity = useTransform(smoothProgress, [0.5, 0.9], [0, 1]);
  const loginY = useTransform(smoothProgress, [0.5, 0.9], [72, 0]);
  const loginScale = useTransform(smoothProgress, [0.5, 0.9], [0.93, 1]);

  const handleJumpToLogin = () => {
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  };

  const handleJumpToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div ref={containerRef} className="h-[280vh] relative bg-[#040a16]">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Layer 1: Subtle Architectural Grid with Radial Vignette */}
        <motion.div
          aria-hidden="true"
          style={{ scale: gridScale, opacity: gridOpacity }}
          className="absolute inset-0 bg-architectural-grid pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 72% 68% at 50% 50%, transparent 18%, rgba(4,10,22,0.74) 72%, #040a16 100%)',
          }}
        />

        {/* Layer 2: Signature Teal-Green, Royal-Blue & Sun-Gold Ambient Aura Orbs */}
        <motion.div
          aria-hidden="true"
          style={{
            scale: tealOrbScale,
            x: tealOrbX,
            y: tealOrbY,
            opacity: tealOrbOpacity,
          }}
          className="absolute w-[600px] h-[600px] sm:w-[760px] sm:h-[760px] rounded-full blur-[125px] pointer-events-none"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(0,169,141,0.78) 0%, rgba(0,169,141,0.24) 45%, rgba(4,10,22,0) 74%)',
            }}
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{
            scale: royalOrbScale,
            x: royalOrbX,
            y: royalOrbY,
            opacity: royalOrbOpacity,
          }}
          className="absolute w-[560px] h-[560px] sm:w-[700px] sm:h-[700px] rounded-full blur-[120px] pointer-events-none"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(0,102,179,0.85) 0%, rgba(14,44,98,0.34) 46%, rgba(4,10,22,0) 74%)',
            }}
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{
            scale: sunOrbScale,
            opacity: sunOrbOpacity,
          }}
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[340px] rounded-full blur-[120px] pointer-events-none"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(254,201,7,0.72) 0%, rgba(254,201,7,0) 72%)',
            }}
          />
        </motion.div>

        {/* Layer 3: 18 Floating Parallax Star / Shard Particles */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
          {ATMOSPHERE_PARTICLES.map((particle) => (
            <ParallaxParticle key={particle.id} particle={particle} progress={smoothProgress} />
          ))}
        </div>

        {/* Layer 4: Centered Full-Screen Disassembling Modular Crest */}
        <div className="relative z-10 flex items-center justify-center w-full h-full px-4 pointer-events-none">
          <DisassemblingCrest progress={smoothProgress} />
        </div>

        {/* Layer 5: Minimal Animated Bottom Scroll Indicator (fades 0 -> 0.14) */}
        <motion.div
          style={{ opacity: scrollHintOpacity, y: scrollHintY }}
          className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none"
        >
          <div className="w-5 h-8 rounded-full border border-[#00a98d]/45 bg-[#0e2c62]/35 backdrop-blur-sm flex items-start justify-center p-1">
            <motion.span
              animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1 h-2 rounded-full bg-[#fec907]"
            />
          </div>
          <span className="font-mono-code text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-slate-400/90 whitespace-nowrap">
            Scroll down to disassemble &amp; enter
          </span>
          <motion.div
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-3.5 h-3.5 text-[#00c4a3]/85" />
          </motion.div>
        </motion.div>

        {/* Layer 6: Ultra-Subtle Top-Right Ghost Pill Button ("Jump to Login") */}
        <motion.button
          type="button"
          onClick={handleJumpToLogin}
          style={{
            opacity: jumpBtnOpacity,
            y: jumpBtnY,
            pointerEvents: loginInteractive ? 'none' : 'auto',
          }}
          className="absolute top-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/30 bg-[#091429]/60 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium tracking-wider uppercase text-slate-300/90 hover:text-teal-200 hover:border-[#00a98d]/65 hover:bg-[#0066b3]/30 transition-colors duration-200 cursor-pointer"
        >
          <span>Jump to Login</span>
          <ArrowDown className="w-3 h-3 text-[#fec907]" />
        </motion.button>

        {/* Layer 7: Delicate Vertical Scroll-Progress Rail on Right Edge */}
        <aside
          aria-label="Landing scroll progression"
          className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3 select-none"
        >
          <button
            type="button"
            onClick={handleJumpToTop}
            className={`font-mono-code text-[9px] tracking-[0.22em] uppercase transition-colors duration-300 cursor-pointer ${
              activeStage === 'crest'
                ? 'text-[#00c4a3] font-semibold'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            01 CREST
          </button>

          <div className="relative w-[2px] h-28 rounded-full bg-slate-800/90 overflow-hidden mr-1">
            <motion.div
              style={{ scaleY: smoothProgress, transformOrigin: 'top' }}
              className="w-full h-full bg-gradient-to-b from-[#00a98d] via-[#0066b3] to-[#fec907] rounded-full"
            />
          </div>

          <button
            type="button"
            onClick={handleJumpToLogin}
            className={`font-mono-code text-[9px] tracking-[0.22em] uppercase transition-colors duration-300 cursor-pointer ${
              activeStage === 'portal'
                ? 'text-[#fec907] font-semibold'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            02 PORTAL ACCESS
          </button>
        </aside>

        {/* Layer 8: Revealed Portal Login Stage (`children`) */}
        <motion.div
          style={{
            opacity: loginOpacity,
            y: loginY,
            scale: loginScale,
            pointerEvents: loginInteractive ? 'auto' : 'none',
          }}
          aria-hidden={!loginInteractive}
          className="absolute inset-0 z-30 w-full max-h-screen overflow-y-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col"
        >
          <div className="my-auto w-full flex justify-center">{children}</div>
        </motion.div>
      </div>
    </div>
  );
};
