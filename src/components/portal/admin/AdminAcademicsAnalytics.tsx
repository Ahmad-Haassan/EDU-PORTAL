import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Check,
  PieChart,
  Send,
  Users,
} from 'lucide-react';
import {
  CLASS_PERFORMANCE_ANALYTICS,
  type ClassPerformanceAnalytics,
} from '../../../data/adminDirectoryData';

type ExamResultStatus = 'Verified' | 'Published' | 'Upcoming';
type GradeBand = 'A+' | 'A' | 'B' | 'C';

interface ExamControlRow {
  id: string;
  title: string;
  targetClasses: string;
  dateWindow: string;
  marksEntry: string;
  status: ExamResultStatus;
  focusClassId: string;
}

const INITIAL_EXAM_ROWS: ExamControlRow[] = [
  {
    id: 'exam-midterm-2026',
    title: 'Mid-Term Examination 2026',
    targetClasses: 'Grades 9 – 10',
    dateWindow: 'Dec 18 – Dec 24, 2026',
    marksEntry: '92% Submitted',
    status: 'Verified',
    focusClassId: 'grade-10',
  },
  {
    id: 'exam-unit-2',
    title: 'Unit Assessment II',
    targetClasses: 'Grades 6 – 8',
    dateWindow: 'Dec 10 – Dec 14, 2026',
    marksEntry: '100% Submitted',
    status: 'Published',
    focusClassId: 'grade-8',
  },
  {
    id: 'exam-practical-viva',
    title: 'Practical Lab Viva',
    targetClasses: 'Grades 9 & 10',
    dateWindow: 'Dec 26 – Dec 28, 2026',
    marksEntry: 'Scheduled',
    status: 'Upcoming',
    focusClassId: 'grade-9',
  },
  {
    id: 'exam-bise-mock',
    title: 'BISE Pre-Board Mock',
    targetClasses: 'Grade 10',
    dateWindow: 'Jan 11 – Jan 20, 2027',
    marksEntry: 'Scheduled',
    status: 'Upcoming',
    focusClassId: 'grade-10',
  },
];

