import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  MapPin,
  Printer,
  RotateCcw,
  Sparkles,
  Trophy,
  User,
  X,
  Check,
} from 'lucide-react';
import type { AssignmentItem, TimetableSlot, UserRole } from '../../types/portal';
import {
  CAMPUS_INFO,
  INITIAL_ASSIGNMENTS,
  ROLE_PROFILES,
  SUBJECT_RESULTS,
  WEEKLY_TIMETABLE,
} from '../../data/campusData';
import { AdminAcademicsAnalytics } from './admin/AdminAcademicsAnalytics';

export interface AcademicsViewProps {
  role: UserRole;
}

type AcademicsSubTab = 'results' | 'timetable' | 'assignments';
type TermKey = 'term1' | 'term2' | 'finalScore';
type DayKey = TimetableSlot['day'];
type AssignmentFilter = 'all' | 'pending' | 'submitted' | 'graded';

const SUB_TABS: {
  id: AcademicsSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'results', label: 'Results & Report Card', icon: Award },
  { id: 'timetable', label: 'Weekly Timetable', icon: CalendarClock },
  { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
];

const TERM_OPTIONS: { key: TermKey; label: string; subtitle: string }[] = [
  { key: 'term1', label: 'Term 1', subtitle: 'Autumn Assessment' },
  { key: 'term2', label: 'Term 2', subtitle: 'Winter Mid-Term' },
  { key: 'finalScore', label: 'Final Cumulative', subtitle: 'BISE Composite' },
];

const DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const DAY_LABELS: Record<DayKey, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
};

function computeGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  return 'B';
}

export function AcademicsView({ role }: AcademicsViewProps) {
  if (role === 'admin') {
    return <AdminAcademicsAnalytics />;
  }
  return <StandardAcademicsView role={role} />;
}

