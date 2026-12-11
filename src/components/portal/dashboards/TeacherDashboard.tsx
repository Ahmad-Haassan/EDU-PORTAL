import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  MapPin,
  Megaphone,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { CAMPUS_INFO, ROLE_PROFILES } from '../../../data/campusData';
import type { PortalTab } from '../../../types/portal';

export interface TeacherDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

type AttendanceStatus = 'P' | 'L' | 'A';

interface RosterStudent {
  id: string;
  rollNo: string;
  name: string;
  initials: string;
  status: AttendanceStatus;
}

interface GradingItem {
  id: string;
  studentName: string;
  rollNo: string;
  title: string;
  category: string;
  submittedAt: string;
  score: string;
}

interface PostedNotice {
  id: string;
  title: string;
  message: string;
  postedAt: string;
  section: string;
}

const INITIAL_ROSTER: RosterStudent[] = [
  { id: 'st-1', rollNo: 'EDU-FSD-26-0842', name: 'Ayesha Tariq', initials: 'AT', status: 'P' },
  { id: 'st-2', rollNo: 'EDU-FSD-26-0845', name: 'Hira Fatima', initials: 'HF', status: 'P' },
  { id: 'st-3', rollNo: 'EDU-FSD-26-0849', name: 'Zainab Khalid', initials: 'ZK', status: 'P' },
  { id: 'st-4', rollNo: 'EDU-FSD-26-0853', name: 'Maryam Nawaz', initials: 'MN', status: 'L' },
  { id: 'st-5', rollNo: 'EDU-FSD-26-0858', name: 'Amina Shahzad', initials: 'AS', status: 'P' },
  { id: 'st-6', rollNo: 'EDU-FSD-26-0861', name: 'Fatima Noor', initials: 'FN', status: 'P' },
  { id: 'st-7', rollNo: 'EDU-FSD-26-0864', name: 'Laiba Raza', initials: 'LR', status: 'A' },
  { id: 'st-8', rollNo: 'EDU-FSD-26-0869', name: 'Mahnoor Bilal', initials: 'MB', status: 'P' },
];

