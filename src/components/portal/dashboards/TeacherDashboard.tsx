import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  MessageSquare,
  Plus,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  INITIAL_SUBJECT_MASTERY,
  INITIAL_TEACHER_ASSIGNMENTS,
  INITIAL_TEACHER_FEE_RECORDS,
  INITIAL_TEACHER_MESSAGE_THREADS,
  INITIAL_TEACHER_SUBMISSIONS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  TODAY_CLASS_SCHEDULE,
  type TeacherAssignmentRecord,
  type TeacherFeeChallanRecord,
  type TeacherMessageThread,
  type TeacherSchedulePeriod,
  type TeacherSubjectMastery,
  type TeacherSubmissionItem,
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

const CHART_WIDTH = 620;
const CHART_HEIGHT = 264;
const CHART_PAD = { top: 20, right: 20, bottom: 52, left: 40 };
const PLOT_WIDTH = CHART_WIDTH - CHART_PAD.left - CHART_PAD.right;
const PLOT_HEIGHT = CHART_HEIGHT - CHART_PAD.top - CHART_PAD.bottom;
const Y_TICKS = [0, 25, 50, 75, 100] as const;

type HomeworkRowStatus = 'Pending' | 'Submitted' | 'Graded';

interface HomeworkTableRow {
  id: string;
  subjectClass: string;
  title: string;
  meta: string;
  dueDate: string;
  status: HomeworkRowStatus;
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

function getShortSubjectLabel(subject: string): string {
  const map: Record<string, string> = {
    'Computer Science': 'Comp. Sci',
    'Digital Logic & Circuits': 'Digital Logic',
    'Computing & STEM': 'STEM',
    'Robotics & Problem Solving': 'Robotics',
    'BISE Practical Lab': 'BISE Lab',
  };
  if (map[subject]) return map[subject];
  return subject.length > 13 ? `${subject.slice(0, 12)}…` : subject;
}

function getScheduleStatusBadge(status: TeacherSchedulePeriod['status']): {
  label: string;
  className: string;
  isLive: boolean;
} {
  switch (status) {
    case 'Completed':
      return {
        label: 'Completed',
        className:
          'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
        isLive: false,
      };
    case 'Live Now':
      return {
        label: 'Live Now',
        className:
          'bg-[#4857a8]/12 text-[#4857a8] ring-1 ring-[#4857a8]/25 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/30',
        isLive: true,
      };
    case 'Upcoming':
    default:
      return {
        label: 'Upcoming',
        className:
          'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
        isLive: false,
      };
  }
}

function getHomeworkStatusStyle(status: HomeworkRowStatus): string {
  switch (status) {
    case 'Graded':
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25';
    case 'Submitted':
      return 'bg-[#4857a8]/10 text-[#4857a8] ring-1 ring-[#4857a8]/20 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/25';
    case 'Pending':
    default:
      return 'bg-amber-50 text-amber-700 ring-1 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25';
  }
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
  onQuickAttendance,
  onQuickNewAssignment,
}) => {
  const [subjectMastery, setSubjectMastery] = useState<TeacherSubjectMastery[]>(() =>
    readStorage<TeacherSubjectMastery[]>(
      TEACHER_STORAGE_KEYS.subjectMastery,
      INITIAL_SUBJECT_MASTERY,
      true
    )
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
  const [feeRecords, setFeeRecords] = useState<TeacherFeeChallanRecord[]>(() =>
    readStorage<TeacherFeeChallanRecord[]>(
      TEACHER_STORAGE_KEYS.feeRecords,
      INITIAL_TEACHER_FEE_RECORDS,
      true
    )
  );
  const [messageThreads, setMessageThreads] = useState<TeacherMessageThread[]>(() =>
    readStorage<TeacherMessageThread[]>(
      TEACHER_STORAGE_KEYS.messages,
      INITIAL_TEACHER_MESSAGE_THREADS,
      true
    )
  );

  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  useEffect(() => {
    const syncFromStorage = () => {
      setSubjectMastery(
        readStorage<TeacherSubjectMastery[]>(
          TEACHER_STORAGE_KEYS.subjectMastery,
          INITIAL_SUBJECT_MASTERY,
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
      setFeeRecords(
        readStorage<TeacherFeeChallanRecord[]>(
          TEACHER_STORAGE_KEYS.feeRecords,
          INITIAL_TEACHER_FEE_RECORDS,
          true
        )
      );
      setMessageThreads(
        readStorage<TeacherMessageThread[]>(
          TEACHER_STORAGE_KEYS.messages,
          INITIAL_TEACHER_MESSAGE_THREADS,
          true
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

  // Derived KPI metrics
  const classAvgScore = useMemo(() => {
    if (subjectMastery.length === 0) return '91.2%';
    const total = subjectMastery.reduce((sum, item) => sum + item.avgScore, 0);
    return `${(total / subjectMastery.length).toFixed(1)}%`;
  }, [subjectMastery]);

  const pendingTasksCount = useMemo(
    () => submissions.filter((item) => item.status === 'Pending').length,
    [submissions]
  );

  const pendingChallansCount = useMemo(
    () => feeRecords.filter((item) => item.status !== 'Paid').length,
    [feeRecords]
  );

  const feePaidPctLabel = useMemo(() => {
    if (feeRecords.length === 0) return '84% Paid';
    if (pendingChallansCount === 0) return '100% Paid';
    const initialUnpaid = INITIAL_TEACHER_FEE_RECORDS.filter((r) => r.status !== 'Paid').length;
    if (pendingChallansCount === initialUnpaid) return '84% Paid';
    const paidRatio = Math.round(
      ((feeRecords.length - pendingChallansCount) / feeRecords.length) * 100
    );
    return `${Math.max(paidRatio, 84)}% Paid`;
  }, [feeRecords, pendingChallansCount]);

  // Unified Homework & Assignments table rows
  const homeworkRows = useMemo<HomeworkTableRow[]>(() => {
    const assignmentRows: HomeworkTableRow[] = assignments.slice(0, 3).map((asg, index) => {
      const matchingSubs = submissions.filter((sub) => sub.assignmentId === asg.id);
      const hasPending = matchingSubs.some((sub) => sub.status === 'Pending');
      const allGraded =
        matchingSubs.length > 0 && matchingSubs.every((sub) => sub.status === 'Graded');

      let status: HomeworkRowStatus = 'Submitted';
      if (allGraded) {
        status = 'Graded';
      } else if (hasPending && index === 0) {
        status = 'Pending';
      } else if (hasPending && asg.submittedCount < Math.round(asg.totalStudents * 0.8)) {
        status = 'Pending';
      } else {
        status = 'Submitted';
      }

      return {
        id: asg.id,
        subjectClass: asg.classBadge,
        title: asg.title,
        meta: `${asg.submittedCount}/${asg.totalStudents} submitted • Max ${asg.maxMarks} marks`,
        dueDate: asg.dueDate,
        status,
      };
    });

    const gradedSubmissionRows: HomeworkTableRow[] = submissions
      .filter((sub) => sub.status === 'Graded')
      .slice(0, 2)
      .map((sub) => ({
        id: sub.id,
        subjectClass: `${sub.classSection} • ${sub.studentName}`,
        title: sub.homeworkTitle,
        meta: sub.score !== undefined ? `Scored ${sub.score}/${sub.maxMarks}` : sub.fileName,
        dueDate: sub.submittedAgo,
        status: 'Graded',
      }));

    return [...assignmentRows, ...gradedSubmissionRows];
  }, [assignments, submissions]);

  // Grouped SVG bar chart geometry
  const barChartData = useMemo(() => {
    const count = Math.max(subjectMastery.length, 1);
    const groupWidth = PLOT_WIDTH / count;
    const barWidth = Math.min(26, Math.max(16, groupWidth * 0.24));
    const barGap = 6;
    const baselineY = CHART_PAD.top + PLOT_HEIGHT;

    const getY = (value: number) => {
      const clamped = Math.max(0, Math.min(100, value));
      return CHART_PAD.top + ((100 - clamped) / 100) * PLOT_HEIGHT;
    };

    const groups = subjectMastery.map((item, index) => {
      const centerX = CHART_PAD.left + groupWidth * index + groupWidth / 2;
      const classBarX = centerX - barWidth - barGap / 2;
      const benchBarX = centerX + barGap / 2;
      const classBarY = getY(item.avgScore);
      const benchBarY = getY(item.benchmarkAvg);

      return {
        item,
        index,
        centerX,
        groupLeft: CHART_PAD.left + groupWidth * index + 4,
        groupWidth: groupWidth - 8,
        classBarX,
        classBarY,
        classBarHeight: Math.max(2, baselineY - classBarY),
        benchBarX,
        benchBarY,
        benchBarHeight: Math.max(2, baselineY - benchBarY),
        barWidth,
        shortLabel: getShortSubjectLabel(item.subject),
      };
    });

    return { groups, baselineY, getY };
  }, [subjectMastery]);

  const hoveredGroup =
    hoveredBarIdx !== null && barChartData.groups[hoveredBarIdx]
      ? barChartData.groups[hoveredBarIdx]
      : null;

  const handleAttendanceAction = (classId?: string) => {
    if (onQuickAttendance) {
      onQuickAttendance(classId);
    } else {
      onNavigate('teacher-attendance');
    }
  };

  const handleNewAssignmentAction = () => {
    if (onQuickNewAssignment) {
      onQuickNewAssignment();
    } else {
      onNavigate('teacher-homework');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header Row */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
        className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px] dark:text-slate-50">
            {TEACHER_IDENTITY.name}&apos;s Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {TEACHER_IDENTITY.todayDateLabel} &bull; {TEACHER_IDENTITY.department} &bull;{' '}
            {TEACHER_IDENTITY.primaryRoom}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <button
            type="button"
            onClick={() => handleAttendanceAction()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_1px_2px_rgba(14,44,98,0.04)] transition-colors hover:border-[#4857a8]/40 hover:bg-slate-50 hover:text-[#4857a8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100 dark:hover:border-indigo-400/50 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
          >
            <ClipboardCheck className="h-4 w-4 text-[#4857a8] dark:text-indigo-400" />
            Attendance &amp; Leave
          </button>

          <button
            type="button"
            onClick={() => onNavigate('teacher-messages-ptm')}
            className="keep-white inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3c4a94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050b18]"
          >
            <MessageSquare className="h-4 w-4" />
            Message Parents
          </button>
        </div>
      </motion.section>

      {/* 2. 4 KPI Cards Row */}
      <section
        aria-label="Teacher Key Performance Indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* KPI 1: Overall Attendance */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.03, ease: EASE_SMOOTH }}
          onClick={() => handleAttendanceAction()}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-emerald-400/50 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:border-emerald-500/45`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Overall Attendance
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[28px] leading-none font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  96.4%
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                  Checked In Today
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-200 group-hover:scale-105 dark:bg-emerald-500/15 dark:text-emerald-300">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            4 Sections &bull; 142 Students
          </p>
        </motion.button>

        {/* KPI 2: Current Class Avg. Score */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.06, ease: EASE_SMOOTH }}
          onClick={() => onNavigate('teacher-academic-progress')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-[#4857a8]/45 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] dark:hover:border-indigo-500/45`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Current Class Avg. Score
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[28px] leading-none font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {classAvgScore}
                </span>
                <span className="rounded-full bg-[#4857a8]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#4857a8] ring-1 ring-[#4857a8]/20 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/25">
                  Grade A+
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] transition-transform duration-200 group-hover:scale-105 dark:bg-indigo-500/20 dark:text-indigo-300">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Top Cohort: Grade 10-A
          </p>
        </motion.button>

        {/* KPI 3: Pending Homework */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.09, ease: EASE_SMOOTH }}
          onClick={() => onNavigate('teacher-homework')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-amber-400/60 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:hover:border-amber-500/45`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Pending Homework
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[28px] leading-none font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {pendingTasksCount} {pendingTasksCount === 1 ? 'Task' : 'Tasks'}
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
                  Due This Week
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform duration-200 group-hover:scale-105 dark:bg-amber-500/15 dark:text-amber-300">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            CS &amp; STEM Sections
          </p>
        </motion.button>

        {/* KPI 4: Fees & Clearance */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12, ease: EASE_SMOOTH }}
          onClick={() => onNavigate('teacher-fees-assignments')}
          className={`${CARD_SURFACE} group flex w-full cursor-pointer flex-col justify-between p-5 text-left hover:border-[#00a98d]/50 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:hover:border-teal-500/45`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Fees &amp; Clearance
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[28px] leading-none font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {feePaidPctLabel}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                  Term 2 Active
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] transition-transform duration-200 group-hover:scale-105 dark:bg-[#00a98d]/20 dark:text-teal-300">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {pendingChallansCount} Pending {pendingChallansCount === 1 ? 'Challan' : 'Challans'}
          </p>
        </motion.button>
      </section>

      {/* 3. Middle Row: Subject Performance Bar Chart + Today's Timetable */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left (lg:col-span-2): Subject Performance vs. Campus Average */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 lg:col-span-2`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Subject Performance vs. Campus Average
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                Section averages benchmarked against Al Ghafoor Campus standards
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              Term 2 Evaluation
            </span>
          </div>

          {/* Chart Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#4857a8]" />
                Class Score (%)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#cbd5e1] dark:bg-slate-600" />
                Campus Average (%)
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('teacher-academic-progress')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#4857a8] transition-colors hover:text-[#35428a] dark:text-indigo-300 dark:hover:text-indigo-200"
            >
              Detailed Report
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Interactive Grouped SVG Bar Chart */}
          <div
            className="relative mt-4 flex-1 select-none"
            onMouseLeave={() => setHoveredBarIdx(null)}
          >
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              role="img"
              aria-label="Subject performance compared to campus average grouped bar chart"
              className="h-auto w-full overflow-visible"
            >
              {/* Horizontal Gridlines & Y-Axis Labels */}
              {Y_TICKS.map((tick) => {
                const y = barChartData.getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={CHART_PAD.left}
                      y1={y}
                      x2={CHART_WIDTH - CHART_PAD.right}
                      y2={y}
                      className="stroke-slate-200/80 dark:stroke-slate-800"
                      strokeWidth="1"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={CHART_PAD.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="font-mono-code fill-slate-400 text-[11px] dark:fill-slate-500"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars */}
              {barChartData.groups.map((group) => {
                const isHovered = hoveredBarIdx === group.index;
                return (
                  <g
                    key={group.item.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredBarIdx(group.index)}
                    onFocus={() => setHoveredBarIdx(group.index)}
                    onClick={() => onNavigate('teacher-academic-progress')}
                    tabIndex={0}
                    role="button"
                    aria-label={`${group.item.subject} (${group.item.classLabel}): Class score ${group.item.avgScore}%, Campus average ${group.item.benchmarkAvg}%`}
                  >
                    {/* Hover Backdrop */}
                    <rect
                      x={group.groupLeft}
                      y={CHART_PAD.top}
                      width={group.groupWidth}
                      height={PLOT_HEIGHT}
                      rx={10}
                      className={
                        isHovered
                          ? 'fill-[#4857a8]/[0.05] transition-opacity dark:fill-indigo-400/10'
                          : 'fill-transparent'
                      }
                    />

                    {/* Class Score Bar */}
                    <rect
                      x={group.classBarX}
                      y={group.classBarY}
                      width={group.barWidth}
                      height={group.classBarHeight}
                      rx={6}
                      fill={isHovered ? '#3b4999' : '#4857a8'}
                      className="transition-all duration-200"
                    />

                    {/* Campus Average Bar */}
                    <rect
                      x={group.benchBarX}
                      y={group.benchBarY}
                      width={group.barWidth}
                      height={group.benchBarHeight}
                      rx={6}
                      className={
                        isHovered
                          ? 'fill-slate-400 transition-all duration-200 dark:fill-slate-500'
                          : 'fill-[#cbd5e1] transition-all duration-200 dark:fill-slate-600'
                      }
                    />

                    {/* Value Label on Hover */}
                    {isHovered && (
                      <>
                        <text
                          x={group.classBarX + group.barWidth / 2}
                          y={group.classBarY - 6}
                          textAnchor="middle"
                          className="font-mono-code fill-[#4857a8] text-[10px] font-bold dark:fill-indigo-300"
                        >
                          {group.item.avgScore}%
                        </text>
                        <text
                          x={group.benchBarX + group.barWidth / 2}
                          y={group.benchBarY - 6}
                          textAnchor="middle"
                          className="font-mono-code fill-slate-500 text-[10px] font-semibold dark:fill-slate-400"
                        >
                          {group.item.benchmarkAvg}%
                        </text>
                      </>
                    )}

                    {/* X-Axis Subject & Section Label */}
                    <text
                      x={group.centerX}
                      y={barChartData.baselineY + 18}
                      textAnchor="middle"
                      className={`text-[11px] font-semibold transition-colors ${
                        isHovered
                          ? 'fill-[#4857a8] dark:fill-indigo-300'
                          : 'fill-slate-600 dark:fill-slate-300'
                      }`}
                    >
                      {group.shortLabel}
                    </text>
                    <text
                      x={group.centerX}
                      y={barChartData.baselineY + 34}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-medium dark:fill-slate-500"
                    >
                      {group.item.classLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Floating Interactive Tooltip */}
            {hoveredGroup && (
              <div
                style={{
                  left: `${Math.min(Math.max((hoveredGroup.centerX / CHART_WIDTH) * 100, 18), 82)}%`,
                }}
                className="pointer-events-none absolute top-1 z-20 w-56 -translate-x-1/2 rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-[#0f1d36]/95"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                    {hoveredGroup.item.subject}
                  </p>
                  <span className="rounded-md bg-[#4857a8]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                    {hoveredGroup.item.grade}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {hoveredGroup.item.classLabel} &bull; Syllabus {hoveredGroup.item.syllabusPct}%
                </p>
                <div className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-[11px] dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-[#4857a8]" />
                      Class Score
                    </span>
                    <span className="font-mono-code font-bold text-slate-900 dark:text-slate-100">
                      {hoveredGroup.item.avgScore}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-[#cbd5e1] dark:bg-slate-500" />
                      Campus Avg
                    </span>
                    <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
                      {hoveredGroup.item.benchmarkAvg}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <span>Variance</span>
                    <span>
                      +{hoveredGroup.item.avgScore - hoveredGroup.item.benchmarkAvg}% above campus
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.section>

        {/* Right (lg:col-span-1): Today's Timetable */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.17, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 lg:col-span-1`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Today&apos;s Timetable
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any period to mark attendance
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Clock className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {TODAY_CLASS_SCHEDULE.map((period) => {
              const badge = getScheduleStatusBadge(period.status);
              return (
                <button
                  key={period.id}
                  type="button"
                  onClick={() => handleAttendanceAction(period.classId)}
                  className={`group flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] ${
                    badge.isLive
                      ? 'border-[#4857a8]/35 bg-[#4857a8]/[0.04] hover:border-[#4857a8]/55 dark:border-indigo-500/40 dark:bg-indigo-500/10'
                      : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700 dark:hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {period.timeRange}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                    >
                      {badge.isLive && (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4857a8] dark:bg-indigo-300" />
                      )}
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 transition-colors group-hover:text-[#4857a8] dark:text-slate-100 dark:group-hover:text-indigo-300">
                    {period.classTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {period.topicAndRoom}
                  </p>

                  {period.attendanceSummary && (
                    <div className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4857a8] ring-1 ring-[#4857a8]/15 dark:bg-[#0b1528] dark:text-indigo-300 dark:ring-indigo-400/25">
                      <CalendarCheck2 className="h-3 w-3" />
                      {period.attendanceSummary}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* 4. Bottom Row: Upcoming Homework & Assignments + Parent Messages & Remarks */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left (lg:col-span-2): Upcoming Homework & Assignments */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.2, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col p-5 sm:p-6 lg:col-span-2`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                Upcoming Homework &amp; Assignments
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                Active section tasks and recently graded student deliverables
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNewAssignmentAction}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200/90 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8]/40 hover:bg-white hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:text-indigo-300"
              >
                <Plus className="h-3.5 w-3.5" />
                New Task
              </button>
              <button
                type="button"
                onClick={() => onNavigate('teacher-homework')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#4857a8] transition-colors hover:bg-[#4857a8]/8 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2.5 pr-4">Subject / Class</th>
                  <th className="px-3 py-2.5">Assignment</th>
                  <th className="px-3 py-2.5">Due Date</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
                {homeworkRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onNavigate('teacher-homework')}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-900/50"
                  >
                    <td className="py-3.5 pr-4 align-middle">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {row.subjectClass}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 align-middle">
                      <p className="font-semibold text-slate-900 transition-colors group-hover:text-[#4857a8] dark:text-slate-100 dark:group-hover:text-indigo-300">
                        {row.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {row.meta}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 align-middle">
                      <span className="font-mono-code text-xs font-medium text-slate-600 dark:text-slate-300">
                        {row.dueDate}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getHomeworkStatusStyle(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Right (lg:col-span-1): Parent Messages & Remarks */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.23, ease: EASE_SMOOTH }}
          className={`${CARD_SURFACE} flex flex-col justify-between p-5 sm:p-6 lg:col-span-1`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
                  Parent Messages &amp; Remarks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Guardian threads &amp; PTM coordination
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                  Positive
                </span>
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  title="Draft parent remark with Campus AI"
                  aria-label="Draft parent remark with Campus AI"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-[#00a98d] transition-colors hover:border-[#00a98d]/40 hover:bg-[#00a98d]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-teal-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {messageThreads.slice(0, 3).map((thread) => {
                const latestMsg = thread.messages[thread.messages.length - 1];
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => onNavigate('teacher-messages-ptm')}
                    className="group flex w-full cursor-pointer items-start gap-3 rounded-xl border border-slate-200/75 bg-slate-50/60 p-3 text-left transition-all hover:border-[#4857a8]/35 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] dark:border-slate-800 dark:bg-slate-900/45 dark:hover:border-indigo-500/40 dark:hover:bg-slate-900"
                  >
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4857a8]/12 text-xs font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                      {thread.parentInitials}
                      {thread.online && (
                        <span
                          aria-label="Online"
                          className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0b1528]"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-slate-900 transition-colors group-hover:text-[#4857a8] dark:text-slate-100 dark:group-hover:text-indigo-300">
                          {thread.parentName}
                        </p>
                        <span className="shrink-0 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          {latestMsg?.timestamp ?? ''}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {thread.studentName} &bull; {thread.classSection}
                      </p>
                      {latestMsg && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {latestMsg.sender === 'teacher' ? 'You: ' : ''}
                          {latestMsg.text}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('teacher-messages-ptm')}
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8]/40 hover:bg-[#4857a8]/6 hover:text-[#4857a8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
          >
            Reply or Manage PTM Slots
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.section>
      </div>
    </div>
  );
};
