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
  Calendar,
  ShieldCheck,
  Home,
  Users,
  UserCheck,
  BookOpen,
  CreditCard,
  Award,
  Megaphone,
  Settings,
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

const STANDARD_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Campus overview & daily summary',
    icon: LayoutDashboard,
  },
  {
    id: 'academics',
    label: 'Academics & Results',
    shortDesc: 'Report cards, timetable & assignments',
    icon: GraduationCap,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    shortDesc: 'December log, streaks & leave desk',
    icon: CalendarCheck2,
  },
  {
    id: 'fees',
    label: 'Fee Challan',
    shortDesc: '1Link PSID billing & receipts',
    icon: ReceiptText,
    badge: 'Due',
  },
  {
    id: 'campus',
    label: 'Campus Hub',
    shortDesc: 'Circulars, faculty & campus directory',
    icon: Building2,
  },
  {
    id: 'assistant',
    label: 'Campus AI RAG',
    shortDesc: 'Grounded policy & academic assistant',
    icon: Sparkles,
    badge: 'AI',
  },
];

const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Executive overview · Al Ghafoor Campus, Faisalabad',
    icon: Home,
  },
  {
    id: 'admin-students',
    label: 'Students Management',
    shortDesc: 'Enrollment directory, credentials & academic profiles',
    icon: Users,
  },
  {
    id: 'admin-teachers',
    label: 'Teachers Management',
    shortDesc: 'Faculty directory, credentials & course assignments',
    icon: UserCheck,
  },
  {
    id: 'admin-classes',
    label: 'Classes & Subjects',
    shortDesc: 'Sections, curriculum syllabi & performance analytics',
    icon: BookOpen,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    shortDesc: 'Campus attendance logs, trends & leave oversight',
    icon: CalendarCheck2,
  },
  {
    id: 'fees',
    label: 'Fees & Payments',
    shortDesc: 'Editable student fee vouchers, 1Link PSID & collection',
    icon: CreditCard,
  },
  {
    id: 'academics',
    label: 'Examinations & Results',
    shortDesc: 'Class performance, grade distribution & result moderation',
    icon: Award,
  },
  {
    id: 'admin-announcements',
    label: 'Announcements',
    shortDesc: 'Publish circulars & campus-wide notices',
    icon: Megaphone,
  },
  {
    id: 'admin-settings',
    label: 'Settings',
    shortDesc: 'Campus timings, seasonal schedules & system preferences',
    icon: Settings,
  },
];

const TAB_META_FALLBACK: Record<PortalTab, { label: string; shortDesc: string }> = {
  overview: {
    label: 'Dashboard',
    shortDesc: 'Campus overview & daily summary',
  },
  academics: {
    label: 'Academics & Results',
    shortDesc: 'Report cards, timetable & assignments',
  },
  attendance: {
    label: 'Attendance',
    shortDesc: 'December log, streaks & leave desk',
  },
  fees: {
    label: 'Fee Challan',
    shortDesc: '1Link PSID billing & receipts',
  },
  campus: {
    label: 'Campus Hub',
    shortDesc: 'Circulars, faculty & campus directory',
  },
  assistant: {
    label: 'Campus AI RAG',
    shortDesc: 'Grounded policy & academic assistant',
  },
  'admin-students': {
    label: 'Students Management',
    shortDesc: 'Enrollment directory, credentials & academic profiles',
  },
  'admin-teachers': {
    label: 'Teachers Management',
    shortDesc: 'Faculty directory, credentials & course assignments',
  },
  'admin-classes': {
    label: 'Classes & Subjects',
    shortDesc: 'Sections, curriculum syllabi & performance analytics',
  },
  'admin-announcements': {
    label: 'Announcements',
    shortDesc: 'Publish circulars & campus-wide notices',
  },
  'admin-settings': {
    label: 'Settings',
    shortDesc: 'Campus timings, seasonal schedules & system preferences',
  },
};

const ROLE_OPTIONS: { id: UserRole; shortLabel: string; dotColor: string }[] = [
  { id: 'student', shortLabel: 'Student', dotColor: '#0066b3' },
  { id: 'teacher', shortLabel: 'Teacher', dotColor: '#d97706' },
  { id: 'parent', shortLabel: 'Parent', dotColor: '#00a98d' },
  { id: 'admin', shortLabel: 'Principal', dotColor: '#e11d48' },
];

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  student:
    'bg-blue-50 text-[#0066b3] border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  teacher:
    'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  parent:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  admin:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

