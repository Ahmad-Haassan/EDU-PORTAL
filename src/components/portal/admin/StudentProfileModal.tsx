import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import type { AdminStudentRecord, AdminSubjectScore } from '../../../data/adminDirectoryData';

export interface StudentProfileModalProps {
  student: AdminStudentRecord | null;
  onClose: () => void;
}

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getScoreBarColor(score: number): string {
  if (score >= 90) return 'bg-[#00a98d]';
  if (score >= 80) return 'bg-[#0066b3]';
  if (score >= 70) return 'bg-[#fec907]';
  return 'bg-rose-500';
}

function getGradePillClasses(score: number): string {
  if (score >= 90) {
    return 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]';
  }
  if (score >= 80) {
    return 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';
  }
  if (score >= 70) {
    return 'bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300';
}

function getStatusPillClasses(status: AdminStudentRecord['status']): string {
  if (status === 'Active') {
    return 'bg-[#00a98d]/12 text-[#008972] border-[#00a98d]/25 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf] dark:border-[#00a98d]/30';
  }
  if (status === 'Probation') {
    return 'bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30';
  }
  return 'bg-[#0066b3]/12 text-[#0066b3] border-[#0066b3]/25 dark:bg-[#0066b3]/20 dark:text-[#60b0f4] dark:border-[#0066b3]/30';
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  onClose,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'password' | 'phone' | null>(null);

  // Reset transient state when switching students
  useEffect(() => {
    setShowPassword(false);
    setCopiedField(null);
  }, [student?.id]);

  // Body scroll lock & Escape key handler
  useEffect(() => {
    if (!student) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [student, onClose]);

  const subjectInsights = useMemo(() => {
    if (!student || student.subjects.length === 0) {
      return {
        strongest: [] as AdminSubjectScore[],
        weakest: [] as AdminSubjectScore[],
        sorted: [] as AdminSubjectScore[],
        needsIntervention: false,
      };
    }

    const sorted = [...student.subjects].sort((a, b) => b.score - a.score);
    const maxScore = sorted[0].score;
    const minScore = sorted[sorted.length - 1].score;

    // Highlight top scoring subject(s) (within 2 pts of highest or tied for highest, max 2)
    const strongest = sorted
      .filter((s) => s.score === maxScore || (s.score >= 90 && maxScore - s.score <= 2))
      .slice(0, 2);

    // Highlight weakest subject(s) (any below 75, or lowest scoring subject(s))
    const belowThreshold = [...sorted]
      .reverse()
      .filter((s) => s.score < 75);
    const weakest =
      belowThreshold.length > 0
        ? belowThreshold.slice(0, 2)
        : sorted.filter((s) => s.score === minScore).slice(0, 2);

    return {
      strongest,
      weakest,
      sorted,
      needsIntervention: minScore < 75,
    };
  }, [student]);

  const handleCopy = async (value: string, field: 'email' | 'password' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Fallback copy
      const textArea = document.createElement('textarea');
      textArea.value = value;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {student && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-profile-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.26, ease: MOTION_EASE }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-5 sm:px-6 dark:border-slate-800">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066b3] to-[#00a98d] text-sm font-bold tracking-wide text-white shadow-sm keep-white">
                  {getInitials(student.name)}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="student-profile-modal-title"
                      className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50"
                    >
                      {student.name}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusPillClasses(
                        student.status
                      )}`}
                    >
                      {student.status}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-code font-medium text-slate-700 dark:text-slate-300">
                      {student.rollNo}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {student.grade} — {student.section}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Al Ghafoor Campus</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close student profile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Top Metric Strip: Overall % & Attendance % */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Overall Aggregate
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {student.overallPct.toFixed(1)}%
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${getGradePillClasses(
                        student.overallPct
                      )}`}
                    >
                      {student.overallPct >= 90
                        ? 'A+'
                        : student.overallPct >= 80
                        ? 'A'
                        : student.overallPct >= 70
                        ? 'B'
                        : 'C'}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Attendance Rate
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {student.attendanceRate.toFixed(1)}%
                    </span>
                    <span className="text-[11px] font-medium text-[#00a98d] dark:text-[#2dd4bf]">
                      {student.attendanceRate >= 90 ? 'On Track' : 'Monitor'}
                    </span>
                  </div>
                </div>

                <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:col-span-1 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Enrolled Subjects
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {student.subjects.length}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Assessed Terms
                    </span>
                  </div>
                </div>
              </div>

              {/* Assigned Login Credentials Card */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/45">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                      <KeyRound className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        Assigned Portal Login Credentials
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#008972] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                    <ShieldCheck className="h-3 w-3" />
                    Principal Access
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Email */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]">
                    <div className="min-w-0">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        <Mail className="h-3 w-3" />
                        Campus Email
                      </span>
                      <p className="mt-0.5 truncate font-mono-code text-xs font-medium text-slate-800 dark:text-slate-200">
                        {student.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(student.email, 'email')}
                      aria-label="Copy student email"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                    >
                      {copiedField === 'email' ? (
                        <>
                          <Check className="h-3 w-3 text-[#00a98d]" />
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

                  {/* Password */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]">
                    <div className="min-w-0">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        <KeyRound className="h-3 w-3" />
                        Assigned Password
                      </span>
                      <p className="mt-0.5 truncate font-mono-code text-xs font-medium text-slate-800 dark:text-slate-200">
                        {showPassword ? student.password : '••••••••••'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Reveal password'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
                      >
                        {showPassword ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(student.password, 'password')}
                        aria-label="Copy student password"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        {copiedField === 'password' ? (
                          <>
                            <Check className="h-3 w-3 text-[#00a98d]" />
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

              {/* Strengths & Areas Needing Attention Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Strongest Subjects */}
                <div className="rounded-xl border border-[#00a98d]/25 bg-[#00a98d]/[0.05] p-4 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00a98d]/15 text-[#008972] dark:bg-[#00a98d]/25 dark:text-[#2dd4bf]">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-[#007a65] dark:text-[#2dd4bf]">
                        Academic Strengths
                      </h3>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Highest scoring subject{subjectInsights.strongest.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {subjectInsights.strongest.map((item) => (
                      <span
                        key={item.code}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#00a98d]/25 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs dark:border-[#00a98d]/30 dark:bg-[#0b1528] dark:text-slate-100"
                      >
                        <Award className="h-3.5 w-3.5 text-[#00a98d]" />
                        {item.subject}
                        <span className="font-mono-code text-[#008972] dark:text-[#2dd4bf]">
                          {item.score}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weakest / Attention Needed */}
                <div
                  className={`rounded-xl border p-4 ${
                    subjectInsights.needsIntervention
                      ? 'border-rose-500/25 bg-rose-500/[0.05] dark:border-rose-500/30 dark:bg-rose-500/[0.08]'
                      : 'border-amber-500/25 bg-amber-500/[0.05] dark:border-amber-500/30 dark:bg-amber-500/[0.08]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        subjectInsights.needsIntervention
                          ? 'bg-rose-500/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-300'
                          : 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/25 dark:text-[#fec907]'
                      }`}
                    >
                      <AlertTriangle className="h-4 w-4" />
                    </span>
                    <div>
                      <h3
                        className={`text-xs font-bold ${
                          subjectInsights.needsIntervention
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-amber-800 dark:text-[#fec907]'
                        }`}
                      >
                        Areas Needing Attention
                      </h3>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {subjectInsights.needsIntervention
                          ? 'Below 75% benchmark — coaching recommended'
                          : 'Lowest relative score · focus for A+ consistency'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {subjectInsights.weakest.map((item) => (
                      <span
                        key={item.code}
                        className={`inline-flex items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs dark:bg-[#0b1528] dark:text-slate-100 ${
                          subjectInsights.needsIntervention
                            ? 'border-rose-500/30 dark:border-rose-500/35'
                            : 'border-amber-500/30 dark:border-amber-500/35'
                        }`}
                      >
                        {item.subject}
                        <span
                          className={`font-mono-code ${
                            subjectInsights.needsIntervention
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-700 dark:text-[#fec907]'
                          }`}
                        >
                          {item.score}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Subject-by-Subject Performance Bars */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/35">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#0066b3] dark:text-[#60b0f4]" />
                    <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      Subject-by-Subject Performance
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Sorted highest to lowest
                  </span>
                </div>

                <div className="space-y-4">
                  {subjectInsights.sorted.map((subj, index) => {
                    const pct = Math.min(100, Math.max(0, (subj.score / subj.maxScore) * 100));
                    return (
                      <div key={subj.code} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {subj.subject}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-code text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {subj.code}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-mono-code text-xs font-bold text-slate-800 dark:text-slate-100">
                              {subj.score} / {subj.maxScore}
                            </span>
                            <span
                              className={`inline-flex min-w-[2rem] justify-center rounded-md px-1.5 py-0.5 text-[11px] font-bold ${getGradePillClasses(
                                subj.score
                              )}`}
                            >
                              {subj.grade}
                            </span>
                          </div>
                        </div>

                        {/* Animated Horizontal Bar */}
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: pct / 100 }}
                            transition={{
                              duration: 0.55,
                              delay: index * 0.04,
                              ease: MOTION_EASE,
                            }}
                            className={`h-full origin-left rounded-full ${getScoreBarColor(
                              subj.score
                            )}`}
                          />
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {subj.remarks}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Guardian Contact Information */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/45">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00a98d]/10 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Registered Guardian
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {student.guardianName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 font-mono-code text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-200">
                    <Phone className="h-3.5 w-3.5 text-[#00a98d]" />
                    {student.guardianPhone}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(student.guardianPhone, 'phone')}
                    aria-label="Copy guardian phone number"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#00a98d]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end border-t border-slate-200/80 bg-slate-50/50 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900/30">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                Close Profile
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StudentProfileModal;
