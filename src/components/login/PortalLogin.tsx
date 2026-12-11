import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Eye,
  EyeOff,
  Fingerprint,
  GraduationCap,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
  Wifi,
} from 'lucide-react';
import { CAMPUS_INFO, ROLE_PROFILES } from '../../data/campusData';
import type { UserRole } from '../../types/portal';
import { MagneticButton } from './MagneticButton';

export interface PortalLoginProps {
  onLogin: (role: UserRole, customId?: string) => void;
}

interface RoleTabConfig {
  role: UserRole;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TABS: RoleTabConfig[] = [
  { role: 'student', shortLabel: 'Student', icon: GraduationCap },
  { role: 'teacher', shortLabel: 'Teacher', icon: BookOpen },
  { role: 'parent', shortLabel: 'Parent', icon: Users },
  { role: 'admin', shortLabel: 'Admin', icon: ShieldCheck },
];

/** Deterministic barcode widths generated from the live Campus ID string */
function generateBarcodeBars(seedText: string): { width: number; opacity: number }[] {
  const source = seedText.trim() || 'EDU-FSD-AG-101C';
  const bars: { width: number; opacity: number }[] = [];
  const totalBars = 40;
  for (let i = 0; i < totalBars; i += 1) {
    const charCode = source.charCodeAt(i % source.length);
    const hash = (charCode * (i + 7) + i * 19) % 17;
    const width = hash % 5 === 0 ? 3 : hash % 2 === 0 ? 2 : 1;
    const opacity = 0.5 + (hash % 5) * 0.1;
    bars.push({ width, opacity });
  }
  return bars;
}

/** Authentic miniature SVG of the official The Educators heraldic shield */
const EducatorsOfficialShield: React.FC<{ className?: string }> = ({
  className = 'h-11 w-9',
}) => {
  const clipId = useId();
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="The Educators Official Crest"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M5 7.5C5 5.6 6.5 4 8.5 4H39.5C41.5 4 43 5.6 43 7.5V27.5C43 39.2 33.4 47.4 24 51.6C14.6 47.4 5 39.2 5 27.5V7.5Z" />
        </clipPath>
      </defs>

      <path
        d="M2.5 6.8C2.5 3.8 4.9 1.5 7.9 1.5H40.1C43.1 1.5 45.5 3.8 45.5 6.8V28C45.5 41.2 34.8 50.1 24 54.6C13.2 50.1 2.5 41.2 2.5 28V6.8Z"
        fill="#00a98d"
        stroke="#fec907"
        strokeOpacity="0.5"
        strokeWidth="1"
      />

      <g clipPath={`url(#${clipId})`}>
        <rect x="4" y="3" width="40" height="27" fill="#0066b3" />
        <g stroke="#fec907" strokeWidth="1.5" strokeLinecap="round" opacity="0.92">
          <line x1="24" y1="25" x2="24" y2="8.5" />
          <line x1="24" y1="25" x2="15.5" y2="10.5" />
          <line x1="24" y1="25" x2="32.5" y2="10.5" />
          <line x1="24" y1="25" x2="9.5" y2="16.5" />
          <line x1="24" y1="25" x2="38.5" y2="16.5" />
          <line x1="24" y1="25" x2="7.5" y2="23.5" />
          <line x1="24" y1="25" x2="40.5" y2="23.5" />
        </g>
        <circle cx="24" cy="25.5" r="7" fill="#fec907" />
        <circle cx="24" cy="25.5" r="4.8" fill="#ffe26a" opacity="0.7" />
        <path
          d="M3 29C10 24.5 18 24.5 25 27.8C32 30.8 39 27.5 45 26V46H3V29Z"
          fill="#00a98d"
        />
        <path
          d="M3 32.5C12 28.5 22 30 31 33.5C37 35.8 41.5 34 45 32V48H3V32.5Z"
          fill="#008972"
        />
        <path
          d="M23.5 26.8C22.2 29.2 27.2 31.2 25.2 34.4C23 37.9 15.8 40.4 14.5 45.2H26.8C27.2 40.8 31.4 37.8 29.6 33.8C28.2 30.6 25.2 28.9 24.4 26.8H23.5Z"
          fill="#ffffff"
        />
        <path
          d="M3 39.2C11.5 43.2 36.5 43.2 45 39.2V53H3V39.2Z"
          fill="#0e2c62"
        />
        <path
          d="M5 40.8C13 44.3 35 44.3 43 40.8"
          stroke="#fec907"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M12 45.6H36"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M5 7.5C5 5.6 6.5 4 8.5 4H39.5C41.5 4 43 5.6 43 7.5V27.5C43 39.2 33.4 47.4 24 51.6C14.6 47.4 5 39.2 5 27.5V7.5Z"
        stroke="#ffffff"
        strokeOpacity="0.82"
        strokeWidth="1.15"
      />
    </svg>
  );
};