const STATUS_PILL_STYLES: Record<ExamResultStatus, string> = {
  Verified:
    'bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300',
  Published:
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  Upcoming:
    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

const GRADE_META: Record<
  GradeBand,
  { label: string; color: string }
> = {
  'A+': { label: 'Distinction', color: '#10b981' },
  A: { label: 'Merit', color: '#4857a8' },
  B: { label: 'Proficient', color: '#f59e0b' },
  C: { label: 'Developing', color: '#f97316' },
};

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const DONUT_RADIUS = 72;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function getRingGradientStops(score: number): [string, string] {
  if (score >= 88) return ['#4857a8', '#10b981'];
  if (score >= 85.5) return ['#4857a8', '#6366f1'];
  return ['#4857a8', '#f59e0b'];
}

export function AdminAcademicsAnalytics() {
  const [exams, setExams] = useState<ExamControlRow[]>(INITIAL_EXAM_ROWS);
  const [managedExamId, setManagedExamId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string>(
    CLASS_PERFORMANCE_ANALYTICS[0]?.id ?? 'grade-10'
  );
  const [hoveredGrade, setHoveredGrade] = useState<GradeBand | null>(null);
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const analyticsRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const verifiedCount = useMemo(
    () => exams.filter((exam) => exam.status === 'Verified').length,
    [exams]
  );

  const managedExam = useMemo(
    () => exams.find((exam) => exam.id === managedExamId) ?? null,
    [exams, managedExamId]
  );

  const activeAnalytics: ClassPerformanceAnalytics = useMemo(() => {
    return (
      CLASS_PERFORMANCE_ANALYTICS.find((c) => c.id === selectedClassId) ??
      CLASS_PERFORMANCE_ANALYTICS[0]
    );
  }, [selectedClassId]);

  const donutSegments = useMemo(() => {
    const total = activeAnalytics.gradeDistribution.reduce(
      (sum, g) => sum + g.count,
      0
    );
    let cumulativeFraction = 0;

    return activeAnalytics.gradeDistribution.map((seg) => {
      const fraction = total > 0 ? seg.count / total : 0;
      const pct = +(fraction * 100).toFixed(1);
      const startAngle = -90 + cumulativeFraction * 360;
      const rawArc = fraction * DONUT_CIRCUMFERENCE;
      const gap = rawArc > 10 ? 3.5 : 1.5;
      const visibleArc = Math.max(0, rawArc - gap);
      cumulativeFraction += fraction;

      return {
        ...seg,
        color: GRADE_META[seg.grade].color,
        pct,
        startAngle,
        visibleArc,
      };
    });
  }, [activeAnalytics]);

  const activeHoveredSegment = useMemo(
    () => donutSegments.find((s) => s.grade === hoveredGrade) ?? null,
    [donutSegments, hoveredGrade]
  );

  const subjectExtremes = useMemo(() => {
    const sorted = [...activeAnalytics.subjectAverages].sort(
      (a, b) => b.avg - a.avg
    );
    return {
      highest: sorted[0],
      lowest: sorted[sorted.length - 1],
    };
  }, [activeAnalytics]);

  const handlePublishAllVerified = () => {
    setExams((prev) =>
      prev.map((exam) =>
        exam.status === 'Verified' ? { ...exam, status: 'Published' } : exam
      )
    );
    showToast('All verified examination results published!');
  };

  const handleManageExam = (exam: ExamControlRow) => {
    setManagedExamId(exam.id);
    setSelectedClassId(exam.focusClassId);
    setHoveredGrade(null);
    setHoveredSubject(null);
    showToast(`Exam controls opened for ${exam.title}`);

    window.requestAnimationFrame(() => {
      analyticsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* CLEAN PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Examinations &amp; Results
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage exam schedules, verify teacher marksheets, and publish report
            cards.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePublishAllVerified}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4857a8] hover:bg-[#3d4a92] active:scale-[0.99] text-white keep-white text-sm font-semibold shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>Publish All Verified Results</span>
          {verifiedCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-white/15 text-[11px] font-mono-code leading-none">
              {verifiedCount}
            </span>
          )}
        </button>
      </div>

      {/* SECTION 1 — CLEAN EXAM CONTROL TABLE CARD */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/90 bg-slate-50/50 dark:bg-slate-900/40">
                <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Exam Title
                </th>
                <th className="py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Target Classes
                </th>
                <th className="py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Date Window
                </th>
                <th className="py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Marks Entry
                </th>
                <th className="py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Result Status
                </th>
                <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
                  Control
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {exams.map((exam) => {
                const isManaged = managedExamId === exam.id;
                return (
                  <tr
                    key={exam.id}
                    className={`transition-colors ${
                      isManaged
                        ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.07]'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-4 px-6">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {exam.title}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-300">
                      {exam.targetClasses}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-500 dark:text-slate-400">
                      {exam.dateWindow}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                      {exam.marksEntry}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_PILL_STYLES[exam.status]}`}
                      >
                        {exam.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleManageExam(exam)}
                        className="text-sm font-semibold text-[#4857a8] hover:text-[#36438a] dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2 — CLASS PERFORMANCE CIRCULAR GRAPHS & SUBJECT BAR CHART */}
      <div
        ref={analyticsRef}
        className={`space-y-5 rounded-2xl transition-all ${
          managedExam
            ? 'ring-1 ring-[#4857a8]/25 dark:ring-indigo-400/25 p-4 sm:p-5 bg-white/60 dark:bg-[#111827]/60'
            : ''
        }`}
      >
        {/* Compact Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Class Performance Overview
            </h2>
            {managedExam && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300">
                Inspecting: {managedExam.title}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select a class ring to inspect grade distribution &amp; subject
            averages
          </span>
        </div>

        {/* 5 Compact Class Circular Progress Rings */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {CLASS_PERFORMANCE_ANALYTICS.map((cls, idx) => {
            const isSelected = selectedClassId === cls.id;
            const [startColor, endColor] = getRingGradientStops(
              cls.averageScore
            );
            const targetOffset =
              RING_CIRCUMFERENCE * (1 - cls.averageScore / 100);
            const gradId = `exam-class-ring-${cls.id}`;

            return (
              <motion.button
                key={cls.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  setSelectedClassId(cls.id);
                  setHoveredGrade(null);
                  setHoveredSubject(null);
                }}
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col items-center gap-3 ${
                  isSelected
                    ? 'bg-indigo-50/40 dark:bg-indigo-950/30 border-[#4857a8] dark:border-indigo-400 ring-2 ring-[#4857a8]/15 dark:ring-indigo-400/20 shadow-xs'
                    : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1.5">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    {cls.className}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-[#4857a8] text-white keep-white dark:bg-indigo-500/25 dark:text-indigo-200'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {cls.studentCount} std
                  </span>
                </div>

                {/* Compact SVG Circular Progress Ring */}
                <div className="relative w-[94px] h-[94px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 96 96"
                    className="w-full h-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={gradId}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor={startColor} />
                        <stop offset="100%" stopColor={endColor} />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="48"
                      cy="48"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="7.5"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    <motion.circle
                      cx="48"
                      cy="48"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={`url(#${gradId})`}
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                      animate={{ strokeDashoffset: targetOffset }}
                      transition={{
                        duration: 0.8,
                        delay: idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      transform="rotate(-90 48 48)"
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-none">
                      {cls.averageScore.toFixed(1)}%
                    </span>
                    <span className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                      Avg Score
                    </span>
                  </div>
                </div>

                <div className="w-full flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">
                    Pass{' '}
                    <strong className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {cls.passRate}%
                    </strong>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Attend{' '}
                    <strong className="font-semibold text-[#4857a8] dark:text-indigo-300">
                      {cls.attendanceAvg}%
                    </strong>
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* 2-Column Grade Distribution Donut & Subject Average Bar Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* LEFT CARD — GRADE DISTRIBUTION DONUT */}
          <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4857a8] dark:text-indigo-400">
                  <PieChart className="w-3.5 h-3.5" />
                  <span>Grade Distribution</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeAnalytics.className} — Cohort Breakdown
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300 shrink-0">
                {activeAnalytics.passRate}% Pass
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-5">
              {/* Multi-Segment SVG Donut */}
              <div className="sm:col-span-6 flex items-center justify-center">
                <div className="relative w-[192px] h-[192px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 192 192"
                    className="w-full h-full overflow-visible"
                    role="img"
                    aria-label={`Grade distribution donut for ${activeAnalytics.className}`}
                  >
                    <circle
                      cx="96"
                      cy="96"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="20"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    {donutSegments.map((seg, idx) => {
                      const isHovered = hoveredGrade === seg.grade;
                      const isDimmed = hoveredGrade !== null && !isHovered;

                      return (
                        <motion.circle
                          key={`${activeAnalytics.id}-${seg.grade}`}
                          cx="96"
                          cy="96"
                          r={DONUT_RADIUS}
                          fill="none"
                          stroke={seg.color}
                          strokeLinecap="butt"
                          strokeDasharray={`${seg.visibleArc} ${DONUT_CIRCUMFERENCE}`}
                          initial={{
                            strokeDashoffset: seg.visibleArc,
                            opacity: 0.75,
                          }}
                          animate={{
                            strokeDashoffset: 0,
                            strokeWidth: isHovered ? 24 : 20,
                            opacity: isDimmed ? 0.3 : 1,
                          }}
                          transition={{
                            strokeDashoffset: {
                              duration: 0.75,
                              delay: idx * 0.06,
                              ease: [0.22, 1, 0.36, 1],
                            },
                            strokeWidth: { duration: 0.18 },
                            opacity: { duration: 0.18 },
                          }}
                          transform={`rotate(${seg.startAngle} 96 96)`}
                          onMouseEnter={() => setHoveredGrade(seg.grade)}
                          onMouseLeave={() => setHoveredGrade(null)}
                          className="cursor-pointer"
                        />
                      );
                    })}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-5">
                    <AnimatePresence mode="wait">
                      {activeHoveredSegment ? (
                        <motion.div
                          key={`hover-${activeHoveredSegment.grade}`}
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.15 }}
                          className="flex flex-col items-center"
                        >
                          <span
                            className="text-[11px] font-bold uppercase tracking-wider"
                            style={{ color: activeHoveredSegment.color }}
                          >
                            Grade {activeHoveredSegment.grade}
                          </span>
                          <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
                            {activeHoveredSegment.count}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {activeHoveredSegment.pct}%
                          </span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`total-${activeAnalytics.id}`}
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.15 }}
                          className="flex flex-col items-center"
                        >
                          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Evaluated
                          </span>
                          <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
                            {activeAnalytics.studentCount}
                          </span>
                          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            {activeAnalytics.averageScore}% avg
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Clean Grade Legend */}
              <div className="sm:col-span-6 space-y-2">
                {donutSegments.map((seg) => {
                  const isHovered = hoveredGrade === seg.grade;
                  return (
                    <div
                      key={seg.grade}
                      onMouseEnter={() => setHoveredGrade(seg.grade)}
                      onMouseLeave={() => setHoveredGrade(null)}
                      className={`rounded-xl px-3 py-2.5 border transition-colors cursor-pointer ${
                        isHovered
                          ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-300 dark:border-slate-600'
                          : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {seg.grade}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {GRADE_META[seg.grade].label}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                          {seg.count}{' '}
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            ({seg.pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          key={`grade-bar-${activeAnalytics.id}-${seg.grade}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: seg.pct / 100 }}
                          transition={{
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                          }}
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

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  <strong className="text-slate-900 dark:text-slate-100">
                    {(
                      ((donutSegments[0].count + donutSegments[1].count) /
                        activeAnalytics.studentCount) *
                      100
                    ).toFixed(1)}
                    %
                  </strong>{' '}
                  in A / A+ bands
                </span>
              </span>
              <span>Top: {activeAnalytics.topStudent.name}</span>
            </div>
          </div>

          {/* RIGHT CARD — SUBJECT AVERAGE BAR GRAPH */}
          <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4857a8] dark:text-indigo-400">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Subject Benchmarks</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeAnalytics.className} — Subject Averages
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300 shrink-0">
                Mean {activeAnalytics.averageScore}%
              </span>
            </div>

            {/* Vertical Bar Chart */}
            <div className="pt-5 pb-1">
              <div className="flex gap-3">
                {/* Y-Axis */}
                <div className="flex flex-col justify-between h-[196px] text-right pr-1 shrink-0 select-none">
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
                <div className="relative flex-1 h-[196px]">
                  {[0, 25, 50, 75, 100].map((tick) => (
                    <div
                      key={tick}
                      style={{ bottom: `${tick}%` }}
                      className={`absolute inset-x-0 border-t pointer-events-none ${
                        tick === 0
                          ? 'border-slate-300 dark:border-slate-700'
                          : 'border-dashed border-slate-200/80 dark:border-slate-800'
                      }`}
                    />
                  ))}

                  {/* Class Average Line */}
                  <div
                    style={{ bottom: `${activeAnalytics.averageScore}%` }}
                    className="absolute inset-x-0 border-t border-dotted border-[#4857a8]/70 dark:border-indigo-400/70 z-10 pointer-events-none"
                  />

                  {/* Bars */}
                  <div
                    style={{
                      gridTemplateColumns: `repeat(${activeAnalytics.subjectAverages.length}, minmax(0, 1fr))`,
                    }}
                    className="relative z-20 h-full grid gap-2 sm:gap-3 items-end px-1"
                  >
                    {activeAnalytics.subjectAverages.map((sub, idx) => {
                      const isHighest =
                        sub.subject === subjectExtremes.highest.subject;
                      const isLowest =
                        sub.subject === subjectExtremes.lowest.subject;
                      const isHovered = hoveredSubject === sub.subject;

                      const barColor = isHighest
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : isLowest
                        ? 'bg-amber-500 dark:bg-amber-400'
                        : 'bg-[#4857a8] dark:bg-indigo-400';

                      return (
                        <div
                          key={`${activeAnalytics.id}-${sub.subject}`}
                          onMouseEnter={() => setHoveredSubject(sub.subject)}
                          onMouseLeave={() => setHoveredSubject(null)}
                          className="relative h-full flex flex-col justify-end items-center group cursor-pointer"
                        >
                          <AnimatePresence>
                            {isHovered && (
                              <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 4 }}
                                transition={{ duration: 0.14 }}
                                className="absolute -top-9 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#1c2237] text-white text-[11px] font-medium shadow-md pointer-events-none"
                              >
                                {sub.subject}: <strong>{sub.avg}%</strong>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <span className="text-[10.5px] font-mono-code font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            {sub.avg}%
                          </span>

                          <div className="w-full max-w-[38px] h-full flex items-end">
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: `${sub.avg}%` }}
                              transition={{
                                duration: 0.65,
                                delay: idx * 0.05,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`w-full rounded-t-lg transition-opacity ${barColor} ${
                                hoveredSubject && !isHovered
                                  ? 'opacity-45'
                                  : 'opacity-100'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* X-Axis Subject Labels */}
              <div className="flex gap-3 mt-2.5">
                <div className="w-[30px] shrink-0" />
                <div
                  style={{
                    gridTemplateColumns: `repeat(${activeAnalytics.subjectAverages.length}, minmax(0, 1fr))`,
                  }}
                  className="flex-1 grid gap-2 sm:gap-3 px-1 text-center"
                >
                  {activeAnalytics.subjectAverages.map((sub) => (
                    <span
                      key={`label-${sub.subject}`}
                      className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate"
                      title={sub.subject}
                    >
                      {sub.short}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Highest:{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {subjectExtremes.highest.short} ({subjectExtremes.highest.avg}
                  %)
                </strong>
              </span>
              <span>
                Needs Focus:{' '}
                <strong className="text-amber-600 dark:text-amber-400">
                  {subjectExtremes.lowest.short} ({subjectExtremes.lowest.avg}%)
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SLEEK DARK BOTTOM-RIGHT TOAST */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1e2438] text-white keep-white border border-slate-700/70 shadow-xl max-w-md"
          >
            <span className="w-5 h-5 rounded-md bg-[#4857a8] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white stroke-[2.75]" />
            </span>
            <span className="text-sm font-medium leading-snug">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminAcademicsAnalytics;
