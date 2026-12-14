import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_ASSIGNMENTS,
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_SUBMISSIONS,
  TEACHER_STORAGE_KEYS,
  type TeacherAssignmentRecord,
  type TeacherSubmissionItem,
} from '../../../data/teacherWorkspaceData';

export interface TeacherHomeworkPageProps {
  openCreateModalOnMount?: boolean;
  onConsumedCreateFlag?: () => void;
}

type FilterStatus = 'All' | 'Pending' | 'Submitted' | 'Graded';
type ViewMode = 'unified' | 'tasks' | 'submissions';

interface UnifiedHomeworkRow {
  rowKey: string;
  kind: 'assignment' | 'submission';
  status: 'Pending' | 'Submitted' | 'Graded';
  subjectLabel: string;
  classLabel: string;
  title: string;
  instructionsOrFile: string;
  studentMeta?: {
    name: string;
    initials: string;
    rollNo: string;
    submittedAgo: string;
  };
  dueDate: string;
  progressText?: string;
  score?: number;
  maxMarks: number;
  feedback?: string;
  assignmentRef?: TeacherAssignmentRecord;
  submissionRef?: TeacherSubmissionItem;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'Dec 20, 2026';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function computeLetterGrade(score: number, maxMarks: number): string {
  if (maxMarks <= 0) return '—';
  const pct = (score / maxMarks) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 75) return 'B+';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

const QUICK_FEEDBACK_CHIPS = [
  'Excellent clarity, logic, and presentation.',
  'Good effort — review edge cases and formatting.',
  'Well-structured work with accurate diagrams.',
  'Complete submission; practice dry-run traces.',
];

export function TeacherHomeworkPage({
  openCreateModalOnMount,
  onConsumedCreateFlag,
}: TeacherHomeworkPageProps) {
  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>(() =>
    loadFromStorage(TEACHER_STORAGE_KEYS.assignments, INITIAL_TEACHER_ASSIGNMENTS)
  );
  const [submissions, setSubmissions] = useState<TeacherSubmissionItem[]>(() =>
    loadFromStorage(TEACHER_STORAGE_KEYS.submissions, INITIAL_TEACHER_SUBMISSIONS)
  );

  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('unified');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Create Homework Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newClassId, setNewClassId] = useState<string>(INITIAL_TEACHER_CLASSES[0]?.id ?? '10-A');
  const [newTitle, setNewTitle] = useState('');
  const [newDueIso, setNewDueIso] = useState('2026-12-20');
  const [newMaxMarks, setNewMaxMarks] = useState('50');
  const [newDescription, setNewDescription] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  // Grading Modal state
  const [gradingSubmission, setGradingSubmission] = useState<TeacherSubmissionItem | null>(null);
  const [gradeScoreInput, setGradeScoreInput] = useState<string>('');
  const [gradeFeedbackInput, setGradeFeedbackInput] = useState<string>('');
  const [gradeError, setGradeError] = useState<string | null>(null);

