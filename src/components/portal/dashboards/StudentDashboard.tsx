import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Pin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { AssignmentItem, PortalTab } from '../../../types/portal';
import {
  CAMPUS_NOTICES,
  INITIAL_ASSIGNMENTS,
  INITIAL_CHALLANS,
  ROLE_PROFILES,
  SUBJECT_RESULTS,
  WEEKLY_TIMETABLE,
} from '../../../data/campusData';

export interface StudentDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ATTENDANCE_RATE = 96.4;
const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function StudentDashboard({
  onNavigate,
  onOpenAssistant,
}: StudentDashboardProps) {
  const profile = ROLE_PROFILES.student;
  const [tasks, setTasks] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);

  const mondayClasses = useMemo(
    () => WEEKLY_TIMETABLE.filter((slot) => slot.day === 'Mon'),
    [],
  );

  const pendingTasks = useMemo(
    () => tasks.filter((task) => task.status === 'pending'),
    [tasks],
  );

  const completedCount = tasks.length - pendingTasks.length;

  const termTrend = useMemo(() => {
    const count = SUBJECT_RESULTS.length || 1;
    const avg = (key: 'term1' | 'term2' | 'finalScore') =>
      Number(
        (
          SUBJECT_RESULTS.reduce((sum, item) => sum + item[key], 0) / count
        ).toFixed(1),
      );

    const t1 = avg('term1');
    const t2 = avg('term2');
    const final = avg('finalScore');
    const delta = Number((final - t1).toFixed(1));
    const topSubject = [...SUBJECT_RESULTS].sort(
      (a, b) => b.finalScore - a.finalScore,
    )[0];

    return {
      points: [
        { label: 'Term 1', value: t1 },
        { label: 'Term 2', value: t2 },
        { label: 'Final', value: final },
      ],
      final,
      delta,
      topSubject,
    };
  }, []);

  const pinnedNotice = useMemo(
    () => CAMPUS_NOTICES.find((notice) => notice.pinned) ?? CAMPUS_NOTICES[0],
    [],
  );

  const dueChallan = useMemo(
    () =>
      INITIAL_CHALLANS.find((challan) => challan.status === 'due') ??
      INITIAL_CHALLANS[0],
    [],
  );

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id || task.status === 'graded') return task;
        return {
          ...task,
          status: task.status === 'pending' ? 'submitted' : 'pending',
        };
      }),
    );
  };

  const pendingSubjectsSummary = useMemo(() => {
    if (pendingTasks.length === 0) return 'All tasks submitted';
    const subjects = pendingTasks.map((t) =>
      t.subject === 'Computer Science' ? 'Comp Sci' : t.subject,
    );
    if (subjects.length <= 2) return subjects.join(' & ');
    return `${subjects[0]}, ${subjects[1]} +${subjects.length - 2}`;
  }, [pendingTasks]);

  const strokeOffset =
    RING_CIRCUMFERENCE - (ATTENDANCE_RATE / 100) * RING_CIRCUMFERENCE;

  // Map 3 term averages into clean SVG coordinates (viewBox 260 x 72)
  const sparkPoints = useMemo(() => {
    const xs = [24, 130, 236];
    const minVal = 85;
    const maxVal = 96;
    return termTrend.points.map((pt, index) => {
      const ratio = Math.min(
        1,
        Math.max(0, (pt.value - minVal) / (maxVal - minVal)),
      );
      const y = Number((58 - ratio * 42).toFixed(1));
      return { ...pt, x: xs[index], y };
    });
  }, [termTrend.points]);

  const sparkPath = sparkPoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  const sparkArea = `${sparkPath} L ${sparkPoints[sparkPoints.length - 1].x} 66 L ${sparkPoints[0].x} 66 Z`;

  return (
    <div className="space-y-6">
      {/* 1. Calm Welcome Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/25 bg-[#00a98d]/10 px-2.5 py-0.5 text-xs font-semibold text-[#008670] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#3ce0c4]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                Grade 10 · Science Computer
              </span>
              <span className="font-mono-code rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300">
                {profile.campusId}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-[28px]">
                Good morning, {profile.name}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                <span>Section Emerald</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>Al Ghafoor Campus 101-C</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>Monday, Winter Term</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="keep-white group inline-flex items-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#005596] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066b3] dark:bg-[#0066b3] dark:hover:bg-[#0b77c9]"
            >
              <Sparkles className="h-4 w-4 text-[#fec907] transition-transform duration-200 group-hover:scale-110" />
              <span>Ask Campus AI</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2. Four Crisp KPI Cards */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.05, ease: EASE_OUT }}
        aria-label="Key academic metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Attendance KPI */}
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#00a98d]/45 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#00a98d]/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00a98d]/10 text-[#00a98d]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {ATTENDANCE_RATE}%
            </p>
            <p className="mt-1 text-xs font-medium text-[#008670] dark:text-[#3ce0c4]">
              +2.1% this term · Checked in
            </p>
          </div>
        </button>

        {/* Cumulative Score KPI */}
        <button
          type="button"
          onClick={() => onNavigate('academics')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#0066b3]/45 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#0066b3]/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cumulative Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#58b0f7]">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
                {termTrend.final}%
              </p>
              <span className="rounded-md bg-[#0066b3]/10 px-1.5 py-0.5 text-xs font-semibold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#6ab8f7]">
                A+
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Rank #2 in Grade 10 Emerald
            </p>
          </div>
        </button>

        {/* Pending Tasks KPI (Reactive to checklist) */}
        <a
          href="#student-tasks"
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#00a98d]/45 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#00a98d]/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Tasks
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                pendingTasks.length === 0
                  ? 'bg-[#00a98d]/10 text-[#00a98d]'
                  : 'bg-[#fec907]/15 text-amber-600 dark:text-[#fec907]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {pendingTasks.length === 0
                ? 'All Done'
                : `${pendingTasks.length} Due`}
            </p>
            <p
              className={`mt-1 truncate text-xs font-medium ${
                pendingTasks.length === 0
                  ? 'text-[#008670] dark:text-[#3ce0c4]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {pendingSubjectsSummary}
            </p>
          </div>
        </a>

        {/* Current Fee KPI */}
        <button
          type="button"
          onClick={() => onNavigate('fees')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-colors hover:border-[#fec907]/60 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#fec907]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Fee
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fec907]/15 text-amber-600 dark:text-[#fec907]">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              PKR {dueChallan.totalAmount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-amber-700 dark:text-[#fec907]">
              Due 15 Dec · 1Link PSID Ready
            </p>
          </div>
        </button>
      </motion.section>

      {/* 3 & 4. Main 12-Column Responsive Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols) — Today's Schedule & Interactive Homework Checklist */}
        <div className="space-y-6 lg:col-span-7">
          {/* Today's Schedule */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.1, ease: EASE_OUT }}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Today&apos;s Schedule
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Monday · {mondayClasses.length} classes · Winter timings
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066b3] transition-colors hover:text-[#004f8a] dark:text-[#58b0f7] dark:hover:text-[#86c6fa]"
              >
                <span>Full timetable</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80">
              {mondayClasses.map((slot) => (
                <div
                  key={slot.id}
                  className={`flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                    slot.isLive
                      ? '-mx-3 rounded-xl bg-[#00a98d]/[0.06] px-3 py-3.5 dark:bg-[#00a98d]/[0.09]'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <div className="w-28 shrink-0">
                      <span className="font-mono-code inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        {slot.time}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {slot.subject}
                        </p>
                        {slot.isLive && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a98d]/15 px-2 py-0.5 text-[11px] font-semibold text-[#008670] dark:bg-[#00a98d]/20 dark:text-[#3ce0c4]">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00a98d] opacity-75" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                            </span>
                            Live
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {slot.teacher}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pl-31.5 text-xs font-medium text-slate-600 dark:text-slate-300 sm:pl-0">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                    <span>{slot.room}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Interactive Homework Checklist */}
          <motion.section
            id="student-tasks"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.14, ease: EASE_OUT }}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  My Tasks
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Check off pending work to mark it submitted
                </p>
              </div>
              <span className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300">
                {completedCount} / {tasks.length} done
              </span>
            </div>

            <div className="mt-5 space-y-2.5">
              {tasks.map((task) => {
                const isDone = task.status !== 'pending';
                const isGraded = task.status === 'graded';

                return (
                  <button
                    key={task.id}
                    type="button"
                    disabled={isGraded}
                    onClick={() => handleToggleTask(task.id)}
                    aria-pressed={isDone}
                    aria-label={`${isDone ? 'Completed' : 'Mark complete'}: ${task.title}`}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                      isDone
                        ? 'border-slate-100 bg-slate-50/70 dark:border-slate-800/70 dark:bg-slate-900/35'
                        : 'border-slate-200/80 bg-white hover:border-[#00a98d]/50 dark:border-slate-800 dark:bg-[#0d1930]/60 dark:hover:border-[#00a98d]/45'
                    } ${isGraded ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isDone
                          ? 'keep-white border-[#00a98d] bg-[#00a98d] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium leading-snug transition-colors ${
                          isDone
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {task.subject}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span>{task.dueDate}</span>
                      </div>
                    </div>

                    <div className="shrink-0 self-center">
                      {isGraded && task.score ? (
                        <span className="rounded-md bg-[#0066b3]/10 px-2 py-0.5 text-xs font-semibold text-[#0066b3] tabular-nums dark:bg-[#0066b3]/20 dark:text-[#6ab8f7]">
                          {task.score}
                        </span>
                      ) : isDone ? (
                        <span className="rounded-md bg-[#00a98d]/12 px-2 py-0.5 text-[11px] font-semibold text-[#008670] dark:bg-[#00a98d]/20 dark:text-[#3ce0c4]">
                          Submitted
                        </span>
                      ) : (
                        <span className="rounded-md bg-[#fec907]/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-[#fec907]">
                          Pending
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* RIGHT (5 cols) — Attendance Ring & Term Growth + Campus Pinned Notice */}
        <div className="space-y-6 lg:col-span-5">
          {/* Attendance Ring & Term Growth */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.12, ease: EASE_OUT }}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
          >
            {/* Attendance Ring Block */}
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Attendance &amp; Growth
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('attendance')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00a98d] transition-colors hover:text-[#008670] dark:text-[#3ce0c4] dark:hover:text-[#6ef0da]"
              >
                <span>Log</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg
                  className="-rotate-90"
                  width="96"
                  height="96"
                  viewBox="0 0 96 96"
                  role="img"
                  aria-label={`Attendance rate ${ATTENDANCE_RATE} percent`}
                >
                  <circle
                    cx="48"
                    cy="48"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#00a98d"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                    animate={{ strokeDashoffset: strokeOffset }}
                    transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
                    {ATTENDANCE_RATE}%
                  </span>
                </div>
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Consistent Presence
                </p>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Checked in at 07:58 AM today. Comfortably above the 85% BISE
                  eligibility mark.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#008670] dark:text-[#3ce0c4]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  +2.1% vs last term
                </span>
              </div>
            </div>

            {/* Subtle divider */}
            <div className="my-6 border-t border-slate-100 dark:border-slate-800/80" />

            {/* 3-Point Term Growth Summary */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Term Score Trajectory
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    6-subject average · +{termTrend.delta}% gain
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066b3] transition-colors hover:text-[#004f8a] dark:text-[#58b0f7] dark:hover:text-[#86c6fa]"
                >
                  <span>Results</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Minimalist 3-Point Trend Curve */}
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-3 dark:border-slate-800/80 dark:bg-slate-900/40">
                <svg
                  viewBox="0 0 260 72"
                  className="h-18 w-full overflow-visible"
                  role="img"
                  aria-label={`Term averages rising from ${termTrend.points[0].value}% in Term 1 to ${termTrend.points[2].value}% in Final`}
                >
                  <defs>
                    <linearGradient
                      id="studentTermArea"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#0066b3" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#0066b3" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={sparkArea} fill="url(#studentTermArea)" />
                  <path
                    d={sparkPath}
                    fill="none"
                    stroke="#0066b3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {sparkPoints.map((pt, index) => (
                    <g key={pt.label}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={index === 2 ? 4.5 : 3.5}
                        fill={index === 2 ? '#00a98d' : '#0066b3'}
                        strokeWidth="2"
                        className="stroke-white dark:stroke-[#0b1528]"
                      />
                    </g>
                  ))}
                </svg>

                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  {termTrend.points.map((pt, index) => (
                    <div key={pt.label}>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {pt.label}
                      </p>
                      <p
                        className={`text-sm font-bold tabular-nums ${
                          index === 2
                            ? 'text-[#008670] dark:text-[#3ce0c4]'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {pt.value}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {termTrend.topSubject && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Top subject:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {termTrend.topSubject.subject}
                  </span>{' '}
                  ({termTrend.topSubject.finalScore}% ·{' '}
                  {termTrend.topSubject.grade})
                </p>
              )}
            </div>
          </motion.section>

          {/* Campus Pinned Notice + Fee Challan Quick Action */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.16, ease: EASE_OUT }}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fec907]/18 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                <Pin className="h-3 w-3" />
                Pinned · {pinnedNotice.category}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('campus')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066b3] transition-colors hover:text-[#004f8a] dark:text-[#58b0f7] dark:hover:text-[#86c6fa]"
              >
                <span>All notices</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <h2 className="mt-3.5 text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
              {pinnedNotice.title}
            </h2>

            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-[#00a98d]" />
              <span>{pinnedNotice.date}</span>
            </p>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {pinnedNotice.summary}
            </p>

            {/* Compact Fee Challan Strip */}
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {dueChallan.month} Challan
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  PKR {dueChallan.totalAmount.toLocaleString()}{' '}
                  <span className="text-xs font-medium text-amber-700 dark:text-[#fec907]">
                    · Due 15 Dec
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('fees')}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-[#0066b3]/45 hover:text-[#0066b3] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100 dark:hover:border-[#58b0f7]/50 dark:hover:text-[#58b0f7]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Fee Challan</span>
              </button>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