const INITIAL_GRADING_QUEUE: GradingItem[] = [
  {
    id: 'gr-1',
    studentName: 'Ayesha Tariq',
    rollNo: '0842',
    title: 'Recursion & Sorting Lab Portfolio',
    category: 'CS-101 Practical',
    submittedAt: '18 mins ago',
    score: '49 / 50',
  },
  {
    id: 'gr-2',
    studentName: 'Hira Fatima',
    rollNo: '0845',
    title: 'Binary Tree Traversal C++ Script',
    category: 'STEM Lab B',
    submittedAt: '42 mins ago',
    score: '46 / 50',
  },
  {
    id: 'gr-3',
    studentName: 'Zainab Khalid',
    rollNo: '0849',
    title: 'SQL Normalization Worksheet #04',
    category: 'Database Lab',
    submittedAt: '1 hr ago',
    score: '24 / 25',
  },
  {
    id: 'gr-4',
    studentName: 'Mahnoor Bilal',
    rollNo: '0869',
    title: 'Boolean Algebra & Logic Gates Report',
    category: 'Mid-Term Task',
    submittedAt: '2 hrs ago',
    score: '23 / 25',
  },
];

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  const teacher = ROLE_PROFILES.teacher;

  // Attendance roster state
  const [roster, setRoster] = useState<RosterStudent[]>(INITIAL_ROSTER);
  const [attendanceSavedAt, setAttendanceSavedAt] = useState<string | null>(null);
  const [hasUnsavedAttendance, setHasUnsavedAttendance] = useState<boolean>(false);

  // Grading queue state
  const [gradingQueue, setGradingQueue] = useState<GradingItem[]>(INITIAL_GRADING_QUEUE);
  const [lastApprovedNote, setLastApprovedNote] = useState<string | null>(null);

  // Class notice form state
  const [noticeTitle, setNoticeTitle] = useState<string>('');
  const [noticeMessage, setNoticeMessage] = useState<string>('');
  const [noticeError, setNoticeError] = useState<string | null>(null);
  const [postedNotices, setPostedNotices] = useState<PostedNotice[]>([]);

  const attendanceSummary = useMemo(() => {
    const present = roster.filter((s) => s.status === 'P').length;
    const late = roster.filter((s) => s.status === 'L').length;
    const absent = roster.filter((s) => s.status === 'A').length;
    const total = roster.length;
    const presentPct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    const strictPresentPct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { present, late, absent, total, presentPct, strictPresentPct };
  }, [roster]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setRoster((prev) =>
      prev.map((student) =>
        student.id === studentId ? { ...student, status } : student
      )
    );
    setHasUnsavedAttendance(true);
    setAttendanceSavedAt(null);
  };

  const handleMarkAllPresent = () => {
    setRoster((prev) => prev.map((student) => ({ ...student, status: 'P' })));
    setHasUnsavedAttendance(true);
    setAttendanceSavedAt(null);
  };

  const handleSaveAttendance = () => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setAttendanceSavedAt(timestamp);
    setHasUnsavedAttendance(false);
  };

  const handleApproveGrade = (item: GradingItem) => {
    setGradingQueue((prev) => prev.filter((entry) => entry.id !== item.id));
    setLastApprovedNote(`Published ${item.score} for ${item.studentName}`);
  };

  const handleResetQueue = () => {
    setGradingQueue(INITIAL_GRADING_QUEUE);
    setLastApprovedNote(null);
  };

  const handlePostNotice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = noticeTitle.trim();
    const trimmedMessage = noticeMessage.trim();

    if (trimmedTitle.length < 3) {
      setNoticeError('Please enter a concise notice title (at least 3 characters).');
      return;
    }
    if (trimmedMessage.length < 8) {
      setNoticeError('Please include a clear message for Grade 10 Emerald (at least 8 characters).');
      return;
    }

    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNotice: PostedNotice = {
      id: `notice-${Date.now()}`,
      title: trimmedTitle,
      message: trimmedMessage,
      postedAt: `Just now · ${timestamp}`,
      section: 'Grade 10 Emerald',
    };

    setPostedNotices((prev) => [newNotice, ...prev]);
    setNoticeTitle('');
    setNoticeMessage('');
    setNoticeError(null);
  };

  const kpiCards = [
    {
      id: 'students',
      label: 'Active Students',
      value: '148',
      sublabel: 'across 5 sections',
      icon: Users,
      accentBg: 'bg-[#0066b3]/10 dark:bg-[#0066b3]/20',
      accentText: 'text-[#0066b3] dark:text-sky-400',
      borderAccent: 'hover:border-[#0066b3]/40 dark:hover:border-[#0066b3]/50',
    },
    {
      id: 'lectures',
      label: "Today's Lectures",
      value: '4 / 6',
      sublabel: 'Next: Grade 10 Emerald',
      icon: BookOpen,
      accentBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      accentText: 'text-[#00a98d] dark:text-teal-400',
      borderAccent: 'hover:border-[#00a98d]/40 dark:hover:border-[#00a98d]/50',
    },
    {
      id: 'scripts',
      label: 'Pending Scripts',
      value: String(gradingQueue.length),
      sublabel:
        gradingQueue.length === 0
          ? 'All submissions published'
          : `${gradingQueue.length === 1 ? '1 submission' : `${gradingQueue.length} submissions`} awaiting review`,
      icon: FileCheck2,
      accentBg:
        gradingQueue.length === 0
          ? 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20'
          : 'bg-[#fec907]/15 dark:bg-[#fec907]/15',
      accentText:
        gradingQueue.length === 0
          ? 'text-[#00a98d] dark:text-teal-400'
          : 'text-amber-700 dark:text-[#fec907]',
      borderAccent: 'hover:border-[#fec907]/50 dark:hover:border-[#fec907]/40',
      isLiveCount: true,
    },
    {
      id: 'average',
      label: 'Class Average',
      value: '88.6%',
      sublabel: '+4.3% vs last term',
      icon: Award,
      accentBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      accentText: 'text-[#00a98d] dark:text-teal-400',
      borderAccent: 'hover:border-[#00a98d]/40 dark:hover:border-[#00a98d]/50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Faculty Welcome Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_SMOOTH }}
        className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0066b3] via-[#00a98d] to-[#fec907]"
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="keep-white flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066b3] to-[#00a98d] text-base font-bold tracking-wide text-white shadow-sm">
              {teacher.initials}
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a98d]/10 px-2.5 py-0.5 text-xs font-semibold text-[#008f77] dark:bg-[#00a98d]/20 dark:text-teal-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                  Faculty Workspace
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {CAMPUS_INFO.campusName}, {CAMPUS_INFO.city}
                </span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
                {teacher.name}
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                {teacher.gradeOrDept}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono-code inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                  {teacher.campusId}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-[#0066b3] dark:text-sky-400" />
                  STEM Lab B
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-[#00a98d] dark:text-teal-400" />
                  Period 2 · 09:00 – 09:45
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onOpenAssistant}
              className="keep-white inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#00a98d] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#00947b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1528]"
            >
              <Sparkles className="h-4 w-4" />
              Campus AI
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('academics')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#0066b3]/40 hover:bg-slate-100/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-sky-500/40 dark:hover:bg-slate-800"
            >
              <CalendarClock className="h-4 w-4 text-[#0066b3] dark:text-sky-400" />
              Full Timetable
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* 2. 4 Crisp Faculty KPI Cards */}
      <section
        aria-label="Faculty Key Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.04 * (idx + 1), ease: EASE_SMOOTH }}
              className={`rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors dark:border-slate-800 dark:bg-[#0b1528] ${kpi.borderAccent}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={kpi.value}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.2 }}
                        className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
                      >
                        {kpi.value}
                      </motion.span>
                    </AnimatePresence>
                    {kpi.isLiveCount && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase dark:bg-slate-800 dark:text-slate-300">
                        Live
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.accentBg} ${kpi.accentText}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {kpi.sublabel}
              </p>
            </motion.div>
          );
        })}
      </section>

      {/* 3 & 4. Main 12-Column Responsive Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): Interactive Live Class Attendance Roster */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.14, ease: EASE_SMOOTH }}
          className="flex flex-col rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0b1528] lg:col-span-7"
        >
          {/* Card Header */}
          <div className="flex flex-col gap-3 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-4.5 w-4.5 text-[#00a98d]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Live Class Attendance Roster
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grade 10 Emerald · Computer Science · STEM Lab B
              </p>
            </div>

            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d]/50 hover:text-[#008f77] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
            >
              <Check className="h-3.5 w-3.5" />
              Mark All Present
            </button>
          </div>

          {/* Live Present Summary Bar */}
          <div className="border-b border-slate-200/80 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                  <span className="h-2 w-2 rounded-full bg-[#00a98d]" />
                  {attendanceSummary.present} Present
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-[#fec907]" />
                  {attendanceSummary.late} Late
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  {attendanceSummary.absent} Absent
                </span>
              </div>
              <span className="font-mono-code font-semibold text-[#008f77] dark:text-teal-400">
                {attendanceSummary.presentPct}% in class
              </span>
            </div>

            <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
              <div
                style={{
                  width: `${(attendanceSummary.present / attendanceSummary.total) * 100}%`,
                }}
                className="h-full bg-[#00a98d] transition-all duration-300"
              />
              <div
                style={{
                  width: `${(attendanceSummary.late / attendanceSummary.total) * 100}%`,
                }}
                className="h-full bg-[#fec907] transition-all duration-300"
              />
              <div
                style={{
                  width: `${(attendanceSummary.absent / attendanceSummary.total) * 100}%`,
                }}
                className="h-full bg-rose-500 transition-all duration-300"
              />
            </div>
          </div>

          {/* Student List */}
          <div className="divide-y divide-slate-200/70 px-5 dark:divide-slate-800/80">
            {roster.map((student) => {
              const statusOptions: {
                code: AttendanceStatus;
                label: string;
                activeClass: string;
              }[] = [
                {
                  code: 'P',
                  label: 'Present',
                  activeClass:
                    'keep-white bg-[#00a98d] text-white border-[#00a98d] shadow-xs',
                },
                {
                  code: 'L',
                  label: 'Late',
                  activeClass:
                    'bg-[#fec907] text-[#0e2c62] border-[#fec907] shadow-xs',
                },
                {
                  code: 'A',
                  label: 'Absent',
                  activeClass:
                    'keep-white bg-rose-600 text-white border-rose-600 shadow-xs',
                },
              ];

              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0066b3]/10 text-xs font-bold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300">
                      {student.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {student.name}
                      </p>
                      <p className="font-mono-code truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {student.rollNo}
                      </p>
                    </div>
                  </div>

                  <div
                    role="group"
                    aria-label={`Attendance for ${student.name}`}
                    className="flex shrink-0 items-center gap-1.5"
                  >
                    {statusOptions.map((opt) => {
                      const isActive = student.status === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          aria-label={`Mark ${student.name} as ${opt.label}`}
                          aria-pressed={isActive}
                          onClick={() => handleStatusChange(student.id, opt.code)}
                          className={`h-8 w-9 cursor-pointer rounded-lg border text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] ${
                            isActive
                              ? opt.activeClass
                              : 'border-slate-200/90 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                          }`}
                        >
                          {opt.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save Attendance Footer + Inline Toast */}
          <div className="mt-auto border-t border-slate-200/80 p-5 dark:border-slate-800">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-h-[24px] flex-1">
                <AnimatePresence mode="wait">
                  {attendanceSavedAt ? (
                    <motion.div
                      key="saved-toast"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#00a98d]/30 bg-[#00a98d]/10 px-3 py-1.5 text-xs font-semibold text-[#007d68] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-teal-300"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00a98d]" />
                      <span>
                        Attendance saved at {attendanceSavedAt} ({attendanceSummary.present}P ·{' '}
                        {attendanceSummary.late}L · {attendanceSummary.absent}A)
                      </span>
                    </motion.div>
                  ) : hasUnsavedAttendance ? (
                    <motion.p
                      key="unsaved"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-medium text-amber-700 dark:text-[#fec907]"
                    >
                      Unsaved roster changes — click Save Attendance to sync with Parent Portal.
                    </motion.p>
                  ) : (
                    <motion.p
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs text-slate-500 dark:text-slate-400"
                    >
                      Tap P / L / A to update status before publishing today&apos;s register.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveAttendance}
                className="keep-white inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1528]"
              >
                <Save className="h-4 w-4" />
                Save Attendance
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* RIGHT (5 cols): Grading Queue + Quick Class Notice */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Card A: Interactive Grading Queue */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.18, ease: EASE_SMOOTH }}
            className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 p-5 dark:border-slate-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4.5 w-4.5 text-[#0066b3] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    Grading Queue
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Submitted practicals &amp; assignments
                </p>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  gradingQueue.length === 0
                    ? 'bg-[#00a98d]/10 text-[#008f77] dark:bg-[#00a98d]/20 dark:text-teal-300'
                    : 'bg-[#fec907]/15 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                }`}
              >
                {gradingQueue.length === 0
                  ? 'All Clear'
                  : `${gradingQueue.length} Pending`}
              </span>
            </div>

            <div className="p-5">
              <AnimatePresence mode="popLayout">
                {gradingQueue.length > 0 ? (
                  <div className="space-y-3">
                    {gradingQueue.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {item.studentName}{' '}
                              <span className="text-slate-400 dark:text-slate-500">·</span>{' '}
                              {item.category}
                            </p>
                          </div>
                          <span className="font-mono-code shrink-0 rounded-lg bg-[#0066b3]/10 px-2 py-1 text-xs font-bold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300">
                            {item.score}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Submitted {item.submittedAt}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleApproveGrade(item)}
                            className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#00a98d] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#00947b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve &amp; Publish Grade
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    key="empty-queue"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#00a98d]/40 bg-[#00a98d]/5 px-4 py-8 text-center dark:border-[#00a98d]/30 dark:bg-[#00a98d]/10"
                  >
                    <CheckCircle2 className="mb-2.5 h-8 w-8 text-[#00a98d]" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      All submissions graded &amp; published
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Student report cards and parent notifications are up to date.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetQueue}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Demo Queue
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {lastApprovedNote && gradingQueue.length > 0 && (
                  <motion.div
                    key={lastApprovedNote}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 flex items-center gap-2 rounded-lg bg-[#00a98d]/10 px-3 py-2 text-xs font-medium text-[#007d68] dark:bg-[#00a98d]/15 dark:text-teal-300"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{lastApprovedNote}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>

          {/* Card B: Post Class Notice */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.22, ease: EASE_SMOOTH }}
            className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 p-5 dark:border-slate-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4.5 w-4.5 text-[#00a98d]" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    Post Class Notice
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Direct broadcast to Grade 10 Emerald students &amp; parents
                </p>
              </div>
              <span className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
                10 Emerald
              </span>
            </div>

            <div className="p-5">
              <form onSubmit={handlePostNotice} noValidate className="space-y-3.5">
                <div>
                  <label
                    htmlFor="teacher-notice-title"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Notice Title
                  </label>
                  <input
                    id="teacher-notice-title"
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => {
                      setNoticeTitle(e.target.value);
                      if (noticeError) setNoticeError(null);
                    }}
                    placeholder="e.g., Lab B Practical Viva Reminder"
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0066b3] focus:bg-white focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="teacher-notice-message"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="teacher-notice-message"
                    rows={3}
                    value={noticeMessage}
                    onChange={(e) => {
                      setNoticeMessage(e.target.value);
                      if (noticeError) setNoticeError(null);
                    }}
                    placeholder="Share assignment instructions, exam prep notes, or lab schedule updates..."
                    className="w-full resize-none rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0066b3] focus:bg-white focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
                  />
                </div>

                <AnimatePresence>
                  {noticeError && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="alert"
                      className="text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {noticeError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  className="keep-white inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1528]"
                >
                  <Send className="h-4 w-4" />
                  Publish to Grade 10 Emerald
                </motion.button>
              </form>

              {/* Live Posted Confirmation Cards */}
              <AnimatePresence initial={false}>
                {postedNotices.length > 0 && (
                  <div className="mt-4 space-y-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    {postedNotices.map((notice) => (
                      <motion.div
                        key={notice.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                        className="rounded-xl border border-[#00a98d]/30 bg-[#00a98d]/8 p-3.5 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/12"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#007d68] dark:text-teal-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Posted to {notice.section}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {notice.postedAt}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {notice.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {notice.message}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
