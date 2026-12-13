import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileText,
  Megaphone,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  calculateLetterGrade,
  INITIAL_TEACHER_ANNOUNCEMENTS,
  INITIAL_TEACHER_ASSIGNMENTS,
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_SUBMISSIONS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  TEACHER_TREND_SERIES,
  TODAY_CLASS_SCHEDULE,
  type TeacherAnnouncementItem,
  type TeacherAssignmentRecord,
  type TeacherClassSection,
  type TeacherSubmissionItem,
  type TeacherTrendPoint,
} from '../../../data/teacherWorkspaceData';
import type { PortalTab } from '../../../types/portal';

export interface TeacherDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
  onQuickAttendance?: (classId?: string) => void;
  onQuickNewAssignment?: () => void;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CARD_SURFACE =
  'rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(14,44,98,0.04)] transition-colors dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none';

const CLASS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Assigned Classes' },
  { value: '10-A', label: 'Grade 10-A' },
  { value: '10-B', label: 'Grade 10-B' },
  { value: '9-A', label: 'Grade 9-A' },
  { value: '9-B', label: 'Grade 9-B' },
] as const;

const CHART_WIDTH = 680;
const CHART_HEIGHT = 278;
const CHART_PAD = { top: 20, right: 24, bottom: 38, left: 42 };
const PLOT_WIDTH = CHART_WIDTH - CHART_PAD.left - CHART_PAD.right;
const PLOT_HEIGHT = CHART_HEIGHT - CHART_PAD.top - CHART_PAD.bottom;
const Y_MIN = 65;
const Y_MAX = 100;
const Y_TICKS = [65, 70, 75, 80, 85, 90, 95, 100] as const;

const BASE_PENDING_SUBMISSIONS = 18;
const INITIAL_PENDING_IN_TABLE = INITIAL_TEACHER_SUBMISSIONS.filter(
  (s) => s.status === 'Pending'
).length;

interface ChartPoint {
  x: number;
  y: number;
}

function readStorage<T>(key: string, fallback: T, requireNonEmptyArray = false): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (parsed == null) return fallback;
    if (requireNonEmptyArray && (!Array.isArray(parsed) || parsed.length === 0)) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function buildSmoothBezierPath(points: ChartPoint[], minY: number, maxY: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));
  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return path;
}

