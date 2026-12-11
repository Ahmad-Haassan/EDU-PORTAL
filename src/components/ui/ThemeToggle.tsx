import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`group inline-flex items-center gap-2 rounded-full border transition-colors duration-200 active:scale-[0.97] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#050b18] ${
        compact ? 'p-1.5' : 'pl-1.5 pr-3 py-1.5'
      } ${
        isDark
          ? 'bg-[#0b172e]/90 border-slate-700/80 text-slate-100 hover:border-[#00a98d]/70'
          : 'bg-white/95 border-slate-200/90 text-[#0e2c62] hover:border-[#00a98d]/70 shadow-sm'
      } ${className}`}
    >
      {/* Tactile GPU-composited sliding track */}
      <span
        className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-200 ${
          isDark ? 'bg-[#0e2c62]' : 'bg-slate-200/90'
        }`}
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out will-change-transform ${
            isDark
              ? 'translate-x-5 bg-[#050b18] text-[#fec907]'
              : 'translate-x-0 bg-white text-amber-500'
          }`}
        >
          {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
        </span>
      </span>

      {!compact && (
        <span className="text-xs font-semibold tracking-wide leading-none">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}

export default ThemeToggle;
