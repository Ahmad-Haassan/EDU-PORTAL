import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  GraduationCap,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  Save,
  Search,
  Send,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import type { PortalTab } from '../../../types/portal';
import {
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_STUDENTS,
  TEACHER_STORAGE_KEYS,
  type TeacherClassSection,
  type TeacherStudentRecord,
} from '../../../data/teacherWorkspaceData';

export interface TeacherStudentsPageProps {
  onNavigate?: (tab: PortalTab) => void;
}

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

const TOTAL_ENROLLED_COUNT = INITIAL_TEACHER_CLASSES.reduce(
  (sum, section) => sum + section.studentCount,
  0
);

const CLASS_FILTER_OPTIONS = [
  { value: 'all', label: `All Classes (${TOTAL_ENROLLED_COUNT})` },
  { value: '10-A', label: 'Grade 10-A' },
  { value: '10-B', label: 'Grade 10-B' },
  { value: '9-A', label: 'Grade 9-A' },
  { value: '9-B', label: 'Grade 9-B' },
] as const;

const CLASS_BY_ID: Record<string, TeacherClassSection> = INITIAL_TEACHER_CLASSES.reduce(
  (acc, cls) => {
    acc[cls.id] = cls;
    return acc;
  },
  {} as Record<string, TeacherClassSection>
);

interface ToastState {
  id: number;
  title: string;
  message: string;
  tone: 'teal' | 'blue';
}

function loadSavedStudentNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.studentsNotes);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const safeMap: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'string') {
        safeMap[key] = value;
      }
    }
    return safeMap;
  } catch {
    return {};
  }
}

function persistStudentNotes(notes: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      TEACHER_STORAGE_KEYS.studentsNotes,
      JSON.stringify(notes)
    );
  } catch {
    // Ignore storage quota or private-mode errors silently
  }
}

async function copyTextToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to legacy copy path
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = value;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    textArea.style.pointerEvents = 'none';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return ok;
  } catch {
    return false;
  }
}

function isHonorRollGrade(grade: string): boolean {
  return grade === 'A+' || grade === 'A';
}

function getSectionPillClasses(classId: string): string {
  switch (classId) {
    case '10-A':
      return 'border-[#0066b3]/20 bg-[#0066b3]/10 text-[#0066b3] dark:border-[#0066b3]/35 dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';
    case '10-B':
      return 'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-300';
    case '9-A':
      return 'border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300';
    case '9-B':
      return 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
  }
}

function getGradeBadgeClasses(avgGrade: string, avgScore: number): string {
  if (avgGrade === 'A+' || avgGrade === 'A' || avgGrade === 'A-') {
    return 'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:border-[#00a98d]/35 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]';
  }
  if (avgGrade === 'B+' || avgScore >= 80) {
    return 'border-[#00a98d]/25 bg-[#00a98d]/10 text-[#008972] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#5eead4]';
  }
  return 'border-amber-500/25 bg-[#fec907]/18 text-amber-800 dark:border-[#fec907]/30 dark:bg-[#fec907]/15 dark:text-[#fec907]';
}

function getAvatarClasses(classId: string): string {
  switch (classId) {
    case '10-A':
      return 'from-[#0e2c62] to-[#0066b3]';
    case '10-B':
      return 'from-[#0066b3] to-[#00a98d]';
    case '9-A':
      return 'from-[#0e2c62] to-[#00a98d]';
    default:
      return 'from-[#0066b3] to-[#1d4ed8]';
  }
}

function getAttendanceBarColor(pct: number): string {
  if (pct < 85) return 'bg-amber-500 dark:bg-[#fec907]';
  if (pct >= 95) return 'bg-[#00a98d]';
  return 'bg-[#0066b3] dark:bg-[#38bdf8]';
}

function getScoreStandingLabel(avg: number): string {
  if (avg >= 90) return 'Distinction Tier';
  if (avg >= 85) return 'Merit Tier';
  if (avg >= 80) return 'Strong Progress';
  return 'Needs Support';
}

