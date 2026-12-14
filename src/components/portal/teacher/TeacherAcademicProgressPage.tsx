import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Pencil,
  Search,
  SlidersHorizontal,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_SUBJECT_MASTERY,
  INITIAL_TEACHER_STUDENTS,
  TEACHER_STORAGE_KEYS,
  type TeacherStudentRecord,
  type TeacherSubjectMastery,
} from '../../../data/teacherWorkspaceData';
import type { PortalTab } from '../../../types/portal';

export interface TeacherAcademicProgressPageProps {
  onNavigate?: (tab: PortalTab) => void;
}

const SECTION_FILTERS = [
  'All Sections',
  'Grade 10-A',
  'Grade 10-B',
  'Grade 9-A',
  'Grade 9-B',
] as const;

type SectionFilter = (typeof SECTION_FILTERS)[number];

function loadSavedSubjectMastery(): TeacherSubjectMastery[] {
  try {
    const raw = localStorage.getItem(TEACHER_STORAGE_KEYS.subjectMastery);
    if (!raw) return INITIAL_SUBJECT_MASTERY;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as TeacherSubjectMastery[];
    }
  } catch {
    // Fallback to initial dataset if storage is unavailable or corrupted
  }
  return INITIAL_SUBJECT_MASTERY;
}

function getGradeBadgeClasses(grade: string): string {
  if (grade.startsWith('A+')) {
    return 'bg-[#4857a8]/12 text-[#4857a8] dark:bg-[#4857a8]/25 dark:text-indigo-200 border border-[#4857a8]/20 dark:border-indigo-400/25';
  }
  if (grade.startsWith('A')) {
    return 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/20';
  }
  return 'bg-amber-500/12 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/20';
}

function getAttendanceBarColor(pct: number): string {
  if (pct >= 95) return 'bg-emerald-500';
  if (pct >= 90) return 'bg-[#4857a8]';
  return 'bg-amber-500';
}

