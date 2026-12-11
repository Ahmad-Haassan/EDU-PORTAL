import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  GraduationCap,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Pin,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  CAMPUS_INFO,
  CAMPUS_NOTICES,
  FACULTY_DIRECTORY,
} from '../../data/campusData';
import type { CampusNotice, UserRole } from '../../types/portal';

interface CampusHubViewProps {
  role: UserRole;
}

type NoticeFilter = 'All' | CampusNotice['category'];

const NOTICE_FILTERS: NoticeFilter[] = [
  'All',
  'Academic',
  'Events',
  'PTM',
  'Holidays',
];

const CATEGORY_STYLES: Record<
  CampusNotice['category'],
  { badge: string; dot: string }
> = {
  Academic: {
    badge:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  Events: {
    badge:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  PTM: {
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  Holidays: {
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
};

const WING_META = [
  {
    icon: Sparkles,
    badge: 'Early Years · Montessori',
    iconClass:
      'border-teal-200 bg-teal-50 text-teal-700 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]',
  },
  {
    icon: BookOpen,
    badge: 'Foundation · STEM & Core',
    iconClass:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
  },
  {
    icon: GraduationCap,
    badge: 'BISE Faisalabad · Science',
    iconClass:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  },
];

const FACULTY_AVATAR_STYLES = [
  'bg-[#0e2c62]',
  'bg-[#0066b3]',
  'bg-[#00a98d]',
  'bg-[#0e447a]',
  'bg-[#007c70]',
  'bg-[#163a70]',
];

export function CampusHubView({ role }: CampusHubViewProps) {
  const [activeFilter, setActiveFilter] = useState<NoticeFilter>('All');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const filteredNotices = useMemo(() => {
    const list =
      activeFilter === 'All'
        ? CAMPUS_NOTICES
        : CAMPUS_NOTICES.filter((n) => n.category === activeFilter);
    return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [activeFilter]);

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CAMPUS_INFO.address);
      } else {
        const temp = document.createElement('textarea');
        temp.value = CAMPUS_INFO.address;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedAddress(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedAddress(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* 1. Al Ghafoor Campus Spotlight Card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Official Brand Top Hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#00a98d] via-[#0066b3] to-[#fec907]"
        />

        <div className="space-y-6 p-5 sm:p-7">
          {/* Top Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{CAMPUS_INFO.parentProject}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300">
                <Award className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#fec907]" />
                <span>{CAMPUS_INFO.establishedNetwork}</span>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 font-mono-code text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <Building2 className="h-3.5 w-3.5 text-[#00a98d]" />
              <span>{CAMPUS_INFO.campusCode}</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>{CAMPUS_INFO.academicSession}</span>
            </div>
          </div>

          {/* Main Campus Identity + Seasonal Timings */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0066b3] dark:text-[#7ee8d6]">
                  {CAMPUS_INFO.brandName} · Flagship Faisalabad Branch
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                  {CAMPUS_INFO.campusName},{' '}
                  <span className="font-serif-editorial font-normal italic text-[#0066b3] dark:text-[#fec907]">
                    {CAMPUS_INFO.city}
                  </span>
                </h2>
              </div>

              {/* Address Card */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Campus Location
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {CAMPUS_INFO.address}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0066b3] hover:text-[#0e2c62] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-white"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#7ee8d6]" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct Contact Channels */}
              <div className="flex flex-wrap gap-2.5">
                {CAMPUS_INFO.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/-/g, '')}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#00a98d] hover:text-[#0e2c62] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-[#00a98d]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#00a98d]" />
                    <span className="font-mono-code">{phone}</span>
                  </a>
                ))}
                <a
                  href={`mailto:${CAMPUS_INFO.email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#0066b3] hover:text-[#0e2c62] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-sky-400"
                >
                  <Mail className="h-3.5 w-3.5 text-[#0066b3] dark:text-sky-400" />
                  <span className="break-all">{CAMPUS_INFO.email}</span>
                </a>
              </div>
            </div>

            {/* Right: Winter & Summer Timings */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-5">
              <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-4 dark:border-sky-500/25 dark:bg-sky-950/25">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    <Snowflake className="h-4 w-4" />
                    <span>Winter Timings</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                    Active Now
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                  {CAMPUS_INFO.timings.winter}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-500/25 dark:bg-amber-950/20">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Sun className="h-4 w-4" />
                    <span>Summer Timings</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" />
                    Mar – Oct
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed font-medium text-slate-700 dark:text-slate-300 sm:text-sm">
                  {CAMPUS_INFO.timings.summer}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Academic Wings Strip */}
          <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Academic Wings · Beaconhouse Curriculum Framework
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                3 Dedicated Wings
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {CAMPUS_INFO.wings.map((wing, idx) => {
                const meta = WING_META[idx] ?? WING_META[0];
                const Icon = meta.icon;
                return (
                  <div
                    key={wing}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border ${meta.iconClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {meta.badge}
                      </span>
                    </div>
                    <p className="mt-2.5 font-display text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                      {wing}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Announcements & Circulars Board */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00a98d]">
              <Megaphone className="h-3.5 w-3.5" />
              <span>
                Official Campus Circulars
                {role === 'admin' || role === 'teacher' ? ' · Broadcast Feed' : ''}
              </span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              Announcements &amp; Notice Board
            </h3>
          </div>

          {/* Category Filter Segmented Control */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900/80">
            {NOTICE_FILTERS.map((category) => {
              const isActive = activeFilter === category;
              const count =
                category === 'All'
                  ? CAMPUS_NOTICES.length
                  : CAMPUS_NOTICES.filter((n) => n.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveFilter(category)}
                  className={`relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'text-[#0e2c62] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="noticeFilterPill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg border border-slate-200/90 bg-white shadow-xs dark:border-[#00a98d]/45 dark:bg-[#0f2447]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        isActive
                          ? 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200'
                          : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notice Grid */}
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredNotices.map((notice) => {
              const style = CATEGORY_STYLES[notice.category];
              return (
                <motion.article
                  key={notice.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition-colors dark:bg-[#0b1528] ${
                    notice.pinned
                      ? 'border-amber-300/90 dark:border-amber-500/35'
                      : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  {notice.pinned && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#fec907] via-amber-400 to-[#00a98d]"
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        {notice.category}
                      </span>
                      {notice.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {notice.date}
                    </span>
                  </div>

                  <h4 className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 dark:text-slate-100">
                    {notice.title}
                  </h4>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {notice.summary}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Bell className="h-3.5 w-3.5 text-[#00a98d]" />
                      <span>{notice.author}</span>
                    </span>
                    <span className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                      REF-{notice.id.toUpperCase()}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 3. Faculty Directory Grid */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0066b3] dark:text-sky-400">
              <Users className="h-3.5 w-3.5" />
              <span>Leadership &amp; Senior Educators</span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              Al Ghafoor Faculty Directory
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Beaconhouse-trained subject specialists &amp; academic heads
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FACULTY_DIRECTORY.map((member, index) => {
            const avatarBg = FACULTY_AVATAR_STYLES[index % FACULTY_AVATAR_STYLES.length];
            return (
              <div
                key={member.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#00a98d]/50 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#00a98d]/45"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`keep-white flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold tracking-wide text-white shadow-xs ${avatarBg}`}
                  >
                    {member.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </h4>
                    <p className="mt-0.5 text-xs font-semibold text-[#0066b3] dark:text-[#7ee8d6]">
                      {member.designation}
                    </p>
                    <div className="mt-2">
                      <span className="inline-block rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                        {member.department}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#00a98d]" />
                    <span>{member.experience}</span>
                  </span>
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400"
                    title="Active Faculty"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
