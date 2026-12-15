import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  Flame,
  GraduationCap,
  MapPin,
  Paperclip,
  Upload,
  X,
} from 'lucide-react';
import type { PortalTab } from '../../../types/portal';
import {
  INITIAL_STUDENT_HOMEWORK,
  STUDENT_IDENTITY,
  STUDENT_MONTHLY_PROGRESS,
  STUDENT_STORAGE_KEYS,
  STUDENT_SUBJECT_PERFORMANCE,
  STUDENT_TODAY_PERIODS,
  readStudentStorage,
  writeStudentStorage,
  type StudentHomeworkItem,
  type StudentTodayPeriod,
} from '../../../data/studentWorkspaceData';

export interface StudentDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

type ChartMode = 'subjects' | 'monthly';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WEEKDAY_STREAK: { label: string; state: 'done' | 'today' | 'upcoming' }[] = [
  { label: 'M', state: 'done' },
  { label: 'T', state: 'done' },
  { label: 'W', state: 'done' },
  { label: 'T', state: 'done' },
  { label: 'F', state: 'done' },
  { label: 'S', state: 'today' },
  { label: 'S', state: 'upcoming' },
];

const CHART_WIDTH = 600;
const CHART_HEIGHT = 248;
const CHART_PAD = { top: 18, right: 20, bottom: 34, left: 42 };
const Y_MIN = 50;
const Y_MAX = 100;
const Y_TICKS = [50, 60, 70, 80, 90, 100];

