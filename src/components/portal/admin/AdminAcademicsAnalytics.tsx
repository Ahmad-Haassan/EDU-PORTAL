import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpenCheck,
  CalendarPlus,
  CheckCircle2,
  GraduationCap,
  Layers,
  PieChart,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import {
  CLASS_PERFORMANCE_ANALYTICS,
  SINGLE_CAMPUS_META,
  type ClassPerformanceAnalytics,
} from '../../../data/adminDirectoryData';

type SelectionId = 'all' | string;
type GradeBand = 'A+' | 'A' | 'B' | 'C';

const GRADE_META: Record<
  GradeBand,
  { label: string; range: string; color: string; pillClass: string }
> = {
  'A+': {
    label: 'Distinction',
    range: '90–100%',
    color: '#00a98d',
    pillClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  A: {
    label: 'Merit',
    range: '80–89%',
    color: '#0066b3',
    pillClass:
      'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
  B: {
    label: 'Proficient',
    range: '70–79%',
    color: '#fec907',
    pillClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  C: {
    label: 'Developing',
    range: 'Below 70%',
    color: '#f97316',
    pillClass:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
  },
};

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const DONUT_RADIUS = 78;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

interface SupportEntry {
  key: string;
  name: string;
  weakSubject: string;
  score: number;
  className: string;
}

function getRingGradientStops(score: number): [string, string] {
  if (score >= 88) return ['#0066b3', '#00a98d'];
  if (score >= 85.5) return ['#0e2c62', '#0066b3'];
  return ['#0066b3', '#f59e0b'];
}

function buildCampusAggregate(classes: ClassPerformanceAnalytics[]): {
  analytics: ClassPerformanceAnalytics;
  topClassName: string;
  allSupport: SupportEntry[];
} {
  const totalStudents = classes.reduce((sum, c) => sum + c.studentCount, 0);
  const weightedAvg =
    classes.reduce((sum, c) => sum + c.averageScore * c.studentCount, 0) / totalStudents;
  const weightedPass =
    classes.reduce((sum, c) => sum + c.passRate * c.studentCount, 0) / totalStudents;
  const weightedAttendance =
    classes.reduce((sum, c) => sum + c.attendanceAvg * c.studentCount, 0) / totalStudents;

  const gradeTotals: Record<GradeBand, number> = { 'A+': 0, A: 0, B: 0, C: 0 };
  classes.forEach((cls) => {
    cls.gradeDistribution.forEach((g) => {
      gradeTotals[g.grade] += g.count;
    });
  });

  const subjectMap = new Map<string, { short: string; total: number; count: number }>();
  classes.forEach((cls) => {
    cls.subjectAverages.forEach((sub) => {
      const existing = subjectMap.get(sub.subject);
      if (existing) {
        existing.total += sub.avg;
        existing.count += 1;
      } else {
        subjectMap.set(sub.subject, { short: sub.short, total: sub.avg, count: 1 });
      }
    });
  });

  const subjectAverages = Array.from(subjectMap.entries()).map(([subject, data]) => ({
    subject,
    short: data.short,
    avg: Math.round(data.total / data.count),
  }));

  const bestClass = [...classes].sort((a, b) => b.topStudent.score - a.topStudent.score)[0];

  const allSupport: SupportEntry[] = classes
    .flatMap((cls) =>
      cls.needsSupport.map((entry) => ({
        key: `${cls.id}-${entry.name}`,
        name: entry.name,
        weakSubject: entry.weakSubject,
        score: entry.score,
        className: cls.className,
      }))
    )
    .sort((a, b) => a.score - b.score);

  return {
    analytics: {
      id: 'all',
      className: 'All Classes (Grades 6–10)',
      studentCount: totalStudents,
      averageScore: +weightedAvg.toFixed(1),
      passRate: +weightedPass.toFixed(1),
      attendanceAvg: +weightedAttendance.toFixed(1),
      gradeDistribution: (['A+', 'A', 'B', 'C'] as GradeBand[]).map((grade) => ({
        grade,
        count: gradeTotals[grade],
        color: GRADE_META[grade].color,
      })),
      subjectAverages,
      topStudent: bestClass.topStudent,
      needsSupport: allSupport.slice(0, 4).map(({ name, weakSubject, score }) => ({
        name,
        weakSubject,
        score,
      })),
    },
    topClassName: bestClass.className,
    allSupport,
  };
}

export function AdminAcademicsAnalytics() {
  const [selectedId, setSelectedId] = useState<SelectionId>('grade-10');
  const [hoveredGrade, setHoveredGrade] = useState<GradeBand | null>(null);
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
  const [scheduledCoaching, setScheduledCoaching] = useState<Record<string, boolean>>({});

  const campusOverview = useMemo(
    () => buildCampusAggregate(CLASS_PERFORMANCE_ANALYTICS),
    []
  );

  const activeAnalytics: ClassPerformanceAnalytics = useMemo(() => {
    if (selectedId === 'all') return campusOverview.analytics;
    return (
      CLASS_PERFORMANCE_ANALYTICS.find((c) => c.id === selectedId) ??
      CLASS_PERFORMANCE_ANALYTICS[0]
    );
  }, [selectedId, campusOverview]);

  const donutSegments = useMemo(() => {
    const total = activeAnalytics.gradeDistribution.reduce((s, g) => s + g.count, 0);
    let cumulativeFraction = 0;

    return activeAnalytics.gradeDistribution.map((seg) => {
      const fraction = total > 0 ? seg.count / total : 0;
      const pct = +(fraction * 100).toFixed(1);
      const startAngle = -90 + cumulativeFraction * 360;
      const rawArc = fraction * DONUT_CIRCUMFERENCE;
      const gap = rawArc > 10 ? 3.8 : 1.5;
      const visibleArc = Math.max(0, rawArc - gap);
      cumulativeFraction += fraction;

      return {
        ...seg,
        pct,
        startAngle,
        visibleArc,
      };
    });
  }, [activeAnalytics]);

  const subjectExtremes = useMemo(() => {
    const sorted = [...activeAnalytics.subjectAverages].sort((a, b) => b.avg - a.avg);
    return {
      highest: sorted[0],
      lowest: sorted[sorted.length - 1],
    };
  }, [activeAnalytics]);

  const activeHoveredSegment = useMemo(
    () => donutSegments.find((s) => s.grade === hoveredGrade) ?? null,
    [donutSegments, hoveredGrade]
  );

  const spotlightSupportList: SupportEntry[] = useMemo(() => {
    if (selectedId === 'all') {
      return campusOverview.allSupport.slice(0, 4);
    }
    return activeAnalytics.needsSupport.map((entry) => ({
      key: `${activeAnalytics.id}-${entry.name}`,
      name: entry.name,
      weakSubject: entry.weakSubject,
      score: entry.score,
      className: activeAnalytics.className,
    }));
  }, [selectedId, campusOverview, activeAnalytics]);

  const toggleCoaching = (entryKey: string) => {
    setScheduledCoaching((prev) => ({
      ...prev,
      [entryKey]: !prev[entryKey],
    }));
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* SINGLE-CAMPUS ACADEMIC ANALYTICS HEADER */}
      <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono-code uppercase tracking-[0.14em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>
                The Educators — {SINGLE_CAMPUS_META.campusName}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                {SINGLE_CAMPUS_META.session}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Academic Performance &amp; Class Analytics
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Interactive circular performance rings, grade distribution donuts &amp; subject
              benchmarks across Grades 6–10.
            </p>
          </div>

          {/* Campus KPI Micro-Strip */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800">
              <p className="text-[10px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Campus Avg
              </p>
              <p className="font-display text-base font-bold text-[#0e2c62] dark:text-[#38bdf8]">
                {campusOverview.analytics.averageScore}%
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800">
              <p className="text-[10px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pass Rate
              </p>
              <p className="font-display text-base font-bold text-emerald-700 dark:text-emerald-400">
                {campusOverview.analytics.passRate}%
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800">
              <p className="text-[10px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Evaluated
              </p>
              <p className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {campusOverview.analytics.studentCount}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Class Selector Pills + All Classes Overview Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Select class for academic analytics"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'all'}
              onClick={() => {
                setSelectedId('all');
                setHoveredGrade(null);
                setHoveredSubject(null);
              }}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedId === 'all'
                  ? 'text-white keep-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {selectedId === 'all' && (
                <motion.div
                  layoutId="adminClassPill"
                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-xs"
                />
              )}
              <Layers className="relative z-10 w-3.5 h-3.5 shrink-0" />
              <span className="relative z-10 whitespace-nowrap">All Classes Overview</span>
            </button>

            {CLASS_PERFORMANCE_ANALYTICS.map((cls) => {
              const active = selectedId === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedId(cls.id);
                    setHoveredGrade(null);
                    setHoveredSubject(null);
                  }}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-white keep-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="adminClassPill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-xs"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">{cls.className}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11.5px] font-mono-code text-slate-500 dark:text-slate-400">
            Viewing:{' '}
            <strong className="text-slate-900 dark:text-slate-100 font-semibold">
              {activeAnalytics.className}
            </strong>
          </span>
        </div>
      </div>

      {/* SECTION 1 — ALL-CLASSES CIRCULAR PERFORMANCE GRID (5 INTERACTIVE RADIAL RINGS) */}
      <section aria-label="All classes circular performance rings" className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00a98d]" />
            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              All-Classes Circular Performance Rings
            </h3>
          </div>
          <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400 hidden sm:inline">
            Click any class ring to inspect its deep-dive charts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {CLASS_PERFORMANCE_ANALYTICS.map((cls, idx) => {
            const isSelected = selectedId === cls.id;
            const isOverview = selectedId === 'all';
            const [startColor, endColor] = getRingGradientStops(cls.averageScore);
            const targetOffset = RING_CIRCUMFERENCE * (1 - cls.averageScore / 100);
            const gradId = `class-ring-grad-${cls.id}`;

            return (
              <motion.button
                key={cls.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  setSelectedId(cls.id);
                  setHoveredGrade(null);
                  setHoveredSubject(null);
                }}
                className={`group text-left rounded-2xl p-4 sm:p-5 border transition-colors cursor-pointer flex flex-col items-center justify-between gap-3.5 ${
                  isSelected
                    ? 'bg-blue-50/40 dark:bg-[#0f1f3d] border-[#0066b3] dark:border-[#38bdf8] ring-2 ring-[#0066b3]/15 dark:ring-[#38bdf8]/20 shadow-sm'
                    : isOverview
                    ? 'bg-white dark:bg-[#0b1528] border-slate-200/80 dark:border-slate-800 hover:border-[#0066b3]/60 dark:hover:border-[#38bdf8]/50 shadow-xs'
                    : 'bg-white dark:bg-[#0b1528] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 opacity-90 hover:opacity-100 shadow-xs'
                }`}
              >
                {/* Card Header */}
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    {cls.className}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold border ${
                      isSelected
                        ? 'bg-[#0066b3] text-white border-[#0066b3] keep-white dark:bg-[#38bdf8]/20 dark:text-[#38bdf8] dark:border-[#38bdf8]/40'
                        : 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80'
                    }`}
                  >
                    {isSelected ? 'Selected' : `${cls.studentCount} std`}
                  </span>
                </div>

                {/* Animated SVG Circular Progress Ring */}
                <div className="relative w-[114px] h-[114px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 116 116"
                    className="w-full h-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={startColor} />
                        <stop offset="100%" stopColor={endColor} />
                      </linearGradient>
                    </defs>
                    {/* Track Ring */}
                    <circle
                      cx="58"
                      cy="58"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="9"
                      className="text-slate-100 dark:text-slate-800/90"
                    />
                    {/* Animated Progress Ring */}
                    <motion.circle
                      cx="58"
                      cy="58"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={`url(#${gradId})`}
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                      animate={{ strokeDashoffset: targetOffset }}
                      transition={{
                        duration: 0.9,
                        delay: idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      transform="rotate(-90 58 58)"
                    />
                  </svg>

                  {/* Center Readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-none">
                      {cls.averageScore.toFixed(1)}%
                    </span>
                    <span className="text-[9.5px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Avg Score
                    </span>
                  </div>
                </div>

                {/* Compact Metric Footer */}
                <div className="w-full grid grid-cols-3 gap-1.5 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/90 text-center">
                  <div>
                    <p className="text-[9.5px] font-mono-code uppercase text-slate-500 dark:text-slate-400">
                      Students
                    </p>
                    <p className="text-xs font-mono-code font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {cls.studentCount}
                    </p>
                  </div>
                  <div className="border-x border-slate-200/70 dark:border-slate-800/90">
                    <p className="text-[9.5px] font-mono-code uppercase text-slate-500 dark:text-slate-400">
                      Pass
                    </p>
                    <p className="text-xs font-mono-code font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {cls.passRate}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] font-mono-code uppercase text-slate-500 dark:text-slate-400">
                      Attend
                    </p>
                    <p className="text-xs font-mono-code font-semibold text-[#0066b3] dark:text-[#38bdf8] mt-0.5">
                      {cls.attendanceAvg}%
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* SECTION 2 — SELECTED CLASS DEEP-DIVE VISUALS (DONUT CHART + SUBJECT BAR GRAPH) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT CARD — MULTI-SEGMENT GRADE DISTRIBUTION DONUT CHART */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                <PieChart className="w-3.5 h-3.5" />
                Grade Band Breakdown
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                {activeAnalytics.className} — Grade Distribution
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 shrink-0">
              {activeAnalytics.passRate}% Pass
            </span>
          </div>

          {/* Donut + Interactive Legend Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-5">
            {/* True Multi-Segment SVG Donut */}
            <div className="sm:col-span-6 flex items-center justify-center">
              <div className="relative w-[212px] h-[212px] flex items-center justify-center">
                <svg
                  viewBox="0 0 212 212"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label={`Grade distribution donut chart for ${activeAnalytics.className}`}
                >
                  {/* Subtle inner track */}
                  <circle
                    cx="106"
                    cy="106"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="22"
                    className="text-slate-100 dark:text-slate-800/80"
                  />

                  {donutSegments.map((seg, idx) => {
                    const isHovered = hoveredGrade === seg.grade;
                    const isDimmed = hoveredGrade !== null && !isHovered;

                    return (
                      <motion.circle
                        key={`${activeAnalytics.id}-${seg.grade}`}
                        cx="106"
                        cy="106"
                        r={DONUT_RADIUS}
                        fill="none"
                        stroke={seg.color}
                        strokeLinecap="butt"
                        strokeDasharray={`${seg.visibleArc} ${DONUT_CIRCUMFERENCE}`}
                        initial={{
                          strokeDashoffset: seg.visibleArc,
                          opacity: 0.7,
                        }}
                        animate={{
                          strokeDashoffset: 0,
                          strokeWidth: isHovered ? 27 : 22,
                          opacity: isDimmed ? 0.3 : 1,
                        }}
                        transition={{
                          strokeDashoffset: {
                            duration: 0.8,
                            delay: idx * 0.08,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          strokeWidth: { duration: 0.2 },
                          opacity: { duration: 0.2 },
                        }}
                        transform={`rotate(${seg.startAngle} 106 106)`}
                        onMouseEnter={() => setHoveredGrade(seg.grade)}
                        onMouseLeave={() => setHoveredGrade(null)}
                        className="cursor-pointer"
                      />
                    );
                  })}
                </svg>

                {/* Center Label (Dynamic on Hover) */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
                  <AnimatePresence mode="wait">
                    {activeHoveredSegment ? (
                      <motion.div
                        key={`hover-${activeHoveredSegment.grade}`}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.16 }}
                        className="flex flex-col items-center"
                      >
                        <span
                          className="text-[10.5px] font-mono-code font-bold uppercase tracking-wider"
                          style={{ color: activeHoveredSegment.color }}
                        >
                          Grade {activeHoveredSegment.grade}
                        </span>
                        <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
                          {activeHoveredSegment.count}
                        </span>
                        <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
                          {activeHoveredSegment.pct}% of cohort
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`total-${activeAnalytics.id}`}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.16 }}
                        className="flex flex-col items-center"
                      >
                        <span className="text-[10px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Students
                        </span>
                        <span className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none mt-1">
                          {activeAnalytics.studentCount}
                        </span>
                        <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          {activeAnalytics.passRate}% Pass
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Interactive Grade Legend */}
            <div className="sm:col-span-6 space-y-2.5">
              {donutSegments.map((seg) => {
                const meta = GRADE_META[seg.grade];
                const isHovered = hoveredGrade === seg.grade;

                return (
                  <div
                    key={seg.grade}
                    onMouseEnter={() => setHoveredGrade(seg.grade)}
                    onMouseLeave={() => setHoveredGrade(null)}
                    className={`rounded-xl p-3 border transition-colors cursor-pointer ${
                      isHovered
                        ? 'bg-slate-50 dark:bg-[#071020] border-slate-300 dark:border-slate-600'
                        : 'bg-slate-50/60 dark:bg-[#071020]/70 border-slate-200/70 dark:border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                              {seg.grade}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {meta.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono-code text-xs font-bold text-slate-900 dark:text-slate-100">
                          {seg.count}
                        </span>
                        <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400 ml-1.5">
                          ({seg.pct}%)
                        </span>
                      </div>
                    </div>

                    {/* Subtle GPU proportion track */}
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        key={`bar-${activeAnalytics.id}-${seg.grade}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: seg.pct / 100 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          backgroundColor: seg.color,
                          transformOrigin: 'left',
                        }}
                        className="h-full w-full rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Summary Note */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#00a98d]" />
              <span>
                <strong className="text-slate-900 dark:text-slate-100">
                  {(
                    ((donutSegments[0].count + donutSegments[1].count) /
                      activeAnalytics.studentCount) *
                    100
                  ).toFixed(1)}
                  %
                </strong>{' '}
                achieved A or A+ standing
              </span>
            </span>
            <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
              Hover slices for detail
            </span>
          </div>
        </div>

        {/* RIGHT CARD — SUBJECT-WISE AVERAGE PERFORMANCE BAR GRAPH */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                <BarChart3 className="w-3.5 h-3.5" />
                Subject Benchmark Graph
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                {activeAnalytics.className} — Subject Averages
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold bg-slate-100 text-slate-700 border border-slate-200/80 dark:bg-[#071020] dark:text-slate-200 dark:border-slate-700 shrink-0">
              Mean {activeAnalytics.averageScore}%
            </span>
          </div>

          {/* Animated Vertical Bar Chart Area */}
          <div className="relative pt-8 pb-1">
            <div className="flex gap-3">
              {/* Y-Axis Labels */}
              <div className="flex flex-col justify-between h-[216px] text-right pr-1 shrink-0 select-none">
                {[100, 75, 50, 25, 0].map((tick) => (
                  <span
                    key={tick}
                    className="text-[10px] font-mono-code text-slate-400 dark:text-slate-500 leading-none"
                  >
                    {tick}%
                  </span>
                ))}
              </div>

              {/* Plot Area */}
              <div className="relative flex-1 h-[216px]">
                {/* Horizontal Gridlines (0%, 25%, 50%, 75%, 100%) */}
                {[0, 25, 50, 75, 100].map((tick) => (
                  <div
                    key={tick}
                    style={{ bottom: `${tick}%` }}
                    className={`absolute inset-x-0 border-t pointer-events-none ${
                      tick === 0
                        ? 'border-slate-300 dark:border-slate-700'
                        : 'border-dashed border-slate-200/85 dark:border-slate-800/90'
                    }`}
                  />
                ))}

                {/* Class Average Reference Line */}
                <div
                  style={{ bottom: `${activeAnalytics.averageScore}%` }}
                  className="absolute inset-x-0 border-t border-dotted border-[#0066b3]/70 dark:border-[#38bdf8]/70 z-10 pointer-events-none"
                >
                  <span className="absolute right-0 -top-4 px-1.5 py-0.5 rounded text-[9.5px] font-mono-code font-semibold bg-blue-50 text-[#0066b3] dark:bg-[#0f1f3d] dark:text-[#38bdf8]">
                    Avg {activeAnalytics.averageScore}%
                  </span>
                </div>

                {/* Vertical Bars */}
                <div
                  style={{
                    gridTemplateColumns: `repeat(${activeAnalytics.subjectAverages.length}, minmax(0, 1fr))`,
                  }}
                  className="relative z-20 h-full grid gap-1.5 sm:gap-2.5 items-end px-1 sm:px-2"
                >
                  {activeAnalytics.subjectAverages.map((sub, idx) => {
                    const isHighest = sub.subject === subjectExtremes.highest.subject;
                    const isLowest = sub.subject === subjectExtremes.lowest.subject;
                    const isHovered = hoveredSubject === sub.subject;
                    const delta = +(sub.avg - activeAnalytics.averageScore).toFixed(1);

                    const barBackground = isHighest
                      ? 'linear-gradient(180deg, #00a98d 0%, #059669 100%)'
                      : isLowest
                      ? 'linear-gradient(180deg, #fb923c 0%, #f97316 100%)'
                      : 'linear-gradient(180deg, #0077cc 0%, #0e2c62 100%)';

                    return (
                      <div
                        key={`${activeAnalytics.id}-${sub.subject}`}
                        onMouseEnter={() => setHoveredSubject(sub.subject)}
                        onMouseLeave={() => setHoveredSubject(null)}
                        onFocus={() => setHoveredSubject(sub.subject)}
                        onBlur={() => setHoveredSubject(null)}
                        tabIndex={0}
                        className="relative h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
                      >
                        {/* Hover Tooltip */}
                        <AnimatePresence>
                          {isHovered && (
                            <motion.div
                              initial={{ opacity: 0, y: 6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.96 }}
                              transition={{ duration: 0.14 }}
                              className={`absolute -top-2 z-30 -translate-y-full w-40 rounded-xl p-2.5 bg-slate-900 dark:bg-slate-950 text-white border border-slate-700/80 shadow-xl pointer-events-none ${
                                idx === 0
                                  ? 'left-0'
                                  : idx === activeAnalytics.subjectAverages.length - 1
                                  ? 'right-0'
                                  : 'left-1/2 -translate-x-1/2'
                              }`}
                            >
                              <p className="text-[11px] font-semibold leading-tight text-white keep-white">
                                {sub.subject}
                              </p>
                              <div className="mt-1 flex items-center justify-between text-[10.5px] font-mono-code">
                                <span className="text-slate-300">Average</span>
                                <span className="font-bold text-white keep-white">{sub.avg}%</span>
                              </div>
                              <div className="mt-0.5 flex items-center justify-between text-[10px] font-mono-code">
                                <span className="text-slate-400">vs Mean</span>
                                <span
                                  className={
                                    delta >= 0 ? 'text-emerald-400' : 'text-amber-400'
                                  }
                                >
                                  {delta >= 0 ? `+${delta}%` : `${delta}%`}
                                </span>
                              </div>
                              {(isHighest || isLowest) && (
                                <p
                                  className={`mt-1.5 pt-1 border-t border-slate-800 text-[9.5px] font-mono-code uppercase font-semibold ${
                                    isHighest ? 'text-emerald-400' : 'text-orange-400'
                                  }`}
                                >
                                  {isHighest ? 'Highest Performing' : 'Lowest Performing'}
                                </p>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Bar Wrapper positioned by exact height */}
                        <div
                          style={{ height: `${sub.avg}%` }}
                          className="w-full max-w-[42px] flex flex-col justify-end items-center relative"
                        >
                          {/* Exact Percentage Label Above Bar */}
                          <span
                            className={`absolute -top-5 text-[10.5px] font-mono-code font-bold transition-colors ${
                              isHighest
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : isLowest
                                ? 'text-orange-600 dark:text-orange-400'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {sub.avg}%
                          </span>

                          {/* GPU-animated Bar Fill */}
                          <motion.div
                            initial={{ scaleY: 0 }}
                            animate={{
                              scaleY: 1,
                              opacity:
                                hoveredSubject !== null && !isHovered ? 0.55 : 1,
                            }}
                            transition={{
                              scaleY: {
                                duration: 0.65,
                                delay: idx * 0.05,
                                ease: [0.22, 1, 0.36, 1],
                              },
                              opacity: { duration: 0.16 },
                            }}
                            style={{
                              background: barBackground,
                              transformOrigin: 'bottom',
                            }}
                            className="w-full h-full rounded-t-xl shadow-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* X-Axis Subject Short Labels */}
            <div className="flex gap-3 mt-2.5">
              <div className="w-[30px] shrink-0" />
              <div
                style={{
                  gridTemplateColumns: `repeat(${activeAnalytics.subjectAverages.length}, minmax(0, 1fr))`,
                }}
                className="flex-1 grid gap-1.5 sm:gap-2.5 px-1 sm:px-2 text-center"
              >
                {activeAnalytics.subjectAverages.map((sub) => {
                  const isHighest = sub.subject === subjectExtremes.highest.subject;
                  const isLowest = sub.subject === subjectExtremes.lowest.subject;
                  return (
                    <div key={sub.subject} className="min-w-0">
                      <span
                        className={`block text-[11px] font-semibold truncate ${
                          isHighest
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isLowest
                            ? 'text-orange-600 dark:text-orange-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sub.short}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Highest & Lowest Subject Highlights Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3.5 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300 truncate">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Top: {subjectExtremes.highest.subject}</span>
              </span>
              <span className="font-mono-code text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                {subjectExtremes.highest.avg}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-orange-50/70 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/25">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-800 dark:text-orange-300 truncate">
                <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Focus: {subjectExtremes.lowest.subject}</span>
              </span>
              <span className="font-mono-code text-xs font-bold text-orange-700 dark:text-orange-300 shrink-0">
                {subjectExtremes.lowest.avg}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3 — SELECTED CLASS SPOTLIGHT STRIP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Class Top Performer (Gold / Teal Card) */}
        <motion.div
          key={`top-${activeAnalytics.id}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-emerald-200/80 dark:border-emerald-500/25 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 relative overflow-hidden"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#fec907]/25 to-[#00a98d]/25 border border-amber-300/60 dark:border-[#fec907]/30 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-amber-600 dark:text-[#fec907]" />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-mono-code uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="w-3 h-3" />
                  {selectedId === 'all' ? 'Campus Top Performer' : 'Class Top Performer'}
                </span>
                <h4 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                  {activeAnalytics.topStudent.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {selectedId === 'all'
                    ? `${campusOverview.topClassName} · Highest Cumulative Standing`
                    : `${activeAnalytics.className} · Distinction Honor Roll`}
                </p>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-right shrink-0">
              <p className="text-[10px] font-mono-code uppercase text-emerald-700 dark:text-emerald-300">
                Overall
              </p>
              <p className="font-display text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {activeAnalytics.topStudent.score}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200/70 dark:border-slate-800/90 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Award className="w-4 h-4 text-amber-500 dark:text-[#fec907]" />
              Recommended for BISE Merit Certificate &amp; Gold Crest
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-[#fec907]/15 dark:text-[#fec907] dark:border-[#fec907]/30">
              Rank #1
            </span>
          </div>
        </motion.div>

        {/* Students Needing Academic Support (Amber / Rose Card) */}
        <motion.div
          key={`support-${activeAnalytics.id}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-amber-200/80 dark:border-amber-500/25 p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Students Needing Academic Support
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Target weak subjects for remedial clinics &amp; guardian PTM
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 shrink-0">
              {spotlightSupportList.length} flagged
            </span>
          </div>

          <div className="space-y-2.5">
            {spotlightSupportList.map((student) => {
              const isScheduled = Boolean(scheduledCoaching[student.key]);
              const isCritical = student.score < 62;

              return (
                <div
                  key={student.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {student.name}
                      </span>
                      {selectedId === 'all' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-code bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {student.className}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-600 dark:text-slate-400">
                      <BookOpenCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        Weak Subject:{' '}
                        <strong className="text-slate-800 dark:text-slate-200 font-medium">
                          {student.weakSubject}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono-code font-bold border ${
                        isCritical
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
                          : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                      }`}
                    >
                      {student.score}%
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleCoaching(student.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        isScheduled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                          : 'bg-white dark:bg-[#0b1528] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0066b3] hover:text-[#0066b3] dark:hover:border-[#38bdf8] dark:hover:text-[#38bdf8]'
                      }`}
                    >
                      {isScheduled ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Coaching Set
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          Schedule Coaching
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
