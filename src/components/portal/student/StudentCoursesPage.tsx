import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  STUDENT_COURSES,
  type StudentCourseItem,
} from '../../../data/studentWorkspaceData';

interface ToastState {
  id: number;
  message: string;
}

export const StudentCoursesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<StudentCourseItem | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STUDENT_COURSES;
    return STUDENT_COURSES.filter(
      (course) =>
        course.name.toLowerCase().includes(q) ||
        course.teacher.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.nextTopic.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!selectedCourse) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCourse(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCourse]);

  const getTopicStatus = (topic: string): 'completed' | 'progress' | 'upcoming' => {
    const lower = topic.toLowerCase();
    if (lower.includes('(completed)')) return 'completed';
    if (lower.includes('(in progress)')) return 'progress';
    return 'upcoming';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Courses &amp; Subjects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Access syllabus progress, lecture notes, and study materials for Grade 10-A.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject or teacher..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#3F5AA6] focus:outline-none focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-100 dark:placeholder:text-slate-500 sm:w-64"
            />
          </div>

          <span className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#3F5AA6]/20 bg-[#3F5AA6]/10 px-3.5 py-2 text-xs font-semibold text-[#3F5AA6] dark:border-[#3F5AA6]/30 dark:bg-[#3F5AA6]/20 dark:text-blue-200 sm:self-auto">
            <GraduationCap className="h-3.5 w-3.5" />
            {STUDENT_COURSES.length} Core Subjects Enrolled
          </span>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            No matching subjects found
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try searching by a different subject name, course code, or teacher.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 inline-flex items-center rounded-xl bg-[#3F5AA6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#344b8c]"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: index * 0.04 }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div>
                {/* Top row: Code badge & progress percentage */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-lg bg-[#3F5AA6]/10 px-2.5 py-1 text-xs font-bold tracking-wide text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                    {course.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {course.progress}% Syllabus
                  </span>
                </div>

                {/* Course Name & Teacher */}
                <h2 className="mt-3.5 text-lg font-bold text-slate-900 dark:text-white">
                  {course.name}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>{course.teacher}</span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${course.progress}%` }}
                      transition={{ duration: 0.55, delay: 0.1 + index * 0.04 }}
                      className="h-full rounded-full bg-[#3F5AA6]"
                    />
                  </div>
                </div>

                {/* Next Topic Callout */}
                <div className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F5AA6] dark:text-blue-300" />
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">Next: </span>
                      {course.nextTopic}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => setSelectedCourse(course)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3F5AA6]/20 bg-[#3F5AA6]/5 px-4 py-2.5 text-xs font-semibold text-[#3F5AA6] transition hover:bg-[#3F5AA6] hover:text-white dark:border-[#3F5AA6]/30 dark:bg-[#3F5AA6]/15 dark:text-blue-200 dark:hover:bg-[#3F5AA6] dark:hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5" />
                View Syllabus &amp; Study Materials
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Syllabus & Study Materials Modal */}
      <AnimatePresence>
        {selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCourse(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-[#3F5AA6]/10 px-2 py-0.5 text-xs font-bold text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                      {selectedCourse.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {selectedCourse.progress}% Completed
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                    {selectedCourse.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Instructor: {selectedCourse.teacher}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-5">
                {/* Syllabus Modules */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Syllabus Modules
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedCourse.topics.map((topic) => {
                      const status = getTopicStatus(topic);
                      return (
                        <li
                          key={topic}
                          className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200"
                        >
                          {status === 'completed' ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : status === 'progress' ? (
                            <Clock className="h-4 w-4 shrink-0 text-[#3F5AA6] dark:text-blue-300" />
                          ) : (
                            <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                          )}
                          <span className="text-xs font-medium sm:text-sm">{topic}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Downloadable Lecture Notes & PDFs */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Downloadable Lecture Notes &amp; PDFs
                  </h4>
                  <div className="mt-3 space-y-2.5">
                    {selectedCourse.files.map((filename) => (
                      <div
                        key={filename}
                        className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/40"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span className="truncate text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-100">
                            {filename}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast(`Downloading ${filename}...`)}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#3F5AA6] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#344b8c]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end border-t border-slate-200/80 bg-slate-50/60 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-800/10 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl dark:border-slate-700 dark:bg-[#13223d]"
          >
            <Download className="h-4 w-4 text-blue-300" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
