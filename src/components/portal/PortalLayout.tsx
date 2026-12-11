import React, { useState, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  GraduationCap,
  CalendarCheck2,
  ReceiptText,
  Building2,
  Sparkles,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Calendar,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { PortalTab, UserRole } from '../../types/portal';
import { CAMPUS_INFO, ROLE_PROFILES } from '../../data/campusData';
import { ThemeToggle } from '../ui/ThemeToggle';

export interface PortalLayoutProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  onLogout: () => void;
  onOpenAssistantDrawer: () => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  id: PortalTab;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Executive Bento Telemetry & Live Pulse',
    icon: LayoutDashboard,
  },
  {
    id: 'academics',
    label: 'Academics & Results',
    shortDesc: 'Report Cards, Timetable & Assignments',
    icon: GraduationCap,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    shortDesc: 'December Heatmap, Streaks & Leave Desk',
    icon: CalendarCheck2,
  },
  {
    id: 'fees',
    label: 'Fee Challan',
    shortDesc: '1Link PSID Billing & Payment History',
    icon: ReceiptText,
    badge: 'Due',
  },
  {
    id: 'campus',
    label: 'Campus Hub',
    shortDesc: 'Circulars, Faculty & Al Ghafoor Directory',
    icon: Building2,
  },
  {
    id: 'assistant',
    label: 'Campus AI RAG',
    shortDesc: 'Grounded Policy & Academic Knowledge Assistant',
    icon: Sparkles,
    badge: 'AI',
  },
];

const ROLE_OPTIONS: { id: UserRole; shortLabel: string; dotColor: string }[] = [
  { id: 'student', shortLabel: 'Student', dotColor: '#0066b3' },
  { id: 'teacher', shortLabel: 'Teacher', dotColor: '#fec907' },
  { id: 'parent', shortLabel: 'Parent', dotColor: '#00a98d' },
  { id: 'admin', shortLabel: 'Principal', dotColor: '#38bdf8' },
];

/**
 * Authentic Official "The Educators" Shield Emblem (educators.edu.pk)
 * - Pointed heater shield with #00a98d teal-green outer frame & crisp white inner border
 * - Upper half: #0066b3 royal-blue sky with #fec907 golden rising half-sun & 7 radiating golden rays
 * - Lower half: #00a98d green hills divided by a winding white central pathway leading up to the sun
 * - Curved #0066b3 royal-blue scroll ribbon along the bottom tip
 */
