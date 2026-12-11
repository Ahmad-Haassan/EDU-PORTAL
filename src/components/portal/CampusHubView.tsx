import { useMemo, useState } from 'react';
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
  Sparkles,
  Sun,
  Snowflake,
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
    badge: 'border-blue-400/30 bg-blue-500/15 text-blue-300',
    dot: 'bg-blue-400',
  },
  Events: {
    badge: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    dot: 'bg-amber-400',
  },
  PTM: {
    badge: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
    dot: 'bg-rose-400',
  },
  Holidays: {
    badge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    dot: 'bg-emerald-400',
  },
};

const WING_META = [
  {
    icon: Sparkles,
    badge: 'Early Years · Montessori',
    accent: 'from-amber-400/20 to-rose-500/10 border-amber-400/25 text-amber-300',
  },
  {
    icon: BookOpen,
    badge: 'Foundation · STEM & Core',
    accent: 'from-blue-500/20 to-cyan-500/10 border-blue-400/25 text-blue-300',
  },
  {
    icon: GraduationCap,
    badge: 'BISE Faisalabad · Science',
    accent: 'from-rose-500/20 to-amber-500/10 border-rose-400/25 text-rose-300',
  },
];

const FACULTY_ACCENTS = [
  'from-[#e12d39] to-[#f5b335]',
  'from-[#2563eb] to-[#38bdf8]',
  'from-[#f5b335] to-[#fb923c]',
  'from-[#10b981] to-[#3b82f6]',
  'from-[#8b5cf6] to-[#ec4899]',
  'from-[#113b86] to-[#f5b335]',
];

export function CampusHubView({ role }: CampusHubViewProps) {
  const [activeFilter, setActiveFilter] = useState<NoticeFilter>('All');
  const [copiedAddress, setCopiedAddress] = useState(false);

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
      }
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* 1. Al Ghafoor Campus Spotlight Hero Card */}
      <section className="glass-panel bg-architectural-grid relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Ambient architectural glow */}
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(17,59,134,0.85) 0%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245,179,53,0.65) 0%, rgba(225,45,57,0.35) 55%, transparent 75%)',
          }}
        />

        <div className="relative space-y-6">
          {/* Top Heritage Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1 text-xs font-semibold text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{CAMPUS_INFO.parentProject}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/12 px-3 py-1 text-xs font-medium text-blue-200">
                <Award className="h-3.5 w-3.5 text-amber-400" />
                <span>{CAMPUS_INFO.establishedNetwork}</span>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/75 px-3 py-1 font-mono-code text-xs text-slate-300">
              <Building2 className="h-3.5 w-3.5 text-amber-400" />
              <span>{CAMPUS_INFO.campusCode}</span>
              <span className="text-slate-600">·</span>
              <span>{CAMPUS_INFO.academicSession}</span>
            </div>
          </div>

          {/* Main Campus Identity & Contact Block */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
                  {CAMPUS_INFO.brandName} · Flagship Faisalabad Branch
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {CAMPUS_INFO.campusName},{' '}
                  <span className="font-serif-editorial font-normal italic text-amber-300">
                    {CAMPUS_INFO.city}
                  </span>
                </h2>
              </div>

              {/* Address Card */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-700/60 bg-slate-950/65 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Campus Location
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-slate-100">
                      {CAMPUS_INFO.address}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/45 hover:text-white"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-amber-400" />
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
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-amber-400/45 hover:bg-slate-800/90"
                  >
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="font-mono-code">{phone}</span>
                  </a>
                ))}
                <a
                  href={`mailto:${CAMPUS_INFO.email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-blue-400/45 hover:bg-slate-800/90"
                >
                  <Mail className="h-3.5 w-3.5 text-blue-400" />
                  <span className="break-all">{CAMPUS_INFO.email}</span>
                </a>
              </div>
            </div>

            {/* Right: Summer & Winter Timings */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-5">
              <div className="rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-950/50 via-slate-900/80 to-slate-950/90 p-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                    <Snowflake className="h-4 w-4" />
                    <span>Winter Timings</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Active Now
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {CAMPUS_INFO.timings.winter}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-950/30 via-slate-900/80 to-slate-950/90 p-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Sun className="h-4 w-4" />
                    <span>Summer Timings</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    Mar – Oct
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {CAMPUS_INFO.timings.summer}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Academic Wings Strip */}
          <div className="border-t border-slate-800/80 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Academic Wings · Beaconhouse Curriculum Framework
              </span>
              <span className="text-xs text-slate-500">3 Dedicated Campus Wings</span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {CAMPUS_INFO.wings.map((wing, idx) => {
                const meta = WING_META[idx] ?? WING_META[0];
                const Icon = meta.icon;
                return (
                  <div
                    key={wing}
                    className={`rounded-2xl border bg-gradient-to-br p-4 transition hover:-translate-y-0.5 ${meta.accent}`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                        {meta.badge}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm font-bold text-white">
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
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Megaphone className="h-3.5 w-3.5" />
              <span>
                Official Campus Circulars
                {role === 'admin' || role === 'teacher' ? ' · Broadcast Feed' : ''}
              </span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              Announcements & Notice Board
            </h3>
          </div>

          {/* Category Filter Pills with Framer Motion layoutId */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800/90 bg-slate-950/75 p-1.5">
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
                  className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="noticeFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#f5b335] to-[#fbbf24] shadow-md shadow-amber-500/20"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        isActive
                          ? 'bg-slate-950/15 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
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

        {/* Animated Notice Grid */}
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredNotices.map((notice) => {
              const style = CATEGORY_STYLES[notice.category];
              return (
                <motion.article
                  key={notice.id}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className={`glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5 ${
                    notice.pinned
                      ? 'border-amber-400/35 bg-gradient-to-br from-amber-500/[0.08] via-slate-900/80 to-slate-950/90'
                      : ''
                  }`}
                >
                  {notice.pinned && (
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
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
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          <Pin className="h-3 w-3" />
                          Pinned Circular
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {notice.date}
                    </span>
                  </div>

                  <h4 className="mt-3 font-display text-lg font-bold leading-snug text-white">
                    {notice.title}
                  </h4>

                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {notice.summary}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Bell className="h-3.5 w-3.5 text-amber-400" />
                      <span>{notice.author}</span>
                    </span>
                    <span className="font-mono-code text-[11px] text-slate-500">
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
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
              <Users className="h-3.5 w-3.5" />
              <span>Leadership & Senior Educators</span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              Al Ghafoor Faculty Directory
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Beaconhouse-trained subject specialists & academic heads
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FACULTY_DIRECTORY.map((member, index) => {
            const grad = FACULTY_ACCENTS[index % FACULTY_ACCENTS.length];
            return (
              <motion.div
                key={member.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="glass-panel glass-panel-hover group relative overflow-hidden rounded-2xl p-5"
              >
                <div className="flex items-start gap-4">
                  {/* Monogram Avatar Badge */}
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br p-[1.5px] shadow-lg ${grad}`}
                  >
                    <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-950/90 font-display text-sm font-extrabold tracking-wide text-white transition group-hover:bg-slate-950/60">
                      {member.initials}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-display text-base font-bold text-white">
                      {member.name}
                    </h4>
                    <p className="mt-0.5 text-xs font-semibold text-amber-300">
                      {member.designation}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                        {member.department}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-amber-400" />
                    <span>{member.experience}</span>
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" title="Active Faculty" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