export function TeacherStudentsPage({ onNavigate }: TeacherStudentsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>(
    loadSavedStudentNotes
  );

  // Selected student modal state
  const [selectedStudent, setSelectedStudent] =
    useState<TeacherStudentRecord | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [smsSentForId, setSmsSentForId] = useState<string | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (title: string, message: string, tone: 'teal' | 'blue' = 'teal') => {
      setToast({
        id: Date.now(),
        title,
        message,
        tone,
      });
    },
    []
  );

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Body scroll lock & Escape key handling for Student Profile Modal
  useEffect(() => {
    if (!selectedStudent) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedStudent(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedStudent]);

  // Filtered students list
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const queryDigits = q.replace(/\D/g, '');

    return INITIAL_TEACHER_STUDENTS.filter((student) => {
      if (selectedClass !== 'all' && student.classId !== selectedClass) {
        return false;
      }
      if (!q) return true;

      const phoneDigits = student.parentPhone.replace(/\D/g, '');
      return (
        student.name.toLowerCase().includes(q) ||
        student.rollNo.toLowerCase().includes(q) ||
        student.parentPhone.toLowerCase().includes(q) ||
        (queryDigits.length >= 3 && phoneDigits.includes(queryDigits)) ||
        student.parentName.toLowerCase().includes(q) ||
        student.classSection.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedClass]);

  // Dynamic KPI summary stats computed from filtered students
  const summaryStats = useMemo(() => {
    const count = filteredStudents.length;
    if (count === 0) {
      return {
        count: 0,
        avgAttendance: null as number | null,
        avgScore: null as number | null,
        honorRollCount: 0,
        lowAttendanceCount: 0,
      };
    }

    const totalAttendance = filteredStudents.reduce(
      (sum, stu) => sum + stu.attendancePct,
      0
    );
    const totalScore = filteredStudents.reduce(
      (sum, stu) => sum + stu.avgScore,
      0
    );
    const honorRollCount = filteredStudents.filter((stu) =>
      isHonorRollGrade(stu.avgGrade)
    ).length;
    const lowAttendanceCount = filteredStudents.filter(
      (stu) => stu.attendancePct < 85
    ).length;

    return {
      count,
      avgAttendance: totalAttendance / count,
      avgScore: totalScore / count,
      honorRollCount,
      lowAttendanceCount,
    };
  }, [filteredStudents]);

  const activeSectionMeta =
    selectedClass !== 'all' ? CLASS_BY_ID[selectedClass] ?? null : null;

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedClass !== 'all';

  const handleOpenStudent = (student: TeacherStudentRecord) => {
    setSelectedStudent(student);
    setNoteDraft(savedNotes[student.id] ?? student.recentNote);
    setNoteError(null);
    setSmsSentForId(null);
  };

  const handleCloseModal = () => {
    setSelectedStudent(null);
    setNoteError(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedClass('all');
  };

  const handleCopyContact = async (
    value: string,
    key: string,
    toastTitle: string,
    toastMessage: string,
    event?: React.MouseEvent
  ) => {
    if (event) {
      event.stopPropagation();
    }
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
      showToast(toastTitle, toastMessage, 'blue');
    } else {
      showToast('Copy Unavailable', `Please copy manually: ${value}`, 'blue');
    }
  };

  const handleSaveObservationNote = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedStudent) return;

    const trimmed = noteDraft.trim();
    if (!trimmed) {
      setNoteError('Observation note cannot be empty. Enter a brief progress remark.');
      return;
    }

    const nextNotes = {
      ...savedNotes,
      [selectedStudent.id]: trimmed,
    };

    setSavedNotes(nextNotes);
    persistStudentNotes(nextNotes);
    setNoteDraft(trimmed);
    setNoteError(null);

    showToast(
      'Observation Note Saved',
      `Progress note updated for ${selectedStudent.name} (${selectedStudent.rollNo}).`,
      'teal'
    );
  };

  const handleResetNoteToDefault = () => {
    if (!selectedStudent) return;
    const nextNotes = { ...savedNotes };
    delete nextNotes[selectedStudent.id];
    setSavedNotes(nextNotes);
    persistStudentNotes(nextNotes);
    setNoteDraft(selectedStudent.recentNote);
    setNoteError(null);

    showToast(
      'Default Note Restored',
      `Restored original observation remark for ${selectedStudent.name}.`,
      'blue'
    );
  };

  const handleSendProgressSms = () => {
    if (!selectedStudent) return;
    const targetId = selectedStudent.id;
    setSmsSentForId(targetId);
    window.setTimeout(() => {
      setSmsSentForId((current) => (current === targetId ? null : current));
    }, 2800);

    showToast(
      'Guardian SMS Dispatched',
      `Progress summary dispatched to ${selectedStudent.parentName} (${selectedStudent.parentPhone})`,
      'teal'
    );
  };

  const selectedStudentClassMeta = selectedStudent
    ? CLASS_BY_ID[selectedStudent.classId] ?? null
    : null;

  const selectedStudentEffectiveNote = selectedStudent
    ? savedNotes[selectedStudent.id] ?? selectedStudent.recentNote
    : '';

  const hasUnsavedNoteChanges = selectedStudent
    ? noteDraft.trim() !== selectedStudentEffectiveNote.trim()
    : false;

  const hasCustomSavedNote = selectedStudent
    ? savedNotes[selectedStudent.id] !== undefined &&
      savedNotes[selectedStudent.id] !== selectedStudent.recentNote
    : false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: MOTION_EASE }}
      className="space-y-6"
    >
      {/* 1. Header & Controls Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0e2c62] sm:text-[28px] dark:text-slate-50">
            My Students
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Directory of students enrolled across your assigned classes.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative w-full sm:w-80 lg:w-[340px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, roll no, or parent phone..."
              aria-label="Search students by name, roll number, or parent phone"
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700/90 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Class Section Filter Dropdown */}
          <div className="relative w-full sm:w-48">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              aria-label="Filter by class section"
              className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-3.5 pr-9 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:border-[#0066b3]/50 focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700/90 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-[#00a98d]/60 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
            >
              {CLASS_FILTER_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-white text-slate-900 dark:bg-[#0b1528] dark:text-slate-100"
                >
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          </div>
        </div>
      </div>

      {/* 2. Compact Summary Strip (4 KPI Cards) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Showing / Enrolled */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Showing Students
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {summaryStats.count}
            </span>
            <span className="font-mono-code text-xs font-medium text-slate-400 dark:text-slate-500">
              / {TOTAL_ENROLLED_COUNT} Enrolled
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeSectionMeta
              ? `${activeSectionMeta.studentCount} in ${activeSectionMeta.classLabel} · 4 sections`
              : 'Across 4 assigned sections'}
          </p>
        </div>

        {/* KPI 2: Avg Attendance % */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg Attendance
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {summaryStats.avgAttendance !== null
                ? `${summaryStats.avgAttendance.toFixed(1)}%`
                : '—'}
            </span>
          </div>
          <p className="mt-1 text-xs">
            {summaryStats.count === 0 ? (
              <span className="text-slate-400 dark:text-slate-500">
                No students in filter
              </span>
            ) : summaryStats.lowAttendanceCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-[#fec907]">
                <AlertTriangle className="h-3 w-3" />
                {summaryStats.lowAttendanceCount} below 85% threshold
              </span>
            ) : (
              <span className="font-medium text-[#008972] dark:text-[#2dd4bf]">
                All shown above 85% target
              </span>
            )}
          </p>
        </div>

        {/* KPI 3: Class Avg Score % */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Class Avg Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {summaryStats.avgScore !== null
                ? `${summaryStats.avgScore.toFixed(1)}%`
                : '—'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summaryStats.avgScore !== null
              ? getScoreStandingLabel(summaryStats.avgScore)
              : 'No scores to compute'}
          </p>
        </div>

        {/* KPI 4: Honor Roll (A+ / A count) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Honor Roll
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {summaryStats.honorRollCount}
            </span>
            {summaryStats.count > 0 && (
              <span className="font-mono-code text-xs font-medium text-slate-400 dark:text-slate-500">
                / {summaryStats.count} shown
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Distinction &amp; merit (A+ / A)
          </p>
        </div>
      </div>

      {/* 3. Students Directory Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        {filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="font-display mt-3.5 text-base font-bold text-slate-900 dark:text-slate-100">
              No matching students found
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              No enrolled records matched{' '}
              {searchQuery.trim() ? (
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              ) : (
                'the current filter'
              )}
              {activeSectionMeta ? ` in ${activeSectionMeta.classLabel}` : ''}. Try
              adjusting your search terms or reset the active filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0066b3] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white dark:bg-[#00a98d] dark:hover:bg-[#00947b]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                    <th className="px-5 py-3.5">ROLL NO</th>
                    <th className="px-4 py-3.5">STUDENT NAME</th>
                    <th className="px-4 py-3.5">CLASS / SECTION</th>
                    <th className="px-4 py-3.5">ATTENDANCE</th>
                    <th className="px-4 py-3.5">AVG. GRADE</th>
                    <th className="px-5 py-3.5 text-right">CONTACT PARENT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {filteredStudents.map((student) => {
                    const isLowAttendance = student.attendancePct < 85;
                    const rowCopyKey = `row-${student.id}`;
                    const isCopied = copiedKey === rowCopyKey;
                    const hasEditedNote =
                      savedNotes[student.id] !== undefined &&
                      savedNotes[student.id] !== student.recentNote;

                    return (
                      <tr
                        key={student.id}
                        tabIndex={0}
                        onClick={() => handleOpenStudent(student)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleOpenStudent(student);
                          }
                        }}
                        className="group cursor-pointer transition-colors hover:bg-slate-50/90 focus:bg-slate-50 focus:outline-none dark:hover:bg-slate-900/50 dark:focus:bg-slate-900/60"
                      >
                        {/* ROLL NO */}
                        <td className="whitespace-nowrap px-5 py-3.5 align-middle">
                          <span className="font-mono-code text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {student.rollNo}
                          </span>
                        </td>

                        {/* STUDENT NAME */}
                        <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold tracking-wide text-white shadow-2xs keep-white ${getAvatarClasses(
                                student.classId
                              )}`}
                            >
                              {student.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-[#2dd4bf]">
                                  {student.name}
                                </span>
                                {hasEditedNote && (
                                  <span
                                    title="Custom observation note saved"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]"
                                  >
                                    <FileText className="h-2.5 w-2.5" />
                                    Note
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                {student.parentName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* CLASS / SECTION */}
                        <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getSectionPillClasses(
                              student.classId
                            )}`}
                          >
                            {student.classSection}
                          </span>
                        </td>

                        {/* ATTENDANCE */}
                        <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono-code inline-flex items-center gap-1 text-xs font-bold ${
                                isLowAttendance
                                  ? 'text-amber-700 dark:text-[#fec907]'
                                  : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {student.attendancePct}%
                              {isLowAttendance && (
                                <AlertTriangle
                                  className="h-3.5 w-3.5 text-amber-500 dark:text-[#fec907]"
                                  aria-label="Below 85% attendance threshold"
                                />
                              )}
                            </span>
                            <div
                              className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                              aria-hidden="true"
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${getAttendanceBarColor(
                                  student.attendancePct
                                )}`}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, student.attendancePct)
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* AVG. GRADE */}
                        <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${getGradeBadgeClasses(
                              student.avgGrade,
                              student.avgScore
                            )}`}
                          >
                            <span>{student.avgGrade}</span>
                            <span className="font-mono-code font-semibold opacity-90">
                              ({student.avgScore}%)
                            </span>
                          </span>
                        </td>

                        {/* CONTACT PARENT */}
                        <td className="whitespace-nowrap px-5 py-3.5 text-right align-middle">
                          <div className="inline-flex items-center justify-end gap-2">
                            <span className="font-mono-code text-xs font-medium text-slate-600 dark:text-slate-300">
                              {student.parentPhone}
                            </span>
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopyContact(
                                  student.parentPhone,
                                  rowCopyKey,
                                  'Guardian Phone Copied',
                                  `${student.parentPhone} · ${student.parentName}`,
                                  e
                                )
                              }
                              title={`Copy ${student.parentName}'s phone number`}
                              aria-label={`Copy guardian phone number for ${student.name}`}
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                                isCopied
                                  ? 'border-[#00a98d]/40 bg-[#00a98d]/15 text-[#008972] dark:border-[#00a98d]/40 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                                  : 'border-slate-200/80 bg-slate-50/80 text-slate-500 hover:border-[#0066b3]/40 hover:bg-white hover:text-[#0066b3] dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-[#00a98d]/50 dark:hover:text-[#2dd4bf]'
                              }`}
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Subtle Table Footer */}
            <div className="flex flex-col justify-between gap-2 border-t border-slate-200/70 bg-slate-50/60 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/35 dark:text-slate-400">
              <span>
                Displaying{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  {filteredStudents.length}
                </strong>{' '}
                featured student profile{filteredStudents.length === 1 ? '' : 's'}
                {activeSectionMeta
                  ? ` in ${activeSectionMeta.classLabel}`
                  : ` (${TOTAL_ENROLLED_COUNT} enrolled across 4 sections)`}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                <MessageSquare className="h-3.5 w-3.5 text-[#00a98d]" />
                Select any row to view guardian info &amp; save observation notes
              </span>
            </div>
          </>
        )}
      </div>

      {/* 4. Interactive Student Profile & Guardian Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="teacher-student-modal-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Dialog Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-5 sm:px-6 dark:border-slate-800">
                <div className="flex min-w-0 items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold tracking-wide text-white shadow-sm keep-white ${getAvatarClasses(
                      selectedStudent.classId
                    )}`}
                  >
                    {selectedStudent.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        id="teacher-student-modal-title"
                        className="font-display truncate text-lg font-bold tracking-tight text-[#0e2c62] sm:text-xl dark:text-slate-50"
                      >
                        {selectedStudent.name}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getSectionPillClasses(
                          selectedStudent.classId
                        )}`}
                      >
                        {selectedStudent.classSection}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-code font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {selectedStudent.rollNo}
                      </span>
                      {selectedStudentClassMeta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {selectedStudentClassMeta.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{selectedStudentClassMeta.room}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close student profile modal"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {/* Performance Snapshot */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Attendance Metric */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Attendance Rate
                      </span>
                      {selectedStudent.attendancePct < 85 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                          <AlertTriangle className="h-3 w-3" />
                          Below 85%
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#00a98d]/12 px-2 py-0.5 text-[10px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                          Good Standing
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span
                        className={`font-display text-2xl font-bold ${
                          selectedStudent.attendancePct < 85
                            ? 'text-amber-700 dark:text-[#fec907]'
                            : 'text-slate-900 dark:text-slate-50'
                        }`}
                      >
                        {selectedStudent.attendancePct}%
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Term-to-date verified
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${getAttendanceBarColor(
                          selectedStudent.attendancePct
                        )}`}
                        style={{ width: `${selectedStudent.attendancePct}%` }}
                      />
                    </div>
                  </div>

                  {/* Academic Grade Metric */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Average Grade &amp; Score
                      </span>
                      {isHonorRollGrade(selectedStudent.avgGrade) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fec907]/20 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                          <Award className="h-3 w-3" />
                          Honor Roll
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                        {selectedStudent.avgScore}%
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-code text-xs font-bold ${getGradeBadgeClasses(
                          selectedStudent.avgGrade,
                          selectedStudent.avgScore
                        )}`}
                      >
                        {selectedStudent.avgGrade} ({selectedStudent.avgScore}%)
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {selectedStudentClassMeta
                        ? `${selectedStudentClassMeta.scheduleDays} · ${selectedStudentClassMeta.timeSlot}`
                        : 'Assigned class performance'}
                    </p>
                  </div>
                </div>

                {/* Guardian Details Card */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Guardian Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Parent Name */}
                    <div className="rounded-lg border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]/70">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Parent / Guardian
                      </p>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {selectedStudent.parentName}
                      </p>
                    </div>

                    {/* Parent Phone + Copy */}
                    <div className="rounded-lg border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]/70">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <Phone className="h-3 w-3" />
                        Phone Number
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-mono-code text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {selectedStudent.parentPhone}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyContact(
                              selectedStudent.parentPhone,
                              'modal-phone',
                              'Guardian Phone Copied',
                              `${selectedStudent.parentPhone} · ${selectedStudent.parentName}`
                            )
                          }
                          aria-label="Copy guardian phone number"
                          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            copiedKey === 'modal-phone'
                              ? 'bg-[#00a98d]/15 text-[#008972] dark:text-[#2dd4bf]'
                              : 'bg-white text-slate-600 shadow-2xs hover:text-[#0066b3] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-[#2dd4bf]'
                          }`}
                        >
                          {copiedKey === 'modal-phone' ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Parent Email + Copy */}
                    <div className="rounded-lg border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 sm:col-span-2 dark:border-slate-800 dark:bg-[#0b1528]/70">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <Mail className="h-3 w-3" />
                        Guardian Email
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="truncate font-mono-code text-xs font-medium text-slate-700 dark:text-slate-200">
                          {selectedStudent.parentEmail}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyContact(
                              selectedStudent.parentEmail,
                              'modal-email',
                              'Guardian Email Copied',
                              selectedStudent.parentEmail
                            )
                          }
                          aria-label="Copy guardian email address"
                          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            copiedKey === 'modal-email'
                              ? 'bg-[#00a98d]/15 text-[#008972] dark:text-[#2dd4bf]'
                              : 'bg-white text-slate-600 shadow-2xs hover:text-[#0066b3] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-[#2dd4bf]'
                          }`}
                        >
                          {copiedKey === 'modal-email' ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editable Teacher Observation / Progress Note */}
                <form
                  onSubmit={handleSaveObservationNote}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="teacher-observation-note"
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                        <FileText className="h-3.5 w-3.5" />
                      </span>
                      Teacher Observation / Progress Note
                    </label>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        hasUnsavedNoteChanges
                          ? 'bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                          : 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                      }`}
                    >
                      {hasUnsavedNoteChanges ? 'Unsaved changes' : 'Saved locally'}
                    </span>
                  </div>

                  <textarea
                    id="teacher-observation-note"
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      if (noteError) setNoteError(null);
                    }}
                    placeholder="Record academic progress, lab performance, or parent follow-up notes..."
                    className="w-full resize-none rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  />

                  {noteError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {noteError}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                      {noteDraft.trim().length} characters · Persists on this device
                    </span>

                    <div className="flex items-center gap-2">
                      {hasCustomSavedNote && (
                        <button
                          type="button"
                          onClick={handleResetNoteToDefault}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore Default
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={!hasUnsavedNoteChanges}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a98d] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-[#00947b] disabled:cursor-not-allowed disabled:opacity-50 keep-white"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save Note
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex flex-col justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center gap-2">
                  {onNavigate && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          handleCloseModal();
                          onNavigate('teacher-attendance');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <CalendarCheck2 className="h-3.5 w-3.5" />
                        Attendance Log
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleCloseModal();
                          onNavigate('teacher-exams');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Exam Grading
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleSendProgressSms}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white ${
                      smsSentForId === selectedStudent.id
                        ? 'bg-[#00a98d] hover:bg-[#00947b]'
                        : 'bg-gradient-to-r from-[#0e2c62] to-[#0066b3] hover:from-[#0b2350] hover:to-[#005596]'
                    }`}
                  >
                    {smsSentForId === selectedStudent.id ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Progress SMS Sent
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        Send Progress SMS to Guardian
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[60] flex max-w-md items-start gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.tone === 'teal'
                  ? 'bg-[#00a98d]/15 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                  : 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default TeacherStudentsPage;
