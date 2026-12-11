import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowUpRight,
  Clock,
  MapPin,
  ReceiptText,
  Pin,
  TrendingUp,
  TrendingDown,
  Award,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  CalendarDays,
  CreditCard,
  Radio,
} from 'lucide-react';
import type { PortalTab, UserRole } from '../../types/portal';
import {
  CAMPUS_INFO,
  CAMPUS_NOTICES,
  INITIAL_ASSIGNMENTS,
  INITIAL_CHALLANS,
  ROLE_PROFILES,
  SUBJECT_RESULTS,
  WEEKLY_TIMETABLE,
} from '../../data/campusData';

export interface BentoOverviewProps {
  role: UserRole;
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

const TERM_SPARK_POINTS = [
  { id: 't1', label: 'Term 1', short: 'T1', x: 24 },
  { id: 't2', label: 'Term 2', short: 'T2', x: 140 },
  { id: 'final', label: 'Final', short: 'Final', x: 256 },
] as const;

export function BentoOverview({
  role,
  onNavigate,
  onOpenAssistant,
}: BentoOverviewProps) {
  const profile = ROLE_PROFILES[role];
  const [hoveredTermIdx, setHoveredTermIdx] = useState<number>(2);

  // Compute real averages from SUBJECT_RESULTS across Term 1 -> Term 2 -> Final
  const termMetrics = useMemo(() => {
    const count = SUBJECT_RESULTS.length;
    const avgT1 = +(
      SUBJECT_RESULTS.reduce((acc, s) => acc + s.term1, 0) / count
    ).toFixed(1);
    const avgT2 = +(
      SUBJECT_RESULTS.reduce((acc, s) => acc + s.term2, 0) / count
    ).toFixed(1);
    const avgFinal = +(
      SUBJECT_RESULTS.reduce((acc, s) => acc + s.finalScore, 0) / count
    ).toFixed(1);

    // Map scores (82..100) to SVG Y (86..16)
    const toY = (val: number) => {
      const clamped = Math.max(82, Math.min(100, val));
      return Math.round(86 - ((clamped - 82) / 18) * 68);
    };

    return [
      { ...TERM_SPARK_POINTS[0], avg: avgT1, y: toY(avgT1), delta: 'Baseline' },
      {
        ...TERM_SPARK_POINTS[1],
        avg: avgT2,
        y: toY(avgT2),
        delta: `+${(avgT2 - avgT1).toFixed(1)}%`,
      },
      {
        ...TERM_SPARK_POINTS[2],
        avg: avgFinal,
        y: toY(avgFinal),
        delta: `+${(avgFinal - avgT1).toFixed(1)}% overall`,
      },
    ];
  }, []);

  const todaySlots = useMemo(
    () => WEEKLY_TIMETABLE.filter((slot) => slot.day === 'Mon'),
    []
  );

  const dueChallan = useMemo(
    () => INITIAL_CHALLANS.find((c) => c.status === 'due') ?? INITIAL_CHALLANS[0],
    []
  );

  const pendingAssignments = useMemo(
    () => INITIAL_ASSIGNMENTS.filter((a) => a.status === 'pending'),
    []
  );

  const pinnedNotices = useMemo(
    () => CAMPUS_NOTICES.filter((n) => n.pinned),
    []
  );

  const topSubjects = useMemo(
    () =>
      [...SUBJECT_RESULTS]
        .sort((a, b) => b.finalScore - a.finalScore)
        .slice(0, 3),
    []
  );

  // Radial SVG Attendance Gauge values
  const attendancePct = 96.4;
  const gaugeRadius = 56;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - attendancePct / 100);

  // Build sparkline SVG path
  const sparkPath = `M ${termMetrics[0].x} ${termMetrics[0].y} C 78 ${termMetrics[0].y}, 92 ${termMetrics[1].y}, ${termMetrics[1].x} ${termMetrics[1].y} C 190 ${termMetrics[1].y}, 210 ${termMetrics[2].y}, ${termMetrics[2].x} ${termMetrics[2].y}`;
  const sparkAreaPath = `${sparkPath} L ${termMetrics[2].x} 96 L ${termMetrics[0].x} 96 Z`;

