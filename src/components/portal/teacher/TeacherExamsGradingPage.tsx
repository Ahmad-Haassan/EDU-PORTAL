import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Filter,
  GraduationCap,
  Printer,
  RotateCcw,
  Save,
  TrendingDown,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_EXAMS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  calculateLetterGrade,
  type TeacherExamRow,
} from '../../../data/teacherWorkspaceData';

const EXAM_TERMS = [
  'Mid-Term Examination 2026',
  'Term 1 Assessment 2026',
  'Pre-Board Mock 2026',
] as const;

type ExamTerm = (typeof EXAM_TERMS)[number];

const MAX_THEORY = 70;
const MAX_PRACTICAL = 30;
const MAX_TOTAL = MAX_THEORY + MAX_PRACTICAL;
const PASS_THRESHOLD = 50;

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

interface PersistedExamPayload {
  rows: TeacherExamRow[];
  byTerm?: Partial<Record<ExamTerm, TeacherExamRow[]>>;
  publishedTimeLabel: string | null;
  publishedAtIso: string | null;
}

interface ToastNotice {
  id: number;
  kind: 'publish' | 'reset' | 'print';
  title: string;
  detail?: string;
}

type RemarkLabel = 'Distinction' | 'Merit' | 'Credit' | 'Pass' | 'Needs Support';

function clampMark(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value)));
}

function getAutomaticRemark(total: number): RemarkLabel {
  if (total >= 90) return 'Distinction';
  if (total >= 80) return 'Merit';
  if (total >= 70) return 'Credit';
  if (total >= 50) return 'Pass';
  return 'Needs Support';
}

function getRemarkBadgeClasses(remark: RemarkLabel): string {
  switch (remark) {
    case 'Distinction':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf] dark:border-[#00a98d]/35';
    case 'Merit':
      return 'bg-indigo-50 text-[#4857a8] border-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/35';
    case 'Credit':
      return 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35';
    case 'Pass':
      return 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35';
  }
}

function getGradePillClasses(grade: string): string {
  switch (grade) {
    case 'A+':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf] dark:border-[#00a98d]/40';
    case 'A':
      return 'bg-indigo-50 text-[#4857a8] border-indigo-200/90 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/40';
    case 'B+':
      return 'bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/40';
    case 'B':
      return 'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35';
    case 'C':
    case 'D':
      return 'bg-orange-50 text-orange-700 border-orange-200/90 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/35';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/35';
  }
}

