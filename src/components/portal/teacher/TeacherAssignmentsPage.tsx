import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Filter,
  Paperclip,
  Plus,
  Save,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_ASSIGNMENTS,
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_STUDENTS,
  INITIAL_TEACHER_SUBMISSIONS,
  TEACHER_STORAGE_KEYS,
  type TeacherAssignmentRecord,
  type TeacherSubmissionItem,
} from '../../../data/teacherWorkspaceData';

export interface TeacherAssignmentsPageProps {
  openCreateModalOnMount?: boolean;
  onConsumedCreateFlag?: () => void;
}

interface ReviewRowDraft {
  score: string;
  feedback: string;
  error?: string;
}

interface ToastState {
  title: string;
  detail: string;
  tone: 'success' | 'info';
}

const DEFAULT_DUE_ISO = '2026-12-18';
const DEFAULT_MAX_MARKS = '50';

const CLASS_FILTERS = [
  { id: 'all', label: 'All Classes' },
  ...INITIAL_TEACHER_CLASSES.map((cls) => ({
    id: cls.id,
    label: cls.classLabel,
  })),
];

function loadStoredAssignments(): TeacherAssignmentRecord[] {
  if (typeof window === 'undefined') return INITIAL_TEACHER_ASSIGNMENTS;
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.assignments);
    if (!raw) return INITIAL_TEACHER_ASSIGNMENTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_TEACHER_ASSIGNMENTS;
    const valid = parsed.filter(
      (item): item is TeacherAssignmentRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as TeacherAssignmentRecord).id === 'string' &&
        typeof (item as TeacherAssignmentRecord).classId === 'string' &&
        typeof (item as TeacherAssignmentRecord).title === 'string' &&
        typeof (item as TeacherAssignmentRecord).maxMarks === 'number'
    );
    return valid.length > 0 ? valid : INITIAL_TEACHER_ASSIGNMENTS;
  } catch {
    return INITIAL_TEACHER_ASSIGNMENTS;
  }
}

function loadStoredSubmissions(): TeacherSubmissionItem[] {
  if (typeof window === 'undefined') return INITIAL_TEACHER_SUBMISSIONS;
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.submissions);
    if (!raw) return INITIAL_TEACHER_SUBMISSIONS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_TEACHER_SUBMISSIONS;
    const valid = parsed.filter(
      (item): item is TeacherSubmissionItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as TeacherSubmissionItem).id === 'string' &&
        typeof (item as TeacherSubmissionItem).assignmentId === 'string' &&
        typeof (item as TeacherSubmissionItem).studentName === 'string' &&
        typeof (item as TeacherSubmissionItem).rollNo === 'string'
    );
    return valid.length > 0 ? valid : INITIAL_TEACHER_SUBMISSIONS;
  } catch {
    return INITIAL_TEACHER_SUBMISSIONS;
  }
}