export const PortalLogin: React.FC<PortalLoginProps> = ({ onLogin }) => {
  const prefersReducedMotion = useReducedMotion();

  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [campusId, setCampusId] = useState<string>(ROLE_PROFILES.student.campusId);
  const [passcode, setPasscode] = useState<string>('EDU-2026');
  const [showPasscode, setShowPasscode] = useState<boolean>(false);
  const [rememberDevice, setRememberDevice] = useState<boolean>(true);
  const [focusedField, setFocusedField] = useState<'campusId' | 'passcode' | null>(null);
  const [authPhase, setAuthPhase] = useState<'idle' | 'authenticating' | 'unlocked'>('idle');

  const cardRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const profile = ROLE_PROFILES[selectedRole];
  const activeRoleTab = ROLE_TABS.find((t) => t.role === selectedRole) ?? ROLE_TABS[0];
  const ActiveRoleIcon = activeRoleTab.icon;

  // Smooth, jitter-free 3D Smart ID spring tilt
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 26, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 26, mass: 0.5 });

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const barcodeBars = useMemo(() => generateBarcodeBars(campusId), [campusId]);

  const handleRoleSwitch = (role: UserRole) => {
    if (authPhase !== 'idle') return;
    setSelectedRole(role);
    setCampusId(ROLE_PROFILES[role].campusId);
  };

  // Zero-rerender pointer tracking for subtle 3D tilt & highlight
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    cardRef.current.style.setProperty('--holo-x', `${(relX * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--holo-y', `${(relY * 100).toFixed(1)}%`);

    if (prefersReducedMotion) return;
    rawRotateY.set((relX - 0.5) * 12); // subtle -6deg to +6deg
    rawRotateX.set((0.5 - relY) * 10); // subtle -5deg to +5deg
  };

  const handleCardMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--holo-x', '50%');
      cardRef.current.style.setProperty('--holo-y', '20%');
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authPhase !== 'idle') return;

    const finalId = campusId.trim() || profile.campusId;
    setAuthPhase('authenticating');

    const unlockTimer = window.setTimeout(() => {
      setAuthPhase('unlocked');
    }, 340);

    const completeTimer = window.setTimeout(() => {
      onLogin(selectedRole, finalId);
    }, 480);

    timersRef.current.push(unlockTimer, completeTimer);
  };

  const displayCampusId = campusId.trim() || 'ENTER-CAMPUS-ID';

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-5xl"
    >
      {/* Main Clean Dual-Theme Login Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-900/[0.06] dark:border-slate-800 dark:bg-[#0a1326] dark:text-slate-100 dark:shadow-2xl dark:shadow-black/45">
        {/* Crisp 3px Official Brand Accent Hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#00a98d] via-[#0066b3] to-[#fec907]"
        />

        <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-7">
          {/* ============================================================
              LEFT COLUMN: 3D Campus Smart ID Card + Dual-Branch Info
             ============================================================ */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {/* Minimal Status Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00a98d]" />
                <span className="font-mono-code text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Smart Campus Pass · Live Preview
                </span>
              </div>
              <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-wider text-teal-700 dark:border-[#00a98d]/35 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
                NFC READY
              </span>
            </div>

            {/* 3D Perspective Smart ID Card (Physical Official Navy Pass — Crisp in Both Themes) */}
            <div style={{ perspective: 1100 }} className="w-full">
              <motion.div
                ref={cardRef}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        rotateX,
                        rotateY,
                        transformStyle: 'preserve-3d',
                      }
                }
                className="keep-white group/card relative overflow-hidden rounded-2xl border border-[#00a98d]/35 bg-gradient-to-br from-[#0e2c62] via-[#0a214a] to-[#06132b] p-5 text-white shadow-lg shadow-[#0e2c62]/20 transition-colors duration-200 hover:border-[#00a98d]/60 dark:shadow-black/50"
              >
                {/* Subtle corner brand wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 90% 10%, rgba(0,169,141,0.24) 0%, transparent 48%), radial-gradient(circle at 8% 92%, rgba(0,102,179,0.26) 0%, transparent 50%)',
                  }}
                />

                {/* Pointer-following subtle sheen (CSS-only opacity transition, zero re-render) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-300 group-hover/card:opacity-75"
                  style={{
                    background:
                      'radial-gradient(280px circle at var(--holo-x, 50%) var(--holo-y, 20%), rgba(255,255,255,0.16), rgba(254,201,7,0.10) 32%, transparent 72%)',
                  }}
                />

                {/* Verification scan sweep on submit */}
                <AnimatePresence>
                  {authPhase !== 'idle' && !prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ y: '-100%', opacity: 0.85 }}
                      animate={{ y: '420%', opacity: [0.85, 1, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: 'easeInOut' }}
                      className="pointer-events-none absolute inset-x-0 top-0 z-30 h-14 bg-gradient-to-b from-transparent via-[#00a98d]/45 to-transparent"
                    />
                  )}
                </AnimatePresence>

                {/* Card Header */}
                <div className="relative z-10 flex items-start justify-between gap-2.5 border-b border-white/15 pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <EducatorsOfficialShield className="h-11 w-9 shrink-0" />
                    <div className="min-w-0">
                      <span className="block font-educators-wordmark text-[15px] font-bold uppercase tracking-[0.14em] text-white">
                        {CAMPUS_INFO.brandName}
                      </span>
                      <p className="truncate text-[11px] font-semibold text-[#7ee8d6]">
                        {CAMPUS_INFO.campusName}, {CAMPUS_INFO.city}
                      </p>
                      <p className="mt-0.5 flex items-baseline gap-1 text-[10px] text-slate-300">
                        <span>A Project of</span>
                        <span className="font-beaconhouse text-[13px] leading-none text-[#fec907]">
                          Beaconhouse
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/25 px-2 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#fec907]" />
                      <span className="font-mono-code text-[10px] font-medium tracking-wider text-white">
                        {CAMPUS_INFO.campusCode}
                      </span>
                    </div>
                    <p className="mt-1 font-mono-code text-[9px] uppercase tracking-[0.12em] text-[#7ee8d6]/90">
                      Official Smart ID
                    </p>
                  </div>
                </div>

                {/* Card Identity + EMV Chip */}
                <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={selectedRole}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <div className="relative shrink-0">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/25 bg-white/10 font-display text-base font-bold tracking-wider text-white">
                          {profile.initials}
                        </div>
                        <span
                          title="Verified Campus Identity"
                          className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#0a214a] bg-[#00a98d] text-white"
                        >
                          <BadgeCheck className="h-3 w-3" />
                        </span>
                      </div>

                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/45 bg-[#00a98d]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                          <ActiveRoleIcon className="h-3 w-3 text-[#fec907]" />
                          {profile.label}
                        </span>
                        <h3 className="mt-1 truncate font-display text-base font-bold tracking-tight text-white sm:text-lg">
                          {profile.name}
                        </h3>
                        <p className="truncate text-[11px] text-slate-300">
                          {profile.sectionOrWing}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Gold EMV Chip */}
                  <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                    <Wifi className="h-3.5 w-3.5 rotate-90 text-[#7ee8d6]/75" />
                    <div
                      aria-hidden="true"
                      className="h-7 w-9 overflow-hidden rounded-md border border-[#fec907]/70 bg-gradient-to-br from-[#ffe885] via-[#fec907] to-[#c49208]"
                    >
                      <svg viewBox="0 0 40 32" fill="none" className="h-full w-full opacity-55">
                        <path
                          d="M0 11H13M27 11H40M0 21H13M27 21H40M13 0V32M27 0V32M13 16H27"
                          stroke="#422006"
                          strokeWidth="1.2"
                        />
                        <rect
                          x="15.5"
                          y="10.5"
                          width="9"
                          height="11"
                          rx="2"
                          stroke="#422006"
                          strokeWidth="1.2"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Live ID & Academic Wing Strip */}
                <div className="relative z-10 mt-3.5 grid grid-cols-12 items-center gap-2 rounded-xl border border-white/15 bg-black/25 px-3 py-2">
                  <div className="col-span-7 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-code text-[9px] uppercase tracking-[0.14em] text-slate-300">
                        Campus ID / Roll No
                      </span>
                      {focusedField === 'campusId' && (
                        <span className="rounded bg-[#fec907]/20 px-1.5 py-[1px] font-mono-code text-[8px] font-semibold uppercase tracking-wider text-[#fec907]">
                          Live
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 truncate font-mono-code text-sm font-semibold tracking-wider text-white">
                      <span className="truncate">{displayCampusId}</span>
                      {focusedField === 'campusId' && (
                        <span className="inline-block h-3.5 w-[2px] animate-pulse bg-[#fec907]" />
                      )}
                    </div>
                  </div>

                  <div className="col-span-5 border-l border-white/15 pl-3 text-right">
                    <span className="block font-mono-code text-[9px] uppercase tracking-[0.14em] text-slate-300">
                      Academic Wing
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-medium text-white">
                      {profile.gradeOrDept}
                    </span>
                  </div>
                </div>

                {/* Deterministic Barcode Strip */}
                <div className="relative z-10 mt-3 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/35 px-3 py-1.5">
                  <div
                    aria-hidden="true"
                    className="flex h-5 flex-1 items-stretch justify-between gap-[2px] overflow-hidden"
                  >
                    {barcodeBars.map((bar, idx) => (
                      <span
                        key={idx}
                        className="rounded-[1px] bg-white/85"
                        style={{
                          width: `${bar.width}px`,
                          opacity: bar.opacity,
                        }}
                      />
                    ))}
                  </div>
                  <span className="shrink-0 font-mono-code text-[9px] uppercase tracking-[0.14em] text-slate-300">
                    2026–27
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Clean Dual-Branch Campus Directory Strip */}
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00a98d]" />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    101-C Girls &amp; Pre-School
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 font-mono-code text-[10.5px] text-slate-500 dark:text-slate-400">
                    <Phone className="h-3 w-3 shrink-0 text-[#0066b3] dark:text-[#7ee8d6]" />
                    <span>041-8548113</span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2 border-t border-slate-200/80 pt-2 dark:border-slate-800 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066b3] dark:text-[#fec907]" />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    130-C Boys · People&apos;s Colony 1
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 font-mono-code text-[10.5px] text-slate-500 dark:text-slate-400">
                    <Phone className="h-3 w-3 shrink-0 text-[#00a98d]" />
                    <span>041-8547271</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN: Minimalist Dual-Theme Campus Login Form
             ============================================================ */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:border-l lg:border-slate-200/80 lg:pl-8 dark:lg:border-slate-800">
            {/* Header */}
            <div className="mb-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-[#fec907]/35 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#fec907]" />
                  Session 2026–27
                </span>
                <span className="font-mono-code text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Al Ghafoor Portal · Faisalabad
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Campus Portal Access
              </h2>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={selectedRole}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.16 }}
                  className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-[13px]"
                >
                  {profile.tagline}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* 4-Role Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Select campus portal role"
              className="mb-4 grid grid-cols-4 gap-1 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900/80"
            >
              {ROLE_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = selectedRole === tab.role;
                return (
                  <button
                    key={tab.role}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleRoleSwitch(tab.role)}
                    className={[
                      'relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d]',
                      isActive
                        ? 'text-[#0e2c62] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                      authPhase !== 'idle' ? 'cursor-not-allowed opacity-65' : 'cursor-pointer',
                    ].join(' ')}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeLoginRolePill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.1 }
                            : { type: 'spring', stiffness: 460, damping: 34 }
                        }
                        className="absolute inset-0 rounded-lg border border-slate-200/90 bg-white shadow-xs dark:border-[#00a98d]/45 dark:bg-[#0f2447]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon
                        className={[
                          'h-3.5 w-3.5 shrink-0',
                          isActive
                            ? 'text-[#00a98d] dark:text-[#fec907]'
                            : 'text-slate-500 dark:text-slate-400',
                        ].join(' ')}
                      />
                      <span className="truncate">{tab.shortLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Login Form (Zero OAuth / Pure Campus ID Flow) */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Campus ID / Roll Number */}
              <div>
                <label
                  htmlFor="campus-id-input"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-400"
                >
                  Campus ID / Roll Number
                </label>
                <div
                  className={[
                    'relative flex items-center rounded-xl border transition-all duration-150',
                    focusedField === 'campusId'
                      ? 'border-[#0066b3] bg-white ring-2 ring-[#0066b3]/15 dark:border-[#00a98d] dark:bg-[#0d1c36] dark:ring-[#00a98d]/20'
                      : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700',
                  ].join(' ')}
                >
                  <Fingerprint
                    className={[
                      'pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors',
                      focusedField === 'campusId'
                        ? 'text-[#0066b3] dark:text-[#00a98d]'
                        : 'text-slate-400 dark:text-slate-500',
                    ].join(' ')}
                  />
                  <input
                    id="campus-id-input"
                    type="text"
                    value={campusId}
                    onChange={(e) => setCampusId(e.target.value)}
                    onFocus={() => setFocusedField('campusId')}
                    onBlur={() => setFocusedField(null)}
                    disabled={authPhase !== 'idle'}
                    autoComplete="username"
                    spellCheck={false}
                    placeholder="e.g. EDU-FSD-26-0842"
                    className="w-full bg-transparent px-3 py-2.5 font-mono-code text-sm font-medium tracking-wide text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Portal Passcode */}
              <div>
                <label
                  htmlFor="campus-passcode-input"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-400"
                >
                  Portal Passcode
                </label>
                <div
                  className={[
                    'relative flex items-center rounded-xl border transition-all duration-150',
                    focusedField === 'passcode'
                      ? 'border-[#0066b3] bg-white ring-2 ring-[#0066b3]/15 dark:border-[#00a98d] dark:bg-[#0d1c36] dark:ring-[#00a98d]/20'
                      : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700',
                  ].join(' ')}
                >
                  <Lock
                    className={[
                      'pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors',
                      focusedField === 'passcode'
                        ? 'text-[#0066b3] dark:text-[#00a98d]'
                        : 'text-slate-400 dark:text-slate-500',
                    ].join(' ')}
                  />
                  <input
                    id="campus-passcode-input"
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    onFocus={() => setFocusedField('passcode')}
                    onBlur={() => setFocusedField(null)}
                    disabled={authPhase !== 'idle'}
                    autoComplete="current-password"
                    className="w-full bg-transparent py-2.5 pl-3 pr-10 font-mono-code text-sm tracking-widest text-slate-900 focus:outline-none disabled:opacity-60 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    disabled={authPhase !== 'idle'}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Device Toggle & Demo Mode Hint */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={rememberDevice}
                  onClick={() => setRememberDevice((prev) => !prev)}
                  disabled={authPhase !== 'idle'}
                  className="group/toggle inline-flex cursor-pointer items-center gap-2 rounded-full pr-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d]"
                >
                  <span
                    className={[
                      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-200',
                      rememberDevice
                        ? 'border-[#00a98d] bg-[#00a98d]'
                        : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800',
                    ].join(' ')}
                  >
                    <motion.span
                      animate={{ x: rememberDevice ? 16 : 0 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.1 }
                          : { type: 'spring', stiffness: 520, damping: 32 }
                      }
                      className="h-3.5 w-3.5 rounded-full bg-white shadow-xs"
                    />
                  </span>
                  <span className="text-xs font-medium text-slate-600 transition-colors group-hover/toggle:text-slate-900 dark:text-slate-400 dark:group-hover/toggle:text-slate-100">
                    Remember device
                  </span>
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                  Demo Ready · Click Sign In
                </span>
              </div>

              {/* Primary Magnetic CTA */}
              <div className="pt-1">
                <MagneticButton
                  type="submit"
                  isLoading={authPhase === 'authenticating'}
                  isUnlocked={authPhase === 'unlocked'}
                  loadingText="Authenticating Campus Pass..."
                  unlockedText="Campus Pass Verified"
                  ariaLabel="Sign In to Portal"
                >
                  <span>Sign In to Portal</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </MagneticButton>
              </div>

              {/* Subtle Institutional Footer */}
              <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00a98d]" />
                  <span>Encrypted Campus Session</span>
                </span>
                <span className="font-mono-code text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {CAMPUS_INFO.campusCode}
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PortalLogin;