function getProgressBarColor(total: number): string {
  if (total >= 90) return 'bg-[#00a98d]';
  if (total >= 80) return 'bg-[#4857a8] dark:bg-indigo-400';
  if (total >= 70) return 'bg-sky-500';
  if (total >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function buildDefaultRowsForTerm(term: ExamTerm): TeacherExamRow[] {
  const theoryDelta =
    term === 'Mid-Term Examination 2026' ? 0 : term === 'Term 1 Assessment 2026' ? -3 : 2;
  const practicalDelta =
    term === 'Mid-Term Examination 2026' ? 0 : term === 'Term 1 Assessment 2026' ? -1 : 1;

  return INITIAL_TEACHER_EXAMS.map((row) => ({
    ...row,
    theory: clampMark(row.theory + theoryDelta, MAX_THEORY),
    practical: clampMark(row.practical + practicalDelta, MAX_PRACTICAL),
  }));
}

function buildAllDefaultTermRows(): Record<ExamTerm, TeacherExamRow[]> {
  return {
    'Mid-Term Examination 2026': buildDefaultRowsForTerm('Mid-Term Examination 2026'),
    'Term 1 Assessment 2026': buildDefaultRowsForTerm('Term 1 Assessment 2026'),
    'Pre-Board Mock 2026': buildDefaultRowsForTerm('Pre-Board Mock 2026'),
  };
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

function sanitizeRowsArray(rawArray: unknown, fallbackRows: TeacherExamRow[]): TeacherExamRow[] | null {
  if (!Array.isArray(rawArray)) return null;
  const sanitized = rawArray
    .map((item, idx) => sanitizeRow(item as Partial<TeacherExamRow>, fallbackRows[idx]))
    .filter((item): item is TeacherExamRow => item !== null);
  return sanitized.length > 0 ? sanitized : null;
}

function loadInitialExamState(): {
  byTerm: Record<ExamTerm, TeacherExamRow[]>;
  publishedTimeLabel: string | null;
} {
  const defaults = buildAllDefaultTermRows();

  if (typeof window === 'undefined') {
    return { byTerm: defaults, publishedTimeLabel: null };
  }

  try {
    const stored = window.localStorage.getItem(TEACHER_STORAGE_KEYS.exams);
    if (!stored) {
      return { byTerm: defaults, publishedTimeLabel: null };
    }

    const parsed: unknown = JSON.parse(stored);

    if (Array.isArray(parsed)) {
      const sanitized = sanitizeRowsArray(parsed, defaults['Mid-Term Examination 2026']);
      if (sanitized) {
        return {
          byTerm: { ...defaults, 'Mid-Term Examination 2026': sanitized },
          publishedTimeLabel: null,
        };
      }
    } else if (parsed && typeof parsed === 'object') {
      const candidate = parsed as Partial<PersistedExamPayload>;
      const merged: Record<ExamTerm, TeacherExamRow[]> = { ...defaults };

      if (candidate.byTerm && typeof candidate.byTerm === 'object') {
        for (const term of EXAM_TERMS) {
          const termRows = sanitizeRowsArray(candidate.byTerm[term], defaults[term]);
          if (termRows) {
            merged[term] = termRows;
          }
        }
      } else if (candidate.rows) {
        const sanitized = sanitizeRowsArray(candidate.rows, defaults['Mid-Term Examination 2026']);
        if (sanitized) {
          merged['Mid-Term Examination 2026'] = sanitized;
        }
      }

      return {
        byTerm: merged,
        publishedTimeLabel:
          typeof candidate.publishedTimeLabel === 'string' ? candidate.publishedTimeLabel : null,
      };
    }
  } catch {
    // Fallback cleanly to initial dataset
  }

  return { byTerm: defaults, publishedTimeLabel: null };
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

interface ReportCardSubjectLine {
  subject: string;
  isPrimaryTeacherSubject: boolean;
  theory: number;
  practical: number;
  total: number;
  classAvg: number;
  grade: string;
  remark: RemarkLabel;
}

function buildStudentReportSubjects(
  row: TeacherExamRow,
  primarySubject: string,
  sectionAvg: number
): ReportCardSubjectLine[] {
  const primaryTotal = row.theory + row.practical;
  const seed = row.rollNo.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const companionSpecs = [
    { subject: 'Mathematics', offsetT: -2, offsetP: -1, avgOffset: -2.4 },
    { subject: 'Physics', offsetT: -4, offsetP: 0, avgOffset: -3.1 },
    { subject: 'English Language', offsetT: 1, offsetP: -1, avgOffset: 0.6 },
    { subject: 'Urdu & Pakistan Studies', offsetT: -1, offsetP: 0, avgOffset: 1.2 },
  ];

  const primaryLine: ReportCardSubjectLine = {
    subject: primarySubject,
    isPrimaryTeacherSubject: true,
    theory: row.theory,
    practical: row.practical,
    total: primaryTotal,
    classAvg: Number(sectionAvg.toFixed(1)),
    grade: calculateLetterGrade(primaryTotal),
    remark: getAutomaticRemark(primaryTotal),
  };

  const companions: ReportCardSubjectLine[] = companionSpecs.map((spec, idx) => {
    const jitter = ((seed + idx * 7) % 5) - 2;
    const theory = clampMark(row.theory + spec.offsetT + jitter, MAX_THEORY);
    const practical = clampMark(row.practical + spec.offsetP + (jitter > 0 ? 1 : 0), MAX_PRACTICAL);
    const total = theory + practical;
    const classAvg = Number(Math.min(96, Math.max(60, sectionAvg + spec.avgOffset)).toFixed(1));
    return {
      subject: spec.subject,
      isPrimaryTeacherSubject: false,
      theory,
      practical,
      total,
      classAvg,
      grade: calculateLetterGrade(total),
      remark: getAutomaticRemark(total),
    };
  });

  return [primaryLine, ...companions];
}

export function TeacherExamsGradingPage() {
  const [initialLoaded] = useState(loadInitialExamState);
  const [selectedTerm, setSelectedTerm] = useState<ExamTerm>('Mid-Term Examination 2026');
  const [selectedClass, setSelectedClass] = useState<string>('All Sections');

  const [rowsByTerm, setRowsByTerm] = useState<Record<ExamTerm, TeacherExamRow[]>>(() => ({
    'Mid-Term Examination 2026': initialLoaded.byTerm['Mid-Term Examination 2026'].map((r) => ({ ...r })),
    'Term 1 Assessment 2026': initialLoaded.byTerm['Term 1 Assessment 2026'].map((r) => ({ ...r })),
    'Pre-Board Mock 2026': initialLoaded.byTerm['Pre-Board Mock 2026'].map((r) => ({ ...r })),
  }));

  const [publishedByTerm, setPublishedByTerm] = useState<Record<ExamTerm, TeacherExamRow[]>>(() => ({
    'Mid-Term Examination 2026': initialLoaded.byTerm['Mid-Term Examination 2026'].map((r) => ({ ...r })),
    'Term 1 Assessment 2026': initialLoaded.byTerm['Term 1 Assessment 2026'].map((r) => ({ ...r })),
    'Pre-Board Mock 2026': initialLoaded.byTerm['Pre-Board Mock 2026'].map((r) => ({ ...r })),
  }));

  const [publishedTimeLabel, setPublishedTimeLabel] = useState<string | null>(
    initialLoaded.publishedTimeLabel
  );
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [previewStudentId, setPreviewStudentId] = useState<string>('');
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const currentTermRows = rowsByTerm[selectedTerm];
  const lastPublishedRows = publishedByTerm[selectedTerm];

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Close report card modal on Escape
  useEffect(() => {
    if (!reportModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setReportModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reportModalOpen]);

  const showToast = (title: string, detail?: string, kind: ToastNotice['kind'] = 'publish') => {
    setToast({ id: Date.now(), title, detail, kind });
  };

  // Map classId -> TeacherClassSection for subject lookup
  const classInfoById = useMemo(() => {
    const map = new Map<string, (typeof INITIAL_TEACHER_CLASSES)[number]>();
    for (const cls of INITIAL_TEACHER_CLASSES) {
      map.set(cls.id, cls);
    }
    return map;
  }, []);

  // Compute live class averages per section from all rows in the active term
  const sectionAverageMap = useMemo(() => {
    const sums = new Map<string, { sum: number; count: number }>();
    for (const row of currentTermRows) {
      const total = row.theory + row.practical;
      const prev = sums.get(row.classSection) ?? { sum: 0, count: 0 };
      sums.set(row.classSection, { sum: prev.sum + total, count: prev.count + 1 });
    }
    const averages = new Map<string, number>();
    sums.forEach((val, key) => {
      averages.set(key, val.count > 0 ? val.sum / val.count : 0);
    });
    return averages;
  }, [currentTermRows]);

  const filteredRows = useMemo(() => {
    if (selectedClass === 'All Sections') return currentTermRows;
    return currentTermRows.filter((row) => row.classSection === selectedClass);
  }, [currentTermRows, selectedClass]);

  const hasUnsavedChanges = useMemo(
    () => !areExamRowsEqual(currentTermRows, lastPublishedRows),
    [currentTermRows, lastPublishedRows]
  );

  const lastPublishedById = useMemo(() => {
    const map = new Map<string, TeacherExamRow>();
    for (const row of lastPublishedRows) {
      map.set(row.id, row);
    }
    return map;
  }, [lastPublishedRows]);

  const summaryStats = useMemo(() => {
    const count = filteredRows.length;
    if (count === 0) {
      return {
        classAverage: 0,
        avgTheory: 0,
        avgPractical: 0,
        passRate: 0,
        passedCount: 0,
        distinctionCount: 0,
        highestScore: 0,
      };
    }

    let totalSum = 0;
    let theorySum = 0;
    let practicalSum = 0;
    let passedCount = 0;
    let distinctionCount = 0;
    let highestScore = 0;

    for (const row of filteredRows) {
      const total = row.theory + row.practical;
      totalSum += total;
      theorySum += row.theory;
      practicalSum += row.practical;
      if (total >= PASS_THRESHOLD) passedCount += 1;
      if (total >= 90) distinctionCount += 1;
      if (total > highestScore) highestScore = total;
    }

    return {
      classAverage: totalSum / count,
      avgTheory: theorySum / count,
      avgPractical: practicalSum / count,
      passRate: (passedCount / count) * 100,
      passedCount,
      distinctionCount,
      highestScore,
    };
  }, [filteredRows]);

  const handleMarkChange = (
    rowId: string,
    field: 'theory' | 'practical',
    rawValue: string
  ) => {
    const max = field === 'theory' ? MAX_THEORY : MAX_PRACTICAL;
    const draftKey = `${selectedTerm}:${rowId}:${field}`;

    if (rawValue.trim() === '') {
      setDraftInputs((prev) => ({ ...prev, [draftKey]: '' }));
      setRowsByTerm((prev) => ({
        ...prev,
        [selectedTerm]: prev[selectedTerm].map((row) =>
          row.id === rowId ? { ...row, [field]: 0 } : row
        ),
      }));
      return;
    }

    const digitsOnly = rawValue.replace(/[^\d]/g, '');
    if (digitsOnly === '') return;

    const parsed = parseInt(digitsOnly, 10);
    if (Number.isNaN(parsed)) return;

    const clamped = clampMark(parsed, max);
    setDraftInputs((prev) => ({ ...prev, [draftKey]: String(clamped) }));
    setRowsByTerm((prev) => ({
      ...prev,
      [selectedTerm]: prev[selectedTerm].map((row) =>
        row.id === rowId ? { ...row, [field]: clamped } : row
      ),
    }));
  };

  const handleMarkBlur = (rowId: string, field: 'theory' | 'practical') => {
    const draftKey = `${selectedTerm}:${rowId}:${field}`;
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

  const handleSaveAndPublish = () => {
    const now = new Date();
    const timeLabel = formatCurrentTimeHHMM(now);

    const sanitizedByTerm: Record<ExamTerm, TeacherExamRow[]> = {
      'Mid-Term Examination 2026': rowsByTerm['Mid-Term Examination 2026'].map((row) => ({
        ...row,
        theory: clampMark(row.theory, MAX_THEORY),
        practical: clampMark(row.practical, MAX_PRACTICAL),
      })),
      'Term 1 Assessment 2026': rowsByTerm['Term 1 Assessment 2026'].map((row) => ({
        ...row,
        theory: clampMark(row.theory, MAX_THEORY),
        practical: clampMark(row.practical, MAX_PRACTICAL),
      })),
      'Pre-Board Mock 2026': rowsByTerm['Pre-Board Mock 2026'].map((row) => ({
        ...row,
        theory: clampMark(row.theory, MAX_THEORY),
        practical: clampMark(row.practical, MAX_PRACTICAL),
      })),
    };

    const payload: PersistedExamPayload = {
      rows: sanitizedByTerm[selectedTerm],
      byTerm: sanitizedByTerm,
      publishedTimeLabel: timeLabel,
      publishedAtIso: now.toISOString(),
    };

    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.exams, JSON.stringify(payload));
    } catch {
      // Gracefully ignore storage quota restrictions
    }

    setDraftInputs({});
    setRowsByTerm(sanitizedByTerm);
    setPublishedByTerm(sanitizedByTerm);
    setPublishedTimeLabel(timeLabel);

    const count = filteredRows.length;
    showToast(
      `Results saved & published for ${count} ${count === 1 ? 'student' : 'students'}`,
      `${selectedTerm} · ${selectedClass} · Synced at ${timeLabel}`,
      'publish'
    );
  };

  const handleResetCurrentTerm = () => {
    const freshDefaults = buildDefaultRowsForTerm(selectedTerm);
    setDraftInputs({});
    setRowsByTerm((prev) => ({
      ...prev,
      [selectedTerm]: freshDefaults,
    }));
    showToast(
      `Restored default baseline marks`,
      `${selectedTerm} · Click "Save & Publish Results" to persist`,
      'reset'
    );
  };

  const openReportCardModal = (studentId?: string) => {
    const available = filteredRows.length > 0 ? filteredRows : currentTermRows;
    const chosenId =
      studentId && available.some((r) => r.id === studentId)
        ? studentId
        : available[0]?.id ?? '';
    setPreviewStudentId(chosenId);
    setReportModalOpen(true);
  };

  const modalStudentList = filteredRows.length > 0 ? filteredRows : currentTermRows;
  const activePreviewStudent =
    modalStudentList.find((r) => r.id === previewStudentId) ?? modalStudentList[0] ?? null;

  const previewSubjectRows = useMemo(() => {
    if (!activePreviewStudent) return [];
    const cls = classInfoById.get(activePreviewStudent.classId);
    const primarySubject = cls?.subject ?? 'Computer Science';
    const secAvg = sectionAverageMap.get(activePreviewStudent.classSection) ?? 85;
    return buildStudentReportSubjects(activePreviewStudent, primarySubject, secAvg);
  }, [activePreviewStudent, classInfoById, sectionAverageMap]);

  const previewOverall = useMemo(() => {
    if (previewSubjectRows.length === 0) {
      return {
        obtained: 0,
        maxTotal: 0,
        percentage: 0,
        grade: '—',
        remark: 'Pass' as RemarkLabel,
      };
    }
    const obtained = previewSubjectRows.reduce((sum, item) => sum + item.total, 0);
    const maxTotal = previewSubjectRows.length * MAX_TOTAL;
    const percentage = maxTotal > 0 ? (obtained / maxTotal) * 100 : 0;
    return {
      obtained,
      maxTotal,
      percentage,
      grade: calculateLetterGrade(percentage),
      remark: getAutomaticRemark(percentage),
    };
  }, [previewSubjectRows]);

  const handlePrintReportCard = () => {
    window.print();
    if (activePreviewStudent) {
      showToast(
        `Print dialog opened for ${activePreviewStudent.studentName}`,
        `${selectedTerm} · Official Report Card`,
        'print'
      );
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Exam Results &amp; Report Cards
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Official verified marksheets, inline marks entry, and class benchmark comparisons.
          </p>
        </div>

        {/* Right Controls: Term Selector, Class Filter, Preview Report Card */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Exam Term Dropdown */}
          <div className="relative">
            <Calendar
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
            <select
              value={selectedTerm}
              onChange={(event) => {
                setSelectedTerm(event.target.value as ExamTerm);
                setDraftInputs({});
              }}
              aria-label="Select examination term"
              className="appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] pl-9 pr-9 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-[0_1px_2px_rgba(14,44,98,0.04)] outline-none transition-colors hover:border-[#4857a8]/50 focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/20 cursor-pointer"
            >
              {EXAM_TERMS.map((term) => (
                <option
                  key={term}
                  value={term}
                  className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
                >
                  {term}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
          </div>

          {/* Class Filter Dropdown */}
          <div className="relative">
            <Filter
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
            <select
              value={selectedClass}
              onChange={(event) => setSelectedClass(event.target.value)}
              aria-label="Filter marks by class section"
              className="appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] pl-9 pr-9 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-[0_1px_2px_rgba(14,44,98,0.04)] outline-none transition-colors hover:border-[#4857a8]/50 focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/20 cursor-pointer"
            >
              <option
                value="All Sections"
                className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
              >
                All Sections
              </option>
              {INITIAL_TEACHER_CLASSES.map((cls) => (
                <option
                  key={cls.id}
                  value={cls.classLabel}
                  className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
                >
                  {cls.classLabel} · {cls.subject}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
            />
          </div>

          {/* Primary Indigo Button: Preview Report Card */}
          <button
            type="button"
            onClick={() => openReportCardModal()}
            className="keep-white inline-flex items-center gap-2 rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <FileText className="h-4 w-4 text-white shrink-0" />
            <span>Preview Report Card</span>
          </button>
        </div>
      </div>

      {/* Main Marksheet Table Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: MOTION_EASE }}
        aria-label="Official Exam Marksheet Table"
        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] overflow-hidden"
      >
        {/* Card Subheader Bar */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                <Award className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {selectedTerm}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedClass === 'All Sections'
                    ? 'All Assigned Sections · Verified Marksheet'
                    : `${selectedClass} · Verified Marksheet`}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              {filteredRows.length} {filteredRows.length === 1 ? 'student' : 'students'}
            </span>

            {hasUnsavedChanges ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>Unsaved changes</span>
              </span>
            ) : publishedTimeLabel ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Published · {publishedTimeLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Ready to publish</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline text-xs text-slate-400 dark:text-slate-500">
              Theory 0–{MAX_THEORY} · Practical 0–{MAX_PRACTICAL}
            </span>
            <button
              type="button"
              onClick={handleResetCurrentTerm}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Marksheet Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/50">
                <th
                  scope="col"
                  className="py-3.5 pl-5 pr-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  STUDENT
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  CLASS
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  THEORY ({MAX_THEORY})
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  PRACTICAL ({MAX_PRACTICAL})
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  MARKS OBTAINED
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  CLASS AVERAGE
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  GRADE
                </th>
                <th
                  scope="col"
                  className="py-3.5 pl-3 pr-5 text-right text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400"
                >
                  REMARKS
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 px-5 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No exam records available for{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {selectedClass}
                    </span>
                    .
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const total = row.theory + row.practical;
                  const grade = calculateLetterGrade(total);
                  const remark = getAutomaticRemark(total);
                  const classAvg = sectionAverageMap.get(row.classSection) ?? total;
                  const deltaFromAvg = total - classAvg;
                  const clsMeta = classInfoById.get(row.classId);

                  const savedRef = lastPublishedById.get(row.id);
                  const theoryChanged = savedRef !== undefined && savedRef.theory !== row.theory;
                  const practicalChanged =
                    savedRef !== undefined && savedRef.practical !== row.practical;
                  const rowChanged = theoryChanged || practicalChanged;

                  const theoryDraftKey = `${selectedTerm}:${row.id}:theory`;
                  const practicalDraftKey = `${selectedTerm}:${row.id}:practical`;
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
                          ? 'bg-indigo-50/35 dark:bg-indigo-500/[0.06] hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                      }`}
                    >
                      {/* STUDENT */}
                      <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4857a8]/10 text-xs font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                            {getInitials(row.studentName)}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openReportCardModal(row.id)}
                              title={`Preview report card for ${row.studentName}`}
                              className="text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-[#4857a8] dark:hover:text-indigo-300 transition-colors cursor-pointer"
                            >
                              {row.studentName}
                            </button>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono">{row.rollNo}</span>
                              {rowChanged && (
                                <span
                                  title="Edited since last publish"
                                  className="h-1.5 w-1.5 rounded-full bg-[#4857a8] dark:bg-indigo-400"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* CLASS */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {row.classSection}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500">
                          {clsMeta?.subject ?? 'Computer Science'}
                        </div>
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
                          aria-label={`Theory marks out of ${MAX_THEORY} for ${row.studentName}`}
                          className={`w-20 rounded-xl border px-3 py-1.5 text-center font-mono text-sm font-semibold outline-none transition-all ${
                            theoryChanged
                              ? 'border-[#4857a8]/60 dark:border-indigo-400/60 bg-white dark:bg-[#0d182e] text-[#4857a8] dark:text-indigo-200 ring-1 ring-[#4857a8]/15'
                              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100'
                          } hover:border-[#4857a8]/50 focus:bg-white dark:focus:bg-[#0d182e] focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/20`}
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
                          aria-label={`Practical marks out of ${MAX_PRACTICAL} for ${row.studentName}`}
                          className={`w-20 rounded-xl border px-3 py-1.5 text-center font-mono text-sm font-semibold outline-none transition-all ${
                            practicalChanged
                              ? 'border-[#4857a8]/60 dark:border-indigo-400/60 bg-white dark:bg-[#0d182e] text-[#4857a8] dark:text-indigo-200 ring-1 ring-[#4857a8]/15'
                              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100'
                          } hover:border-[#4857a8]/50 focus:bg-white dark:focus:bg-[#0d182e] focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/20`}
                        />
                      </td>

                      {/* MARKS OBTAINED */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex flex-col gap-1.5">
                          <div className="font-mono text-sm">
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {total}
                            </span>
                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                              {' '}
                              / {MAX_TOTAL}
                            </span>
                          </div>
                          <div className="h-1.5 w-24 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(
                                total
                              )}`}
                              style={{ width: `${Math.min(100, Math.max(0, total))}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* CLASS AVERAGE */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {classAvg.toFixed(1)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                              deltaFromAvg >= 0
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {deltaFromAvg >= 0 ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {deltaFromAvg >= 0 ? '+' : ''}
                            {deltaFromAvg.toFixed(1)}
                          </span>
                        </div>
                      </td>

                      {/* GRADE */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex min-w-[42px] items-center justify-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold transition-colors ${getGradePillClasses(
                            grade
                          )}`}
                        >
                          {grade}
                        </span>
                      </td>

                      {/* REMARKS */}
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${getRemarkBadgeClasses(
                            remark
                          )}`}
                        >
                          {remark}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Bar: Class Average Summary + Save & Publish Results */}
        <div className="px-5 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/45 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-slate-500">
                Class Avg
              </span>
              <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                {summaryStats.classAverage.toFixed(1)} / {MAX_TOTAL}
              </span>
              <span className="text-slate-400 dark:text-slate-500 font-mono">
                (T: {summaryStats.avgTheory.toFixed(1)} · P: {summaryStats.avgPractical.toFixed(1)})
              </span>
            </div>

            <span className="hidden sm:inline h-4 w-px bg-slate-200 dark:bg-slate-700" />

            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                Pass Rate:{' '}
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  {Number.isInteger(summaryStats.passRate)
                    ? `${summaryStats.passRate}%`
                    : `${summaryStats.passRate.toFixed(1)}%`}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Award className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
              <span>
                Distinctions (&ge;90):{' '}
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  {summaryStats.distinctionCount}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleSaveAndPublish}
              className="keep-white relative inline-flex items-center gap-2 rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              <Save className="h-4 w-4 text-white shrink-0" />
              <span>Save &amp; Publish Results</span>
              {hasUnsavedChanges && (
                <span
                  aria-label="Unsaved marks pending publication"
                  className="ml-0.5 h-2 w-2 rounded-full bg-amber-300 ring-2 ring-white/40"
                />
              )}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Printable Official Report Card Preview Modal */}
      <AnimatePresence>
        {reportModalOpen && activePreviewStudent && (
          <motion.div
            key="report-card-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-card-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            {/* Backdrop */}
            <div
              onClick={() => setReportModalOpen(false)}
              className="fixed inset-0 bg-slate-950/55 dark:bg-black/75 backdrop-blur-xs print:hidden"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-2xl print:max-h-none print:shadow-none print:border-0"
            >
              {/* Modal Top Toolbar (Hidden on print) */}
              <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0b1528]/95 backdrop-blur-md px-5 py-3.5 print:hidden">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div>
                    <h3
                      id="report-card-modal-title"
                      className="text-sm font-bold text-slate-900 dark:text-slate-100"
                    >
                      Report Card Preview
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Switch student below or print official copy
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Student Selector inside modal */}
                  <div className="relative">
                    <select
                      value={activePreviewStudent.id}
                      onChange={(event) => setPreviewStudentId(event.target.value)}
                      aria-label="Select student for report card preview"
                      className="appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 pl-3 pr-8 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-[#4857a8] cursor-pointer"
                    >
                      {modalStudentList.map((student) => (
                        <option
                          key={student.id}
                          value={student.id}
                          className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
                        >
                          {student.studentName} ({student.rollNo} · {student.classSection})
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                    />
                  </div>

                  {/* Print / Save PDF */}
                  <button
                    type="button"
                    onClick={handlePrintReportCard}
                    className="keep-white inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / Save PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    aria-label="Close report card preview"
                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Official Printable Report Card Sheet */}
              <div className="p-6 sm:p-8 space-y-6 bg-white dark:bg-[#0b1528]">
                {/* Campus Letterhead */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#4857a8] text-white shadow-sm">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4857a8] dark:text-indigo-400">
                        Official Academic Transcript
                      </p>
                      <h4 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                        The Educators — Al Ghafoor Campus
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Faisalabad · {TEACHER_IDENTITY.termLabel} · {selectedTerm}
                      </p>
                    </div>
                  </div>

                  {/* Overall Grade Badge */}
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-2.5 self-start">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">
                        Overall Grade
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                        {previewOverall.percentage.toFixed(1)}%
                      </div>
                    </div>
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-base font-bold ${getGradePillClasses(
                        previewOverall.grade
                      )}`}
                    >
                      {previewOverall.grade}
                    </span>
                  </div>
                </div>

                {/* Student Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400 dark:text-slate-500">
                      Student Name
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {activePreviewStudent.studentName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400 dark:text-slate-500">
                      Roll Number
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {activePreviewStudent.rollNo}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400 dark:text-slate-500">
                      Class / Section
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {activePreviewStudent.classSection}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400 dark:text-slate-500">
                      Standing
                    </div>
                    <div className="mt-0.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getRemarkBadgeClasses(
                          previewOverall.remark
                        )}`}
                      >
                        {previewOverall.remark}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subject Marks Breakdown Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
                        <th className="py-2.5 pl-4 pr-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Subject
                        </th>
                        <th className="py-2.5 px-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Theory (70)
                        </th>
                        <th className="py-2.5 px-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Practical (30)
                        </th>
                        <th className="py-2.5 px-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Obtained
                        </th>
                        <th className="py-2.5 px-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Class Avg
                        </th>
                        <th className="py-2.5 px-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Grade
                        </th>
                        <th className="py-2.5 pl-2.5 pr-4 text-right text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                          Remark
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                      {previewSubjectRows.map((item) => (
                        <tr
                          key={item.subject}
                          className={
                            item.isPrimaryTeacherSubject
                              ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.08]'
                              : ''
                          }
                        >
                          <td className="py-3 pl-4 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                            <div className="flex items-center gap-2">
                              <span>{item.subject}</span>
                              {item.isPrimaryTeacherSubject && (
                                <span className="rounded-md bg-[#4857a8]/12 dark:bg-indigo-500/25 px-1.5 py-0.5 text-[10px] font-bold text-[#4857a8] dark:text-indigo-300">
                                  Live Marks
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 text-center font-mono text-slate-700 dark:text-slate-300">
                            {item.theory}
                          </td>
                          <td className="py-3 px-2.5 text-center font-mono text-slate-700 dark:text-slate-300">
                            {item.practical}
                          </td>
                          <td className="py-3 px-2.5 text-center font-mono font-bold text-slate-900 dark:text-slate-100">
                            {item.total} / {MAX_TOTAL}
                          </td>
                          <td className="py-3 px-2.5 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
                            {item.classAvg.toFixed(1)}
                          </td>
                          <td className="py-3 px-2.5 text-center">
                            <span
                              className={`inline-flex min-w-[36px] items-center justify-center rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${getGradePillClasses(
                                item.grade
                              )}`}
                            >
                              {item.grade}
                            </span>
                          </td>
                          <td className="py-3 pl-2.5 pr-4 text-right text-xs font-medium text-slate-600 dark:text-slate-300">
                            {item.remark}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 font-semibold">
                        <td
                          colSpan={3}
                          className="py-3 pl-4 pr-3 text-xs uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400"
                        >
                          Aggregate Total
                        </td>
                        <td className="py-3 px-2.5 text-center font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                          {previewOverall.obtained} / {previewOverall.maxTotal}
                        </td>
                        <td className="py-3 px-2.5 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
                          {previewOverall.percentage.toFixed(1)}%
                        </td>
                        <td className="py-3 px-2.5 text-center">
                          <span
                            className={`inline-flex min-w-[36px] items-center justify-center rounded-full border px-2 py-0.5 font-mono text-xs font-bold ${getGradePillClasses(
                              previewOverall.grade
                            )}`}
                          >
                            {previewOverall.grade}
                          </span>
                        </td>
                        <td className="py-3 pl-2.5 pr-4 text-right text-xs font-bold text-[#4857a8] dark:text-indigo-300">
                          {previewOverall.remark}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Signatures Footer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="h-8 border-b border-slate-300 dark:border-slate-700 w-48" />
                    <p className="mt-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {TEACHER_IDENTITY.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {TEACHER_IDENTITY.designation}
                    </p>
                  </div>
                  <div className="sm:text-right sm:flex sm:flex-col sm:items-end">
                    <div className="h-8 border-b border-slate-300 dark:border-slate-700 w-48" />
                    <p className="mt-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Mrs. Riffat Jabeen
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Principal · Al Ghafoor Campus, Faisalabad
                    </p>
                  </div>
                </div>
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
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-[#0b1528]/95 backdrop-blur-md p-4 shadow-xl print:hidden"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  toast.kind === 'publish'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                    : toast.kind === 'print'
                    ? 'bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                }`}
              >
                {toast.kind === 'publish' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : toast.kind === 'print' ? (
                  <Printer className="h-4 w-4" />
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
