import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

export interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  isLoading?: boolean;
  isUnlocked?: boolean;
  loadingText?: string;
  unlockedText?: string;
  className?: string;
  strength?: number;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  isLoading = false,
  isUnlocked = false,
  loadingText = 'Authenticating Campus Pass...',
  unlockedText = 'Campus Pass Verified',
  className = '',
  strength = 0.24,
  ariaLabel,
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 280, damping: 18, mass: 0.45 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const isBusy = isLoading || isUnlocked;
  const isDisabled = disabled || isBusy;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || isDisabled || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    const maxOffset = 8;
    const clampedX = Math.max(-maxOffset, Math.min(maxOffset, offsetX * strength));
    const clampedY = Math.max(-maxOffset, Math.min(maxOffset, offsetY * strength));
    rawX.set(clampedX);
    rawY.set(clampedY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      aria-busy={isBusy}
      style={prefersReducedMotion ? undefined : { x, y }}
      whileTap={prefersReducedMotion || isDisabled ? undefined : { scale: 0.985 }}
      className={[
        'keep-white group relative w-full overflow-hidden rounded-xl px-6 py-3.5',
        'font-semibold text-sm tracking-wide text-white',
        'transition-shadow duration-300 select-none',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907]/90 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#040a16]',
        isUnlocked
          ? 'bg-gradient-to-r from-[#00a98d] via-[#009982] to-[#0066b3] shadow-[0_14px_30px_-8px_rgba(0,169,141,0.52),0_0_20px_-6px_rgba(254,201,7,0.35)] dark:shadow-[0_14px_34px_-8px_rgba(0,169,141,0.72),0_0_24px_-6px_rgba(254,201,7,0.45)]'
          : 'bg-gradient-to-r from-[#00a98d] via-[#0088a1] to-[#0066b3] shadow-[0_14px_28px_-10px_rgba(0,102,179,0.45),0_6px_16px_-6px_rgba(0,169,141,0.38),inset_0_1px_0_rgba(255,255,255,0.32)] hover:shadow-[0_18px_36px_-8px_rgba(0,102,179,0.55),0_0_22px_-4px_rgba(0,169,141,0.45),inset_0_1px_0_rgba(255,255,255,0.4)] dark:shadow-[0_14px_34px_-10px_rgba(0,102,179,0.7),0_0_22px_-8px_rgba(0,169,141,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] dark:hover:shadow-[0_18px_42px_-8px_rgba(0,169,141,0.68),0_0_28px_-4px_rgba(254,201,7,0.42),inset_0_1px_0_rgba(255,255,255,0.38)]',
        isDisabled && !isBusy ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className,
      ].join(' ')}
    >
      {/* Official Sun Gold top hairline shimmer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#fec907]/90 to-transparent opacity-90"
      />

      {/* Ambient border glow on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl border border-white/25 transition-colors duration-300 group-hover:border-[#fec907]/60"
      />

      {/* Animated diagonal glass & Sun Gold sheen sweep */}
      {!prefersReducedMotion && !isBusy && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-140%' }}
          animate={isHovered ? { x: '220%' } : { x: '-140%' }}
          transition={
            isHovered
              ? { duration: 0.76, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-[#fec907]/38 to-transparent"
        />
      )}

      {/* Kinetic unlocking progress fill bar */}
      {isBusy && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.46,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ originX: 0 }}
          className={[
            'pointer-events-none absolute inset-x-0 bottom-0 h-[3px]',
            isUnlocked
              ? 'bg-gradient-to-r from-[#fec907] via-white to-[#00a98d]'
              : 'bg-gradient-to-r from-[#00a98d] via-[#fec907] to-[#0066b3] shadow-[0_0_12px_rgba(254,201,7,0.95)]',
          ].join(' ')}
        />
      )}

      {/* Button Content */}
      <span className="relative z-10 flex items-center justify-center gap-2.5 text-white">
        <AnimatePresence mode="wait" initial={false}>
          {isUnlocked ? (
            <motion.span
              key="unlocked"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2 text-white"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fec907]/25 ring-1 ring-[#fec907]/70">
                <Check className="h-3.5 w-3.5 text-[#fec907] stroke-[2.75]" />
              </span>
              <span>{unlockedText}</span>
            </motion.span>
          ) : isLoading ? (
            <motion.span
              key="loading"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2.5 text-white"
            >
              <Loader2 className="h-4 w-4 animate-spin text-[#fec907]" />
              <span>{loadingText}</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2 text-white"
            >
              {children}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
};

export default MagneticButton;
