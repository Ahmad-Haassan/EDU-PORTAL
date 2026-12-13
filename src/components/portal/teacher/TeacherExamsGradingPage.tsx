import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  Filter,
  RotateCcw,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_EXAMS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  calculateLetterGrade,
  type TeacherExamRow,
} from '../../../data/teacherWorkspaceData';

const CLASS_FILTER_OPTIONS = [
  'All Classes',
  'Grade 10-A',
  'Grade 10-B',
  'Grade 9-A',
  'Grade 9-B',
] as const;

type ClassFilterOption = (typeof CLASS_FILTER_OPTIONS)[number];

const MAX_THEORY = 70;
const MAX_PRACTICAL = 30;
const MAX_TOTAL = MAX_THEORY + MAX_PRACTICAL;
const PASS_THRESHOLD = 50;
const DISTINCTION_THRESHOLD = 80;

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

interface PersistedExamPayload {
  rows: TeacherExamRow[];
  publishedTimeLabel: string | null;
  publishedAtIso: string | null;
}

interface ToastNotice {
  id: number;
  kind: 'publish' | 'export' | 'reset';
  title: string;
  detail?: string;
}

function clampMark(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value)));
}

function cloneDefaultRows(): TeacherExamRow[] {
  return INITIAL_TEACHER_EXAMS.map((row) => ({ ...row }));
}

function sanitizeRow(raw: Partial<TeacherExamRow>, fallback?: TeacherExamRow): TeacherExamRow | null {
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : fallback?.id;
  const rollNo = typeof raw.rollNo === 'string' && raw.rollNo.trim() ? raw.rollNo : fallback?.rollNo;
  const studentName =
    typeof raw.studentName === 'string' && raw.studentName.trim()
      ? raw.studentName
      : fallback?.studentName;
  const classId =
    typeof raw.classId === 'string' && raw.classId.trim() ? raw.classId : fallback?.classId;
  const classSection =
    typeof raw.classSection === 'string' && raw.classSection.trim()
      ? raw.classSection
      : fallback?.classSection;

  if (!id || !rollNo || !studentName || !classId || !classSection) {
    return null;
  }

  return {
    id,
    rollNo,
    studentName,
    classId,
    classSection,
    theory: clampMark(Number(raw.theory ?? fallback?.theory ?? 0), MAX_THEORY),
    practical: clampMark(Number(raw.practical ?? fallback?.practical ?? 0), MAX_PRACTICAL),
  };
}

function loadInitialExamState(): PersistedExamPayload {
  if (typeof window === 'undefined') {
    return { rows: cloneDefaultRows(), publishedTimeLabel: null, publishedAtIso: null };
  }

  try {
    const stored = window.localStorage.getItem(TEACHER_STORAGE_KEYS.exams);
    if (!stored) {
      return { rows: cloneDefaultRows(), publishedTimeLabel: null, publishedAtIso: null };
    }

    const parsed: unknown = JSON.parse(stored);

    // Support both structured payload and legacy plain array
    if (Array.isArray(parsed)) {
      const sanitized = parsed
        .map((item, idx) =>
          sanitizeRow(item as Partial<TeacherExamRow>, INITIAL_TEACHER_EXAMS[idx])
        )
        .filter((item): item is TeacherExamRow => item !== null);

      if (sanitized.length > 0) {
        return { rows: sanitized, publishedTimeLabel: null, publishedAtIso: null };
      }
    } else if (parsed && typeof parsed === 'object') {
      const candidate = parsed as Partial<PersistedExamPayload>;
      if (Array.isArray(candidate.rows)) {
        const sanitized = candidate.rows
          .map((item, idx) =>
            sanitizeRow(item as Partial<TeacherExamRow>, INITIAL_TEACHER_EXAMS[idx])
          )
          .filter((item): item is TeacherExamRow => item !== null);

        if (sanitized.length > 0) {
          return {
            rows: sanitized,
            publishedTimeLabel:
              typeof candidate.publishedTimeLabel === 'string'
                ? candidate.publishedTimeLabel
                : null,
            publishedAtIso:
              typeof candidate.publishedAtIso === 'string' ? candidate.publishedAtIso : null,
          };
        }
      }
    }
  } catch {
    // Fallback cleanly to initial demo dataset
  }

  return { rows: cloneDefaultRows(), publishedTimeLabel: null, publishedAtIso: null };
}