export function TeacherAcademicProgressPage({
  onNavigate,
}: TeacherAcademicProgressPageProps) {
  const [subjects, setSubjects] = useState<TeacherSubjectMastery[]>(() =>
    loadSavedSubjectMastery()
  );
  const [selectedSection, setSelectedSection] =
    useState<SectionFilter>('All Sections');
  const [studentQuery, setStudentQuery] = useState('');

  // Modal editor state
  const [editingSubject, setEditingSubject] =
    useState<TeacherSubjectMastery | null>(null);
  const [draftSyllabusPct, setDraftSyllabusPct] = useState<number>(80);
  const [draftRemark, setDraftRemark] = useState<string>('');

  // Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!editingSubject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingSubject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingSubject]);

  const filteredSubjects = useMemo(() => {
    if (selectedSection === 'All Sections') return subjects;
    return subjects.filter((item) => item.classLabel === selectedSection);
  }, [subjects, selectedSection]);

  const filteredStudents = useMemo<TeacherStudentRecord[]>(() => {
    const q = studentQuery.trim().toLowerCase();
    return INITIAL_TEACHER_STUDENTS.filter((student) => {
      const matchesSection =
        selectedSection === 'All Sections' ||
        student.classSection === selectedSection;
      if (!matchesSection) return false;
      if (!q) return true;
      return (
        student.name.toLowerCase().includes(q) ||
        student.rollNo.toLowerCase().includes(q) ||
        student.classSection.toLowerCase().includes(q) ||
        student.avgGrade.toLowerCase().includes(q) ||
        student.recentNote.toLowerCase().includes(q)
      );
    });
  }, [selectedSection, studentQuery]);

  const summaryMetrics = useMemo(() => {
    if (filteredSubjects.length === 0) {
      return { avgSyllabus: 0, avgScore: 0 };
    }
    const totalSyllabus = filteredSubjects.reduce(
      (sum, item) => sum + item.syllabusPct,
      0
    );
    const totalScore = filteredSubjects.reduce(
      (sum, item) => sum + item.avgScore,
      0
    );
    return {
      avgSyllabus: Math.round(totalSyllabus / filteredSubjects.length),
      avgScore: Math.round(totalScore / filteredSubjects.length),
    };
  }, [filteredSubjects]);

  const openEditor = (subject: TeacherSubjectMastery) => {
    setEditingSubject(subject);
    setDraftSyllabusPct(subject.syllabusPct);
    setDraftRemark(subject.remark);
  };

  const handleSaveProgress = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSubject) return;

    const clampedPct = Math.max(0, Math.min(100, Math.round(draftSyllabusPct)));
    const cleanedRemark = draftRemark.trim() || editingSubject.remark;

    const updated = subjects.map((item) =>
      item.id === editingSubject.id
        ? { ...item, syllabusPct: clampedPct, remark: cleanedRemark }
        : item
    );

    setSubjects(updated);
    try {
      localStorage.setItem(
        TEACHER_STORAGE_KEYS.subjectMastery,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage quota errors
    }

    setToastMessage(
      `Updated ${editingSubject.subject} (${editingSubject.classLabel}) — Syllabus ${clampedPct}% saved.`
    );
    setEditingSubject(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* 1. Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Academic Progress &amp; Subjects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Detailed subject-wise syllabus mastery, class benchmarks, and
            student feedback across your assigned sections.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('teacher-exams')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3d4b94] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40 active:scale-[0.99] shrink-0"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>View Official Exam Sheet</span>
        </button>
      </div>

      {/* 2. Class Filter Bar & Compact Benchmarks */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter by class section"
        >
          {SECTION_FILTERS.map((section) => {
            const isActive = selectedSection === section;
            return (
              <button
                key={section}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSection(section)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#4857a8] text-white shadow-sm'
                    : 'border border-slate-200/80 bg-white text-slate-600 hover:border-[#4857a8]/40 hover:text-[#4857a8] dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300'
                }`}
              >
                {section}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-600 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300">
            <BookOpen className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
            <span>Avg Syllabus:</span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {summaryMetrics.avgSyllabus}%
            </strong>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-600 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Class Mastery:</span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {summaryMetrics.avgScore}%
            </strong>
          </div>
        </div>
      </div>

      {/* 3. Subject Mastery Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredSubjects.map((item, idx) => {
          const benchmarkDiff = item.avgScore - item.benchmarkAvg;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div>
                {/* Card Top Row */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getGradeBadgeClasses(
                      item.grade
                    )}`}
                  >
                    {item.grade} ({item.avgScore}%)
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Syllabus:{' '}
                    <span className="text-slate-800 dark:text-slate-200">
                      {item.syllabusPct}%
                    </span>
                  </span>
                </div>

                {/* Subject Title & Subtitle */}
                <div className="mt-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {item.subject}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {item.classLabel} &bull; {item.teacher}
                    </span>
                    <span
                      className={`font-medium ${
                        benchmarkDiff >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {benchmarkDiff >= 0 ? `+${benchmarkDiff}%` : `${benchmarkDiff}%`}{' '}
                      vs benchmark ({item.benchmarkAvg}%)
                    </span>
                  </div>
                </div>

                {/* Horizontal Indigo Progress Bar */}
                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.syllabusPct}%` }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="h-full rounded-full bg-[#4857a8]"
                    />
                  </div>
                </div>

                {/* Teacher Remark Quote */}
                <p className="mt-4 rounded-xl bg-slate-50/90 px-3.5 py-2.5 text-xs italic leading-relaxed text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                  &ldquo;{item.remark}&rdquo;
                </p>
              </div>

              {/* Card Footer */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Top: {item.topPerformer}</span>
                </span>

                <button
                  type="button"
                  onClick={() => openEditor(item)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#4857a8] transition-colors hover:bg-[#4857a8]/10 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Progress</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* 4. Student Academic Roster Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-[#4857a8]/20 dark:text-indigo-300">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Student Academic Roster
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {filteredStudents.length}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Individual attendance, average score, grade standing, and recent
                academic remarks.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search name, roll no, or note..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2 pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
            />
            {studentQuery && (
              <button
                type="button"
                onClick={() => setStudentQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                <th className="px-5 py-3">Student &amp; Roll No</th>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Avg Score &amp; Grade</th>
                <th className="px-5 py-3">Recent Academic Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No students match the current section filter and search
                    query.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4857a8]/12 text-xs font-bold text-[#4857a8] dark:bg-[#4857a8]/25 dark:text-indigo-200">
                          {student.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {student.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Roll #{student.rollNo}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                        {student.classSection}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${getAttendanceBarColor(
                              student.attendancePct
                            )}`}
                            style={{ width: `${student.attendancePct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {student.attendancePct}%
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {student.avgScore}%
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${getGradeBadgeClasses(
                            student.avgGrade
                          )}`}
                        >
                          {student.avgGrade}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xs px-5 py-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {student.recentNote}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Edit Progress Modal */}
      <AnimatePresence>
        {editingSubject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            onClick={() => setEditingSubject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4857a8]/12 text-[#4857a8] dark:bg-[#4857a8]/25 dark:text-indigo-200">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Update Syllabus Progress
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {editingSubject.subject} &bull;{' '}
                      {editingSubject.classLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProgress} className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="syllabus-pct-slider"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Syllabus Completion (%)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="syllabus-pct-number"
                        type="number"
                        min={0}
                        max={100}
                        value={draftSyllabusPct}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDraftSyllabusPct(
                            Number.isNaN(val)
                              ? 0
                              : Math.max(0, Math.min(100, val))
                          );
                        }}
                        className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs font-bold text-[#4857a8] focus:border-[#4857a8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-300"
                      />
                      <span className="text-xs font-semibold text-slate-500">
                        %
                      </span>
                    </div>
                  </div>
                  <input
                    id="syllabus-pct-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={draftSyllabusPct}
                    onChange={(e) =>
                      setDraftSyllabusPct(Number(e.target.value))
                    }
                    className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-[#4857a8] dark:bg-slate-800"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="teacher-remark-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Teacher Cohort Remark
                  </label>
                  <textarea
                    id="teacher-remark-input"
                    rows={3}
                    value={draftRemark}
                    onChange={(e) => setDraftRemark(e.target.value)}
                    placeholder="Enter syllabus mastery notes or upcoming revision focus..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:border-indigo-400"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingSubject(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3d4b94]"
                  >
                    Save Progress
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Confirmation */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-medium text-slate-800 shadow-lg dark:border-emerald-800/60 dark:bg-[#0b1528] dark:text-slate-100"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