function mapScoreToY(score: number): number {
  const plotHeight = CHART_HEIGHT - CHART_PAD.top - CHART_PAD.bottom;
  const clamped = Math.max(Y_MIN, Math.min(Y_MAX, score));
  const ratio = (clamped - Y_MIN) / (Y_MAX - Y_MIN);
  return CHART_PAD.top + plotHeight * (1 - ratio);
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function periodBadgeStyles(status: StudentTodayPeriod['status']): string {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'Live Period':
      return 'bg-[#3F5AA6]/12 text-[#3F5AA6] border-[#3F5AA6]/30 dark:bg-[#4857a8]/25 dark:text-indigo-200 dark:border-[#4857a8]/45';
    case 'Up Next':
      return 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'Upcoming':
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

function homeworkStatusStyles(status: StudentHomeworkItem['status']): string {
  switch (status) {
    case 'Graded':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'Submitted':
      return 'bg-[#3F5AA6]/10 text-[#3F5AA6] border-[#3F5AA6]/25 dark:bg-[#4857a8]/25 dark:text-indigo-200 dark:border-[#4857a8]/40';
    case 'Pending':
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
  }
}

export function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const [homework, setHomework] = useState<StudentHomeworkItem[]>(() =>
    readStudentStorage(STUDENT_STORAGE_KEYS.homework, INITIAL_STUDENT_HOMEWORK),
  );
  const [chartMode, setChartMode] = useState<ChartMode>('subjects');
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  // Inline Submit Homework Modal state
  const [activeHomework, setActiveHomework] = useState<StudentHomeworkItem | null>(
    null,
  );
  const [attachmentName, setAttachmentName] = useState('');
  const [submissionNote, setSubmissionNote] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Floating toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncHomework = () => {
      setHomework(
        readStudentStorage(STUDENT_STORAGE_KEYS.homework, INITIAL_STUDENT_HOMEWORK),
      );
    };

    const handleWorkspaceSync = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string }>).detail;
      if (!detail?.key || detail.key === STUDENT_STORAGE_KEYS.homework) {
        syncHomework();
      }
    };

    window.addEventListener('student-workspace-sync', handleWorkspaceSync);
    window.addEventListener('storage', syncHomework);
    return () => {
      window.removeEventListener('student-workspace-sync', handleWorkspaceSync);
      window.removeEventListener('storage', syncHomework);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  };

  const pendingHomework = useMemo(
    () => homework.filter((item) => item.status === 'Pending'),
    [homework],
  );
  const pendingCount = pendingHomework.length;

  const pendingSubtext = useMemo(() => {
    if (pendingCount === 0) return 'All assignments submitted';
    const names = Array.from(
      new Set(
        pendingHomework.map((item) =>
          item.subject === 'Mathematics' ? 'Math' : item.subject,
        ),
      ),
    );
    if (names.length === 1) return `${names[0]} assignment pending`;
    if (names.length === 2) return `${names[0]} & ${names[1]}`;
    return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
  }, [pendingCount, pendingHomework]);

  const previewHomework = useMemo(() => homework.slice(0, 4), [homework]);

  const openSubmitModal = (item: StudentHomeworkItem) => {
    setActiveHomework(item);
    setAttachmentName(item.attachmentName ?? '');
    setSubmissionNote(item.studentNote ?? '');
  };

  const closeSubmitModal = () => {
    setActiveHomework(null);
    setAttachmentName('');
    setSubmissionNote('');
  };

  const handleConfirmSubmission = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeHomework) return;

    const finalAttachment =
      attachmentName.trim() ||
      `${activeHomework.subject.replace(/\s+/g, '_')}_Submission.pdf`;

    const next = homework.map((item) =>
      item.id === activeHomework.id
        ? {
            ...item,
            status: 'Submitted' as const,
            gradeInfo: 'Submitted on time • Under review',
            attachmentName: finalAttachment,
            studentNote: submissionNote.trim() || undefined,
          }
        : item,
    );

    setHomework(next);
    writeStudentStorage(STUDENT_STORAGE_KEYS.homework, next);
    const submittedTitle = activeHomework.title;
    closeSubmitModal();
    showToast(`Submitted "${submittedTitle}" successfully.`);
  };

  // SVG Chart Geometry
  const plotWidth = CHART_WIDTH - CHART_PAD.left - CHART_PAD.right;
  const baselineY = mapScoreToY(Y_MIN);

  const subjectChartItems = useMemo(() => {
    const slotWidth = plotWidth / STUDENT_SUBJECT_PERFORMANCE.length;
    const barWidth = 18;
    const barGap = 6;
    return STUDENT_SUBJECT_PERFORMANCE.map((entry, idx) => {
      const centerX = CHART_PAD.left + slotWidth * (idx + 0.5);
      const myY = mapScoreToY(entry.myScore);
      const avgY = mapScoreToY(entry.classAvg);
      return {
        ...entry,
        centerX,
        slotX: CHART_PAD.left + slotWidth * idx,
        slotWidth,
        myX: centerX - barWidth - barGap / 2,
        avgX: centerX + barGap / 2,
        barWidth,
        myY,
        myHeight: Math.max(2, baselineY - myY),
        avgY,
        avgHeight: Math.max(2, baselineY - avgY),
      };
    });
  }, [baselineY, plotWidth]);

  const monthlyChartItems = useMemo(() => {
    const count = STUDENT_MONTHLY_PROGRESS.length;
    const step = count > 1 ? plotWidth / (count - 1) : plotWidth;
    const inset = 22;
    const usableWidth = plotWidth - inset * 2;
    const pointStep = count > 1 ? usableWidth / (count - 1) : 0;

    const points = STUDENT_MONTHLY_PROGRESS.map((entry, idx) => {
      const x = CHART_PAD.left + inset + pointStep * idx;
      return {
        ...entry,
        x,
        myY: mapScoreToY(entry.myScore),
        avgY: mapScoreToY(entry.classAvg),
        hitX: CHART_PAD.left + step * idx,
        hitWidth: step,
      };
    });

    const myLine = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.myY })));
    const avgLine = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.avgY })));
    const myArea =
      points.length > 0
        ? `${myLine} L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
        : '';

    return { points, myLine, avgLine, myArea };
  }, [baselineY, plotWidth]);

  const hoveredTooltip = useMemo(() => {
    if (hoveredChartIdx === null) return null;
    if (chartMode === 'subjects') {
      const item = subjectChartItems[hoveredChartIdx];
      if (!item) return null;
      return {
        title: item.label,
        myScore: item.myScore,
        classAvg: item.classAvg,
        leftPct: (item.centerX / CHART_WIDTH) * 100,
      };
    }
    const item = monthlyChartItems.points[hoveredChartIdx];
    if (!item) return null;
    return {
      title: `${item.month} 2026`,
      myScore: item.myScore,
      classAvg: item.classAvg,
      leftPct: (item.x / CHART_WIDTH) * 100,
    };
  }, [chartMode, hoveredChartIdx, monthlyChartItems.points, subjectChartItems]);

  return (
    <div className="space-y-6">
      {/* 1. Greeting & Quick Shortcuts */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-[26px]">
            Welcome back, {STUDENT_IDENTITY.name}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {STUDENT_IDENTITY.dateLabel} • {STUDENT_IDENTITY.gradeSection} (
            {STUDENT_IDENTITY.stream}) • {STUDENT_IDENTITY.rollNo}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('student-timetable')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#3F5AA6]/40 hover:bg-slate-50 hover:text-[#3F5AA6] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#4857a8] dark:hover:bg-slate-800 dark:hover:text-indigo-300"
          >
            <Calendar className="h-4 w-4" />
            <span>Full Schedule</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('student-homework')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3F5AA6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#344b8f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F5AA6] dark:bg-[#4857a8] dark:hover:bg-[#3F5AA6]"
          >
            <Upload className="h-4 w-4" />
            <span>Submit Homework</span>
          </button>
        </div>
      </motion.section>

      {/* 2. 4 Clickable KPI Summary Cards */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.04, ease: EASE_OUT }}
        aria-label="Academic summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* KPI 1: Overall Percentage */}
        <button
          type="button"
          onClick={() => onNavigate('student-exams')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#3F5AA6]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none dark:hover:border-[#4857a8]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#4857a8]/25 dark:text-indigo-300">
              <Award className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-[#3F5AA6]/20 bg-[#3F5AA6]/10 px-2.5 py-0.5 text-xs font-semibold text-[#3F5AA6] dark:border-[#4857a8]/40 dark:bg-[#4857a8]/20 dark:text-indigo-200">
              {STUDENT_IDENTITY.rank}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overall Percentage
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {STUDENT_IDENTITY.overallPct}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              GPA: {STUDENT_IDENTITY.gpa} • Grade {STUDENT_IDENTITY.grade}
            </p>
          </div>
        </button>

        {/* KPI 2: Attendance Rate */}
        <button
          type="button"
          onClick={() => onNavigate('student-attendance')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-400/60 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none dark:hover:border-emerald-500/50"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              Above 90% Target
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance Rate
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {STUDENT_IDENTITY.attendanceRate}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              115 Present • 5 Absent this term
            </p>
          </div>
        </button>

        {/* KPI 3: Pending Homework */}
        <button
          type="button"
          onClick={() => onNavigate('student-homework')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-amber-400/60 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none dark:hover:border-amber-500/50"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                pendingCount > 0
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              <ClipboardList className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                pendingCount > 0
                  ? 'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {pendingCount > 0 ? 'Action Needed' : 'All Done'}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Homework
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {pendingCount} Due Soon
            </p>
            <p className="mt-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {pendingSubtext}
            </p>
          </div>
        </button>

        {/* KPI 4: Upcoming Exams */}
        <button
          type="button"
          onClick={() => onNavigate('student-exams')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#3F5AA6]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none dark:hover:border-[#4857a8]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
              Mid-Term
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Upcoming Exams
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              In 5 Days
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Starts Dec 20 • Physics Paper I
            </p>
          </div>
        </button>
      </motion.section>

      {/* 3. Middle Row: Performance Chart (2 cols) + Today's Classes (1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Subject Performance vs. Class Average */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: EASE_OUT }}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none lg:col-span-2"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Subject Performance vs. Class Average
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {chartMode === 'subjects'
                  ? 'Term 2 subject-wise score comparison (50–100%)'
                  : '6-month cumulative average trajectory (Jul–Dec 2026)'}
              </p>
            </div>

            <select
              aria-label="Select performance chart view"
              value={chartMode}
              onChange={(e) => {
                setChartMode(e.target.value as ChartMode);
                setHoveredChartIdx(null);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition-colors hover:border-[#3F5AA6]/40 focus:border-[#3F5AA6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-[#4857a8]"
            >
              <option value="subjects">By Subject (Term 2)</option>
              <option value="monthly">Monthly Progress Trend</option>
            </select>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#3F5AA6] dark:bg-[#5b73d6]" />
              My Score (%)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" />
              Class Average (%)
            </span>
          </div>

          {/* Responsive SVG Chart Container */}
          <div
            className="relative mt-4 w-full"
            onMouseLeave={() => setHoveredChartIdx(null)}
          >
            {/* Floating Hover Tooltip */}
            {hoveredTooltip && (
              <div
                style={{
                  left: `${Math.min(82, Math.max(18, hoveredTooltip.leftPct))}%`,
                }}
                className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
              >
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {hoveredTooltip.title}
                </p>
                <div className="mt-1 space-y-0.5 tabular-nums">
                  <p className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#3F5AA6] dark:bg-[#5b73d6]" />
                      My Score
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {hoveredTooltip.myScore}%
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-4 text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-500" />
                      Class Avg
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {hoveredTooltip.classAvg}%
                    </span>
                  </p>
                </div>
              </div>
            )}

            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="h-64 w-full select-none overflow-visible"
              role="img"
              aria-label={
                chartMode === 'subjects'
                  ? 'Grouped bar chart comparing your subject scores against class average'
                  : 'Line chart showing monthly progress from July to December'
              }
            >
              <defs>
                <linearGradient id="studentMonthlyArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3F5AA6" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#3F5AA6" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Y-Axis Gridlines & Labels */}
              {Y_TICKS.map((tick) => {
                const y = mapScoreToY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={CHART_PAD.left}
                      x2={CHART_WIDTH - CHART_PAD.right}
                      y1={y}
                      y2={y}
                      strokeDasharray={tick === Y_MIN ? undefined : '4 4'}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={CHART_PAD.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[11px] font-medium dark:fill-slate-500"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {chartMode === 'subjects' ? (
                /* Grouped Vertical Bar Chart */
                subjectChartItems.map((item, idx) => {
                  const isHovered = hoveredChartIdx === idx;
                  return (
                    <g
                      key={item.label}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredChartIdx(idx)}
                    >
                      {/* Hover highlight column */}
                      <rect
                        x={item.slotX + 4}
                        y={CHART_PAD.top}
                        width={item.slotWidth - 8}
                        height={baselineY - CHART_PAD.top}
                        rx="8"
                        className={`transition-opacity duration-150 ${
                          isHovered
                            ? 'fill-[#3F5AA6]/[0.06] opacity-100 dark:fill-[#4857a8]/15'
                            : 'fill-transparent opacity-0'
                        }`}
                      />

                      {/* My Score Bar */}
                      <motion.rect
                        initial={{ height: 0, y: baselineY }}
                        animate={{ height: item.myHeight, y: item.myY }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.04,
                          ease: EASE_OUT,
                        }}
                        x={item.myX}
                        width={item.barWidth}
                        rx="5"
                        className="fill-[#3F5AA6] dark:fill-[#5b73d6]"
                      />

                      {/* Class Average Bar */}
                      <motion.rect
                        initial={{ height: 0, y: baselineY }}
                        animate={{ height: item.avgHeight, y: item.avgY }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.04 + 0.05,
                          ease: EASE_OUT,
                        }}
                        x={item.avgX}
                        width={item.barWidth}
                        rx="5"
                        className="fill-slate-300 dark:fill-slate-600"
                      />

                      {/* X-Axis Subject Label */}
                      <text
                        x={item.centerX}
                        y={CHART_HEIGHT - 10}
                        textAnchor="middle"
                        className={`text-[11px] font-semibold transition-colors ${
                          isHovered
                            ? 'fill-[#3F5AA6] dark:fill-indigo-300'
                            : 'fill-slate-500 dark:fill-slate-400'
                        }`}
                      >
                        {item.shortLabel}
                      </text>
                    </g>
                  );
                })
              ) : (
                /* Smooth Dual-Line Monthly Trend Chart */
                <g>
                  <path
                    d={monthlyChartItems.myArea}
                    fill="url(#studentMonthlyArea)"
                  />

                  {/* Class Average Line */}
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                    d={monthlyChartItems.avgLine}
                    fill="none"
                    strokeWidth="2.25"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                    className="stroke-slate-400 dark:stroke-slate-500"
                  />

                  {/* My Score Line */}
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0.5 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: EASE_OUT }}
                    d={monthlyChartItems.myLine}
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="stroke-[#3F5AA6] dark:stroke-[#5b73d6]"
                  />

                  {/* Hover guides & data dots */}
                  {monthlyChartItems.points.map((pt, idx) => {
                    const isHovered = hoveredChartIdx === idx;
                    return (
                      <g
                        key={pt.month}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredChartIdx(idx)}
                      >
                        {isHovered && (
                          <line
                            x1={pt.x}
                            x2={pt.x}
                            y1={CHART_PAD.top}
                            y2={baselineY}
                            strokeDasharray="3 3"
                            className="stroke-[#3F5AA6]/40 dark:stroke-indigo-400/40"
                            strokeWidth="1.5"
                          />
                        )}

                        {/* Invisible hover target */}
                        <rect
                          x={pt.x - 36}
                          y={CHART_PAD.top}
                          width={72}
                          height={baselineY - CHART_PAD.top + 24}
                          fill="transparent"
                        />

                        {/* Class Avg Dot */}
                        <circle
                          cx={pt.x}
                          cy={pt.avgY}
                          r={isHovered ? 5 : 3.5}
                          strokeWidth="2"
                          className="fill-slate-400 stroke-white transition-all dark:fill-slate-500 dark:stroke-[#0b1528]"
                        />

                        {/* My Score Dot */}
                        <circle
                          cx={pt.x}
                          cy={pt.myY}
                          r={isHovered ? 6 : 4.5}
                          strokeWidth="2.25"
                          className="fill-[#3F5AA6] stroke-white transition-all dark:fill-[#5b73d6] dark:stroke-[#0b1528]"
                        />

                        {/* Month Label */}
                        <text
                          x={pt.x}
                          y={CHART_HEIGHT - 10}
                          textAnchor="middle"
                          className={`text-[11px] font-semibold ${
                            isHovered
                              ? 'fill-[#3F5AA6] dark:fill-indigo-300'
                              : 'fill-slate-500 dark:fill-slate-400'
                          }`}
                        >
                          {pt.month}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>
          </div>
        </motion.section>

        {/* Today's Classes */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.1, ease: EASE_OUT }}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Today&apos;s Classes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tuesday • {STUDENT_TODAY_PERIODS.length} periods scheduled
              </p>
            </div>
            <span className="rounded-lg bg-[#3F5AA6]/10 px-2.5 py-1 text-xs font-bold text-[#3F5AA6] dark:bg-[#4857a8]/25 dark:text-indigo-200">
              Tue
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {STUDENT_TODAY_PERIODS.map((period) => {
              const isLive = period.status === 'Live Period';
              return (
                <div
                  key={period.id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    isLive
                      ? 'border-[#3F5AA6]/35 bg-[#3F5AA6]/[0.06] dark:border-[#4857a8]/55 dark:bg-[#3F5AA6]/15'
                      : 'border-slate-200/75 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {period.time}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${periodBadgeStyles(
                        period.status,
                      )}`}
                    >
                      {isLive && (
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3F5AA6] opacity-75 dark:bg-indigo-300" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3F5AA6] dark:bg-indigo-300" />
                        </span>
                      )}
                      {period.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {period.subject}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      • {period.topic}
                    </span>
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{period.teacher}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {period.room}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* 4. Bottom Row: Upcoming Homework Deadlines (2 cols) + Study Streak & Goals (1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upcoming Homework Deadlines */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.12, ease: EASE_OUT }}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Upcoming Homework Deadlines
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Submit pending work directly or review teacher remarks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('student-homework')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F5AA6] transition-colors hover:text-[#2f4584] dark:text-indigo-300 dark:hover:text-indigo-200"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Subject</th>
                  <th className="py-2.5 pr-4">Assignment Title</th>
                  <th className="py-2.5 pr-4">Due Date</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
                {previewHomework.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <td className="py-3.5 pr-4 align-middle">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {item.subject}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 align-middle">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      {item.attachmentName && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <Paperclip className="h-3 w-3" />
                          {item.attachmentName}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 align-middle text-xs font-medium text-slate-600 dark:text-slate-300">
                      {item.due}
                    </td>
                    <td className="py-3.5 pr-4 align-middle">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${homeworkStatusStyles(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right align-middle">
                      {item.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => openSubmitModal(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3F5AA6] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#344b8f] dark:bg-[#4857a8] dark:hover:bg-[#3F5AA6]"
                        >
                          <FileUp className="h-3.5 w-3.5" />
                          <span>Submit</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Done</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Study Streak & Goals */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.14, ease: EASE_OUT }}
          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Study Streak &amp; Goals
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                {STUDENT_IDENTITY.streakDays} Days
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              You have completed 5 consecutive weekday study sessions this week.
              Keep it going before Mid-Terms!
            </p>

            {/* 7 Weekday Pills */}
            <div className="mt-5 grid grid-cols-7 gap-2">
              {WEEKDAY_STREAK.map((day, idx) => (
                <div
                  key={`${day.label}-${idx}`}
                  className={`flex h-9 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                    day.state === 'done'
                      ? 'bg-[#3F5AA6] text-white shadow-2xs dark:bg-[#4857a8]'
                      : day.state === 'today'
                        ? 'border-2 border-[#3F5AA6] bg-[#3F5AA6]/5 text-[#3F5AA6] dark:border-indigo-400 dark:bg-indigo-400/10 dark:text-indigo-300'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800/80 dark:text-slate-500'
                  }`}
                >
                  {day.label}
                </div>
              ))}
            </div>

            {/* Mid-Term Syllabus Revision Progress */}
            <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Mid-Term Syllabus Revision
                </span>
                <span className="font-bold text-[#3F5AA6] tabular-nums dark:text-indigo-300">
                  {STUDENT_IDENTITY.syllabusRevisionPct}%
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${STUDENT_IDENTITY.syllabusRevisionPct}%` }}
                  transition={{ duration: 0.7, delay: 0.2, ease: EASE_OUT }}
                  className="h-full rounded-full bg-[#3F5AA6] dark:bg-[#5b73d6]"
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                5 of 6 core subjects revised • Chemistry Ch. 6 next
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('student-courses')}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3F5AA6]/25 bg-[#3F5AA6]/[0.06] px-4 py-2.5 text-xs font-bold text-[#3F5AA6] transition-colors hover:bg-[#3F5AA6] hover:text-white dark:border-[#4857a8]/45 dark:bg-[#4857a8]/15 dark:text-indigo-200 dark:hover:bg-[#4857a8] dark:hover:text-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>Open Study Notes &amp; Syllabus</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.section>
      </div>

      {/* Inline Submit Homework Modal */}
      <AnimatePresence>
        {activeHomework && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
            onClick={closeSubmitModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="submit-hw-modal-title"
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full bg-[#3F5AA6]/10 px-2.5 py-0.5 text-xs font-semibold text-[#3F5AA6] dark:bg-[#4857a8]/25 dark:text-indigo-200">
                    {activeHomework.subject}
                  </span>
                  <h3
                    id="submit-hw-modal-title"
                    className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50"
                  >
                    Submit Homework
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {activeHomework.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSubmitModal}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                <p>{activeHomework.instructions}</p>
                <p className="mt-1.5 font-semibold text-amber-700 dark:text-amber-300">
                  Due: {activeHomework.due}
                </p>
              </div>

              <form onSubmit={handleConfirmSubmission} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Attach Assignment File
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setAttachmentName(file.name);
                    }}
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/40">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Paperclip className="h-4 w-4 shrink-0 text-[#3F5AA6] dark:text-indigo-300" />
                      <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                        {attachmentName || 'No file selected (PDF, DOCX, PY, ZIP)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#3F5AA6]/50 hover:text-[#3F5AA6] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-400"
                    >
                      Choose File
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="student-submission-note"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Submission Note (Optional)
                  </label>
                  <textarea
                    id="student-submission-note"
                    rows={3}
                    value={submissionNote}
                    onChange={(e) => setSubmissionNote(e.target.value)}
                    placeholder="Add a brief note for your subject teacher..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#3F5AA6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#4857a8]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeSubmitModal}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F5AA6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#344b8f] dark:bg-[#4857a8] dark:hover:bg-[#3F5AA6]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Submit Assignment</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crisp Floating Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            role="status"
            aria-live="polite"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-xl dark:border-emerald-500/30 dark:bg-slate-900 dark:text-slate-100"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default StudentDashboard;
