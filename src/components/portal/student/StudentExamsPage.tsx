import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import {
  STUDENT_EXAM_SUBJECTS_BASE,
  STUDENT_IDENTITY,
} from '../../../data/studentWorkspaceData';

type TermKey = 'midterm' | 'unit2' | 'finals';

const TERM_OPTIONS: { value: TermKey; label: string; delta: number; gpa: string }[] = [
  { value: 'midterm', label: 'Term 1 Mid-Term (2026)', delta: 0, gpa: '3.92' },
  { value: 'unit2', label: 'Unit Test 2 (Nov 2026)', delta: -1, gpa: '3.88' },
  { value: 'finals', label: 'Annual Finals (Mock Benchmark)', delta: 2, gpa: '3.96' },
];

export const StudentExamsPage: React.FC = () => {
  const [selectedTerm, setSelectedTerm] = useState<TermKey>('midterm');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const activeTerm = useMemo(
    () => TERM_OPTIONS.find((t) => t.value === selectedTerm) ?? TERM_OPTIONS[0],
    [selectedTerm]
  );

  const computedSubjects = useMemo(() => {
    return STUDENT_EXAM_SUBJECTS_BASE.map((sub) => {
      const adjusted = Math.max(0, Math.min(sub.max, sub.marks + activeTerm.delta));
      const grade = adjusted >= 90 ? 'A+' : 'A';
      return {
        ...sub,
        obtained: adjusted,
        grade,
      };
    });
  }, [activeTerm]);

  const totalObtained = useMemo(
    () => computedSubjects.reduce((sum, item) => sum + item.obtained, 0),
    [computedSubjects]
  );

  const totalMax = useMemo(
    () => computedSubjects.reduce((sum, item) => sum + item.max, 0),
    [computedSubjects]
  );

  const overallPct = ((totalObtained / totalMax) * 100).toFixed(1);

  const handleDownloadPdf = () => {
    setIsModalOpen(false);
    showToast(`Official Report Card (${activeTerm.label}) downloaded as PDF.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exams & Report Card
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review subject scores, GPA breakdown, and official report cards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select examination term"
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value as TermKey)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-[#3F5AA6] focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-200"
          >
            {TERM_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3F5AA6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#344c8e] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>Download Report Card</span>
          </button>
        </div>
      </div>

      {/* 3 Term Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Marks Obtained
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-300">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {totalObtained} <span className="text-base font-medium text-slate-400">/ {totalMax}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{activeTerm.label}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Overall Percentage & GPA
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {overallPct}%{' '}
            <span className="text-base font-semibold text-emerald-600 dark:text-emerald-400">
              • {activeTerm.gpa} GPA
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Distinction Standing (Grade A+)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Class Position
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Trophy className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            3rd <span className="text-base font-medium text-slate-400">/ 36 Students</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {STUDENT_IDENTITY.gradeSection} • {STUDENT_IDENTITY.stream}
          </p>
        </div>
      </div>

      {/* Marksheet Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Subject-Wise Marksheet
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Verified academic scores and instructor remarks for {activeTerm.label}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3F5AA6]/10 px-3 py-1 text-xs font-semibold text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-300">
            <Award className="h-3.5 w-3.5" />
            Verified Result
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-6 py-3.5">Subject</th>
                <th className="px-6 py-3.5 text-center">Max Marks</th>
                <th className="px-6 py-3.5 text-center">Obtained Marks</th>
                <th className="px-6 py-3.5 text-center">Grade</th>
                <th className="px-6 py-3.5">Teacher Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {computedSubjects.map((sub) => (
                <tr
                  key={sub.name}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                    {sub.name}
                  </td>
                  <td className="px-6 py-4 text-center text-slate-500 dark:text-slate-400">
                    {sub.max}
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-900 dark:text-white">
                    {sub.obtained}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        sub.grade === 'A+'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'bg-blue-50 text-[#3F5AA6] dark:bg-blue-500/15 dark:text-blue-300'
                      }`}
                    >
                      {sub.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{sub.remark}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Student Report Card Preview Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0b1528]"
            >
              {/* Navy Header */}
              <div className="flex items-start justify-between bg-[#141933] px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                    <GraduationCap className="h-6 w-6 text-blue-300" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold tracking-tight">
                      Official Student Report Card
                    </h3>
                    <p className="text-xs text-slate-300">
                      EduPortal Academic Registry • {activeTerm.label}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close report card preview"
                  className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-6">
                {/* Student Info */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/50">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {STUDENT_IDENTITY.name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      ID: {STUDENT_IDENTITY.studentId} • {STUDENT_IDENTITY.gradeSection} •{' '}
                      {STUDENT_IDENTITY.rollNo}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Academic Year {STUDENT_IDENTITY.academicYear}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Issued: {STUDENT_IDENTITY.dateLabel}
                    </p>
                  </div>
                </div>

                {/* 3-Stat Summary Box */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Total Marks
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {totalObtained} / {totalMax}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Percentage & GPA
                    </p>
                    <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {overallPct}% • {activeTerm.gpa}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Class Rank
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#3F5AA6] dark:text-blue-300">
                      3rd / 36
                    </p>
                  </div>
                </div>

                {/* Subject List */}
                <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {computedSubjects.map((sub) => (
                      <div
                        key={sub.name}
                        className="flex items-center justify-between px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {sub.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {sub.obtained} / {sub.max}
                          </span>
                          <span
                            className={`inline-flex w-9 justify-center rounded-full py-0.5 text-xs font-bold ${
                              sub.grade === 'A+'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-blue-50 text-[#3F5AA6] dark:bg-blue-500/15 dark:text-blue-300'
                            }`}
                          >
                            {sub.grade}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#3F5AA6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#344c8e]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