function formatIsoToDisplayDate(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return iso;
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function buildAttachmentFilename(studentName: string, assignmentTitle: string): string {
  const firstName =
    studentName
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'student';
  const topicSlug = assignmentTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join('_');
  return `${firstName}_${topicSlug || 'homework'}.pdf`;
}

function normalizeScoreForAssignment(
  sub: TeacherSubmissionItem,
  assignmentMaxMarks: number
): string {
  if (typeof sub.score !== 'number' || !Number.isFinite(sub.score)) return '';
  if (sub.score <= assignmentMaxMarks) return String(sub.score);
  const denom = sub.maxMarks > 0 ? sub.maxMarks : 100;
  const scaled = Math.round((sub.score / denom) * assignmentMaxMarks);
  return String(Math.max(0, Math.min(assignmentMaxMarks, scaled)));
}

function getAssignmentReviewRows(
  assignment: TeacherAssignmentRecord,
  allSubmissions: TeacherSubmissionItem[]
): TeacherSubmissionItem[] {
  const existingForAssignment = allSubmissions.filter(
    (sub) => sub.assignmentId === assignment.id
  );
  const existingRollNos = new Set(existingForAssignment.map((sub) => sub.rollNo));

  const classStudents = INITIAL_TEACHER_STUDENTS.filter(
    (student) => student.classId === assignment.classId
  );

  const rosterSynthesized: TeacherSubmissionItem[] = classStudents
    .filter((student) => !existingRollNos.has(student.rollNo))
    .map((student, idx) => ({
      id: `sub-${assignment.id}-${student.rollNo.toLowerCase()}`,
      assignmentId: assignment.id,
      studentName: student.name,
      initials: student.initials,
      rollNo: student.rollNo,
      classSection: student.classSection,
      homeworkTitle: assignment.title,
      fileName: buildAttachmentFilename(student.name, assignment.title),
      submittedAgo:
        assignment.submittedCount === 0
          ? 'Awaiting upload'
          : idx % 2 === 0
            ? 'Today, 11:25 AM'
            : 'Yesterday, 04:40 PM',
      status: 'Pending',
      maxMarks: assignment.maxMarks,
    }));

  return [...existingForAssignment, ...rosterSynthesized];
}

function getProgressBarColor(ratePct: number): string {
  if (ratePct >= 80) return '#00a98d';
  if (ratePct >= 45) return '#0066b3';
  return '#fec907';
}

export function TeacherAssignmentsPage({
  openCreateModalOnMount,
  onConsumedCreateFlag,
}: TeacherAssignmentsPageProps) {
  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>(loadStoredAssignments);
  const [submissions, setSubmissions] = useState<TeacherSubmissionItem[]>(loadStoredSubmissions);
  const [activeClassFilter, setActiveClassFilter] = useState<string>('all');

  // Create New Assignment Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string>(
    INITIAL_TEACHER_CLASSES[0].id
  );
  const [titleInput, setTitleInput] = useState('');
  const [dueDateInput, setDueDateInput] = useState(DEFAULT_DUE_ISO);
  const [maxMarksInput, setMaxMarksInput] = useState(DEFAULT_MAX_MARKS);
  const [instructionsInput, setInstructionsInput] = useState('');
  const [createFormError, setCreateFormError] = useState<string | null>(null);

  // Review Submissions Modal state
  const [reviewAssignmentId, setReviewAssignmentId] = useState<string | null>(null);
  const [reviewStatusFilter, setReviewStatusFilter] = useState<'all' | 'Pending' | 'Graded'>('all');
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, ReviewRowDraft>>({});

  // Toast state
  const [toast, setToast] = useState<ToastState | null>(null);

  // Auto-open Create Assignment modal if requested by parent/dashboard quick action
  useEffect(() => {
    if (openCreateModalOnMount) {
      setReviewAssignmentId(null);
      setCreateFormError(null);
      setIsCreateModalOpen(true);
      onConsumedCreateFlag?.();
    }
  }, [openCreateModalOnMount, onConsumedCreateFlag]);

  // Persist assignments to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.assignments,
        JSON.stringify(assignments)
      );
    } catch {
      // Ignore storage quota or restricted-mode errors
    }
  }, [assignments]);

  // Persist submissions to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.submissions,
        JSON.stringify(submissions)
      );
    } catch {
      // Ignore storage quota or restricted-mode errors
    }
  }, [submissions]);

  // Auto-dismiss toast notification
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Escape-to-close & scroll lock for modals
  useEffect(() => {
    const anyModalOpen = isCreateModalOpen || reviewAssignmentId !== null;
    if (!anyModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isCreateModalOpen) {
          setIsCreateModalOpen(false);
          setCreateFormError(null);
        } else if (reviewAssignmentId !== null) {
          setReviewAssignmentId(null);
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCreateModalOpen, reviewAssignmentId]);

  const showToast = (title: string, detail: string, tone: 'success' | 'info' = 'success') => {
    setToast({ title, detail, tone });
  };

  // Compute pending & graded counts per assignment for live consistency
  const assignmentReviewStats = useMemo(() => {
    const map: Record<string, { totalRows: number; pendingCount: number; gradedCount: number }> = {};
    for (const asg of assignments) {
      const rows = getAssignmentReviewRows(asg, submissions);
      const pendingCount = rows.filter((r) => r.status === 'Pending').length;
      const gradedCount = rows.filter((r) => r.status === 'Graded').length;
      map[asg.id] = {
        totalRows: rows.length,
        pendingCount,
        gradedCount,
      };
    }
    return map;
  }, [assignments, submissions]);

  const filteredAssignments = useMemo(() => {
    if (activeClassFilter === 'all') return assignments;
    return assignments.filter((asg) => asg.classId === activeClassFilter);
  }, [assignments, activeClassFilter]);

  const summaryCounts = useMemo(() => {
    const totalAssignments = filteredAssignments.length;
    const pendingReviews = filteredAssignments.reduce(
      (sum, asg) => sum + (assignmentReviewStats[asg.id]?.pendingCount ?? 0),
      0
    );
    return {
      totalAssignments,
      pendingReviews,
    };
  }, [filteredAssignments, assignmentReviewStats]);

  const reviewAssignment = useMemo(
    () => assignments.find((asg) => asg.id === reviewAssignmentId) ?? null,
    [assignments, reviewAssignmentId]
  );

  const reviewRows = useMemo(() => {
    if (!reviewAssignment) return [];
    return getAssignmentReviewRows(reviewAssignment, submissions);
  }, [reviewAssignment, submissions]);

  const filteredReviewRows = useMemo(() => {
    if (reviewStatusFilter === 'all') return reviewRows;
    return reviewRows.filter((row) => row.status === reviewStatusFilter);
  }, [reviewRows, reviewStatusFilter]);

  // Initialize inline grading drafts when opening the Review Submissions modal
  const openReviewModal = (assignment: TeacherAssignmentRecord) => {
    const rows = getAssignmentReviewRows(assignment, submissions);
    const nextDrafts: Record<string, ReviewRowDraft> = {};
    for (const row of rows) {
      nextDrafts[row.id] = {
        score: normalizeScoreForAssignment(row, assignment.maxMarks),
        feedback: row.feedback ?? '',
      };
    }
    setReviewDrafts(nextDrafts);
    setReviewStatusFilter('all');
    setIsCreateModalOpen(false);
    setReviewAssignmentId(assignment.id);
  };

  const openCreateModal = (presetClassId?: string) => {
    if (presetClassId && INITIAL_TEACHER_CLASSES.some((c) => c.id === presetClassId)) {
      setSelectedClassId(presetClassId);
    }
    setReviewAssignmentId(null);
    setCreateFormError(null);
    setIsCreateModalOpen(true);
  };

  const resetCreateForm = () => {
    setTitleInput('');
    setDueDateInput(DEFAULT_DUE_ISO);
    setMaxMarksInput(DEFAULT_MAX_MARKS);
    setInstructionsInput('');
    setCreateFormError(null);
  };

  const handlePublishAssignment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = titleInput.trim();
    const trimmedInstructions = instructionsInput.trim();
    const parsedMarks = Number(maxMarksInput);

    if (trimmedTitle.length < 3) {
      setCreateFormError('Please enter an assignment title with at least 3 characters.');
      return;
    }

    if (!dueDateInput.trim()) {
      setCreateFormError('Please select a valid due date for this assignment.');
      return;
    }

    if (!Number.isFinite(parsedMarks) || parsedMarks < 5 || parsedMarks > 100) {
      setCreateFormError('Total marks must be a number between 5 and 100.');
      return;
    }

    const targetClass =
      INITIAL_TEACHER_CLASSES.find((cls) => cls.id === selectedClassId) ??
      INITIAL_TEACHER_CLASSES[0];

    const newAssignment: TeacherAssignmentRecord = {
      id: `asg-${Date.now()}`,
      classId: targetClass.id,
      classBadge: targetClass.fullTitle,
      title: trimmedTitle,
      dueDate: formatIsoToDisplayDate(dueDateInput),
      dueIso: dueDateInput,
      maxMarks: Math.round(parsedMarks),
      submittedCount: 0,
      totalStudents: targetClass.studentCount,
      description:
        trimmedInstructions ||
        `Submit your completed "${trimmedTitle}" task through the Al Ghafoor Campus student portal before ${formatIsoToDisplayDate(dueDateInput)}.`,
      createdAt: 'Dec 13, 2026',
    };

    setAssignments((prev) => [newAssignment, ...prev]);

    if (activeClassFilter !== 'all' && activeClassFilter !== targetClass.id) {
      setActiveClassFilter('all');
    }

    resetCreateForm();
    setIsCreateModalOpen(false);
    showToast(
      'Assignment Published',
      `"${trimmedTitle}" assigned to ${targetClass.classLabel} (${Math.round(parsedMarks)} marks · Due ${newAssignment.dueDate}).`,
      'success'
    );
  };

  const handleDraftChange = (
    rowId: string,
    field: 'score' | 'feedback',
    value: string
  ) => {
    setReviewDrafts((prev) => {
      const current = prev[rowId] ?? { score: '', feedback: '' };
      return {
        ...prev,
        [rowId]: {
          ...current,
          [field]: value,
          error: undefined,
        },
      };
    });
  };

  const handleSaveGrade = (row: TeacherSubmissionItem) => {
    if (!reviewAssignment) return;
    const draft = reviewDrafts[row.id] ?? {
      score: normalizeScoreForAssignment(row, reviewAssignment.maxMarks),
      feedback: row.feedback ?? '',
    };

    const rawScore = draft.score.trim();
    const numericScore = Number(rawScore);

    if (
      rawScore === '' ||
      !Number.isFinite(numericScore) ||
      numericScore < 0 ||
      numericScore > reviewAssignment.maxMarks
    ) {
      setReviewDrafts((prev) => ({
        ...prev,
        [row.id]: {
          ...draft,
          error: `Enter a score between 0 and ${reviewAssignment.maxMarks}.`,
        },
      }));
      return;
    }

    const cleanScore = Math.round(numericScore * 10) / 10;
    const cleanFeedback = draft.feedback.trim() || 'Reviewed and graded.';

    const updatedSubmission: TeacherSubmissionItem = {
      ...row,
      assignmentId: reviewAssignment.id,
      homeworkTitle: reviewAssignment.title,
      submittedAgo: row.submittedAgo === 'Awaiting upload' ? 'Just now' : row.submittedAgo,
      status: 'Graded',
      score: cleanScore,
      maxMarks: reviewAssignment.maxMarks,
      feedback: cleanFeedback,
    };

    setSubmissions((prev) => {
      const existsIndex = prev.findIndex(
        (item) =>
          item.id === updatedSubmission.id ||
          (item.assignmentId === updatedSubmission.assignmentId &&
            item.rollNo === updatedSubmission.rollNo)
      );
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = updatedSubmission;
        return next;
      }
      return [updatedSubmission, ...prev];
    });

    // Sync submission count upward if newly created assignment receives graded submissions
    setAssignments((prev) =>
      prev.map((asg) => {
        if (asg.id !== reviewAssignment.id) return asg;
        const alreadyStored = submissions.some(
          (item) =>
            item.assignmentId === reviewAssignment.id && item.rollNo === row.rollNo
        );
        const storedCountForAsg =
          submissions.filter((item) => item.assignmentId === reviewAssignment.id).length +
          (alreadyStored ? 0 : 1);
        const nextSubmitted = Math.min(
          asg.totalStudents,
          Math.max(asg.submittedCount, storedCountForAsg)
        );
        return nextSubmitted !== asg.submittedCount
          ? { ...asg, submittedCount: nextSubmitted }
          : asg;
      })
    );

    setReviewDrafts((prev) => ({
      ...prev,
      [row.id]: {
        score: String(cleanScore),
        feedback: cleanFeedback,
        error: undefined,
      },
    }));

    showToast(
      'Grade Saved',
      `${row.studentName} (${row.rollNo}) graded ${cleanScore} / ${reviewAssignment.maxMarks} on "${reviewAssignment.title}".`,
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-8 min-w-0">
      {/* Live Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed right-5 top-5 z-[60] flex max-w-md items-start gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xl dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.tone === 'success'
                  ? 'bg-[#00a98d]/15 text-[#00a98d]'
                  : 'bg-[#0066b3]/15 text-[#0066b3] dark:text-[#38bdf8]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {toast.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Top Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
            Assignments &amp; Homework
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create homework tasks and grade student submissions.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          onClick={() =>
            openCreateModal(activeClassFilter !== 'all' ? activeClassFilter : undefined)
          }
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] keep-white text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Create Assignment</span>
        </motion.button>
      </div>

      {/* 2. Class Filter Pills Row + Summary Counters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
            Section:
          </span>
          {CLASS_FILTERS.map((filter) => {
            const isActive = activeClassFilter === filter.id;
            const countForClass =
              filter.id === 'all'
                ? assignments.length
                : assignments.filter((asg) => asg.classId === filter.id).length;

            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveClassFilter(filter.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0e2c62] dark:bg-[#0066b3] keep-white text-white shadow-xs'
                    : 'border border-slate-200/80 bg-slate-50/70 text-slate-600 hover:border-[#0066b3]/40 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-[#38bdf8]/40 dark:hover:text-white'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`font-mono-code rounded-md px-1.5 py-0.5 text-[10px] leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {countForClass}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80 lg:border-t-0 lg:pt-0">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200">
            <ClipboardList className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
            <span className="font-mono-code font-semibold">{summaryCounts.totalAssignments}</span>
            <span className="text-slate-500 dark:text-slate-400">
              {summaryCounts.totalAssignments === 1 ? 'Assignment' : 'Assignments'}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-medium ${
              summaryCounts.pendingReviews > 0
                ? 'border-amber-200/90 bg-amber-50/80 text-amber-800 dark:border-[#fec907]/30 dark:bg-[#fec907]/10 dark:text-[#fec907]'
                : 'border-emerald-200/80 bg-emerald-50/80 text-[#008c75] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]'
            }`}
          >
            {summaryCounts.pendingReviews > 0 ? (
              <Clock className="h-3.5 w-3.5" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span className="font-mono-code font-semibold">{summaryCounts.pendingReviews}</span>
            <span>Pending Reviews</span>
          </div>
        </div>
      </div>

      {/* 3. 3-Column Assignment Cards Grid */}
      {filteredAssignments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#0b1528]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#38bdf8]">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
            No assignments for{' '}
            {CLASS_FILTERS.find((f) => f.id === activeClassFilter)?.label ?? 'this class'} yet
          </h2>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Publish a homework task or lab report for this section to begin tracking student submissions.
          </p>
          <button
            type="button"
            onClick={() =>
              openCreateModal(activeClassFilter !== 'all' ? activeClassFilter : undefined)
            }
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] keep-white text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Assignment
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredAssignments.map((assignment, index) => {
              const ratePct =
                assignment.totalStudents > 0
                  ? Math.min(
                      100,
                      Math.round((assignment.submittedCount / assignment.totalStudents) * 100)
                    )
                  : 0;
              const stats = assignmentReviewStats[assignment.id];
              const pendingCount = stats?.pendingCount ?? 0;

              return (
                <motion.article
                  key={assignment.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.2) }}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs transition-all hover:border-[#0066b3]/35 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-[#00a98d]/45"
                >
                  <div>
                    {/* Top Class Pill + Pending Indicator */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-indigo-200/70 bg-indigo-50/90 px-3 py-1 text-xs font-semibold text-[#0066b3] dark:border-[#0066b3]/35 dark:bg-[#0066b3]/15 dark:text-sky-300">
                        {assignment.classBadge}
                      </span>

                      {pendingCount > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-[#fec907]/12 dark:text-[#fec907]">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#fec907]" />
                          <span className="font-mono-code">{pendingCount}</span> to grade
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#008c75] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                          <CheckCircle2 className="h-3 w-3" />
                          Reviewed
                        </span>
                      )}
                    </div>

                    {/* Bold Assignment Title */}
                    <h2 className="mt-4 font-display text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#0e2c62] dark:text-white dark:group-hover:text-[#38bdf8]">
                      {assignment.title}
                    </h2>

                    {/* Due Date & Max Marks Meta Line */}
                    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:text-[13px] text-slate-500 dark:text-slate-400">
                      <span>Due:</span>
                      <span className="font-mono-code font-medium text-slate-700 dark:text-slate-300">
                        {assignment.dueDate}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        •
                      </span>
                      <span>Max Marks:</span>
                      <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
                        {assignment.maxMarks}
                      </span>
                    </p>

                    {/* Brief Instructions Preview */}
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {assignment.description}
                    </p>

                    {/* Subtle Submission Rate Mini Progress Bar */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-500 dark:text-slate-400">
                          Submission Rate
                        </span>
                        <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
                          {ratePct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${ratePct}%` }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: getProgressBarColor(ratePct) }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Divider Row */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Submitted:{' '}
                      <span className="font-mono-code font-bold text-slate-900 dark:text-white">
                        {assignment.submittedCount} / {assignment.totalStudents}
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => openReviewModal(assignment)}
                      className="text-sm font-semibold text-[#0066b3] dark:text-[#38bdf8] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066b3]/40 rounded-md px-1 py-0.5 cursor-pointer"
                    >
                      Review
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 4. Create New Assignment Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <motion.div
            key="create-assignment-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              setIsCreateModalOpen(false);
              setCreateFormError(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              key="create-assignment-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-assignment-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div>
                  <h2
                    id="create-assignment-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-white"
                  >
                    Create New Assignment
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Publish a homework task directly to your class feed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setCreateFormError(null);
                  }}
                  aria-label="Close modal"
                  className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handlePublishAssignment} noValidate>
                <div className="space-y-4 px-6 py-5">
                  {/* Validation Error Banner */}
                  <AnimatePresence>
                    {createFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        role="alert"
                        className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{createFormError}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Select Class */}
                  <div>
                    <label
                      htmlFor="assignment-class-select"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Select Class <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="assignment-class-select"
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#38bdf8] dark:focus:bg-[#0b1528]"
                    >
                      {INITIAL_TEACHER_CLASSES.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.fullTitle}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Assignment Title */}
                  <div>
                    <label
                      htmlFor="assignment-title-input"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Assignment Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="assignment-title-input"
                      type="text"
                      value={titleInput}
                      onChange={(e) => {
                        setTitleInput(e.target.value);
                        if (createFormError) setCreateFormError(null);
                      }}
                      placeholder="e.g. Numerical Problems: Recursion & Loops"
                      autoFocus
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38bdf8] dark:focus:bg-[#0b1528]"
                    />
                  </div>

                  {/* 2-Column Row: Due Date & Total Marks */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="assignment-due-date"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Due Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="assignment-due-date"
                        type="date"
                        value={dueDateInput}
                        onChange={(e) => {
                          setDueDateInput(e.target.value);
                          if (createFormError) setCreateFormError(null);
                        }}
                        className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-mono-code text-slate-900 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#38bdf8] dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="assignment-total-marks"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Total Marks
                      </label>
                      <input
                        id="assignment-total-marks"
                        type="number"
                        min={5}
                        max={100}
                        value={maxMarksInput}
                        onChange={(e) => {
                          setMaxMarksInput(e.target.value);
                          if (createFormError) setCreateFormError(null);
                        }}
                        className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-mono-code text-slate-900 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#38bdf8] dark:focus:bg-[#0b1528]"
                      />
                    </div>
                  </div>

                  {/* Optional Instructions */}
                  <div>
                    <label
                      htmlFor="assignment-instructions"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Instructions{' '}
                      <span className="font-normal text-slate-400 dark:text-slate-500">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="assignment-instructions"
                      rows={2}
                      value={instructionsInput}
                      onChange={(e) => setInstructionsInput(e.target.value)}
                      placeholder="Specify required files, chapter references, or rubric criteria..."
                      className="w-full resize-none rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38bdf8] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreateModalOpen(false);
                      setCreateFormError(null);
                    }}
                    className="rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] keep-white text-white px-5 py-2 text-sm font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    Publish Assignment
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Interactive Review Submissions Modal */}
      <AnimatePresence>
        {reviewAssignment && (
          <motion.div
            key="review-submissions-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setReviewAssignmentId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              key="review-submissions-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-submissions-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Review Header */}
              <div className="border-b border-slate-200/80 px-6 py-5 dark:border-slate-800">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-indigo-200/70 bg-indigo-50/90 px-3 py-0.5 text-xs font-semibold text-[#0066b3] dark:border-[#0066b3]/35 dark:bg-[#0066b3]/15 dark:text-sky-300">
                        {reviewAssignment.classBadge}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                        <Calendar className="h-3 w-3 text-[#0066b3] dark:text-[#38bdf8]" />
                        <span className="font-mono-code">Due: {reviewAssignment.dueDate}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                        <Award className="h-3 w-3 text-[#00a98d]" />
                        <span className="font-mono-code">
                          Max Marks: {reviewAssignment.maxMarks}
                        </span>
                      </span>
                    </div>

                    <h2
                      id="review-submissions-title"
                      className="mt-2.5 font-display text-xl font-bold text-slate-900 dark:text-white"
                    >
                      {reviewAssignment.title}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {reviewAssignment.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReviewAssignmentId(null)}
                    aria-label="Close review modal"
                    className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer shrink-0"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sub-bar: Submission Summary & Quick Status Filter */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      Class Submitted:{' '}
                      <strong className="font-mono-code text-slate-900 dark:text-white">
                        {reviewAssignment.submittedCount} / {reviewAssignment.totalStudents}
                      </strong>
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="font-medium text-[#008c75] dark:text-[#2dd4bf]">
                      Graded:{' '}
                      <strong className="font-mono-code">
                        {reviewRows.filter((r) => r.status === 'Graded').length}
                      </strong>
                    </span>
                    <span className="font-medium text-amber-700 dark:text-[#fec907]">
                      Pending:{' '}
                      <strong className="font-mono-code">
                        {reviewRows.filter((r) => r.status === 'Pending').length}
                      </strong>
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-1 dark:border-slate-700/80 dark:bg-slate-900/60">
                    {(['all', 'Pending', 'Graded'] as const).map((tab) => {
                      const active = reviewStatusFilter === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setReviewStatusFilter(tab)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-[#0e2c62] dark:bg-[#0066b3] keep-white text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {tab === 'all' ? 'All' : tab}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Scrollable Student Submissions List */}
              <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-5">
                {filteredReviewRows.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-700/80">
                    <FileText className="h-7 w-7 text-slate-400" />
                    <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      No submissions in this filter
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Switch back to &ldquo;All&rdquo; to view all student records for this task.
                    </p>
                  </div>
                ) : (
                  filteredReviewRows.map((row) => {
                    const draft = reviewDrafts[row.id] ?? {
                      score: normalizeScoreForAssignment(row, reviewAssignment.maxMarks),
                      feedback: row.feedback ?? '',
                    };
                    const isGraded = row.status === 'Graded';

                    return (
                      <div
                        key={row.id}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isGraded
                            ? 'border-emerald-200/70 bg-emerald-50/25 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/5'
                            : 'border-slate-200/80 bg-slate-50/45 dark:border-slate-800 dark:bg-slate-900/40'
                        }`}
                      >
                        {/* Student Top Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                isGraded
                                  ? 'bg-[#00a98d]/15 text-[#008c75] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                                  : 'bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-[#0066b3]/20 dark:text-sky-300'
                              }`}
                            >
                              {row.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {row.studentName}
                                </h3>
                                <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 font-mono-code text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                  {row.rollNo}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2 py-0.5 font-mono-code text-[11px] text-[#0066b3] dark:border-slate-700 dark:bg-slate-900/80 dark:text-[#38bdf8]">
                                  <Paperclip className="h-3 w-3 shrink-0" />
                                  {row.fileName}
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono-code text-[11px]">
                                  <Clock className="h-3 w-3" />
                                  {row.submittedAgo}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                              isGraded
                                ? 'border-emerald-200 bg-emerald-50 text-[#008c75] dark:border-[#00a98d]/35 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]'
                                : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-[#fec907]/35 dark:bg-[#fec907]/12 dark:text-[#fec907]'
                            }`}
                          >
                            {isGraded ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Graded
                              </>
                            ) : (
                              <>
                                <Clock className="h-3.5 w-3.5" />
                                Pending
                              </>
                            )}
                          </span>
                        </div>

                        {/* Inline Grading Form Row */}
                        <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                          {/* Score Input */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <label htmlFor={`score-${row.id}`} className="sr-only">
                              Score for {row.studentName}
                            </label>
                            <input
                              id={`score-${row.id}`}
                              type="number"
                              min={0}
                              max={reviewAssignment.maxMarks}
                              step="0.5"
                              value={draft.score}
                              onChange={(e) =>
                                handleDraftChange(row.id, 'score', e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSaveGrade(row);
                                }
                              }}
                              placeholder="0"
                              className="w-20 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-center font-mono-code text-sm font-semibold text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-white dark:focus:border-[#38bdf8]"
                            />
                            <span className="font-mono-code text-xs font-semibold text-slate-500 dark:text-slate-400">
                              / {reviewAssignment.maxMarks}
                            </span>
                          </div>

                          {/* Feedback Input */}
                          <div className="flex-1 min-w-0">
                            <label htmlFor={`feedback-${row.id}`} className="sr-only">
                              Feedback for {row.studentName}
                            </label>
                            <input
                              id={`feedback-${row.id}`}
                              type="text"
                              value={draft.feedback}
                              onChange={(e) =>
                                handleDraftChange(row.id, 'feedback', e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSaveGrade(row);
                                }
                              }}
                              placeholder="Short grading feedback (e.g. Clear logic & neat trace)"
                              className="w-full rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38bdf8]"
                            />
                          </div>

                          {/* Save Grade Button */}
                          <button
                            type="button"
                            onClick={() => handleSaveGrade(row)}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#00a98d] hover:bg-[#00927a] keep-white text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save Grade</span>
                          </button>
                        </div>

                        {/* Inline Row Validation Error */}
                        {draft.error && (
                          <p
                            role="alert"
                            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{draft.error}</span>
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saved grades persist immediately to your local faculty gradebook.
                </p>
                <button
                  type="button"
                  onClick={() => setReviewAssignmentId(null)}
                  className="rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherAssignmentsPage;