function buildSmoothAreaPath(
  points: ChartPoint[],
  baselineY: number,
  minY: number,
  maxY: number
): string {
  if (points.length === 0) return '';
  const curve = buildSmoothBezierPath(points, minY, maxY);
  const first = points[0];
  const last = points[points.length - 1];
  return `${curve} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
}

function getAnnouncementTagStyle(tone: TeacherAnnouncementItem['tagTone']): string {
  switch (tone) {
    case 'admin':
      return 'bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25';
    case 'class':
      return 'bg-[#0066b3]/10 text-[#0066b3] ring-1 ring-[#0066b3]/20 dark:bg-[#0066b3]/20 dark:text-sky-300 dark:ring-sky-400/25';
    case 'faculty':
      return 'bg-[#00a98d]/12 text-[#00826c] ring-1 ring-[#00a98d]/25 dark:bg-[#00a98d]/20 dark:text-teal-300 dark:ring-teal-400/25';
    case 'all':
    default:
      return 'bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/25 dark:bg-[#fec907]/15 dark:text-[#fec907] dark:ring-[#fec907]/25';
  }
}

function getAvatarTint(initials: string): string {
  const palettes = [
    'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/25 dark:text-sky-300',
    'bg-[#00a98d]/12 text-[#00826c] dark:bg-[#00a98d]/25 dark:text-teal-300',
    'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-300',
    'bg-amber-500/15 text-amber-800 dark:bg-[#fec907]/20 dark:text-[#fec907]',
    'bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-sky-500/20 dark:text-sky-200',
  ];
  const code = (initials.charCodeAt(0) || 0) + (initials.charCodeAt(1) || 0);
  return palettes[code % palettes.length];
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
  onQuickAttendance,
  onQuickNewAssignment,
}) => {
  const chartGradientId = useId();

  // Persisted workspace datasets
  const [classes, setClasses] = useState<TeacherClassSection[]>(() =>
    readStorage<TeacherClassSection[]>(TEACHER_STORAGE_KEYS.classes, INITIAL_TEACHER_CLASSES, true)
  );
  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>(() =>
    readStorage<TeacherAssignmentRecord[]>(
      TEACHER_STORAGE_KEYS.assignments,
      INITIAL_TEACHER_ASSIGNMENTS,
      true
    )
  );
  const [submissions, setSubmissions] = useState<TeacherSubmissionItem[]>(() =>
    readStorage<TeacherSubmissionItem[]>(
      TEACHER_STORAGE_KEYS.submissions,
      INITIAL_TEACHER_SUBMISSIONS,
      true
    )
  );
  const [announcements, setAnnouncements] = useState<TeacherAnnouncementItem[]>(() =>
    readStorage<TeacherAnnouncementItem[]>(
      TEACHER_STORAGE_KEYS.announcements,
      INITIAL_TEACHER_ANNOUNCEMENTS
    )
  );

  // Trends chart state
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number | null>(null);

  // Grading modal state
  const [activeSubmission, setActiveSubmission] = useState<TeacherSubmissionItem | null>(null);
  const [gradeScoreInput, setGradeScoreInput] = useState<string>('');
  const [gradeFeedbackInput, setGradeFeedbackInput] = useState<string>('');
  const [gradeFormError, setGradeFormError] = useState<string | null>(null);
  const scoreInputRef = useRef<HTMLInputElement | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync persisted workspace state on tab focus / storage changes
  useEffect(() => {
    const syncFromStorage = () => {
      setClasses(
        readStorage<TeacherClassSection[]>(
          TEACHER_STORAGE_KEYS.classes,
          INITIAL_TEACHER_CLASSES,
          true
        )
      );
      setAssignments(
        readStorage<TeacherAssignmentRecord[]>(
          TEACHER_STORAGE_KEYS.assignments,
          INITIAL_TEACHER_ASSIGNMENTS,
          true
        )
      );
      setSubmissions(
        readStorage<TeacherSubmissionItem[]>(
          TEACHER_STORAGE_KEYS.submissions,
          INITIAL_TEACHER_SUBMISSIONS,
          true
        )
      );
      setAnnouncements(
        readStorage<TeacherAnnouncementItem[]>(
          TEACHER_STORAGE_KEYS.announcements,
          INITIAL_TEACHER_ANNOUNCEMENTS
        )
      );
    };

    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  // Keyboard Escape handler & autofocus for Grade Submission Modal
  useEffect(() => {
    if (!activeSubmission) return;

    const focusTimeout = window.setTimeout(() => {
      scoreInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveSubmission(null);
        setGradeFormError(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimeout);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeSubmission]);

  // Derived KPI metrics
  const totalStudents = useMemo(
    () => classes.reduce((sum, section) => sum + section.studentCount, 0),
    [classes]
  );

  const pendingSubmissionsCount = useMemo(() => {
    const currentPending = submissions.filter((item) => item.status === 'Pending').length;
    const delta = INITIAL_PENDING_IN_TABLE - currentPending;
    return Math.max(0, BASE_PENDING_SUBMISSIONS - delta);
  }, [submissions]);

  // Active trend series and SVG geometry
  const trendSeries: TeacherTrendPoint[] = useMemo(
    () => TEACHER_TREND_SERIES[selectedClassFilter] ?? TEACHER_TREND_SERIES.all,
    [selectedClassFilter]
  );

  const selectedClassLabel = useMemo(
    () =>
      CLASS_FILTER_OPTIONS.find((opt) => opt.value === selectedClassFilter)?.label ??
      'All Assigned Classes',
    [selectedClassFilter]
  );

  const chartGeometry = useMemo(() => {
    const total = trendSeries.length;
    const getX = (index: number) =>
      CHART_PAD.left + (total <= 1 ? PLOT_WIDTH / 2 : (index / (total - 1)) * PLOT_WIDTH);
    const getY = (value: number) => {
      const clamped = Math.max(Y_MIN, Math.min(Y_MAX, value));
      return CHART_PAD.top + ((Y_MAX - clamped) / (Y_MAX - Y_MIN)) * PLOT_HEIGHT;
    };

    const assessmentPoints: ChartPoint[] = trendSeries.map((pt, i) => ({
      x: getX(i),
      y: getY(pt.assessmentAvg),
    }));
    const attendancePoints: ChartPoint[] = trendSeries.map((pt, i) => ({
      x: getX(i),
      y: getY(pt.attendanceRate),
    }));

    const baselineY = CHART_PAD.top + PLOT_HEIGHT;
    const minY = CHART_PAD.top;
    const maxY = baselineY;

    return {
      assessmentPoints,
      attendancePoints,
      assessmentPath: buildSmoothBezierPath(assessmentPoints, minY, maxY),
      assessmentAreaPath: buildSmoothAreaPath(assessmentPoints, baselineY, minY, maxY),
      attendancePath: buildSmoothBezierPath(attendancePoints, minY, maxY),
      baselineY,
      getY,
    };
  }, [trendSeries]);

  const recentAnnouncements = useMemo(() => announcements.slice(0, 3), [announcements]);

  const handleOpenGradeModal = (submission: TeacherSubmissionItem) => {
    setActiveSubmission(submission);
    setGradeScoreInput(submission.score !== undefined ? String(submission.score) : '');
    setGradeFeedbackInput(submission.feedback ?? '');
    setGradeFormError(null);
  };

  const handleCloseGradeModal = () => {
    setActiveSubmission(null);
    setGradeFormError(null);
  };

  const handleSaveGrade = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeSubmission) return;

    const trimmedScore = gradeScoreInput.trim();
    if (trimmedScore === '') {
      setGradeFormError(`Please enter a numeric score between 0 and ${activeSubmission.maxMarks}.`);
      return;
    }

    const parsedScore = Number(trimmedScore);
    if (
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > activeSubmission.maxMarks
    ) {
      setGradeFormError(`Score must be a valid number from 0 to ${activeSubmission.maxMarks}.`);
      return;
    }

    const roundedScore = Math.round(parsedScore);
    const trimmedFeedback = gradeFeedbackInput.trim();

    const updatedSubmissions: TeacherSubmissionItem[] = submissions.map((item) =>
      item.id === activeSubmission.id
        ? {
            ...item,
            status: 'Graded',
            score: roundedScore,
            feedback:
              trimmedFeedback ||
              'Submission reviewed and scored in Faculty Workspace.',
          }
        : item
    );

    setSubmissions(updatedSubmissions);
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.submissions,
        JSON.stringify(updatedSubmissions)
      );
    } catch {
      // Ignore storage quota errors gracefully
    }

    const actionWord = activeSubmission.status === 'Graded' ? 'Updated' : 'Published';
    showToast(
      `${actionWord} grade (${roundedScore}/${activeSubmission.maxMarks}) for ${activeSubmission.studentName}.`
    );
    setActiveSubmission(null);
    setGradeFormError(null);
  };

  const parsedModalScore = useMemo(() => {
    if (gradeScoreInput.trim() === '') return null;
    const num = Number(gradeScoreInput);
    if (Number.isNaN(num) || num < 0 || num > (activeSubmission?.maxMarks ?? 100)) {
      return null;
    }
    return Math.round(num);
  }, [gradeScoreInput, activeSubmission]);

  const handleMarkAttendanceClick = (classId?: string) => {
    if (onQuickAttendance) {
      onQuickAttendance(classId);
    } else {
      onNavigate('teacher-attendance');
    }
  };

  const handleNewAssignmentClick = () => {
    if (onQuickNewAssignment) {
      onQuickNewAssignment();
    } else {
      onNavigate('teacher-assignments');
    }
  };

  const hoveredPointData =
    hoveredWeekIdx !== null && trendSeries[hoveredWeekIdx]
      ? {
          point: trendSeries[hoveredWeekIdx],
          assessmentPt: chartGeometry.assessmentPoints[hoveredWeekIdx],
          attendancePt: chartGeometry.attendancePoints[hoveredWeekIdx],
          index: hoveredWeekIdx,
        }
      : null;

  return (
    <div className="space-y-6">
      {/* 1. Top Welcome Banner Row */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_SMOOTH }}
        className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0e2c62] sm:text-[28px] dark:text-slate-50">
            Welcome back, {TEACHER_IDENTITY.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {TEACHER_IDENTITY.todayDateLabel} &bull; Here is your teaching overview and daily
            schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onOpenAssistant}
            title="Open Campus AI Assistant"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#00a98d]/30 bg-[#00a98d]/8 px-3.5 py-2.5 text-sm font-semibold text-[#00826c] transition-colors hover:border-[#00a98d]/50 hover:bg-[#00a98d]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-[#00a98d]/35 dark:bg-[#00a98d]/15 dark:text-teal-300 dark:hover:bg-[#00a98d]/25"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Campus AI</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => handleMarkAttendanceClick()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:border-[#0066b3]/50 hover:bg-slate-50 hover:text-[#0066b3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100 dark:hover:border-sky-500/50 dark:hover:bg-slate-900 dark:hover:text-sky-300"
          >
            <ClipboardCheck className="h-4 w-4 text-[#0066b3] dark:text-sky-400" />
            Mark Attendance
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleNewAssignmentClick}
            className="keep-white inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0e2c62] to-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#0b234f] hover:to-[#005799] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050b18]"
          >
            <Plus className="h-4 w-4" />
            New Assignment
          </motion.button>
        </div>
      </motion.section>

      {/* 2. 4 KPI Stat Cards */}
      <section
        aria-label="Teacher Overview Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Card 1: Assigned Classes */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.04, ease: EASE_SMOOTH }}
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('teacher-classes')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-[#0066b3]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] dark:hover:border-sky-500/50`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Assigned Classes
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {classes.length}
                </span>
                <span className="rounded-full bg-[#0066b3]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300">
                  3 Subjects
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] transition-transform duration-200 group-hover:scale-105 dark:bg-[#0066b3]/20 dark:text-sky-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Grade 9-A, 9-B, 10-A &amp; 10-B
          </p>
        </motion.button>

        {/* Card 2: Total Students */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08, ease: EASE_SMOOTH }}
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('teacher-students')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-[#00a98d]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:hover:border-teal-500/50`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Total Students
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {totalStudents}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  Active
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] transition-transform duration-200 group-hover:scale-105 dark:bg-[#00a98d]/20 dark:text-teal-300">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Enrolled across your sections
          </p>
        </motion.button>

        {/* Card 3: Today's Attendance Rate */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.12, ease: EASE_SMOOTH }}
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('teacher-attendance')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-emerald-500/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:border-emerald-500/50`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Today&apos;s Attendance Rate
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  94.3%
                </span>
                <span className="font-mono-code rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  +1.8% vs avg
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 transition-transform duration-200 group-hover:scale-105 dark:bg-emerald-500/20 dark:text-emerald-300">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
              134
            </span>{' '}
            Present &bull;{' '}
            <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
              8
            </span>{' '}
            Absent/Late
          </p>
        </motion.button>

        {/* Card 4: Pending Submissions (Live Decrement) */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.16, ease: EASE_SMOOTH }}
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('teacher-assignments')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-amber-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:hover:border-[#fec907]/50`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Pending Submissions
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={pendingSubmissionsCount}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
                  >
                    {pendingSubmissionsCount}
                  </motion.span>
                </AnimatePresence>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    pendingSubmissionsCount === 0
                      ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                  }`}
                >
                  {pendingSubmissionsCount === 0 ? 'All Graded' : 'Needs Grading'}
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 transition-transform duration-200 group-hover:scale-105 dark:bg-[#fec907]/15 dark:text-[#fec907]">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Across {assignments.length} active assignment{assignments.length === 1 ? '' : 's'}
          </p>
        </motion.button>
      </section>

      {/* 3. Middle 12-Column Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left (xl:col-span-8): Student Performance & Attendance Trends */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.14, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 xl:col-span-8`}
        >
          {/* Card Header + Class Filter Dropdown */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Student Performance &amp; Attendance Trends
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                Average assessment score (%) vs. weekly attendance rate (%)
              </p>
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[196px]">
              <label htmlFor="teacher-trend-class-filter" className="sr-only">
                Filter trends by assigned class
              </label>
              <select
                id="teacher-trend-class-filter"
                value={selectedClassFilter}
                onChange={(e) => {
                  setSelectedClassFilter(e.target.value);
                  setHoveredWeekIdx(null);
                }}
                className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pr-9 pl-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3]/50 focus:border-[#0066b3] focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-sky-500/50 dark:focus:border-sky-400 dark:focus:bg-slate-900"
              >
                {CLASS_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          {/* Chart Legend Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-code rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800/90 dark:text-slate-300">
                {selectedClassLabel}
              </span>
              <span className="hidden sm:inline">6-week rolling window</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0066b3] ring-2 ring-[#0066b3]/20 dark:bg-sky-400 dark:ring-sky-400/25" />
                Avg. Assessment Score
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00a98d] ring-2 ring-[#00a98d]/20 dark:bg-teal-400 dark:ring-teal-400/25" />
                Attendance Rate (%)
              </span>
            </div>
          </div>

          {/* Responsive Smooth Bezier Dual-Line SVG Chart */}
          <div
            className="relative mt-4 flex-1 select-none"
            onMouseLeave={() => setHoveredWeekIdx(null)}
          >
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              role="img"
              aria-label={`Performance and attendance trends chart for ${selectedClassLabel}`}
              className="h-auto w-full overflow-visible"
            >
              <defs>
                <linearGradient id={chartGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0066b3" stopOpacity="0.22" />
                  <stop offset="75%" stopColor="#0066b3" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#0066b3" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y-Axis Labels */}
              {Y_TICKS.map((tick) => {
                const y = chartGeometry.getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={CHART_PAD.left}
                      y1={y}
                      x2={CHART_WIDTH - CHART_PAD.right}
                      y2={y}
                      className="stroke-slate-200/85 dark:stroke-slate-800/90"
                      strokeWidth="1"
                      strokeDasharray={tick === Y_MIN ? undefined : '3 3'}
                    />
                    <text
                      x={CHART_PAD.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="font-mono-code fill-slate-400 text-[11px] dark:fill-slate-500"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Labels */}
              {trendSeries.map((point, index) => {
                const x = chartGeometry.assessmentPoints[index]?.x ?? CHART_PAD.left;
                const isActive = hoveredWeekIdx === index;
                return (
                  <text
                    key={point.week}
                    x={x}
                    y={CHART_HEIGHT - 12}
                    textAnchor="middle"
                    className={`font-mono-code text-[11px] transition-colors ${
                      isActive
                        ? 'fill-[#0e2c62] font-bold dark:fill-sky-300'
                        : 'fill-slate-400 dark:fill-slate-500'
                    }`}
                  >
                    {point.week}
                  </text>
                );
              })}

              {/* Active Vertical Hover Guide Line */}
              {hoveredPointData && (
                <line
                  x1={hoveredPointData.assessmentPt.x}
                  y1={CHART_PAD.top}
                  x2={hoveredPointData.assessmentPt.x}
                  y2={chartGeometry.baselineY}
                  className="stroke-[#0066b3]/35 dark:stroke-sky-400/35"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
              )}

              {/* Subtle Vertical Area Gradient Under Avg. Assessment Score */}
              <motion.path
                key={`area-${selectedClassFilter}`}
                d={chartGeometry.assessmentAreaPath}
                fill={`url(#${chartGradientId})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              />

              {/* Smooth Dashed Curve: Attendance Rate (%) */}
              <motion.path
                key={`attendance-${selectedClassFilter}`}
                d={chartGeometry.attendancePath}
                fill="none"
                stroke="#00a98d"
                strokeWidth="2.5"
                strokeDasharray="6 5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0.15, opacity: 0.35 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              />

              {/* Smooth Solid Curve: Avg. Assessment Score */}
              <motion.path
                key={`assessment-${selectedClassFilter}`}
                d={chartGeometry.assessmentPath}
                fill="none"
                stroke="#0066b3"
                strokeWidth="2.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0.15, opacity: 0.35 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              />

              {/* Interactive Data Points & Wide Hover Columns */}
              {trendSeries.map((pt, index) => {
                const aPt = chartGeometry.assessmentPoints[index];
                const attPt = chartGeometry.attendancePoints[index];
                const isActive = hoveredWeekIdx === index;
                const colWidth = PLOT_WIDTH / Math.max(1, trendSeries.length - 1);
                const hitX = Math.max(CHART_PAD.left - 16, aPt.x - colWidth / 2);

                return (
                  <g
                    key={pt.week}
                    tabIndex={0}
                    role="button"
                    aria-label={`${pt.week}: Average Assessment Score ${pt.assessmentAvg}%, Attendance Rate ${pt.attendanceRate}%`}
                    onMouseEnter={() => setHoveredWeekIdx(index)}
                    onFocus={() => setHoveredWeekIdx(index)}
                    onBlur={() => setHoveredWeekIdx(null)}
                    onClick={() =>
                      setHoveredWeekIdx((prev) => (prev === index ? null : index))
                    }
                    className="cursor-pointer focus:outline-none"
                  >
                    {/* Transparent interactive hit strip */}
                    <rect
                      x={hitX}
                      y={CHART_PAD.top - 6}
                      width={colWidth}
                      height={PLOT_HEIGHT + 24}
                      fill="transparent"
                    />

                    {/* Attendance Point Halo + Circle */}
                    {isActive && (
                      <circle cx={attPt.x} cy={attPt.y} r="10.5" fill="#00a98d" opacity="0.18" />
                    )}
                    <circle
                      cx={attPt.x}
                      cy={attPt.y}
                      r={isActive ? '5.5' : '4'}
                      className="fill-white dark:fill-[#0b1528]"
                      stroke="#00a98d"
                      strokeWidth={isActive ? '2.75' : '2.25'}
                    />

                    {/* Assessment Point Halo + Circle */}
                    {isActive && (
                      <circle cx={aPt.x} cy={aPt.y} r="10.5" fill="#0066b3" opacity="0.18" />
                    )}
                    <circle
                      cx={aPt.x}
                      cy={aPt.y}
                      r={isActive ? '5.5' : '4.25'}
                      className="fill-white dark:fill-[#0b1528]"
                      stroke="#0066b3"
                      strokeWidth={isActive ? '2.75' : '2.25'}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Interactive Tooltip */}
            <AnimatePresence>
              {hoveredPointData && (
                <motion.div
                  key={`tooltip-anchor-${hoveredPointData.point.week}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  style={{
                    left: `${(hoveredPointData.assessmentPt.x / CHART_WIDTH) * 100}%`,
                    top: `${Math.min(
                      66,
                      Math.max(
                        12,
                        (((hoveredPointData.assessmentPt.y + hoveredPointData.attendancePt.y) / 2) /
                          CHART_HEIGHT) *
                          100
                      )
                    )}%`,
                    transform:
                      hoveredPointData.index >= Math.ceil(trendSeries.length / 2)
                        ? 'translate(calc(-100% - 14px), -50%)'
                        : 'translate(14px, -50%)',
                  }}
                  className="pointer-events-none absolute z-20"
                >
                  <motion.div
                    initial={{ y: 6, scale: 0.97 }}
                    animate={{ y: 0, scale: 1 }}
                    exit={{ y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    className="min-w-[188px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-[#0e1c36]/95"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                      <span className="font-mono-code text-xs font-bold text-[#0e2c62] dark:text-slate-100">
                        {hoveredPointData.point.week}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
                        {selectedClassFilter === 'all'
                          ? 'All Classes'
                          : `Grade ${selectedClassFilter}`}
                      </span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-[#0066b3]" />
                          Assessment Avg
                        </span>
                        <span className="font-mono-code font-bold text-slate-900 dark:text-white">
                          {hoveredPointData.point.assessmentAvg}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-[#00a98d]" />
                          Attendance Rate
                        </span>
                        <span className="font-mono-code font-bold text-slate-900 dark:text-white">
                          {hoveredPointData.point.attendanceRate}%
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Right (xl:col-span-4): Today's Class Schedule */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.18, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 xl:col-span-4`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Today&apos;s Class Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {TODAY_CLASS_SCHEDULE.length} periods assigned today
              </p>
            </div>
            <span className="font-mono-code rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
              Sun
            </span>
          </div>

          <div className="mt-4 flex flex-1 flex-col gap-3">
            {TODAY_CLASS_SCHEDULE.map((period) => {
              const isLive = period.status === 'Live Now';
              const isCompleted = period.status === 'Completed';

              return (
                <div
                  key={period.id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    isLive
                      ? 'border-[#0066b3]/40 bg-[#0066b3]/[0.05] ring-1 ring-[#0066b3]/15 dark:border-sky-500/40 dark:bg-[#0066b3]/15 dark:ring-sky-500/20'
                      : isCompleted
                      ? 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/45'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/25 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-code inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                        isLive
                          ? 'text-[#0066b3] dark:text-sky-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {period.timeRange}
                    </span>

                    {isLive ? (
                      <span className="keep-white inline-flex items-center gap-1.5 rounded-full bg-[#0066b3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                        </span>
                        Live Now
                      </span>
                    ) : isCompleted ? (
                      <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Completed
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Upcoming
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {period.classTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {period.topicAndRoom}
                  </p>

                  {isLive && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#0066b3]/15 pt-2.5 dark:border-sky-500/20">
                      <span className="font-mono-code inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                        {period.attendanceSummary ?? '34 / 36 Present'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMarkAttendanceClick(period.classId)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0066b3] transition-colors hover:text-[#0e2c62] focus:outline-none focus-visible:underline dark:text-sky-400 dark:hover:text-sky-200"
                      >
                        Take Attendance
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* 4. Bottom 12-Column Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left (xl:col-span-8): Recent Submissions to Grade */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.2, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} overflow-hidden xl:col-span-8`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 sm:px-6 sm:py-5 dark:border-slate-800">
            <div className="space-y-0.5">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Recent Submissions to Grade
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                Quickly review and score student homework
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('teacher-assignments')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0066b3] transition-colors hover:text-[#0e2c62] focus:outline-none focus-visible:underline sm:text-sm dark:text-sky-400 dark:hover:text-sky-200"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-5 py-3 sm:px-6">Student</th>
                  <th className="px-4 py-3">Class &amp; Homework</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {submissions.map((item) => {
                  const isPending = item.status === 'Pending';

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                    >
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarTint(
                              item.initials
                            )}`}
                          >
                            {item.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {item.studentName}
                            </p>
                            <p className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                              {item.rollNo}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.homeworkTitle}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>{item.classSection}</span>
                          <span>&bull;</span>
                          <FileText className="h-3 w-3 shrink-0 text-slate-400" />
                          <span className="font-mono-code truncate text-[11px]">
                            {item.fileName}
                          </span>
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                          {item.submittedAgo}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#fec907]" />
                            Pending
                          </span>
                        ) : (
                          <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Graded ({item.score ?? 0}/{item.maxMarks})
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap sm:px-6">
                        {isPending ? (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleOpenGradeModal(item)}
                            className="keep-white inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#0e2c62] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0066b3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3]"
                          >
                            Grade
                          </motion.button>
                        ) : (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleOpenGradeModal(item)}
                            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3]/50 hover:text-[#0066b3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-sky-500/50 dark:hover:text-sky-300"
                          >
                            Edit
                          </motion.button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Right (xl:col-span-4): Announcements Preview Card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.24, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 xl:col-span-4`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4.5 w-4.5 text-[#00a98d]" />
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Announcements
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('teacher-announcements')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0066b3] transition-colors hover:text-[#0e2c62] focus:outline-none focus-visible:underline sm:text-sm dark:text-sky-400 dark:hover:text-sky-200"
            >
              + Post Notice
            </button>
          </div>

          <div className="mt-4 flex flex-1 flex-col gap-3">
            {recentAnnouncements.length > 0 ? (
              recentAnnouncements.map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => onNavigate('teacher-announcements')}
                  className="group w-full cursor-pointer rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-left transition-all hover:border-[#0066b3]/40 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] dark:border-slate-800 dark:bg-slate-900/45 dark:hover:border-sky-500/40 dark:hover:bg-slate-900/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${getAnnouncementTagStyle(
                        notice.tagTone
                      )}`}
                    >
                      {notice.tag.toUpperCase()}
                    </span>
                    <span className="font-mono-code shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                      {notice.timestamp}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-slate-900 transition-colors group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-sky-300">
                    {notice.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {notice.message}
                  </p>
                </button>
              ))
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <Megaphone className="mb-2 h-6 w-6 text-slate-400" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No announcements yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Post a notice to update your students and parents.
                </p>
              </div>
            )}
          </div>
        </motion.section>
      </div>

      {/* Interactive Grade Submission Modal */}
      <AnimatePresence>
        {activeSubmission && (
          <motion.div
            key="grade-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCloseGradeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              key="grade-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="grade-submission-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Top Accent Bar */}
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d]"
              />

              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div>
                  <h3
                    id="grade-submission-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
                  >
                    {activeSubmission.status === 'Graded'
                      ? 'Edit Published Grade'
                      : 'Grade Student Submission'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Review homework attachment and publish verified marks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseGradeModal}
                  aria-label="Close grading modal"
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Submission Context Strip */}
              <div className="border-b border-slate-200/80 bg-slate-50/75 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarTint(
                      activeSubmission.initials
                    )}`}
                  >
                    {activeSubmission.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {activeSubmission.studentName}
                      </p>
                      <span className="font-mono-code rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {activeSubmission.rollNo}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {activeSubmission.classSection}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                      {activeSubmission.homeworkTitle}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono-code inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <FileText className="h-3.5 w-3.5 text-[#0066b3] dark:text-sky-400" />
                    {activeSubmission.fileName}
                  </span>
                  <span className="font-mono-code text-[11px]">
                    Submitted {activeSubmission.submittedAgo}
                  </span>
                </div>
              </div>

              {/* Grading Form */}
              <form onSubmit={handleSaveGrade} noValidate className="space-y-4 p-6">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="teacher-grade-score"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Score (0–{activeSubmission.maxMarks})
                    </label>
                    {parsedModalScore !== null && (
                      <span className="font-mono-code rounded-md bg-[#00a98d]/12 px-2 py-0.5 text-[11px] font-bold text-[#00826c] dark:bg-[#00a98d]/20 dark:text-teal-300">
                        Grade{' '}
                        {calculateLetterGrade(
                          activeSubmission.maxMarks > 0
                            ? Math.round((parsedModalScore / activeSubmission.maxMarks) * 100)
                            : 0
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={scoreInputRef}
                      id="teacher-grade-score"
                      type="number"
                      min={0}
                      max={activeSubmission.maxMarks}
                      step={1}
                      value={gradeScoreInput}
                      onChange={(e) => {
                        setGradeScoreInput(e.target.value);
                        if (gradeFormError) setGradeFormError(null);
                      }}
                      placeholder={`Enter score out of ${activeSubmission.maxMarks}`}
                      className="font-mono-code w-full flex-1 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0066b3] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
                    />

                    {/* Quick score presets */}
                    <div className="flex items-center gap-1.5">
                      {[0.95, 0.9, 0.84, 0.76].map((ratio) => {
                        const preset = Math.round(activeSubmission.maxMarks * ratio);
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => {
                              setGradeScoreInput(String(preset));
                              if (gradeFormError) setGradeFormError(null);
                            }}
                            className="font-mono-code cursor-pointer rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0066b3]/50 hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-sky-500/50 dark:hover:text-sky-300"
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="teacher-grade-feedback"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Feedback Remarks
                  </label>
                  <textarea
                    id="teacher-grade-feedback"
                    rows={3}
                    value={gradeFeedbackInput}
                    onChange={(e) => setGradeFeedbackInput(e.target.value)}
                    placeholder="Add encouraging remarks, rubric notes, or next-step guidance for the student..."
                    className="w-full resize-none rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0066b3] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
                  />
                </div>

                <AnimatePresence>
                  {gradeFormError && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {gradeFormError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseGradeModal}
                    className="cursor-pointer rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    className="keep-white inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0e2c62] to-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#0b234f] hover:to-[#005799] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Save &amp; Publish Grade
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast Confirmation */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            className="fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-[#00a98d]/35 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xl dark:border-[#00a98d]/40 dark:bg-[#0e1c36] dark:text-slate-100"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00a98d]" />
            <span className="flex-1 text-xs sm:text-sm">{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherDashboard;
