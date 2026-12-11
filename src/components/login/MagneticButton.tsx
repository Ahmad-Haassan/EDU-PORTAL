import React, { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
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
  strength = 0.18,
  ariaLabel,
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 24, mass: 0.4 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const isBusy = isLoading || isUnlocked;
  const isDisabled = disabled || isBusy;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || isDisabled || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    const maxOffset = 5;
    rawX.set(Math.max(-maxOffset, Math.min(maxOffset, offsetX * strength)));
    rawY.set(Math.max(-maxOffset, Math.min(maxOffset, offsetY * strength)));
  };

  const handleMouseLeave = () => {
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
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      aria-busy={isBusy}
      style={prefersReducedMotion ? undefined : { x, y }}
      whileTap={prefersReducedMotion || isDisabled ? undefined : { scale: 0.985 }}
      className={[
        'keep-white group relative w-full overflow-hidden rounded-xl px-5 py-3',
        'text-sm font-semibold tracking-wide text-white',
        'transition-[box-shadow,filter] duration-200 select-none',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a1326]',
        isUnlocked
          ? 'bg-gradient-to-r from-[#00a98d] to-[#007e6c] shadow-md shadow-[#00a98d]/30'
          : 'bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] shadow-md shadow-[#0066b3]/25 hover:brightness-[1.06] hover:shadow-lg hover:shadow-[#0066b3]/30 dark:shadow-[#00a98d]/20',
        isDisabled && !isBusy ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      ].join(' ')}
    >
      {/* Subtle top hairline highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />

      {/* Zero-rerender CSS sheen sweep on hover */}
      {!prefersReducedMotion && !isBusy && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[160%] -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[280%]"
        />
      )}

      {/* Unlocking progress bar */}
      {isBusy && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ originX: 0 }}
          className={[
            'pointer-events-none absolute inset-x-0 bottom-0 h-[3px]',
            isUnlocked
              ? 'bg-[#fec907]'
              : 'bg-gradient-to-r from-[#fec907] via-white to-[#7ee8d6]',
          ].join(' ')}
        />
      )}

      {/* Button Content */}
      <span className="relative z-10 flex items-center justify-center gap-2 text-white">
        <AnimatePresence mode="wait" initial={false}>
          {isUnlocked ? (
            <motion.span
              key="unlocked"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2 text-white"
            >
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/20">
                <Check className="h-3 w-3 stroke-[2.75] text-[#fec907]" />
              </span>
              <span>{unlockedText}</span>
            </motion.span>
          ) : isLoading ? (
            <motion.span
              key="loading"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2 text-white"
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
              transition={{ duration: 0.15 }}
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
