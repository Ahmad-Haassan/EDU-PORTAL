import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  KeyRound,
  Layers,
  ListChecks,
  Mail,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { AdminTeacherRecord, TeacherCourseDetail } from '../../../data/adminDirectoryData';

export interface TeacherProfileModalProps {
  teacher: AdminTeacherRecord | null;
  onClose: () => void;
}

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 0) return 'FC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getOutlineStatusBadge(status: 'Completed' | 'In Progress' | 'Upcoming') {
  if (status === 'Completed') {
    return {
      classes:
        'bg-[#00a98d]/12 text-[#008972] border-[#00a98d]/25 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf] dark:border-[#00a98d]/30',
      icon: CheckCircle2,
    };
  }
  if (status === 'In Progress') {
    return {
      classes:
        'bg-[#0066b3]/12 text-[#0066b3] border-[#0066b3]/25 dark:bg-[#0066b3]/20 dark:text-[#60b0f4] dark:border-[#0066b3]/30',
      icon: Clock,
    };
  }
  return {
    classes:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    icon: CalendarClock,
  };
}

export const TeacherProfileModal: React.FC<TeacherProfileModalProps> = ({
  teacher,
  onClose,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'password' | null>(null);

  // Sync selected course and reset password reveal whenever teacher changes
  useEffect(() => {
    if (teacher && teacher.courses.length > 0) {
      setSelectedCourseId(teacher.courses[0].id);
    } else {
      setSelectedCourseId('');
    }
    setShowPassword(false);
    setCopiedField(null);
  }, [teacher]);

  // Body scroll lock & Escape key handler
  useEffect(() => {
    if (!teacher) return;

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
  }, [teacher, onClose]);

  const activeCourse: TeacherCourseDetail | undefined = teacher?.courses.find(
    (c) => c.id === selectedCourseId
  ) ?? teacher?.courses[0];

  const handleCopy = async (value: string, field: 'email' | 'password') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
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

  const completedModulesCount = activeCourse
    ? activeCourse.outline.filter((m) => m.status === 'Completed').length
    : 0;

  return (
    <AnimatePresence>
      {teacher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-profile-modal-title"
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
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-5 sm:px-6 dark:border-slate-800">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0e2c62] to-[#0066b3] text-sm font-bold tracking-wide text-white shadow-sm keep-white">
                  {getInitials(teacher.name)}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="teacher-profile-modal-title"
                      className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50"
                    >
                      {teacher.name}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        teacher.status === 'Active'
                          ? 'border-[#00a98d]/25 bg-[#00a98d]/12 text-[#008972] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                          : 'border-amber-500/25 bg-[#fec907]/20 text-amber-800 dark:border-[#fec907]/30 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                      }`}
                    >
                      {teacher.status}
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                    {teacher.designation}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-code font-medium text-slate-700 dark:text-slate-300">
                      {teacher.facultyId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3 w-3 text-[#0066b3] dark:text-[#60b0f4]" />
                      {teacher.department}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="h-3 w-3 text-[#00a98d]" />
                      {teacher.experience}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-code">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {teacher.phone}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close teacher profile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Assigned Login Credentials Card */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/45">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                      <KeyRound className="h-3.5 w-3.5" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Assigned Faculty Login Credentials
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#008972] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                    <ShieldCheck className="h-3 w-3" />
                    Faculty Portal
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Official Email */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]">
                    <div className="min-w-0">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        <Mail className="h-3 w-3" />
                        Official Email
                      </span>
                      <p className="mt-0.5 truncate font-mono-code text-xs font-medium text-slate-800 dark:text-slate-200">
                        {teacher.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(teacher.email, 'email')}
                      aria-label="Copy teacher email"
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

                  {/* Assigned Password */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]">
                    <div className="min-w-0">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        <KeyRound className="h-3 w-3" />
                        Assigned Password
                      </span>
                      <p className="mt-0.5 truncate font-mono-code text-xs font-medium text-slate-800 dark:text-slate-200">
                        {showPassword ? teacher.password : '••••••••••'}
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
                        onClick={() => handleCopy(teacher.password, 'password')}
                        aria-label="Copy teacher password"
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

              {/* Assigned Courses Tabs */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#00a98d]" />
                    <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      Assigned Courses ({teacher.courses.length})
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Select a course to inspect its outline &amp; curriculum content
                  </span>
                </div>

                {/* Course Selector Tabs */}
                <div
                  role="tablist"
                  aria-label="Assigned courses"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {teacher.courses.map((course) => {
                    const isSelected = activeCourse?.id === course.id;
                    return (
                      <button
                        key={course.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedCourseId(course.id)}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                          isSelected
                            ? 'border-[#0066b3] bg-[#0066b3]/[0.05] ring-1 ring-[#0066b3]/25 dark:border-[#00a98d] dark:bg-[#00a98d]/[0.08] dark:ring-[#00a98d]/30'
                            : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono-code text-[11px] font-bold ${
                              isSelected
                                ? 'bg-[#0066b3] text-white keep-white dark:bg-[#00a98d]'
                                : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {course.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            {course.weeklyHours} hrs/wk
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                          {course.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {course.grade}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Course Details: 2 Distinct Sections (Outline & Content) */}
              {activeCourse && (
                <motion.div
                  key={activeCourse.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE }}
                  className="grid grid-cols-1 gap-4 lg:grid-cols-12"
                >
                  {/* Section 1: Course Outline (Week-by-Week Modules) */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/35">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00a98d]/10 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                          <ListChecks className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                            Course Outline
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Week-by-week syllabus pacing
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {completedModulesCount}/{activeCourse.outline.length} Done
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {activeCourse.outline.map((mod, idx) => {
                        const badge = getOutlineStatusBadge(mod.status);
                        const StatusIcon = badge.icon;
                        return (
                          <div
                            key={`${activeCourse.id}-mod-${idx}`}
                            className="flex flex-col gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/55"
                          >
                            <div className="min-w-0">
                              <span className="font-mono-code text-[11px] font-semibold text-[#0066b3] dark:text-[#60b0f4]">
                                {mod.week}
                              </span>
                              <p className="mt-0.5 text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-100">
                                {mod.topic}
                              </p>
                            </div>
                            <span
                              className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              {mod.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: Course Content (Curriculum Resources, Labs, Slides, Assessments) */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/35">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                          Course Content
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Workbooks, slides &amp; assessments
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2.5">
                      {activeCourse.content.map((resource, idx) => (
                        <li
                          key={`${activeCourse.id}-res-${idx}`}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/55"
                        >
                          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                            <FileText className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-xs leading-relaxed font-medium text-slate-700 dark:text-slate-200">
                            {resource}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end border-t border-slate-200/80 bg-slate-50/50 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900/30">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                Close Faculty Profile
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TeacherProfileModal;