function areExamRowsEqual(a: TeacherExamRow[], b: TeacherExamRow[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((row, idx) => {
    const other = b[idx];
    return (
      other !== undefined &&
      row.id === other.id &&
      row.theory === other.theory &&
      row.practical === other.practical
    );
  });
}

function formatCurrentTimeHHMM(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function getGradePillClasses(grade: string): string {
  switch (grade) {
    case 'A+':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf] dark:border-[#00a98d]/35';
    case 'A':
      return 'bg-blue-50 text-[#0066b3] border-blue-200/90 dark:bg-[#0066b3]/25 dark:text-[#60b0f4] dark:border-[#0066b3]/40';
    case 'B+':
      return 'bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/35';
    case 'B':
      return 'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-[#fec907]/15 dark:text-[#fec907] dark:border-[#fec907]/35';
    case 'C':
    case 'D':
      return 'bg-orange-50 text-orange-700 border-orange-200/90 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/35';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/35';
  }
}

function getProgressBarColor(total: number): string {
  if (total >= 90) return 'bg-[#00a98d]';
  if (total >= 80) return 'bg-[#0066b3] dark:bg-[#38bdf8]';
  if (total >= 70) return 'bg-[#fec907]';
  if (total >= 50) return 'bg-orange-500';
  return 'bg-rose-500';
}

export function TeacherExamsGradingPage() {
  const [initialPayload] = useState<PersistedExamPayload>(loadInitialExamState);
  const [examRows, setExamRows] = useState<TeacherExamRow[]>(() =>
    initialPayload.rows.map((row) => ({ ...row }))
  );
  const [lastPublishedRows, setLastPublishedRows] = useState<TeacherExamRow[]>(() =>
    initialPayload.rows.map((row) => ({ ...row }))
  );
  const [publishedTimeLabel, setPublishedTimeLabel] = useState<string | null>(
    initialPayload.publishedTimeLabel
  );
  const [classFilter, setClassFilter] = useState<ClassFilterOption>('All Classes');
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Keyboard Escape handling for modal & toast
  useEffect(() => {
    if (!resetModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setResetModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetModalOpen]);

  const showToast = (title: string, detail?: string, kind: ToastNotice['kind'] = 'publish') => {
    setToast({ id: Date.now(), title, detail, kind });
  };

  const filteredRows = useMemo(() => {
    if (classFilter === 'All Classes') return examRows;
    return examRows.filter((row) => row.classSection === classFilter);
  }, [examRows, classFilter]);

  const hasUnsavedChanges = useMemo(
    () => !areExamRowsEqual(examRows, lastPublishedRows),
    [examRows, lastPublishedRows]
  );

  const isDifferentFromDemo = useMemo(
    () => !areExamRowsEqual(examRows, INITIAL_TEACHER_EXAMS) || publishedTimeLabel !== null,
    [examRows, publishedTimeLabel]
  );

  const lastPublishedById = useMemo(() => {
    const map = new Map<string, TeacherExamRow>();
    for (const row of lastPublishedRows) {
      map.set(row.id, row);
    }
    return map;
  }, [lastPublishedRows]);

  // Live analytics computed directly from visible rows as inputs change
  const analytics = useMemo(() => {
    const count = filteredRows.length;
    if (count === 0) {
      return {
        average: 0,
        avgTheory: 0,
        avgPractical: 0,
        highestScore: 0,
        topStudentLabel: '—',
        passRate: 0,
        passedCount: 0,
        distinctionCount: 0,
        aPlusCount: 0,
        aCount: 0,
        totalStudents: 0,
      };
    }

    let totalSum = 0;
    let theorySum = 0;
    let practicalSum = 0;
    let highestScore = -1;
    let topStudents: TeacherExamRow[] = [];
    let passedCount = 0;
    let distinctionCount = 0;
    let aPlusCount = 0;
    let aCount = 0;

    for (const row of filteredRows) {
      const total = row.theory + row.practical;
      totalSum += total;
      theorySum += row.theory;
      practicalSum += row.practical;

      if (total > highestScore) {
        highestScore = total;
        topStudents = [row];
      } else if (total === highestScore) {
        topStudents.push(row);
      }

      if (total >= PASS_THRESHOLD) {
        passedCount += 1;
      }

      if (total >= DISTINCTION_THRESHOLD) {
        distinctionCount += 1;
        const grade = calculateLetterGrade(total);
        if (grade === 'A+') aPlusCount += 1;
        else if (grade === 'A') aCount += 1;
      }
    }

    const primaryTop = topStudents[0];
    const topStudentLabel = primaryTop
      ? topStudents.length > 1
        ? `${primaryTop.studentName} +${topStudents.length - 1} tied`
        : `${primaryTop.studentName} (${primaryTop.rollNo})`
      : '—';

    return {
      average: totalSum / count,
      avgTheory: theorySum / count,
      avgPractical: practicalSum / count,
      highestScore: Math.max(0, highestScore),
      topStudentLabel,
      passRate: (passedCount / count) * 100,
      passedCount,
      distinctionCount,
      aPlusCount,
      aCount,
      totalStudents: count,
    };
  }, [filteredRows]);

  const handleMarkChange = (
    rowId: string,
    field: 'theory' | 'practical',
    rawValue: string
  ) => {
    const max = field === 'theory' ? MAX_THEORY : MAX_PRACTICAL;
    const draftKey = `${rowId}:${field}`;

    if (rawValue.trim() === '') {
      setDraftInputs((prev) => ({ ...prev, [draftKey]: '' }));
      setExamRows((prev) =>
        prev.map((row) => (row.id === rowId ? { ...row, [field]: 0 } : row))
      );
      return;
    }

    const digitsOnly = rawValue.replace(/[^\d]/g, '');
    if (digitsOnly === '') {
      return;
    }

    const parsed = parseInt(digitsOnly, 10);
    if (Number.isNaN(parsed)) return;

    const clamped = clampMark(parsed, max);
    setDraftInputs((prev) => ({ ...prev, [draftKey]: String(clamped) }));
    setExamRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, [field]: clamped } : row))
    );
  };

  const handleMarkBlur = (rowId: string, field: 'theory' | 'practical') => {
    const draftKey = `${rowId}:${field}`;
    setDraftInputs((prev) => {
      if (!(draftKey in prev)) return prev;
      const next = { ...prev };
      delete next[draftKey];
      return next;
    });
  };

  const handleMarkKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (['e', 'E', '+', '-', '.'].includes(event.key)) {
      event.preventDefault();
    }
  };

  const handlePublishResults = () => {
    const now = new Date();
    const timeLabel = formatCurrentTimeHHMM(now);
    const snapshot = examRows.map((row) => ({
      ...row,
      theory: clampMark(row.theory, MAX_THEORY),
      practical: clampMark(row.practical, MAX_PRACTICAL),
    }));

    const payload: PersistedExamPayload = {
      rows: snapshot,
      publishedTimeLabel: timeLabel,
      publishedAtIso: now.toISOString(),
    };

    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.exams, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }

    setDraftInputs({});
    setExamRows(snapshot);
    setLastPublishedRows(snapshot);
    setPublishedTimeLabel(timeLabel);

    const publishedCount = filteredRows.length;
    const studentWord = publishedCount === 1 ? 'student' : 'students';
    const scopeDetail =
      classFilter === 'All Classes'
        ? `${TEACHER_IDENTITY.campus} · Synced at ${timeLabel}`
        : `${classFilter} · All ${snapshot.length} exam records synced at ${timeLabel}`;

    showToast(
      `Mid-Term Examination results published for ${publishedCount} ${studentWord}!`,
      scopeDetail,
      'publish'
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Roll No',
      'Student',
      'Class',
      'Theory (70)',
      'Practical (30)',
      'Total (100)',
      'Grade',
      'Status',
    ];

    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredRows.map((row) => {
        const total = row.theory + row.practical;
        const grade = calculateLetterGrade(total);
        const status = total >= PASS_THRESHOLD ? 'Pass' : 'Fail';
        return [
          row.rollNo,
          row.studentName,
          row.classSection,
          row.theory,
          row.practical,
          total,
          grade,
          status,
        ]
          .map(escapeCsvCell)
          .join(',');
      }),
    ];

    const csvContent = `\uFEFF${lines.join('\r\n')}`;
    const slug = classFilter.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const fileName = `midterm-exam-marks-${slug}-2026.csv`;

    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);

      showToast(
        `CSV marks sheet exported (${filteredRows.length} ${
          filteredRows.length === 1 ? 'record' : 'records'
        })`,
        fileName,
        'export'
      );
    } catch {
      showToast('Unable to export CSV in this browser session.', undefined, 'export');
    }
  };

  const handleRequestReset = () => {
    if (!isDifferentFromDemo) {
      showToast(
        'Marks are already at the default demo baseline.',
        'Edit any Theory or Practical score to test live grading.',
        'reset'
      );
      return;
    }
    setResetModalOpen(true);
  };

  const handleConfirmReset = () => {
    const freshDefaults = cloneDefaultRows();
    try {
      window.localStorage.removeItem(TEACHER_STORAGE_KEYS.exams);
    } catch {
      // Ignore storage errors silently
    }
    setDraftInputs({});
    setExamRows(freshDefaults);
    setLastPublishedRows(freshDefaults);
    setPublishedTimeLabel(null);
    setResetModalOpen(false);
    showToast(
      'Demo marks restored to default Mid-Term baseline.',
      `${freshDefaults.length} student mark sheets reset`,
      'reset'
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Header Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
            Exams &amp; Grading
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enter and publish Mid-Term Examination marks (Max: 100).
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Class Filter Select */}
          <div className="relative">
            <Filter
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
            <select
              value={classFilter}
              onChange={(event) => setClassFilter(event.target.value as ClassFilterOption)}
              aria-label="Filter marks by class"
              className="appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] pl-9 pr-9 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-xs outline-none transition-colors hover:border-[#0066b3]/50 focus:border-[#0066b3] dark:focus:border-[#38bdf8] focus:ring-2 focus:ring-[#0066b3]/20 cursor-pointer"
            >
              {CLASS_FILTER_OPTIONS.map((option) => (
                <option
                  key={option}
                  value={option}
                  className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
                >
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
          </div>

          {/* Export CSV Outline Button */}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-xs transition-all hover:border-[#0066b3]/50 hover:text-[#0e2c62] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70 active:scale-[0.98] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#0066b3] dark:text-[#38bdf8]" />
            <span>Export CSV</span>
          </button>

          {/* Primary Publish Results CTA */}
          <button
            type="button"
            onClick={handlePublishResults}
            className="keep-white relative inline-flex items-center gap-2 rounded-xl bg-[#0e2c62] hover:bg-[#0066b3] dark:bg-[#0066b3] dark:hover:bg-[#0078d4] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
            <span>Publish Results</span>
            {hasUnsavedChanges && (
              <span
                aria-label="Unsaved changes pending publication"
                className="ml-0.5 h-2 w-2 rounded-full bg-[#fec907] ring-2 ring-white/40"
              />
            )}
          </button>
        </div>
      </div>

      {/* Live Exam Analytics Mini-Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Class Average */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: MOTION_EASE, delay: 0.02 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              Class Average
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4] shrink-0">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
              {analytics.average.toFixed(1)}
            </span>
            <span className="font-mono-code text-xs font-medium text-slate-400 dark:text-slate-500">
              / {MAX_TOTAL}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-code truncate">
            T: {analytics.avgTheory.toFixed(1)} · P: {analytics.avgPractical.toFixed(1)}
          </p>
        </motion.div>

        {/* Highest Score */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: MOTION_EASE, delay: 0.06 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              Highest Score
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907] shrink-0">
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
              {analytics.highestScore}
            </span>
            <span className="font-mono-code text-xs font-medium text-slate-400 dark:text-slate-500">
              / {MAX_TOTAL}
            </span>
          </div>
          <p
            title={analytics.topStudentLabel}
            className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 truncate"
          >
            {analytics.topStudentLabel}
          </p>
        </motion.div>

        {/* Pass Rate */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: MOTION_EASE, delay: 0.1 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              Pass Rate
            </span>
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl shrink-0 ${
                analytics.passRate < 100
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-[#00a98d]/12 text-[#008f77] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
              {Number.isInteger(analytics.passRate)
                ? `${analytics.passRate}%`
                : `${analytics.passRate.toFixed(1)}%`}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-code truncate">
            &ge; {PASS_THRESHOLD}% · {analytics.passedCount}/{analytics.totalStudents} passed
          </p>
        </motion.div>

        {/* A+ / A Distinctions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: MOTION_EASE, delay: 0.14 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              A+ / A Distinctions
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-indigo-500/20 dark:text-indigo-300 shrink-0">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
              {analytics.distinctionCount}
            </span>
            <span className="font-mono-code text-xs font-medium text-slate-400 dark:text-slate-500">
              / {analytics.totalStudents}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-code truncate">
            {analytics.aPlusCount} A+ · {analytics.aCount} A (&ge; {DISTINCTION_THRESHOLD})
          </p>
        </motion.div>
      </div>

      {/* Interactive Mid-Term Marks Entry Table Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: MOTION_EASE, delay: 0.08 }}
        aria-label="Mid-Term Examination Marks Table"
        className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        {/* Table Header Bar */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-base font-bold text-[#0e2c62] dark:text-slate-100">
              Mid-Term Marks Register
            </h3>

            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-xs font-mono-code font-medium text-slate-600 dark:text-slate-300">
              {filteredRows.length} {filteredRows.length === 1 ? 'student' : 'students'}
            </span>

            {/* Published / Unsaved Status Pill */}
            {hasUnsavedChanges ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-[#fec907]/30 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#fec907] animate-pulse" />
                <span>Unsaved edits</span>
              </span>
            ) : publishedTimeLabel ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span className="font-mono-code">Published · {publishedTimeLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Draft · Ready to publish</span>
              </span>
            )}
          </div>

          {/* Subtle Reset Demo Marks Action */}
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs font-mono-code text-slate-400 dark:text-slate-500">
              Theory 0–{MAX_THEORY} · Practical 0–{MAX_PRACTICAL}
            </span>
            <button
              type="button"
              onClick={handleRequestReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Marks</span>
            </button>
          </div>
        </div>

        {/* Marks Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50">
                <th
                  scope="col"
                  className="py-3.5 pl-5 pr-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  ROLL NO
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  STUDENT
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  CLASS
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  THEORY ({MAX_THEORY})
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  PRACTICAL ({MAX_PRACTICAL})
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  TOTAL ({MAX_TOTAL})
                </th>
                <th
                  scope="col"
                  className="py-3.5 pl-3 pr-5 text-right text-[11px] font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400"
                >
                  GRADE
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 px-5 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No examination mark records found for{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {classFilter}
                    </span>
                    .
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const total = row.theory + row.practical;
                  const grade = calculateLetterGrade(total);
                  const savedRef = lastPublishedById.get(row.id);
                  const theoryChanged = savedRef !== undefined && savedRef.theory !== row.theory;
                  const practicalChanged =
                    savedRef !== undefined && savedRef.practical !== row.practical;
                  const rowChanged = theoryChanged || practicalChanged;

                  const theoryDraftKey = `${row.id}:theory`;
                  const practicalDraftKey = `${row.id}:practical`;
                  const theoryDisplayValue =
                    theoryDraftKey in draftInputs ? draftInputs[theoryDraftKey] : String(row.theory);
                  const practicalDisplayValue =
                    practicalDraftKey in draftInputs
                      ? draftInputs[practicalDraftKey]
                      : String(row.practical);

                  return (
                    <tr
                      key={row.id}
                      className={`group transition-colors ${
                        rowChanged
                          ? 'bg-blue-50/35 dark:bg-[#0066b3]/[0.06] hover:bg-blue-50/60 dark:hover:bg-[#0066b3]/10'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                      }`}
                    >
                      {/* ROLL NO */}
                      <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {row.rollNo}
                          </span>
                          {rowChanged && (
                            <span
                              title="Edited since last publish"
                              className="h-1.5 w-1.5 rounded-full bg-[#0066b3] dark:bg-[#38bdf8]"
                            />
                          )}
                        </div>
                      </td>

                      {/* STUDENT */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {row.studentName}
                        </span>
                      </td>

                      {/* CLASS */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {row.classSection}
                        </span>
                      </td>

                      {/* THEORY (70) */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={MAX_THEORY}
                          step={1}
                          value={theoryDisplayValue}
                          onKeyDown={handleMarkKeyDown}
                          onChange={(event) =>
                            handleMarkChange(row.id, 'theory', event.target.value)
                          }
                          onBlur={() => handleMarkBlur(row.id, 'theory')}
                          aria-label={`Theory marks out of ${MAX_THEORY} for ${row.studentName} (${row.rollNo})`}
                          className={`w-22 rounded-xl border px-3 py-1.5 text-center font-mono-code text-sm font-semibold outline-none transition-all ${
                            theoryChanged
                              ? 'border-[#0066b3]/60 dark:border-[#38bdf8]/60 bg-white dark:bg-[#0d182e] text-[#0e2c62] dark:text-slate-100 ring-1 ring-[#0066b3]/15'
                              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100'
                          } hover:border-[#0066b3]/50 focus:bg-white dark:focus:bg-[#0d182e] focus:border-[#0066b3] dark:focus:border-[#38bdf8] focus:ring-2 focus:ring-[#0066b3]/20`}
                        />
                      </td>

                      {/* PRACTICAL (30) */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={MAX_PRACTICAL}
                          step={1}
                          value={practicalDisplayValue}
                          onKeyDown={handleMarkKeyDown}
                          onChange={(event) =>
                            handleMarkChange(row.id, 'practical', event.target.value)
                          }
                          onBlur={() => handleMarkBlur(row.id, 'practical')}
                          aria-label={`Practical marks out of ${MAX_PRACTICAL} for ${row.studentName} (${row.rollNo})`}
                          className={`w-22 rounded-xl border px-3 py-1.5 text-center font-mono-code text-sm font-semibold outline-none transition-all ${
                            practicalChanged
                              ? 'border-[#0066b3]/60 dark:border-[#38bdf8]/60 bg-white dark:bg-[#0d182e] text-[#0e2c62] dark:text-slate-100 ring-1 ring-[#0066b3]/15'
                              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100'
                          } hover:border-[#0066b3]/50 focus:bg-white dark:focus:bg-[#0d182e] focus:border-[#0066b3] dark:focus:border-[#38bdf8] focus:ring-2 focus:ring-[#0066b3]/20`}
                        />
                      </td>

                      {/* TOTAL (100) */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <div className="font-mono-code text-sm">
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {total}
                            </span>
                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                              {' '}
                              / {MAX_TOTAL}
                            </span>
                          </div>
                          <div className="h-1 w-20 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(
                                total
                              )}`}
                              style={{ width: `${Math.min(100, Math.max(0, total))}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* GRADE */}
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex min-w-[44px] items-center justify-center rounded-full border px-2.5 py-0.5 font-mono-code text-xs font-bold transition-colors ${getGradePillClasses(
                            grade
                          )}`}
                        >
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Grading Scale Legend Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            <span className="font-sans font-semibold text-slate-600 dark:text-slate-300">
              Grade Key:
            </span>
            <span>A+ &ge;90</span>
            <span>A &ge;80</span>
            <span>B+ &ge;75</span>
            <span>B &ge;70</span>
            <span>C &ge;60</span>
            <span>D &ge;50</span>
            <span className="text-rose-600 dark:text-rose-400">F &lt;50</span>
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400">
            {TEACHER_IDENTITY.termLabel} · Mid-Term Assessment
          </span>
        </div>
      </motion.section>

      {/* Reset Demo Marks Confirmation Modal */}
      <AnimatePresence>
        {resetModalOpen && (
          <motion.div
            key="reset-marks-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-marks-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              onClick={() => setResetModalOpen(false)}
              className="absolute inset-0 bg-slate-950/50 dark:bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: MOTION_EASE }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4
                      id="reset-marks-modal-title"
                      className="font-display text-base font-bold text-[#0e2c62] dark:text-slate-100"
                    >
                      Reset Demo Marks?
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This restores all Mid-Term Theory &amp; Practical scores.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  aria-label="Close confirmation dialog"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Any edited or published Mid-Term marks saved in this browser will be replaced with
                the default campus demo mark sheet for all {INITIAL_TEACHER_EXAMS.length} students.
              </p>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="keep-white inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset Marks</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-[#0b1528]/95 backdrop-blur-md p-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  toast.kind === 'publish'
                    ? 'bg-[#00a98d]/15 text-[#008f77] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                    : toast.kind === 'export'
                    ? 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]'
                    : 'bg-amber-50 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                }`}
              >
                {toast.kind === 'publish' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : toast.kind === 'export' ? (
                  <Download className="h-4 w-4" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {toast.title}
                </p>
                {toast.detail && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {toast.detail}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherExamsGradingPage;