function MiniCrestEmblem({ className = 'w-11 h-12' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const innerClipId = `edu-shield-inner-${uid}`;
  const skyGradId = `edu-sky-${uid}`;
  const hillGradId = `edu-hills-${uid}`;

  // 7 radiating golden rays fanning evenly from the rising sun center (32, 36)
  const rayAngles = [-75, -50, -25, 0, 25, 50, 75];

  return (
    <svg
      viewBox="0 0 64 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="The Educators Official Emblem"
    >
      <defs>
        <clipPath id={innerClipId}>
          <path d="M12.5 11.5H51.5V34.5C51.5 48.2 43.2 57.6 32 62.5C20.8 57.6 12.5 48.2 12.5 34.5V11.5Z" />
        </clipPath>
        <linearGradient id={skyGradId} x1="32" y1="10" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00559c" />
          <stop offset="100%" stopColor="#0066b3" />
        </linearGradient>
        <linearGradient id={hillGradId} x1="32" y1="35" x2="32" y2="63" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00b89a" />
          <stop offset="100%" stopColor="#008c74" />
        </linearGradient>
      </defs>

      {/* Outer Pointed Heater Shield (#00a98d Teal-Green Frame) */}
      <path
        d="M7 6.5H57V35C57 51.8 46.2 63.2 32 69C17.8 63.2 7 51.8 7 35V6.5Z"
        fill="#00a98d"
        stroke="#00c4a3"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Crisp White Inner Border */}
      <path
        d="M10.5 9.5H53.5V34.7C53.5 49.4 44.3 59.5 32 64.7C19.7 59.5 10.5 49.4 10.5 34.7V9.5Z"
        fill="#ffffff"
      />

      {/* Clipped Interior Artwork */}
      <g clipPath={`url(#${innerClipId})`}>
        {/* Upper Half: Royal-Blue Sky */}
        <rect x="11" y="10" width="42" height="27" fill={`url(#${skyGradId})`} />

        {/* 7 Radiating Golden Rays (#fec907) */}
        <g>
          {rayAngles.map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const spread = 0.115;
            const innerR = 9.8;
            const outerR = 26;
            const cx = 32;
            const cy = 36;
            const x1 = cx + Math.cos(rad - spread) * innerR;
            const y1 = cy + Math.sin(rad - spread) * innerR;
            const x2 = cx + Math.cos(rad) * outerR;
            const y2 = cy + Math.sin(rad) * outerR;
            const x3 = cx + Math.cos(rad + spread) * innerR;
            const y3 = cy + Math.sin(rad + spread) * innerR;
            return (
              <polygon
                key={deg}
                points={`${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${x3.toFixed(2)},${y3.toFixed(2)}`}
                fill="#fec907"
              />
            );
          })}
        </g>

        {/* Golden Rising Half-Sun (#fec907) */}
        <circle cx="32" cy="36.2" r="8.6" fill="#fec907" />

        {/* Lower Half: Teal-Green Rolling Hills (#00a98d) */}
        <path
          d="M11 36.2C18 33.4 25.5 34.2 32 36.4C38.5 34.2 46 33.4 53 36.2V64H11V36.2Z"
          fill={`url(#${hillGradId})`}
        />
        {/* Subtle Hill Crest Depth */}
        <path
          d="M11 40.5C18.5 38.2 25.5 39.6 32 41.2C38.5 39.6 45.5 38.2 53 40.5V64H11V40.5Z"
          fill="#00a98d"
          opacity="0.72"
        />

        {/* Winding White Central Pathway Leading Up to the Rising Sun */}
        <path
          d="M32 36.2C31.1 39.2 27.6 41.4 28.4 44.8C29.2 48.2 34.8 49.4 33.2 53.5C31.7 57.2 26.2 59.4 23.6 63.5H40.6C38.8 59.3 36.4 56.6 36.8 53.2C37.2 49.6 32.3 48.2 31.4 45.1C30.6 42.3 33.1 39.4 32 36.2Z"
          fill="#ffffff"
        />
      </g>

      {/* Curved Royal-Blue Scroll Ribbon (#0066b3) along the Bottom Tip */}
      <g>
        {/* Ribbon End Fold Shadows (#0e2c62) */}
        <path d="M9.5 55.8L15 58.6L13.4 63.5L7.6 60.2L9.5 55.8Z" fill="#0e2c62" />
        <path d="M54.5 55.8L49 58.6L50.6 63.5L56.4 60.2L54.5 55.8Z" fill="#0e2c62" />

        {/* Main Curved Ribbon Banner */}
        <path
          d="M9 55.2C16.8 61.2 24.4 64.2 32 64.2C39.6 64.2 47.2 61.2 55 55.2L52.8 62.2C45.8 67.2 38.8 70.2 32 70.2C25.2 70.2 18.2 67.2 11.2 62.2L9 55.2Z"
          fill="#0066b3"
          stroke="#ffffff"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Subtle Golden Center Crest Accent on Scroll */}
        <path
          d="M21.5 64.4C25.1 66.1 28.6 67 32 67C35.4 67 38.9 66.1 42.5 64.4"
          stroke="#fec907"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function PortalLayout({
  role,
  onChangeRole,
  activeTab,
  onSelectTab,
  onLogout,
  onOpenAssistantDrawer,
  children,
}: PortalLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profile = ROLE_PROFILES[role];
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectNav = (tab: PortalTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white/95 dark:bg-[#060f22]/95 border-r border-slate-200/80 dark:border-[#00a98d]/15 backdrop-blur-2xl select-none transition-colors duration-300">
      {/* Official Brand Lockup */}
      <div className="px-5 pt-5 pb-4 border-b border-slate-200/80 dark:border-[#00a98d]/15">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-br from-[#00a98d]/25 via-[#0066b3]/20 to-[#fec907]/15 dark:from-[#00a98d]/35 dark:via-[#0066b3]/25 dark:to-[#fec907]/20 blur-md" />
              <MiniCrestEmblem className="relative w-11 h-[50px] drop-shadow-[0_6px_12px_rgba(0,102,179,0.22)] dark:drop-shadow-[0_6px_14px_rgba(0,169,141,0.3)]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-educators-wordmark text-[16px] font-bold uppercase tracking-[0.11em] text-[#008d76] dark:text-[#00c4a3] leading-none truncate">
                  {CAMPUS_INFO.brandName}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[#0066b3] dark:text-[#fec907] mt-1 truncate">
                {CAMPUS_INFO.campusName} · {CAMPUS_INFO.city}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-300/80 tracking-wide truncate mt-0.5">
                {CAMPUS_INFO.parentProject}
              </p>
            </div>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#0e2c62] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0e2c62]/70 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5" aria-label="Portal Navigation">
        <div className="px-2.5 pb-1.5 flex items-center justify-between">
          <span className="text-[10px] font-mono-code uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
            Campus Modules
          </span>
          <span className="text-[10px] font-mono-code text-[#008d76] dark:text-[#00a98d]/80">
            {CAMPUS_INFO.campusCode}
          </span>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`group relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors duration-200 ${
                isActive
                  ? 'text-white keep-white'
                  : 'text-[#0e2c62]/80 dark:text-slate-200/85 hover:text-[#0e2c62] dark:hover:text-white hover:bg-[#00a98d]/[0.08] dark:hover:bg-[#00a98d]/[0.07]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId={isMobile ? 'sidebarActivePillMobile' : 'sidebarActivePill'}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#00a98d] via-[#00849d] to-[#0066b3] dark:from-[#00a98d]/85 dark:via-[#0066b3]/85 dark:to-[#0e2c62]/90 border border-[#00a98d]/60 dark:border-[#00a98d]/50 shadow-[0_10px_24px_-8px_rgba(0,102,179,0.42)] dark:shadow-[0_8px_28px_-8px_rgba(0,169,141,0.42),inset_0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#fec907] via-[#ffffff] to-[#fec907] dark:from-[#fec907] dark:via-[#00c4a3] dark:to-[#0066b3]" />
                </motion.div>
              )}

              <Icon
                className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#fec907]'
                    : 'text-slate-500 dark:text-slate-400 group-hover:text-[#00a98d] dark:group-hover:text-[#00c4a3]'
                }`}
              />

              <span className="relative z-10 flex-1 text-[13.5px] font-medium truncate">
                {item.label}
              </span>

              {item.badge && (
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-mono-code font-semibold tracking-wide ${
                    isActive
                      ? 'bg-white/20 text-white border border-white/30'
                      : item.id === 'assistant'
                      ? 'bg-[#00a98d]/12 text-[#008d76] dark:bg-[#00a98d]/20 dark:text-[#fec907] border border-[#00a98d]/35'
                      : 'bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {isActive && (
                <ChevronRight className="relative z-10 w-3.5 h-3.5 text-white/90 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Role Switcher & Active Profile Footer */}
      <div className="p-3.5 border-t border-slate-200/80 dark:border-[#00a98d]/15 space-y-3 bg-slate-50/90 dark:bg-[#040a16]/85 transition-colors duration-300">
        {/* Active Profile Card */}
        <div className="rounded-xl p-3 bg-white dark:bg-[#091429]/85 border border-slate-200/85 dark:border-[#0066b3]/25 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-2.5">
            <div
              className="keep-white w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-md"
              style={{
                background: `linear-gradient(135deg, ${profile.accentFrom}, ${profile.accentTo})`,
              }}
            >
              {profile.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[#0e2c62] dark:text-white truncate">
                  {profile.name}
                </p>
                <ShieldCheck className="w-3.5 h-3.5 text-[#00a98d] dark:text-[#00c4a3] shrink-0" />
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-400 truncate">
                {profile.gradeOrDept}
              </p>
              <p className="text-[10px] font-mono-code text-slate-500 truncate">
                {profile.campusId}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Role Switcher */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-mono-code uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <UserCheck className="w-3 h-3 text-[#0066b3] dark:text-[#fec907]" />
              Live Persona Switch
            </span>
            <span className="text-[10px] text-[#008d76] dark:text-[#00c4a3] font-mono-code font-medium">
              Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/60 dark:bg-[#040814] border border-slate-200/90 dark:border-slate-800/90">
            {ROLE_OPTIONS.map((opt) => {
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeRole(opt.id)}
                  className={`relative flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11.5px] font-medium transition-colors ${
                    selected
                      ? 'text-[#0e2c62] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0e2c62] dark:hover:text-slate-200'
                  }`}
                >
                  {selected && (
                    <motion.div
                      layoutId={isMobile ? 'sidebarRolePillMobile' : 'sidebarRolePill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#0e2c62]/90 border border-[#00a98d]/45 shadow-sm"
                    />
                  )}
                  <span
                    className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: opt.dotColor }}
                  />
                  <span className="relative z-10 truncate">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#f6f9fc] dark:bg-[#040a16] text-slate-900 dark:text-slate-100 flex overflow-x-hidden relative transition-colors duration-300">
      {/* Subtle Architectural Backdrop harmonized to Light & Dark Official Educators Palette */}
      <div className="pointer-events-none fixed inset-0 bg-architectural-grid opacity-80 dark:opacity-75" />
      <div className="pointer-events-none fixed -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-[#0066b3]/8 dark:bg-[#0066b3]/18 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[460px] h-[460px] rounded-full bg-[#00a98d]/8 dark:bg-[#00a98d]/12 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/3 right-1/4 w-[280px] h-[280px] rounded-full bg-[#fec907]/6 dark:bg-[#fec907]/5 blur-[120px]" />

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen z-30">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/55 dark:bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-[285px] max-w-[85vw] lg:hidden shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top Translucent Command Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 dark:border-[#00a98d]/15 bg-white/85 dark:bg-[#050d1e]/85 backdrop-blur-xl transition-colors duration-300">
          <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-2.5 sm:gap-3">
            {/* Left: Mobile Trigger + Active View Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100/90 dark:bg-[#091429]/90 border border-slate-200/90 dark:border-[#00a98d]/25 text-[#0e2c62] dark:text-slate-300 hover:border-[#00a98d]/50 transition-colors shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0e2c62] dark:text-white truncate">
                    {currentNav.label}
                  </h1>
                  <span
                    className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-mono-code font-medium border"
                    style={{
                      color: profile.accentHex,
                      borderColor: `${profile.accentHex}44`,
                      backgroundColor: `${profile.accentHex}14`,
                    }}
                  >
                    {profile.label}
                  </span>
                </div>
                <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400 truncate">
                  {currentNav.shortDesc}
                </p>
              </div>
            </div>

            {/* Right: Term Pill + ThemeToggle + Ask Campus AI + Sign Out */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Live Date / Term Pill */}
              <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/90 dark:bg-[#091429]/85 border border-slate-200/90 dark:border-[#00a98d]/25 text-xs text-slate-600 dark:text-slate-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00a98d] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00a98d] dark:bg-[#00c4a3]" />
                </span>
                <Calendar className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#fec907]" />
                <span className="font-medium text-[#0e2c62] dark:text-white">Winter Term 2026</span>
                <span className="text-slate-400 dark:text-slate-500">·</span>
                <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                  10 Dec
                </span>
              </div>

              {/* Light / Dark Mode Toggle */}
              <ThemeToggle className="hidden sm:inline-flex" />
              <ThemeToggle compact className="sm:hidden" />

              {/* Signature Official Palette Ask Campus AI Button */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenAssistantDrawer}
                className="keep-white relative group inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-white bg-gradient-to-r from-[#0066b3] via-[#00899d] to-[#00a98d] border border-[#fec907]/55 shadow-[0_8px_22px_-6px_rgba(0,102,179,0.45)] dark:shadow-[0_0_26px_-5px_rgba(0,169,141,0.55),0_0_16px_-6px_rgba(254,201,7,0.4)] hover:shadow-[0_10px_28px_-4px_rgba(0,169,141,0.6)] transition-shadow"
              >
                <Sparkles className="w-4 h-4 text-[#fec907] group-hover:rotate-12 transition-transform" />
                <span className="hidden sm:inline">Ask Campus AI</span>
                <span className="sm:hidden">AI</span>
                <span className="hidden md:inline-flex px-1.5 py-0.5 rounded bg-[#0e2c62]/65 text-[10px] font-mono-code text-[#fec907] border border-[#fec907]/40">
                  RAG
                </span>
              </motion.button>

              {/* Replay Intro / Sign Out */}
              <button
                type="button"
                onClick={onLogout}
                title="Replay Intro / Sign Out"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-medium text-[#0e2c62] dark:text-slate-300 hover:text-[#0066b3] dark:hover:text-white bg-slate-100/90 dark:bg-[#091429]/85 hover:bg-slate-200/80 dark:hover:bg-[#0e2c62]/85 border border-slate-200/90 dark:border-slate-800 hover:border-[#0066b3]/45 dark:hover:border-[#0066b3]/60 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#fec907]" />
                <span className="hidden md:inline">Replay Intro / Sign Out</span>
                <span className="md:hidden sr-only">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content wrapped in portal-adaptive-scope */}
        <main className="portal-adaptive-scope flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
