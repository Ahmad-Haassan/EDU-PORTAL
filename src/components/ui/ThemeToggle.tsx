import { Moon, Palette, Sun } from 'lucide-react';
import { COLOR_MODES, useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { isDark, toggleTheme, colorMode, setColorMode, cycleColorMode } = useTheme();
  const activeColor = COLOR_MODES.find((c) => c.id === colorMode) ?? COLOR_MODES[0];

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1 rounded-full border p-1 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1a1c20] border-white/10 text-slate-100'
            : 'bg-white/95 border-slate-200/90 text-[#0e2c62] shadow-sm'
        } ${className}`}
      >
        <button
          type="button"
          onClick={cycleColorMode}
          aria-label={`Color mode: ${activeColor.label}. Click to cycle logo colors.`}
          title={`Logo Color: ${activeColor.label} (click to switch)`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
          style={{
            background: `linear-gradient(135deg, ${activeColor.primary}, ${activeColor.secondary})`,
          }}
        >
          <Palette className="h-3.5 w-3.5 text-white drop-shadow-xs" />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors active:scale-95 cursor-pointer ${
            isDark
              ? 'bg-[#2a2d35] text-amber-300'
              : 'bg-slate-100 text-amber-500 hover:bg-slate-200/80'
          }`}
        >
          {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 transition-colors duration-200 select-none ${
        isDark
          ? 'bg-[#1a1c20] border-white/10 text-slate-100'
          : 'bg-white/95 border-slate-200/90 text-[#0e2c62] shadow-sm'
      } ${className}`}
    >
      {/* 4 Official Crest Logo Color Modes */}
      <div
        role="radiogroup"
        aria-label="Logo color mode"
        className="inline-flex items-center gap-1.5 pl-0.5"
      >
        {COLOR_MODES.map((option) => {
          const selected = option.id === colorMode;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${option.label} (${option.crestPart})`}
              title={`${option.label} — ${option.crestPart}`}
              onClick={() => setColorMode(option.id)}
              className={`relative h-4 w-4 rounded-full transition-all duration-150 cursor-pointer focus-visible:outline-none ${
                selected
                  ? 'scale-115 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0b172e]'
                  : 'opacity-70 hover:opacity-100 hover:scale-110'
              }`}
              style={{
                background: `linear-gradient(135deg, ${option.primary}, ${option.secondary})`,
                boxShadow: selected ? `0 0 0 1px ${option.primary}` : undefined,
              }}
            />
          );
        })}
      </div>

      <span
        aria-hidden="true"
        className="h-4 w-px bg-slate-200 dark:bg-slate-700/80"
      />

      {/* Light / Dark Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="group inline-flex items-center gap-2 rounded-full transition-transform duration-200 active:scale-[0.97] cursor-pointer focus-visible:outline-none"
      >
        <span
          className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-200 ${
            isDark ? 'bg-[#2a2d35]' : 'bg-slate-200/90'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out will-change-transform ${
              isDark
                ? 'translate-x-5 bg-[#121316] text-amber-300'
                : 'translate-x-0 bg-white text-amber-500'
            }`}
          >
            {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
          </span>
        </span>

        <span className="pr-1 text-xs font-semibold tracking-wide leading-none">
          {isDark ? 'Dark' : 'Light'}
        </span>
      </button>
    </div>
  );
}

export default ThemeToggle;