  // Assignment Details Modal state
  const [inspectAssignment, setInspectAssignment] = useState<TeacherAssignmentRecord | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (openCreateModalOnMount) {
      setIsCreateOpen(true);
      onConsumedCreateFlag?.();
    }
  }, [openCreateModalOnMount, onConsumedCreateFlag]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.assignments, JSON.stringify(assignments));
    } catch {
      // ignore storage quota issues
    }
  }, [assignments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.submissions, JSON.stringify(submissions));
    } catch {
      // ignore storage quota issues
    }
  }, [submissions]);

  const assignmentById = useMemo(() => {
    const map = new Map<string, TeacherAssignmentRecord>();
    assignments.forEach((asg) => map.set(asg.id, asg));
    return map;
  }, [assignments]);

  const classByLabel = useMemo(() => {
    const map = new Map<string, (typeof INITIAL_TEACHER_CLASSES)[number]>();
    INITIAL_TEACHER_CLASSES.forEach((cls) => {
      map.set(cls.classLabel, cls);
      map.set(cls.id, cls);
    });
    return map;
  }, []);

  // Build unified rows combining homework tasks & student submissions
  const allUnifiedRows = useMemo<UnifiedHomeworkRow[]>(() => {
    const taskRows: UnifiedHomeworkRow[] = assignments.map((asg) => {
      const [classPart, subjectPart] = asg.classBadge.split('•').map((s) => s.trim());
      return {
        rowKey: `asg-${asg.id}`,
        kind: 'assignment',
        status: 'Pending',
        subjectLabel: subjectPart || 'Computer Science',
        classLabel: classPart || asg.classBadge,
        title: asg.title,
        instructionsOrFile: asg.description,
        dueDate: asg.dueDate,
        progressText: `${asg.submittedCount} / ${asg.totalStudents} submitted`,
        maxMarks: asg.maxMarks,
        assignmentRef: asg,
      };
    });

    const submissionRows: UnifiedHomeworkRow[] = submissions.map((sub) => {
      const linkedAsg = assignmentById.get(sub.assignmentId);
      const cls = classByLabel.get(sub.classSection);
      const subjectName = cls?.subject ?? 'Computer Science';
      return {
        rowKey: `sub-${sub.id}`,
        kind: 'submission',
        status: sub.status === 'Graded' ? 'Graded' : 'Submitted',
        subjectLabel: subjectName,
        classLabel: sub.classSection,
        title: sub.homeworkTitle,
        instructionsOrFile: sub.fileName,
        studentMeta: {
          name: sub.studentName,
          initials: sub.initials,
          rollNo: sub.rollNo,
          submittedAgo: sub.submittedAgo,
        },
        dueDate: linkedAsg?.dueDate ?? 'Dec 15, 2026',
        score: sub.score,
        maxMarks: sub.maxMarks,
        feedback: sub.feedback,
        submissionRef: sub,
      };
    });

    return [...taskRows, ...submissionRows];
  }, [assignments, submissions, assignmentById, classByLabel]);

  const statusCounts = useMemo(() => {
    const pending = allUnifiedRows.filter((r) => r.status === 'Pending').length;
    const submitted = allUnifiedRows.filter((r) => r.status === 'Submitted').length;
    const graded = allUnifiedRows.filter((r) => r.status === 'Graded').length;
    return {
      All: allUnifiedRows.length,
      Pending: pending,
      Submitted: submitted,
      Graded: graded,
    };
  }, [allUnifiedRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allUnifiedRows.filter((row) => {
      if (viewMode === 'tasks' && row.kind !== 'assignment') return false;
      if (viewMode === 'submissions' && row.kind !== 'submission') return false;
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (selectedClassFilter !== 'all') {
        const cls = INITIAL_TEACHER_CLASSES.find((c) => c.id === selectedClassFilter);
        if (cls && row.classLabel !== cls.classLabel) return false;
      }
      if (q) {
        const haystack = [
          row.title,
          row.subjectLabel,
          row.classLabel,
          row.instructionsOrFile,
          row.studentMeta?.name ?? '',
          row.studentMeta?.rollNo ?? '',
          row.feedback ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allUnifiedRows, viewMode, statusFilter, selectedClassFilter, searchQuery]);

  const openGradeModal = (sub: TeacherSubmissionItem) => {
    setGradingSubmission(sub);
    setGradeScoreInput(sub.score !== undefined ? String(sub.score) : '');
    setGradeFeedbackInput(sub.feedback ?? '');
    setGradeError(null);
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    const parsedScore = Number(gradeScoreInput);
    if (
      gradeScoreInput.trim() === '' ||
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > gradingSubmission.maxMarks
    ) {
      setGradeError(`Enter a valid score between 0 and ${gradingSubmission.maxMarks}.`);
      return;
    }

    const updatedFeedback =
      gradeFeedbackInput.trim() || 'Well completed and reviewed by faculty.';

    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === gradingSubmission.id
          ? {
              ...item,
              status: 'Graded',
              score: parsedScore,
              feedback: updatedFeedback,
            }
          : item
      )
    );

    showToast(
      `Saved grade (${parsedScore}/${gradingSubmission.maxMarks}) for ${gradingSubmission.studentName}.`
    );
    setGradingSubmission(null);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setCreateError('Please enter a homework title.');
      return;
    }
    if (!newDescription.trim()) {
      setCreateError('Please provide brief homework instructions.');
      return;
    }
    const maxMarksNum = Number(newMaxMarks);
    if (Number.isNaN(maxMarksNum) || maxMarksNum <= 0 || maxMarksNum > 200) {
      setCreateError('Max marks must be between 1 and 200.');
      return;
    }

    const selectedClass =
      INITIAL_TEACHER_CLASSES.find((c) => c.id === newClassId) ?? INITIAL_TEACHER_CLASSES[0];

    const created: TeacherAssignmentRecord = {
      id: `asg-${Date.now()}`,
      classId: selectedClass.id,
      classBadge: selectedClass.fullTitle,
      title: newTitle.trim(),
      dueDate: formatDisplayDate(newDueIso),
      dueIso: newDueIso,
      maxMarks: maxMarksNum,
      submittedCount: 0,
      totalStudents: selectedClass.studentCount,
      description: newDescription.trim(),
      createdAt: 'Dec 13, 2026',
    };

    setAssignments((prev) => [created, ...prev]);
    setNewTitle('');
    setNewDescription('');
    setNewMaxMarks('50');
    setCreateError(null);
    setIsCreateOpen(false);
    showToast(`Assigned "${created.title}" to ${selectedClass.classLabel}.`);
  };

  const pendingForInspectAssignment = useMemo(() => {
    if (!inspectAssignment) return [];
    return submissions.filter((s) => s.assignmentId === inspectAssignment.id);
  }, [inspectAssignment, submissions]);

  const filterOptions: FilterStatus[] = ['All', 'Pending', 'Submitted', 'Graded'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Homework &amp; Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor daily homework tasks, student submission status, and graded remarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Filter Pill Group */}
          <div
            role="tablist"
            aria-label="Filter homework by status"
            className="inline-flex items-center rounded-xl border border-slate-200/80 bg-white p-1 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]"
          >
            {filterOptions.map((option) => {
              const isActive = statusFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setStatusFilter(option)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#4857a8] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                  }`}
                >
                  <span>{option}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {statusCounts[option]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Assign Homework Button */}
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setIsCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3b4992] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40"
          >
            <Plus className="h-4 w-4" />
            <span>Assign Homework</span>
          </button>
        </div>
      </div>

      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Homework Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {assignments.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Across {INITIAL_TEACHER_CLASSES.length} assigned sections
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Awaiting Grading
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {statusCounts.Submitted}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Student files ready for review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Graded Submissions
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {statusCounts.Graded}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Remarks synced to parent portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Avg. Submission Rate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0066b3] dark:bg-sky-500/15 dark:text-sky-300">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {assignments.length > 0
              ? `${Math.round(
                  (assignments.reduce((acc, a) => acc + a.submittedCount, 0) /
                    Math.max(
                      1,
                      assignments.reduce((acc, a) => acc + a.totalStudents, 0)
                    )) *
                    100
                )}%`
              : '0%'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Al Ghafoor Campus STEM cohort
          </p>
        </div>
      </div>

      {/* Primary Homework & Submissions Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100/80 p-1 dark:bg-slate-900/70">
            {(
              [
                { id: 'unified', label: 'Unified Queue' },
                { id: 'tasks', label: 'Homework Tasks' },
                { id: 'submissions', label: 'Student Submissions' },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#132240] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, student, file..."
                className="w-52 rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
              />
            </div>

            <select
              aria-label="Filter by class section"
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
            >
              <option value="all">All Classes</option>
              {INITIAL_TEACHER_CLASSES.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.classLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-5 py-3.5">Subject / Class</th>
                <th className="px-5 py-3.5">Title &amp; Instructions</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Grade / Feedback</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        <FileText className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                        No homework records match your filter
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Try switching the status pill or assign a new homework task.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.rowKey}
                    className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    {/* SUBJECT / CLASS */}
                    <td className="px-5 py-4 align-top">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {row.subjectLabel}
                        </span>
                        <span className="inline-flex w-fit items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {row.classLabel}
                        </span>
                      </div>
                    </td>

                    {/* TITLE & INSTRUCTIONS */}
                    <td className="max-w-md px-5 py-4 align-top">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {row.title}
                      </p>
                      {row.kind === 'submission' && row.studentMeta ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4857a8]/10 text-[10px] font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                              {row.studentMeta.initials}
                            </span>
                            {row.studentMeta.name} ({row.studentMeta.rollNo})
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <FileText className="h-3 w-3 text-[#4857a8] dark:text-indigo-400" />
                            {row.instructionsOrFile}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {row.studentMeta.submittedAgo}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {row.instructionsOrFile}
                        </p>
                      )}
                    </td>

                    {/* DUE DATE */}
                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{row.dueDate}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Max {row.maxMarks} marks
                      </p>
                    </td>

                    {/* STATUS */}
                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      {row.status === 'Pending' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          Pending
                        </span>
                      )}
                      {row.status === 'Submitted' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4857a8] dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#4857a8] dark:bg-indigo-400" />
                          Submitted
                        </span>
                      )}
                      {row.status === 'Graded' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Graded
                        </span>
                      )}
                    </td>

                    {/* GRADE / FEEDBACK */}
                    <td className="max-w-xs px-5 py-4 align-top">
                      {row.kind === 'submission' && row.status === 'Graded' ? (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              {row.score} / {row.maxMarks}
                            </span>
                            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              {computeLetterGrade(row.score ?? 0, row.maxMarks)}
                            </span>
                          </div>
                          {row.feedback && (
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                              “{row.feedback}”
                            </p>
                          )}
                        </div>
                      ) : row.kind === 'submission' ? (
                        <span className="text-xs italic text-slate-400 dark:text-slate-500">
                          Awaiting teacher review
                        </span>
                      ) : (
                        <div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {row.progressText}
                          </span>
                          {row.assignmentRef && (
                            <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-[#4857a8] transition-all"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.round(
                                      (row.assignmentRef.submittedCount /
                                        Math.max(1, row.assignmentRef.totalStudents)) *
                                        100
                                    )
                                  )}%`,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* ACTION */}
                    <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                      {row.kind === 'submission' && row.submissionRef ? (
                        <button
                          type="button"
                          onClick={() => openGradeModal(row.submissionRef!)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            row.status === 'Graded'
                              ? 'border border-slate-200 bg-white text-slate-700 hover:border-[#4857a8]/40 hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:text-indigo-300'
                              : 'bg-[#4857a8] text-white shadow-sm hover:bg-[#3b4992]'
                          }`}
                        >
                          {row.status === 'Graded' ? (
                            <>
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit Grade</span>
                            </>
                          ) : (
                            <>
                              <GraduationCap className="h-3.5 w-3.5" />
                              <span>Grade Now</span>
                            </>
                          )}
                        </button>
                      ) : row.assignmentRef ? (
                        <button
                          type="button"
                          onClick={() => setInspectAssignment(row.assignmentRef!)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8]/40 hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:text-indigo-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Task</span>
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Homework Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                    <Plus className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Assign New Homework
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Publish task directly to student &amp; parent portals.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateHomework} className="space-y-4 p-6">
                {createError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                    {createError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Class Section
                  </label>
                  <select
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                  >
                    {INITIAL_TEACHER_CLASSES.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.fullTitle} ({cls.studentCount} Students)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Homework Title
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Chapter 7 Flowcharts & Algorithm Practice"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newDueIso}
                      onChange={(e) => setNewDueIso(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Max Marks
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={newMaxMarks}
                      onChange={(e) => setNewMaxMarks(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Instructions
                  </label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Provide clear deliverables, workbook references, and file format requirements..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3b4992]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Publish Homework</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Grading Modal */}
      <AnimatePresence>
        {gradingSubmission && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4857a8]/10 text-xs font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                    {gradingSubmission.initials}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {gradingSubmission.status === 'Graded'
                        ? 'Edit Student Grade'
                        : 'Grade Student Submission'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {gradingSubmission.studentName} · {gradingSubmission.rollNo} ·{' '}
                      {gradingSubmission.classSection}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  aria-label="Close grading modal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveGrade} className="space-y-4 p-6">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {gradingSubmission.homeworkTitle}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                      <FileText className="h-3 w-3 text-[#4857a8] dark:text-indigo-400" />
                      {gradingSubmission.fileName}
                    </span>
                    <span>Submitted {gradingSubmission.submittedAgo}</span>
                  </div>
                </div>

                {gradeError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                    {gradeError}
                  </div>
                )}

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Score (out of {gradingSubmission.maxMarks})
                    </label>
                    {gradeScoreInput !== '' &&
                      !Number.isNaN(Number(gradeScoreInput)) &&
                      Number(gradeScoreInput) >= 0 &&
                      Number(gradeScoreInput) <= gradingSubmission.maxMarks && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          Grade:{' '}
                          {computeLetterGrade(
                            Number(gradeScoreInput),
                            gradingSubmission.maxMarks
                          )}{' '}
                          ({Math.round((Number(gradeScoreInput) / gradingSubmission.maxMarks) * 100)}
                          %)
                        </span>
                      )}
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={gradingSubmission.maxMarks}
                    value={gradeScoreInput}
                    onChange={(e) => setGradeScoreInput(e.target.value)}
                    placeholder={`0 – ${gradingSubmission.maxMarks}`}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Teacher Feedback &amp; Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={gradeFeedbackInput}
                    onChange={(e) => setGradeFeedbackInput(e.target.value)}
                    placeholder="Add constructive remarks visible to the student and parent..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_FEEDBACK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setGradeFeedbackInput(chip)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-[#4857a8]/40 hover:bg-indigo-50/60 hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{chip}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setGradingSubmission(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Save Grade</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Inspect Homework Task Modal */}
      <AnimatePresence>
        {inspectAssignment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div>
                  <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    {inspectAssignment.classBadge}
                  </span>
                  <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                    {inspectAssignment.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectAssignment(null)}
                  aria-label="Close task details"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {inspectAssignment.description}
                </p>

                <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Due Date
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                      {inspectAssignment.dueDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Max Marks
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                      {inspectAssignment.maxMarks} Marks
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Submitted
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                      {inspectAssignment.submittedCount} / {inspectAssignment.totalStudents}
                    </p>
                  </div>
                </div>

                {pendingForInspectAssignment.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Recent Student Submissions ({pendingForInspectAssignment.length})
                    </p>
                    <div className="space-y-2">
                      {pendingForInspectAssignment.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4857a8]/10 text-[11px] font-bold text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
                              {sub.initials}
                            </span>
                            <div>
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                {sub.studentName}
                              </p>
                              <p className="text-[11px] text-slate-400">{sub.fileName}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectAssignment(null);
                              openGradeModal(sub);
                            }}
                            className="rounded-lg bg-[#4857a8] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#3b4992]"
                          >
                            {sub.status === 'Graded' ? 'Edit Grade' : 'Grade Now'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setInspectAssignment(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-lg dark:border-emerald-500/30 dark:bg-[#0f1d36] dark:text-slate-100"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