  const roleHeroContext: Record<UserRole, { status: string; primaryAction: string; primaryTab: PortalTab }> = {
    student: {
      status: 'BISE Prep Track · Active Morning Session',
      primaryAction: 'View Report Card',
      primaryTab: 'academics',
    },
    teacher: {
      status: 'STEM Lab B Live · 5 Active Sections',
      primaryAction: 'Open Timetable',
      primaryTab: 'academics',
    },
    parent: {
      status: 'Ward Checked In 07:58 AM · PTM 19 Dec',
      primaryAction: 'Review Challan',
      primaryTab: 'fees',
    },
    admin: {
      status: '1,240 Students Enrolled · 84 Faculty On-Site',
      primaryAction: 'Campus Circulars',
      primaryTab: 'campus',
    },
  };

  const heroMeta = roleHeroContext[role];
  const activeTermPoint = termMetrics[hoveredTermIdx] ?? termMetrics[2];

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Personalized Editorial Hero Banner */}
      <motion.section
        key={`hero-${role}`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-8"
      >
        {/* Ambient Role-Driven Radial Glows */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-[90px] opacity-30"
          style={{ background: `radial-gradient(circle, ${profile.accentFrom}, transparent 70%)` }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full blur-[90px] opacity-20"
          style={{ background: `radial-gradient(circle, ${profile.accentTo}, transparent 70%)` }}
        />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono-code font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {heroMeta.status}
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono-code bg-slate-900/80 text-slate-300 border border-slate-700/80">
                {profile.campusId}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-white leading-tight">
              Welcome back,{' '}
              <span className="font-serif-editorial italic font-normal text-[#f5b335] text-[1.12em]">
                {profile.name}
              </span>
            </h2>

            <p className="text-sm sm:text-[15px] text-slate-300/90 leading-relaxed">
              {profile.tagline} —{' '}
              <span className="text-slate-400">
                {profile.gradeOrDept} · {profile.sectionOrWing}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-[#050914] bg-gradient-to-r from-[#fde08d] via-[#f5b335] to-[#e8a324] shadow-[0_12px_30px_-8px_rgba(245,179,53,0.55)] hover:brightness-105 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Assistant
            </motion.button>

            <button
              type="button"
              onClick={() => onNavigate(heroMeta.primaryTab)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium text-slate-200 bg-slate-900/75 hover:bg-slate-800/90 border border-slate-700/80 hover:border-[#f5b335]/40 transition-colors"
            >
              {heroMeta.primaryAction}
              <ArrowUpRight className="w-4 h-4 text-[#f5b335]" />
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2. Four Animated KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {profile.quickStats.map((stat, idx) => {
          const isPositive = stat.positive !== false;
          return (
            <motion.div
              key={`${role}-${stat.label}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400 tracking-wide">
                  {stat.label}
                </span>
                <span
                  className={`p-1.5 rounded-lg border ${
                    isPositive
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                      : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                </span>
              </div>

              <div>
                <p className="font-display text-2xl sm:text-[26px] font-bold text-white tracking-tight">
                  {stat.value}
                </p>
                <p
                  className={`mt-1 text-xs font-medium ${
                    isPositive ? 'text-emerald-300/90' : 'text-amber-300/90'
                  }`}
                >
                  {stat.trend}
                </p>
              </div>

              {/* Subtle bottom accent hairline */}
              <div
                className="h-[2px] w-full rounded-full opacity-50"
                style={{
                  background: isPositive
                    ? `linear-gradient(90deg, ${profile.accentFrom}, #10b981, transparent)`
                    : 'linear-gradient(90deg, #f5b335, #e12d39, transparent)',
                }}
              />
            </motion.div>
          );
        })}
      </section>

      {/* 3. Asymmetric Bento Row: Attendance Gauge + Term Sparkline (7 cols) & Live Schedule (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Animated Radial Attendance Gauge + Interactive Term Sparkline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.45 }}
          className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-[#f5b335]">
                Academic & Attendance Telemetry
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                Term Trajectory & Attendance Index
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="text-xs font-medium text-slate-300 hover:text-[#f5b335] inline-flex items-center gap-1 transition-colors"
            >
              Attendance Tracker
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Radial SVG Attendance Gauge */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#040814]/70 border border-slate-800/80">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                  <defs>
                    <linearGradient id="attendanceRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="55%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#f5b335" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="70"
                    cy="70"
                    r={gaugeRadius}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.14)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r={gaugeRadius}
                    fill="none"
                    stroke="url(#attendanceRingGrad)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCircumference}
                    initial={{ strokeDashoffset: gaugeCircumference }}
                    animate={{ strokeDashoffset: gaugeOffset }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-2xl font-bold text-white">
                    {attendancePct}%
                  </span>
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-emerald-400">
                    Present
                  </span>
                </div>
              </div>
              <div className="mt-3 text-center">
                <p className="text-xs font-medium text-slate-200">12-Day On-Time Streak</p>
                <p className="text-[11px] text-slate-400">BISE Minimum: 85.0%</p>
              </div>
            </div>

            {/* Interactive Term Sparkline SVG */}
            <div className="md:col-span-7 flex flex-col justify-between p-4 rounded-2xl bg-[#040814]/70 border border-slate-800/80 h-full">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-slate-400">
                    {activeTermPoint.label} Aggregate
                  </p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-display text-2xl font-bold text-white">
                      {activeTermPoint.avg}%
                    </span>
                    <span className="text-[11px] font-mono-code text-emerald-400">
                      {activeTermPoint.delta}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-lg text-[10.5px] font-mono-code bg-[#f5b335]/12 text-[#f5b335] border border-[#f5b335]/30">
                  Grade A+
                </span>
              </div>

              <svg viewBox="0 0 280 112" className="w-full h-28 overflow-visible">
                <defs>
                  <linearGradient id="sparkFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f5b335" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#113b86" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="sparkLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#f5b335" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[22, 54, 86].map((yPos) => (
                  <line
                    key={yPos}
                    x1="12"
                    y1={yPos}
                    x2="268"
                    y2={yPos}
                    stroke="rgba(148,163,184,0.1)"
                    strokeDasharray="3 4"
                  />
                ))}

                {/* Area Fill */}
                <motion.path
                  d={sparkAreaPath}
                  fill="url(#sparkFillGrad)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.7 }}
                />

                {/* Smooth Rising Curve */}
                <motion.path
                  d={sparkPath}
                  fill="none"
                  stroke="url(#sparkLineGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Interactive Data Nodes */}
                {termMetrics.map((pt, i) => {
                  const isFocused = hoveredTermIdx === i;
                  return (
                    <g
                      key={pt.id}
                      onMouseEnter={() => setHoveredTermIdx(i)}
                      onClick={() => setHoveredTermIdx(i)}
                      className="cursor-pointer"
                    >
                      {isFocused && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="12"
                          fill="rgba(245,179,53,0.18)"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isFocused ? 6 : 4.5}
                        fill={isFocused ? '#f5b335' : '#0b1327'}
                        stroke={isFocused ? '#fde08d' : '#f5b335'}
                        strokeWidth="2.2"
                      />
                      <text
                        x={pt.x}
                        y="108"
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px] font-mono-code"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <p className="text-[11px] text-slate-400 mt-1">
                Hover or tap nodes to inspect Term 1 → Term 2 → Final climb.
              </p>
            </div>
          </div>

          {/* Top Subject Mastery Strip */}
          <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono-code text-slate-500 uppercase tracking-wider mr-1">
                Top Mastery:
              </span>
              {topSubjects.map((sub) => (
                <span
                  key={sub.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/85 border border-slate-800 text-xs text-slate-200"
                >
                  <Award className="w-3 h-3 text-[#f5b335]" />
                  {sub.subject}
                  <span className="font-mono-code text-[#f5b335] font-semibold">
                    {sub.finalScore}%
                  </span>
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="text-xs font-semibold text-[#f5b335] hover:text-[#fde08d] inline-flex items-center gap-1 transition-colors"
            >
              Full Transcript
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Right: Today's Live Class Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                Live Campus Schedule
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                Today&apos;s Classes · Grade 10 Emerald
              </h3>
            </div>
            <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300">
              Winter Timing
            </span>
          </div>

          <div className="space-y-2.5">
            {todaySlots.map((slot) => {
              const isLive = Boolean(slot.isLive);
              return (
                <div
                  key={slot.id}
                  className={`relative rounded-2xl p-3.5 border transition-all ${
                    isLive
                      ? 'bg-gradient-to-r from-[#113b86]/45 via-[#0b1936]/90 to-[#060d20] border-[#f5b335]/50 shadow-[0_0_24px_-8px_rgba(245,179,53,0.4)]'
                      : 'bg-[#040814]/65 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-white truncate">
                          {slot.subject}
                        </h4>
                        {isLive && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-85" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                            </span>
                            LIVE NOW
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {slot.teacher}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[11px] font-mono-code text-slate-200 flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3 text-[#f5b335]" />
                        {slot.time}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center justify-end gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {slot.room}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 truncate">{CAMPUS_INFO.timings.winter.split('·')[0]}</span>
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="font-semibold text-[#f5b335] hover:text-[#fde08d] inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              Weekly View
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* 4. Lower Asymmetric Bento Row: Fee Challan + Pending Actions (5 cols) & Pinned Circulars (7 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Pending Action / Fee Challan Snapshot */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.45 }}
          className="xl:col-span-5 glass-panel glass-panel-hover rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-rose-400">
                Action Required
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                Fee Challan & Pending Tasks
              </h3>
            </div>
            <span className="p-2 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-300">
              <ReceiptText className="w-4 h-4" />
            </span>
          </div>

          {/* Highlighted Fee Challan Box */}
          <div
            onClick={() => onNavigate('fees')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onNavigate('fees');
            }}
            className="group cursor-pointer rounded-2xl p-4 bg-gradient-to-br from-[#1b1124]/85 via-[#0d152c]/95 to-[#060b18] border border-rose-500/30 hover:border-[#f5b335]/55 transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">
                {dueChallan.month} Challan
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/35">
                Due {dueChallan.dueDate}
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                PKR {dueChallan.totalAmount.toLocaleString()}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#f5b335] group-hover:translate-x-0.5 transition-transform">
                Pay via 1Link
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-slate-400">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#f5b335]" />
                PSID: {dueChallan.psid}
              </span>
              <span className="text-slate-500">{dueChallan.bankChannel.split('·')[0]}</span>
            </div>
          </div>

          {/* Pending Assignments Snapshot */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#f5b335]" />
                Upcoming Submissions ({pendingAssignments.length})
              </span>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-[11.5px] font-medium text-slate-300 hover:text-[#f5b335] transition-colors"
              >
                Manage →
              </button>
            </div>
            {pendingAssignments.map((task) => (
              <div
                key={task.id}
                onClick={() => onNavigate('academics')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onNavigate('academics');
                }}
                className="cursor-pointer flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#040814]/70 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-100 truncate">{task.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {task.subject} · {task.dueDate}
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono-code bg-amber-500/12 text-amber-300 border border-amber-500/25 shrink-0">
                  Pending
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Pinned Campus Circulars */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45 }}
          className="xl:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-[#f5b335]">
                Official Noticeboard
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                Pinned Campus Circulars
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-900/85 hover:bg-slate-800 border border-slate-700/80 hover:border-[#f5b335]/40 transition-colors"
            >
              Open Campus Hub
              <ArrowUpRight className="w-3.5 h-3.5 text-[#f5b335]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pinnedNotices.map((notice) => {
              const isPTM = notice.category === 'PTM';
              return (
                <div
                  key={notice.id}
                  onClick={() => onNavigate('campus')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onNavigate('campus');
                  }}
                  className="group cursor-pointer rounded-2xl p-4 bg-[#040814]/75 border border-slate-800/90 hover:border-[#f5b335]/45 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold border ${
                          isPTM
                            ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                            : 'bg-blue-500/15 text-blue-300 border-blue-400/35'
                        }`}
                      >
                        <Pin className="w-3 h-3" />
                        {notice.category}
                      </span>
                      <span className="text-[11px] font-mono-code text-slate-400 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3 text-[#f5b335]" />
                        {notice.date.split('·')[0].trim()}
                      </span>
                    </div>

                    <h4 className="font-display text-[15px] font-bold text-white group-hover:text-[#fde08d] transition-colors leading-snug">
                      {notice.title}
                    </h4>

                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {notice.summary}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">{notice.author}</span>
                    <span className="text-[#f5b335] font-medium inline-flex items-center gap-0.5 shrink-0">
                      Read
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compact Campus Highlights Strip */}
          <div className="rounded-2xl px-4 py-3 bg-slate-900/55 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-white">BISE Pre-Board Date Sheet</strong> published (starts 11 Jan 2027) · Winter Break 25 Dec – 04 Jan
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="text-[#f5b335] hover:underline font-medium shrink-0"
            >
              All 4 Circulars
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
