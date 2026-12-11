import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { DisassemblingCrest } from './SchoolCrestPieces';
import { ThemeToggle } from '../ui/ThemeToggle';

interface DisassemblingLandingProps {
  children: React.ReactNode;
}

export const DisassemblingLanding: React.FC<DisassemblingLandingProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loginInteractive, setLoginInteractive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Snappy, immediate spring with zero sluggish float
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    mass: 0.22,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const interactive = latest > 0.48;
    setLoginInteractive((prev) => (prev === interactive ? prev : interactive));
  });

  // Minimal bottom scroll hint fades out quickly (0 -> 0.14)
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.14], [1, 0]);
  const scrollHintY = useTransform(smoothProgress, [0, 0.14], [0, 18]);

  // "Skip to Login" button fades cleanly as login enters
  const skipBtnOpacity = useTransform(smoothProgress, [0, 0.36, 0.5], [1, 0.85, 0]);
  const skipBtnY = useTransform(smoothProgress, [0.36, 0.5], [0, -8]);

  // Login stage choreography (0.42 -> 0.82) — pure GPU transform & opacity
  const loginOpacity = useTransform(smoothProgress, [0.42, 0.82], [0, 1]);
  const loginY = useTransform(smoothProgress, [0.42, 0.82], [44, 0]);
  const loginScale = useTransform(smoothProgress, [0.42, 0.82], [0.97, 1]);

  const handleSkipToLogin = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight - window.innerHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      ref={containerRef}
      className="h-[195vh] relative bg-[#f8fafc] dark:bg-[#050b18] text-[#0e2c62] dark:text-slate-100 transition-colors duration-200"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Ultra-lightweight static CSS radial-gradient whisper (zero blur filter, zero scroll repaint) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none dark:hidden"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(0,169,141,0.08) 0%, rgba(0,102,179,0.05) 45%, rgba(248,250,252,0) 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(0,169,141,0.13) 0%, rgba(0,102,179,0.12) 45%, rgba(5,11,24,0) 78%)',
          }}
        />

        {/* Top-Right Controls: Skip to Login + Always-Accessible ThemeToggle */}
        <div className="absolute top-4 right-4 sm:top-5 sm:right-6 z-50 flex items-center gap-2.5">
          <motion.button
            type="button"
            onClick={handleSkipToLogin}
            style={{
              opacity: skipBtnOpacity,
              y: skipBtnY,
              pointerEvents: loginInteractive ? 'none' : 'auto',
              willChange: 'transform, opacity',
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-[#0b172e]/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#0e2c62] dark:text-slate-200 hover:border-[#00a98d] hover:text-[#008f77] dark:hover:text-[#1ce0be] transition-colors duration-200 cursor-pointer shadow-sm"
          >
            <span>Skip to Login</span>
            <ArrowDown className="w-3 h-3 text-[#00a98d] dark:text-[#fec907]" />
          </motion.button>

          <ThemeToggle />
        </div>

        {/* Centered Official Disassembling Crest (0% -> 65%) */}
        <div className="relative z-10 flex items-center justify-center w-full h-full px-4 pointer-events-none">
          <DisassemblingCrest progress={smoothProgress} />
        </div>

        {/* Whisper-Clean Bottom Scroll Cue (fades 0% -> 14%) */}
        <motion.div
          style={{
            opacity: scrollHintOpacity,
            y: scrollHintY,
            willChange: 'transform, opacity',
          }}
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="font-mono-code text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Scroll to enter
          </span>
          <div className="w-4 h-7 rounded-full border border-[#00a98d]/50 dark:border-[#00a98d]/45 flex items-start justify-center p-1">
            <span className="w-1 h-1.5 rounded-full bg-[#00a98d] dark:bg-[#fec907] animate-scroll-nudge" />
          </div>
        </motion.div>

        {/* Revealed Login Stage (`children`, 42% -> 82%) */}
        <motion.div
          style={{
            opacity: loginOpacity,
            y: loginY,
            scale: loginScale,
            pointerEvents: loginInteractive ? 'auto' : 'none',
            willChange: 'transform, opacity',
          }}
          aria-hidden={!loginInteractive}
          className="absolute inset-0 z-30 w-full max-h-screen overflow-y-auto px-4 sm:px-6 pt-16 pb-6 sm:pt-16 sm:pb-8 flex flex-col"
        >
          <div className="my-auto w-full flex justify-center">{children}</div>
        </motion.div>
      </div>
    </div>
  );
};