/**
 * Authentic Official "The Educators" Shield Emblem (educators.edu.pk)
 * - Pointed heater shield with #00a98d teal-green outer frame & crisp white inner border
 * - Upper half: #0066b3 royal-blue sky with #fec907 golden rising half-sun & 7 radiating golden rays
 * - Lower half: #00a98d green hills divided by a winding white central pathway leading up to the sun
 * - Curved #0066b3 royal-blue scroll ribbon along the bottom tip
 */
function MiniCrestEmblem({ className = 'w-10 h-11' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const innerClipId = `edu-shield-inner-${uid}`;
  const skyGradId = `edu-sky-${uid}`;
  const hillGradId = `edu-hills-${uid}`;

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
        <rect x="11" y="10" width="42" height="27" fill={`url(#${skyGradId})`} />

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

        <circle cx="32" cy="36.2" r="8.6" fill="#fec907" />

        <path
          d="M11 36.2C18 33.4 25.5 34.2 32 36.4C38.5 34.2 46 33.4 53 36.2V64H11V36.2Z"
          fill={`url(#${hillGradId})`}
        />
        <path
          d="M11 40.5C18.5 38.2 25.5 39.6 32 41.2C38.5 39.6 45.5 38.2 53 40.5V64H11V40.5Z"
          fill="#00a98d"
          opacity="0.72"
        />

        <path
          d="M32 36.2C31.1 39.2 27.6 41.4 28.4 44.8C29.2 48.2 34.8 49.4 33.2 53.5C31.7 57.2 26.2 59.4 23.6 63.5H40.6C38.8 59.3 36.4 56.6 36.8 53.2C37.2 49.6 32.3 48.2 31.4 45.1C30.6 42.3 33.1 39.4 32 36.2Z"
          fill="#ffffff"
        />
      </g>

      {/* Curved Royal-Blue Scroll Ribbon (#0066b3) along the Bottom Tip */}
      <g>
        <path d="M9.5 55.8L15 58.6L13.4 63.5L7.6 60.2L9.5 55.8Z" fill="#0e2c62" />
        <path d="M54.5 55.8L49 58.6L50.6 63.5L56.4 60.2L54.5 55.8Z" fill="#0e2c62" />

        <path
          d="M9 55.2C16.8 61.2 24.4 64.2 32 64.2C39.6 64.2 47.2 61.2 55 55.2L52.8 62.2C45.8 67.2 38.8 70.2 32 70.2C25.2 70.2 18.2 67.2 11.2 62.2L9 55.2Z"
          fill="#0066b3"
          stroke="#ffffff"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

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
  const isAdmin = role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : STANDARD_NAV_ITEMS;
  const activeMeta =
    navItems.find((n) => n.id === activeTab) ??
    TAB_META_FALLBACK[activeTab] ??
    navItems[0];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSelectNav = (tab: PortalTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSidebarLogout = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white dark:bg-[#0a1326] border-r border-slate-200/80 dark:border-slate-800/80 select-none transition-colors duration-200">
      {/* Official Brand Lockup */}
      <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <MiniCrestEmblem className="w-9 h-[42px] shrink-0" />
            <div className="min-w-0">
              <span className="block font-educators-wordmark text-[14.5px] font-bold uppercase tracking-[0.1em] text-[#0e2c62] dark:text-slate-100 leading-tight truncate">
                {CAMPUS_INFO.brandName}
              </span>
              <p className="text-[11px] font-medium text-[#0066b3] dark:text-[#38bdf8] mt-0.5 truncate">
                {CAMPUS_INFO.campusName} · {CAMPUS_INFO.city}
              </p>
            </div>
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <nav
        className={`flex-1 overflow-y-auto px-3 ${isAdmin ? 'py-3 space-y-0.5' : 'py-4 space-y-1'}`}
        aria-label="Portal Navigation"
      >
        <div className="px-3 pb-1.5 flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            {isAdmin ? 'Principal Admin' : 'Workspace'}
          </span>
          <span className="text-[10.5px] font-mono-code text-slate-400 dark:text-slate-500">
            {CAMPUS_INFO.campusCode}
          </span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full flex items-center gap-3 px-3 ${
                isAdmin ? 'py-2' : 'py-2.5'
              } rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'text-white keep-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0e2c62] dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/55'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId={isMobile ? 'sidebarActivePillMobile' : 'sidebarActivePill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-sm"
                />
              )}

              <Icon
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0066b3] dark:group-hover:text-[#38bdf8]'
                }`}
              />

              <span className="relative z-10 flex-1 text-[13px] font-medium truncate">
                {item.label}
              </span>

              {item.badge && (
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-mono-code font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : item.id === 'assistant'
                      ? 'bg-teal-50 text-[#008d76] dark:bg-teal-500/15 dark:text-teal-300'
                      : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Crisp Horizontal Divider + Logout directly below Admin's 9 items */}
        {isAdmin && (
          <div className="pt-2.5 mt-2.5 border-t border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={handleSidebarLogout}
              className="group w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-500/10 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-[17px] h-[17px] shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
              <span className="text-[13px] font-medium">Logout</span>
            </button>
          </div>
        )}
      </nav>

      {/* Active Profile, Role Switcher & Footer */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5 bg-slate-50/70 dark:bg-[#070f20] shrink-0">
        {/* Compact Active Profile Card */}
        <div className="rounded-xl px-2.5 py-2 bg-white dark:bg-[#0d182e] border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div
              className="keep-white w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{
                background: `linear-gradient(135deg, ${profile.accentFrom}, ${profile.accentTo})`,
              }}
            >
              {profile.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[#0e2c62] dark:text-slate-100 truncate">
                  {profile.name}
                </p>
                <ShieldCheck className="w-3.5 h-3.5 text-[#00a98d] shrink-0" />
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                {profile.gradeOrDept}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Compact 4-Role Switcher */}
        <div className="space-y-1">
          <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Switch Portal Role
          </span>

          <div
            role="radiogroup"
            aria-label="Portal user role"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-[#050b18] border border-slate-200/80 dark:border-slate-800/80"
          >
            {ROLE_OPTIONS.map((opt) => {
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRole(opt.id)}
                  className={`relative flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'text-[#0e2c62] dark:text-slate-100 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0e2c62] dark:hover:text-slate-200'
                  }`}
                >
                  {selected && (
                    <motion.div
                      layoutId={isMobile ? 'sidebarRolePillMobile' : 'sidebarRolePill'}
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#132240] border border-slate-200/90 dark:border-slate-700/80 shadow-xs"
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
    <div className="min-h-screen w-full bg-[#f8fafc] dark:bg-[#050b18] text-slate-900 dark:text-slate-100 flex overflow-x-hidden relative transition-colors duration-200">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen z-30">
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
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/50 dark:bg-black/70 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] lg:hidden shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Clean Sticky Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0a1326]/90 backdrop-blur-xl transition-colors duration-200">
          <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Trigger + View Heading */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-[#0e2c62] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0e2c62] dark:text-slate-100 truncate">
                    {activeMeta.label}
                  </h1>
                  <span
                    className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${ROLE_BADGE_CLASSES[role]}`}
                  >
                    {profile.label}
                  </span>
                </div>
                <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400 truncate">
                  {activeMeta.shortDesc}
                </p>
              </div>
            </div>

            {/* Right: Term Pill + ThemeToggle + Ask Campus AI + Sign Out */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Term Pill */}
              <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex rounded-full h-2 w-2 bg-[#00a98d]" />
                <Calendar className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                <span className="font-medium text-[#0e2c62] dark:text-slate-100">Winter Term 2026</span>
                <span className="text-slate-400 dark:text-slate-500">·</span>
                <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                  10 Dec
                </span>
              </div>

              {/* Prominent Light / Dark Theme Toggle (Mobile & Desktop) */}
              <ThemeToggle className="hidden sm:inline-flex" />
              <ThemeToggle compact className="sm:hidden" />

              {/* Ask Campus AI CTA */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenAssistantDrawer}
                className="keep-white inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-white bg-gradient-to-r from-[#0066b3] to-[#00a98d] hover:brightness-105 shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Ask Campus AI</span>
                <span className="sm:hidden">AI</span>
              </motion.button>

              {/* Sign Out / Replay Intro */}
              <button
                type="button"
                onClick={onLogout}
                title="Replay Intro / Sign Out"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0e2c62] dark:hover:text-slate-100 bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
                <span className="md:hidden sr-only">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="portal-adaptive-scope flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
