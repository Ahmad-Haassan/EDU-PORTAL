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
  Sparkles,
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
  const totalBars = 42;
  for (let i = 0; i < totalBars; i += 1) {
    const charCode = source.charCodeAt(i % source.length);
    const hash = (charCode * (i + 7) + i * 19) % 17;
    const width = hash % 5 === 0 ? 3 : hash % 2 === 0 ? 2 : 1;
    const opacity = 0.45 + (hash % 6) * 0.09;
    bars.push({ width, opacity });
  }
  return bars;
}

/** Authentic miniature SVG of the official The Educators heraldic shield */
const EducatorsOfficialShield: React.FC<{ className?: string }> = ({ className = 'h-12 w-10' }) => {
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

      {/* Outer Official Teal Frame */}
      <path
        d="M2.5 6.8C2.5 3.8 4.9 1.5 7.9 1.5H40.1C43.1 1.5 45.5 3.8 45.5 6.8V28C45.5 41.2 34.8 50.1 24 54.6C13.2 50.1 2.5 41.2 2.5 28V6.8Z"
        fill="#00a98d"
        stroke="#fec907"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Clipped Heraldic Interior */}
      <g clipPath={`url(#${clipId})`}>
        {/* Official Royal Blue Sky */}
        <rect x="4" y="3" width="40" height="27" fill="#0066b3" />

        {/* Radiating Sun Gold Rays */}
        <g stroke="#fec907" strokeWidth="1.5" strokeLinecap="round" opacity="0.92">
          <line x1="24" y1="25" x2="24" y2="8.5" />
          <line x1="24" y1="25" x2="15.5" y2="10.5" />
          <line x1="24" y1="25" x2="32.5" y2="10.5" />
          <line x1="24" y1="25" x2="9.5" y2="16.5" />
          <line x1="24" y1="25" x2="38.5" y2="16.5" />
          <line x1="24" y1="25" x2="7.5" y2="23.5" />
          <line x1="24" y1="25" x2="40.5" y2="23.5" />
        </g>

        {/* Golden Rising Sun */}
        <circle cx="24" cy="25.5" r="7" fill="#fec907" />
        <circle cx="24" cy="25.5" r="4.8" fill="#ffe26a" opacity="0.7" />

        {/* Rolling Green / Teal Hills */}
        <path
          d="M3 29C10 24.5 18 24.5 25 27.8C32 30.8 39 27.5 45 26V46H3V29Z"
          fill="#00a98d"
        />
        <path
          d="M3 32.5C12 28.5 22 30 31 33.5C37 35.8 41.5 34 45 32V48H3V32.5Z"
          fill="#008972"
        />

        {/* Winding White Pathway of Knowledge */}
        <path
          d="M23.5 26.8C22.2 29.2 27.2 31.2 25.2 34.4C23 37.9 15.8 40.4 14.5 45.2H26.8C27.2 40.8 31.4 37.8 29.6 33.8C28.2 30.6 25.2 28.9 24.4 26.8H23.5Z"
          fill="#ffffff"
        />

        {/* Royal Blue Bottom Ribbon */}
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

      {/* Crisp Inner White Shield Trim */}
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
  const [isVaultHovered, setIsVaultHovered] = useState<boolean>(false);
  const [isCardHovered, setIsCardHovered] = useState<boolean>(false);

  const vaultRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const profile = ROLE_PROFILES[selectedRole];
  const activeRoleTab = ROLE_TABS.find((t) => t.role === selectedRole) ?? ROLE_TABS[0];
  const ActiveRoleIcon = activeRoleTab.icon;

  // 3D holographic ID card spring motion values
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22, mass: 0.5 });

  // Clean up pending timers on unmount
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

  // Vault cursor-tracking spotlight (zero re-render DOM CSS var update)
  const handleVaultMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!vaultRef.current) return;
    const rect = vaultRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    vaultRef.current.style.setProperty('--mouse-x', `${x}px`);
    vaultRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  // 3D ID Card tilt + holographic prism pointer tracking
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    cardRef.current.style.setProperty('--holo-x', `${(relX * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--holo-y', `${(relY * 100).toFixed(1)}%`);

    if (prefersReducedMotion) return;
    const tiltY = (relX - 0.5) * 20; // -10deg to +10deg
    const tiltX = (0.5 - relY) * 16; // -8deg to +8deg
    rawRotateX.set(tiltX);
    rawRotateY.set(tiltY);
  };

  const handleCardMouseLeave = () => {
    setIsCardHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--holo-x', '50%');
      cardRef.current.style.setProperty('--holo-y', '25%');
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authPhase !== 'idle') return;

    const finalId = campusId.trim() || profile.campusId;
    setAuthPhase('authenticating');

    const unlockTimer = window.setTimeout(() => {
      setAuthPhase('unlocked');
    }, 360);

    const completeTimer = window.setTimeout(() => {
      onLogin(selectedRole, finalId);
    }, 500);

    timersRef.current.push(unlockTimer, completeTimer);
  };

  const isIdFloating = focusedField === 'campusId' || campusId.length > 0;
  const isPassFloating = focusedField === 'passcode' || passcode.length > 0;
  const displayCampusId = campusId.trim() || 'ENTER-CAMPUS-ID';

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-5xl"
    >
      {/* Outer cursor-tracking radial spotlight border frame (Teal -> Royal Blue + Sun Gold) */}
      <div
        ref={vaultRef}
        onMouseMove={handleVaultMouseMove}
        onMouseEnter={() => setIsVaultHovered(true)}
        onMouseLeave={() => setIsVaultHovered(false)}
        className="relative rounded-[26px] p-[1px] shadow-[0_32px_90px_-24px_rgba(4,10,22,0.95),0_0_54px_-20px_rgba(0,169,141,0.38)] transition-all duration-300"
        style={{
          background: isVaultHovered
            ? 'radial-gradient(540px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(254, 201, 7, 0.78), rgba(0, 169, 141, 0.65) 30%, rgba(0, 102, 179, 0.48) 54%, rgba(148, 163, 184, 0.14) 74%)'
            : 'linear-gradient(135deg, rgba(0, 169, 141, 0.42) 0%, rgba(0, 102, 179, 0.34) 50%, rgba(254, 201, 7, 0.3) 100%)',
        }}
      >
        {/* Inner Obsidian / Deep Navy Glass Vault */}
        <div className="relative overflow-hidden rounded-[25px] bg-gradient-to-br from-[#0b1f47]/95 via-[#07142e]/96 to-[#040a16]/98 backdrop-blur-2xl">
          {/* Interior cursor-following ambient spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: isVaultHovered ? 1 : 0,
              background:
                'radial-gradient(640px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(0, 169, 141, 0.14), rgba(0, 102, 179, 0.09) 34%, rgba(254, 201, 7, 0.04) 52%, transparent 66%)',
            }}
          />

          {/* Subtle architectural micro-grid inside vault */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-35"
          />

          {/* Dynamic official Educators Teal/Royal ambient aura */}
          <motion.div
            aria-hidden="true"
            animate={{
              background: `radial-gradient(ellipse 62% 48% at 22% 0%, #00a98d24 0%, transparent 66%), radial-gradient(ellipse 50% 42% at 82% 100%, #0066b324 0%, transparent 70%)`,
            }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Main Two-Column Content */}
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-8">
            {/* ============================================================
                LEFT COLUMN: Interactive 3D Holographic Digital Campus Pass
               ============================================================ */}
            <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
              {/* Top pass status micro-bar */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00a98d] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00a98d]" />
                  </span>
                  <span className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-slate-300/90">
                    Smart Campus Pass · Live Preview
                  </span>
                </div>
                <span className="rounded-full border border-[#00a98d]/35 bg-[#00a98d]/10 px-2.5 py-0.5 font-mono-code text-[10px] tracking-wider text-[#fec907]">
                  NFC READY
                </span>
              </div>

              {/* 3D Perspective Container */}
              <div style={{ perspective: 1150 }} className="relative w-full">
                <motion.div
                  ref={cardRef}
                  onMouseMove={handleCardMouseMove}
                  onMouseEnter={() => setIsCardHovered(true)}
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
                  className="group/card relative overflow-hidden rounded-2xl border border-[#00a98d]/30 bg-gradient-to-br from-[#0e2c62] via-[#091c40] to-[#040c1e] p-5 shadow-[0_26px_65px_-22px_rgba(2,6,23,0.95),inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-300 hover:border-[#fec907]/50 sm:p-5.5"
                >
                  {/* Official Educators Teal -> Royal Blue corner wash */}
                  <motion.div
                    aria-hidden="true"
                    animate={{
                      background: `radial-gradient(circle at 88% 12%, #00a98d36 0%, transparent 52%), radial-gradient(circle at 10% 90%, #0066b338 0%, transparent 54%), radial-gradient(circle at 50% 0%, #fec90714 0%, transparent 45%)`,
                    }}
                    transition={{ duration: 0.45 }}
                    className="pointer-events-none absolute inset-0"
                  />

                  {/* Brushed deep-navy metallic sheen lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(125deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 10px)',
                    }}
                  />

                  {/* Interactive Holographic Prism Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
                    style={{
                      opacity: isCardHovered ? 0.88 : 0.26,
                      background:
                        'radial-gradient(320px circle at var(--holo-x, 50%) var(--holo-y, 25%), rgba(255,255,255,0.24), rgba(254,201,7,0.18) 24%, rgba(0,169,141,0.18) 46%, rgba(0,102,179,0.14) 66%, transparent 80%)',
                    }}
                  />

                  {/* Unlocking laser scan beam across ID card */}
                  <AnimatePresence>
                    {authPhase !== 'idle' && !prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ y: '-100%', opacity: 0.9 }}
                        animate={{ y: '420%', opacity: [0.9, 1, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.48, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-16 bg-gradient-to-b from-transparent via-[#00a98d]/45 to-transparent"
                      />
                    )}
                  </AnimatePresence>

                  {/* Card Header: Official Shield + Wordmark + Campus Code */}
                  <div className="relative z-10 flex items-start justify-between gap-2.5 border-b border-white/12 pb-3.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* Official Miniature Shield SVG */}
                      <div className="shrink-0 drop-shadow-[0_6px_14px_rgba(0,169,141,0.35)]">
                        <EducatorsOfficialShield className="h-12 w-10" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-educators-wordmark text-[15px] font-bold uppercase tracking-[0.14em] text-white">
                            {CAMPUS_INFO.brandName}
                          </span>
                        </div>
                        <p className="truncate text-[11px] font-semibold text-[#7ee8d6]">
                          {CAMPUS_INFO.campusName}, {CAMPUS_INFO.city}
                        </p>
                        <p className="mt-0.5 flex items-baseline gap-1 text-[10px] text-slate-300/90">
                          <span>A Project of</span>
                          <span className="font-beaconhouse text-[13px] leading-none text-[#fec907]">
                            Beaconhouse
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="inline-flex items-center gap-1.5 rounded-md border border-[#00a98d]/35 bg-[#040a16]/65 px-2 py-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#fec907]" />
                        <span className="font-mono-code text-[10px] font-medium tracking-wider text-slate-100">
                          {CAMPUS_INFO.campusCode}
                        </span>
                      </div>
                      <p className="mt-1 font-mono-code text-[9px] uppercase tracking-[0.12em] text-[#7ee8d6]/80">
                        Official Smart ID
                      </p>
                    </div>
                  </div>

                  {/* Card Middle: Live Morphing Identity + Gold Smart Chip */}
                  <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={selectedRole}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 8, filter: 'blur(4px)' }
                        }
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -8, filter: 'blur(4px)' }
                        }
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="flex min-w-0 items-center gap-3.5"
                      >
                        {/* Live Avatar Monogram */}
                        <div className="relative shrink-0">
                          <div
                            className="flex h-13.5 w-13.5 items-center justify-center rounded-2xl p-[1.5px] shadow-lg"
                            style={{
                              background:
                                'linear-gradient(135deg, #00a98d 0%, #0066b3 58%, #fec907 100%)',
                            }}
                          >
                            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#081736]">
                              <span className="font-display text-lg font-bold tracking-wider text-white">
                                {profile.initials}
                              </span>
                            </div>
                          </div>
                          <span
                            title="Verified Campus Identity"
                            className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#081736] bg-[#00a98d] text-white shadow-sm"
                          >
                            <BadgeCheck className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        {/* Role Badge + Name + Wing */}
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/45 bg-[#00a98d]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                            <ActiveRoleIcon className="h-3 w-3 text-[#fec907]" />
                            {profile.label}
                          </span>

                          <h3 className="mt-1 truncate font-display text-lg font-bold tracking-tight text-white">
                            {profile.name}
                          </h3>
                          <p className="truncate text-xs text-slate-300/85">
                            {profile.sectionOrWing}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Metallic Sun-Gold EMV Smart Chip + Contactless Waves */}
                    <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
                      <div className="flex items-center gap-1.5">
                        <Wifi className="h-3.5 w-3.5 rotate-90 text-[#7ee8d6]/70" />
                        <div
                          aria-hidden="true"
                          className="relative h-8 w-10 overflow-hidden rounded-md border border-[#fec907]/60 bg-gradient-to-br from-[#ffe885] via-[#fec907] to-[#b8860b] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_-4px_rgba(254,201,7,0.45)]"
                        >
                          <svg
                            viewBox="0 0 40 32"
                            fill="none"
                            className="h-full w-full opacity-55"
                          >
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
                  </div>

                  {/* Card Live ID & Academic Division Strip */}
                  <div className="relative z-10 mt-3.5 grid grid-cols-12 items-center gap-2 rounded-xl border border-[#00a98d]/20 bg-[#040a16]/65 px-3.5 py-2.5">
                    <div className="col-span-7 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-code text-[9px] uppercase tracking-[0.16em] text-slate-400">
                          Campus ID / Roll No
                        </span>
                        {focusedField === 'campusId' && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#fec907]/15 px-1.5 py-[1px] font-mono-code text-[8px] font-semibold uppercase tracking-wider text-[#fec907]">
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

                    <div className="col-span-5 border-l border-white/10 pl-3 text-right">
                      <span className="block font-mono-code text-[9px] uppercase tracking-[0.16em] text-slate-400">
                        Academic Wing
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-200">
                        {profile.gradeOrDept}
                      </span>
                    </div>
                  </div>

                  {/* Animated Holographic Barcode Strip */}
                  <div className="relative z-10 mt-3 overflow-hidden rounded-lg border border-white/10 bg-[#040a16]/85 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        aria-hidden="true"
                        className="flex h-6 flex-1 items-stretch justify-between gap-[2px] overflow-hidden"
                      >
                        {barcodeBars.map((bar, idx) => (
                          <span
                            key={idx}
                            className="rounded-[1px] bg-gradient-to-b from-slate-100 via-[#7ee8d6]/85 to-[#fec907]/80 transition-all duration-200"
                            style={{
                              width: `${bar.width}px`,
                              opacity: bar.opacity,
                            }}
                          />
                        ))}
                      </div>
                      <span className="shrink-0 font-mono-code text-[9px] uppercase tracking-[0.14em] text-slate-400">
                        2026–27
                      </span>
                    </div>

                    {/* Sweeping holographic prism shimmer across barcode */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ x: ['-120%', '240%'] }}
                        transition={{
                          repeat: Infinity,
                          duration: 3.8,
                          ease: 'easeInOut',
                          repeatDelay: 1.4,
                        }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#fec907]/35 to-transparent"
                      />
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Official Dual-Branch Campus Metadata Pills Below ID Card */}
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/28 bg-[#00a98d]/[0.08] px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00a98d]" />
                    <span>101-C Girls &amp; Pre-School</span>
                    <span className="text-slate-500">·</span>
                    <Phone className="h-3 w-3 shrink-0 text-[#fec907]" />
                    <span className="font-mono-code text-[10.5px] text-slate-200">
                      041-8548113
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0066b3]/35 bg-[#0066b3]/[0.1] px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#fec907]" />
                    <span>130-C Boys · People&apos;s Colony No. 1, Faisalabad</span>
                    <span className="text-slate-500">·</span>
                    <Phone className="h-3 w-3 shrink-0 text-[#00a98d]" />
                    <span className="font-mono-code text-[10.5px] text-slate-200">
                      041-8547271
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden items-center gap-1.5 px-1 text-[11px] text-slate-400/80 lg:flex">
                <Sparkles className="h-3.5 w-3.5 text-[#fec907]/85" />
                <span>Tilt pass with cursor · Switch roles or edit Campus ID to morph live</span>
              </div>
            </div>

            {/* ============================================================
                RIGHT COLUMN: Animated Campus Portal Login Form
               ============================================================ */}
            <div className="flex flex-col justify-center lg:col-span-6 lg:border-l lg:border-[#00a98d]/18 lg:pl-8">
              {/* Form Header */}
              <div className="mb-5">
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fec907]/40 bg-[#fec907]/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#fec907]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fec907]" />
                    Session 2026–27
                  </span>
                  <span className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[#7ee8d6]/85">
                    Al Ghafoor Portal · Faisalabad
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                  Campus Portal Access
                </h2>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={selectedRole}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="mt-1 text-xs text-slate-400 sm:text-[13px]"
                  >
                    {profile.tagline}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* 4-Role Animated Segmented Switcher (Teal -> Royal Blue + Sun Gold pill) */}
              <div
                role="tablist"
                aria-label="Select campus portal role"
                className="mb-5 grid grid-cols-4 gap-1 rounded-xl border border-[#00a98d]/20 bg-[#040a16]/80 p-1 shadow-inner"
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
                        'relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907]/80',
                        isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200',
                        authPhase !== 'idle' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
                      ].join(' ')}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeLoginRolePill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.1 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-lg border border-[#fec907]/50 bg-gradient-to-r from-[#00a98d] via-[#0088a1] to-[#0066b3] shadow-[0_6px_20px_-4px_rgba(0,169,141,0.65),0_0_16px_-4px_rgba(254,201,7,0.35)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon
                          className={[
                            'h-3.5 w-3.5 shrink-0 transition-colors',
                            isActive ? 'text-[#fec907]' : 'text-slate-400',
                          ].join(' ')}
                        />
                        <span className="truncate">{tab.shortLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Input 1: Kinetic Floating-Label Campus ID / Roll Number */}
                <div className="relative">
                  <div
                    className={[
                      'relative overflow-hidden rounded-xl border bg-[#040a16]/70 transition-colors duration-200',
                      focusedField === 'campusId'
                        ? 'border-[#00a98d]/60 bg-[#040a16]/90'
                        : 'border-white/12 hover:border-[#00a98d]/30',
                    ].join(' ')}
                  >
                    <Fingerprint
                      className={[
                        'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200',
                        focusedField === 'campusId' ? 'text-[#fec907]' : 'text-slate-400',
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
                      className="peer w-full bg-transparent pb-2.5 pl-10 pr-4 pt-5.5 font-mono-code text-sm font-medium tracking-wide text-white outline-none disabled:opacity-60"
                    />

                    <label
                      htmlFor="campus-id-input"
                      className={[
                        'pointer-events-none absolute left-10 transition-all duration-200 ease-out',
                        isIdFloating
                          ? 'top-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7ee8d6]'
                          : 'top-1/2 -translate-y-1/2 text-sm text-slate-400',
                      ].join(' ')}
                    >
                      Campus ID / Roll Number
                    </label>

                    {/* Animated Glowing Center-Expanding Laser Beam (Teal -> Gold -> Royal Blue) */}
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        scaleX: focusedField === 'campusId' ? 1 : 0,
                        opacity: focusedField === 'campusId' ? 1 : 0,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      style={{ originX: 0.5 }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#00a98d] via-[#fec907] to-[#0066b3] shadow-[0_0_14px_rgba(0,169,141,0.9),0_0_10px_rgba(254,201,7,0.75)]"
                    />
                  </div>
                </div>

                {/* Input 2: Kinetic Floating-Label Portal Passcode */}
                <div className="relative">
                  <div
                    className={[
                      'relative overflow-hidden rounded-xl border bg-[#040a16]/70 transition-colors duration-200',
                      focusedField === 'passcode'
                        ? 'border-[#00a98d]/60 bg-[#040a16]/90'
                        : 'border-white/12 hover:border-[#00a98d]/30',
                    ].join(' ')}
                  >
                    <Lock
                      className={[
                        'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200',
                        focusedField === 'passcode' ? 'text-[#fec907]' : 'text-slate-400',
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
                      className="peer w-full bg-transparent pb-2.5 pl-10 pr-11 pt-5.5 font-mono-code text-sm tracking-widest text-white outline-none disabled:opacity-60"
                    />

                    <label
                      htmlFor="campus-passcode-input"
                      className={[
                        'pointer-events-none absolute left-10 transition-all duration-200 ease-out',
                        isPassFloating
                          ? 'top-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7ee8d6]'
                          : 'top-1/2 -translate-y-1/2 text-sm text-slate-400',
                      ].join(' ')}
                    >
                      Portal Passcode
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowPasscode((prev) => !prev)}
                      disabled={authPhase !== 'idle'}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907]/80"
                    >
                      {showPasscode ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                    {/* Animated Glowing Center-Expanding Laser Beam (Teal -> Gold -> Royal Blue) */}
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        scaleX: focusedField === 'passcode' ? 1 : 0,
                        opacity: focusedField === 'passcode' ? 1 : 0,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      style={{ originX: 0.5 }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#00a98d] via-[#fec907] to-[#0066b3] shadow-[0_0_14px_rgba(0,169,141,0.9),0_0_10px_rgba(254,201,7,0.75)]"
                    />
                  </div>
                </div>

                {/* Remember Campus Device Toggle + Demo Mode Hint */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rememberDevice}
                    onClick={() => setRememberDevice((prev) => !prev)}
                    disabled={authPhase !== 'idle'}
                    className="group/toggle inline-flex cursor-pointer items-center gap-2.5 rounded-full pr-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907]/80"
                  >
                    <span
                      className={[
                        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-250',
                        rememberDevice
                          ? 'border-[#fec907]/55 bg-gradient-to-r from-[#00a98d] to-[#0066b3]'
                          : 'border-white/15 bg-slate-900',
                      ].join(' ')}
                    >
                      <motion.span
                        animate={{ x: rememberDevice ? 16 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.1 }
                            : { type: 'spring', stiffness: 520, damping: 32 }
                        }
                        className={[
                          'h-3.5 w-3.5 rounded-full shadow-sm transition-colors duration-200',
                          rememberDevice
                            ? 'bg-[#fec907] shadow-[0_0_8px_rgba(254,201,7,0.85)]'
                            : 'bg-slate-400',
                        ].join(' ')}
                      />
                    </span>
                    <span className="text-xs font-medium text-slate-300 transition-colors group-hover/toggle:text-white">
                      Remember this campus device
                    </span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fec907]/30 bg-[#fec907]/[0.09] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#ffe885]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fec907]" />
                    Demo Mode · Click Sign In directly
                  </span>
                </div>

                {/* Primary Magnetic CTA (Pure Interactive Showcase — No OAuth/Google Auth) */}
                <div className="pt-1.5">
                  <MagneticButton
                    type="submit"
                    isLoading={authPhase === 'authenticating'}
                    isUnlocked={authPhase === 'unlocked'}
                    loadingText="Authenticating Campus Pass..."
                    unlockedText="Campus Pass Verified"
                    ariaLabel="Sign In to Portal"
                  >
                    <span>Sign In to Portal</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </MagneticButton>
                </div>

                {/* Subtle institutional footer inside form */}
                <div className="flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-slate-400/90">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#00a98d]" />
                    <span>Encrypted Campus Session</span>
                  </span>
                  <span className="font-mono-code text-[10px] text-[#7ee8d6]/85">
                    {CAMPUS_INFO.campusCode}
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PortalLogin;