function StandardAcademicsView({ role }: AcademicsViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<AcademicsSubTab>('results');
  const [selectedTerm, setSelectedTerm] = useState<TermKey>('finalScore');
  const [selectedDay, setSelectedDay] = useState<DayKey>('Mon');
  const [assignmentFilter, setAssignmentFilter] = useState<AssignmentFilter>('all');
  const [assignments, setAssignments] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submissionToast, setSubmissionToast] = useState<string | null>(null);
  const [printConfirm, setPrintConfirm] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const printTimerRef = useRef<number | null>(null);

  const profile = ROLE_PROFILES[role];

  // Close report card modal cleanly on Escape key
  useEffect(() => {
    if (!reportModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReportModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reportModalOpen]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (printTimerRef.current !== null) window.clearTimeout(printTimerRef.current);
    };
  }, []);

  const termSummary = useMemo(() => {
    const totalObtained = SUBJECT_RESULTS.reduce((acc, s) => acc + s[selectedTerm], 0);
    const totalMax = SUBJECT_RESULTS.reduce((acc, s) => acc + s.maxScore, 0);
    const percentage = +((totalObtained / totalMax) * 100).toFixed(1);
    const gpa = +Math.min(4.0, (percentage / 100) * 4.25).toFixed(2);
    const grade = computeGrade(percentage);
    const highest = [...SUBJECT_RESULTS].sort((a, b) => b[selectedTerm] - a[selectedTerm])[0];
    return { totalObtained, totalMax, percentage, gpa, grade, highest };
  }, [selectedTerm]);

  const daySlots = useMemo(
    () => WEEKLY_TIMETABLE.filter((s) => s.day === selectedDay),
    [selectedDay]
  );

  const assignmentCounts = useMemo(() => {
    return {
      all: assignments.length,
      pending: assignments.filter((a) => a.status === 'pending').length,
      submitted: assignments.filter((a) => a.status === 'submitted').length,
      graded: assignments.filter((a) => a.status === 'graded').length,
    };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    if (assignmentFilter === 'all') return assignments;
    return assignments.filter((a) => a.status === assignmentFilter);
  }, [assignments, assignmentFilter]);

  const showToast = (message: string) => {
    setSubmissionToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setSubmissionToast(null);
      toastTimerRef.current = null;
    }, 3600);
  };

  const handleToggleSubmission = (assignment: AssignmentItem) => {
    if (assignment.status === 'graded') return;
    const nextStatus = assignment.status === 'pending' ? 'submitted' : 'pending';
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === assignment.id ? { ...item, status: nextStatus } : item
      )
    );
    showToast(
      nextStatus === 'submitted'
        ? `Marked submitted — sent to ${assignment.teacher}`
        : `Moved "${assignment.subject}" task back to pending`
    );
  };

  const handleSimulatePrint = () => {
    setPrintConfirm(true);
    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
    }
    printTimerRef.current = window.setTimeout(() => {
      setPrintConfirm(false);
      printTimerRef.current = null;
    }, 2600);
  };

  const roleContextText: Record<UserRole, string> = {
    student: 'Personal transcript, Grade 10 Emerald timetable & active coursework',
    teacher: 'Faculty Academic Suite · Grade 10 Emerald CS & STEM cohort oversight',
    parent: 'Guardian View · Tracking Ayesha Tariq (EDU-FSD-26-0842) academic progress',
    admin: 'Principal Academic Audit · Al Ghafoor Campus Matric Science Wing',
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Header + Segmented Sub-Tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
            {CAMPUS_INFO.academicSession} · Matric Science Wing
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {roleContextText[role]}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 self-start lg:self-auto">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-white keep-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="academicsSubTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Submission Toast */}
      <AnimatePresence>
        {submissionToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{submissionToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmissionToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-emerald-700/70 dark:text-emerald-300/70 hover:text-emerald-900 dark:hover:text-emerald-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAB CONTENT */}
      <AnimatePresence mode="wait">
        {/* TAB 1: RESULTS & REPORT CARD */}
        {activeSubTab === 'results' && (
          <motion.div
            key="results-pane"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Overall GPA / Percentage Hero Summary */}
            <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                <div className="space-y-3.5">
                  {/* Interactive Term Selector */}
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800">
                    {TERM_OPTIONS.map((term) => {
                      const active = selectedTerm === term.key;
                      return (
                        <button
                          key={term.key}
                          type="button"
                          onClick={() => setSelectedTerm(term.key)}
                          className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'text-[#0e2c62] dark:text-slate-100'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="resultsTermPill"
                              transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                              className="absolute inset-0 rounded-lg bg-white dark:bg-[#132240] border border-slate-200/90 dark:border-slate-700/80 shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{term.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                      {termSummary.percentage}%{' '}
                      <span className="font-serif-editorial italic font-normal text-[#0066b3] dark:text-[#fec907]">
                        Cumulative Standing
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {termSummary.totalObtained} / {termSummary.totalMax} Marks · Highest:{' '}
                      <span className="text-slate-900 dark:text-slate-100 font-medium">
                        {termSummary.highest.subject} ({termSummary.highest[selectedTerm]}%)
                      </span>
                    </p>
                  </div>
                </div>

                {/* Key Metric Chips + Report Card Modal CTA */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 text-center min-w-[92px]">
                    <p className="text-[10.5px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      GPA
                    </p>
                    <p className="font-display text-xl font-bold text-[#0e2c62] dark:text-[#fec907] mt-0.5">
                      {termSummary.gpa}
                    </p>
                  </div>
                  <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 text-center min-w-[96px]">
                    <p className="text-[10.5px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Standing
                    </p>
                    <p className="font-display text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {termSummary.grade} · #2
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setReportModalOpen(true)}
                    className="keep-white inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] shadow-xs transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    Report Card Summary
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Subject Mastery Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SUBJECT_RESULTS.map((sub, idx) => {
                const score = sub[selectedTerm];
                const grade = computeGrade(score);
                const delta = score - sub.term1;
                return (
                  <motion.div
                    key={sub.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                    className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 p-5 sm:p-6 space-y-4 shadow-xs transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-[10.5px] font-mono-code font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                            {sub.code}
                          </span>
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                            {sub.subject}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          {sub.teacher}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                            {score}
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                              /{sub.maxScore}
                            </span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-xs font-mono-code font-semibold border ${
                              grade === 'A+'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                                : 'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30'
                            }`}
                          >
                            {grade}
                          </span>
                        </div>
                        {selectedTerm !== 'term1' && (
                          <p className="text-[11px] font-mono-code text-emerald-700 dark:text-emerald-400 mt-1">
                            {delta >= 0 ? `+${delta}` : delta} pts vs Term 1
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Horizontal Mastery Bar */}
                    <div className="space-y-2">
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
                        <motion.div
                          key={`${sub.id}-${selectedTerm}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{
                            background:
                              score >= 94
                                ? 'linear-gradient(90deg, #0066b3, #00a98d)'
                                : score >= 90
                                ? 'linear-gradient(90deg, #0e2c62, #0066b3)'
                                : 'linear-gradient(90deg, #334155, #0066b3)',
                          }}
                        />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        &ldquo;{sub.remarks}&rdquo;
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* TAB 2: WEEKLY TIMETABLE */}
        {activeSubTab === 'timetable' && (
          <motion.div
            key="timetable-pane"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Day Selector & Legend */}
            <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {DAYS.map((day) => {
                  const active = selectedDay === day;
                  const count = WEEKLY_TIMETABLE.filter((s) => s.day === day).length;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
                        active
                          ? 'text-white keep-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="timetableDayPill"
                          transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{day}</span>
                      <span
                        className={`relative z-10 text-[10.5px] font-mono-code px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0066b3] dark:bg-blue-400" />
                  Core
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
                  STEM Lab
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  Activity
                </span>
              </div>
            </div>

            {/* Day Schedule Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  {DAY_LABELS[selectedDay]} Schedule
                </h3>
                <span className="text-xs font-mono-code text-slate-500 dark:text-slate-400">
                  {selectedDay === 'Fri' ? '08:15 AM – 12:30 PM' : '08:15 AM – 02:00 PM'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {daySlots.map((slot, idx) => {
                  const typeConfig = {
                    core: {
                      label: 'Core Subject',
                      badge:
                        'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
                      icon: BookOpen,
                    },
                    lab: {
                      label: 'Practical Lab',
                      badge:
                        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
                      icon: FlaskConical,
                    },
                    activity: {
                      label: 'Co-Curricular',
                      badge:
                        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
                      icon: Trophy,
                    },
                  }[slot.type];

                  const SlotIcon = typeConfig.icon;
                  const isLive = Boolean(slot.isLive);

                  return (
                    <motion.div
                      key={slot.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04, duration: 0.25 }}
                      className={`rounded-2xl p-5 sm:p-6 border shadow-xs transition-colors ${
                        isLive
                          ? 'bg-blue-50/50 dark:bg-[#0f1f3d] border-[#0066b3]/45 dark:border-[#38bdf8]/45'
                          : 'bg-white dark:bg-[#0b1528] border-slate-200/80 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 min-w-0">
                          <div className="flex items-center flex-wrap gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${typeConfig.badge}`}
                            >
                              <SlotIcon className="w-3 h-3" />
                              {typeConfig.label}
                            </span>

                            {isLive && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 dark:bg-emerald-400" />
                                </span>
                                Live Now
                              </span>
                            )}
                          </div>

                          <h4 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                            {slot.subject}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            {slot.teacher}
                          </p>
                        </div>

                        <div className="text-right shrink-0 space-y-1.5">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 text-xs font-mono-code font-medium text-slate-800 dark:text-slate-200">
                            <Clock className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                            {slot.time}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-end gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            {slot.room}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: ASSIGNMENTS & TASKS */}
        {activeSubTab === 'assignments' && (
          <motion.div
            key="assignments-pane"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Filter Pills */}
            <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'pending', 'submitted', 'graded'] as AssignmentFilter[]).map((status) => {
                  const active = assignmentFilter === status;
                  const labelMap: Record<AssignmentFilter, string> = {
                    all: 'All',
                    pending: 'Pending',
                    submitted: 'Submitted',
                    graded: 'Graded',
                  };
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setAssignmentFilter(status)}
                      className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'text-white keep-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="assignmentFilterPill"
                          transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3]"
                        />
                      )}
                      <span className="relative z-10">{labelMap[status]}</span>
                      <span
                        className={`relative z-10 text-[10.5px] font-mono-code px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {assignmentCounts[status]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-code">
                {assignmentCounts.pending} pending ·{' '}
                {assignmentCounts.submitted + assignmentCounts.graded} completed
              </span>
            </div>

            {/* Assignments List */}
            <div className="space-y-3.5">
              <AnimatePresence mode="popLayout">
                {filteredAssignments.map((task) => {
                  const priorityBadge = {
                    high: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
                    medium:
                      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
                    low: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
                  }[task.priority];

                  const statusBadge = {
                    pending:
                      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
                    submitted:
                      'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
                    graded:
                      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
                  }[task.status];

                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs transition-colors"
                    >
                      <div className="space-y-2.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                            {task.subject}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono-code uppercase border ${priorityBadge}`}
                          >
                            {task.priority}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono-code uppercase border ${statusBadge}`}
                          >
                            {task.status}
                          </span>
                        </div>

                        <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                          {task.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            {task.teacher}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono-code">
                            <Clock className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                            Due: {task.dueDate}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {task.status === 'graded' && task.score && (
                          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-right">
                            <p className="text-[10px] font-mono-code uppercase text-emerald-700 dark:text-emerald-300">
                              Score
                            </p>
                            <p className="font-display text-sm font-bold text-emerald-800 dark:text-emerald-200">
                              {task.score}
                            </p>
                          </div>
                        )}

                        {task.status === 'submitted' && (
                          <button
                            type="button"
                            onClick={() => handleToggleSubmission(task)}
                            title="Click to move back to pending"
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-xs font-semibold text-[#0066b3] dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-500/25 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            Submitted
                            <RotateCcw className="w-3 h-3 opacity-70 ml-0.5" />
                          </button>
                        )}

                        {task.status === 'pending' && (
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleToggleSubmission(task)}
                            className="keep-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0066b3] hover:bg-[#00559c] dark:bg-[#00a98d] dark:hover:bg-[#00947b] shadow-xs transition-colors cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            Mark Submitted
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredAssignments.length === 0 && (
                <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-2 shadow-xs">
                  <Sparkles className="w-7 h-7 text-[#0066b3] dark:text-[#38bdf8] mx-auto" />
                  <p className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    All clear in this category
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Switch filter tabs above to review other coursework items.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Card Summary Modal */}
      <AnimatePresence>
        {reportModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-card-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReportModalOpen(false)}
              className="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-5"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                    {CAMPUS_INFO.brandName} · {CAMPUS_INFO.campusName}
                  </span>
                  <h3
                    id="report-card-modal-title"
                    className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1"
                  >
                    Official Progress Report Summary
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {CAMPUS_INFO.address} · Code {CAMPUS_INFO.campusCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                  aria-label="Close report card modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Student Identity Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 text-xs">
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-mono-code text-[10px] uppercase">
                    Candidate
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 font-semibold mt-0.5">
                    {role === 'student' ? profile.name : 'Ayesha Tariq'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-mono-code text-[10px] uppercase">
                    Student ID
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 font-mono-code mt-0.5">
                    EDU-FSD-26-0842
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-mono-code text-[10px] uppercase">
                    Class / Section
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 mt-0.5">Grade 10 Emerald</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-mono-code text-[10px] uppercase">
                    Attendance
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-400 font-mono-code font-semibold mt-0.5">
                    96.4% (Eligible)
                  </p>
                </div>
              </div>

              {/* Complete 3-Term Marks Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#071020] text-slate-600 dark:text-slate-400 font-mono-code text-[11px] uppercase">
                      <th className="py-3 px-4 font-semibold">Subject</th>
                      <th className="py-3 px-3 text-center font-semibold">Term 1</th>
                      <th className="py-3 px-3 text-center font-semibold">Term 2</th>
                      <th className="py-3 px-3 text-center font-semibold">Final</th>
                      <th className="py-3 px-4 text-right font-semibold">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                    {SUBJECT_RESULTS.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {row.subject}
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 font-mono-code">
                            {row.code}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-code text-slate-600 dark:text-slate-300">
                          {row.term1}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-code text-slate-600 dark:text-slate-300">
                          {row.term2}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                          {row.finalScore}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span className="px-2 py-0.5 rounded-md text-xs font-mono-code font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                            {row.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Principal Remarks + Print Action */}
              <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#0066b3] dark:text-[#fec907]" />
                    Principal&apos;s Commendation — Mrs. Riffat Jabeen
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Outstanding analytical consistency across STEM subjects. Recommended for BISE
                    Faisalabad Distinction Scholarship Track.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSimulatePrint}
                  className="keep-white inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] transition-colors shrink-0 cursor-pointer"
                >
                  {printConfirm ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Transcript Queued
                    </>
                  ) : (
                    <>
                      <Printer className="w-4 h-4" />
                      Download / Print PDF
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
