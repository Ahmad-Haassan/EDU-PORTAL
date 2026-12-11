import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`group relative inline-flex items-center gap-2 rounded-full border transition-all duration-300 cursor-pointer select-none ${
        compact ? 'px-2.5 py-1.5' : 'px-3.5 py-1.5'
      } ${
        isDark
          ? 'bg-[#0b1832]/85 border-[#00a98d]/35 text-slate-100 hover:border-[#fec907]/60 shadow-[0_8px_24px_-12px_rgba(0,169,141,0.5)]'
          : 'bg-white/90 border-[#0e2c62]/15 text-[#0e2c62] hover:border-[#00a98d]/60 shadow-[0_8px_24px_-12px_rgba(14,44,98,0.18)]'
      } backdrop-blur-md ${className}`}
    >
      {/* Animated pill track */}
      <span
        className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-r from-[#0e2c62] to-[#0066b3]'
            : 'bg-gradient-to-r from-[#00a98d]/20 to-[#fec907]/30'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
          className={`flex h-5 w-5 items-center justify-center rounded-full shadow-sm ${
            isDark
              ? 'ml-auto bg-[#040a16] text-[#fec907]'
              : 'mr-auto bg-white text-[#00a98d]'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon"
                initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
              >
                <Moon className="h-3 w-3" />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={{ rotate: 60, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: -60, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
              >
                <Sun className="h-3 w-3 text-amber-500" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </span>

      {!compact && (
        <span className="text-xs font-semibold tracking-wide pr-0.5">
          {theme === 'dark' ? 'Dark' : 'Light'}
        </span>
      )}
    </motion.button>
  );
}

export default ThemeToggle;
