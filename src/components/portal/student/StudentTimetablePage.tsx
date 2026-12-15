import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  Clock,
  Download,
  FileCheck2,
  MapPin,
  Radio,
} from 'lucide-react';
import {
  STUDENT_EXAM_DATESHEET,
  STUDENT_WEEKLY_TIMETABLE,
} from '../../../data/studentWorkspaceData';

type TimetableMode = 'weekly' | 'exams';

interface ToastState {
  id: number;
  message: string;
}

export const StudentTimetablePage: React.FC = () => {
  const [mode, setMode] = useState<TimetableMode>('weekly');
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleDownloadAdmitCard = () => {
    setToast({
      id: Date.now(),
      message: 'Downloading Term 1 Mid-Term Admit Card (Roll_14_Ayesha_Tariq.pdf)...',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Class &amp; Exam Timetable
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Weekly period schedule for Grade 10-A and upcoming Mid-Term exam dates.
          </p>
        </div>

        {/* Mode Toggle Pills */}
        <div className="inline-flex self-start rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] lg:self-auto">
          <button
            type="button"
            onClick={() => setMode('weekly')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              mode === 'weekly'
                ? 'bg-[#3F5AA6] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Weekly Classes
          </button>
          <button
            type="button"
            onClick={() => setMode('exams')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              mode === 'exams'
                ? 'bg-[#3F5AA6] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Mid-Term Exam Schedule
          </button>
        </div>
      </div>

      {/* Mode Content */}
      <AnimatePresence mode="wait">
        {mode === 'weekly' ? (
          <motion.div
            key="weekly"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#3F5AA6] dark:text-blue-300" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Grade 10-A Weekly Class Routine
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3F5AA6]/10 px-3 py-1 text-xs font-semibold text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                <Radio className="h-3 w-3 animate-pulse" />
                Tuesday Active • Period 3 Live
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                    <th className="px-5 py-3.5">Time Slot</th>
                    <th className="px-4 py-3.5">Monday</th>
                    <th className="bg-[#3F5AA6]/10 px-4 py-3.5 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                      Tuesday (Today)
                    </th>
                    <th className="px-4 py-3.5">Wednesday</th>
                    <th className="px-4 py-3.5">Thursday</th>
                    <th className="px-4 py-3.5">Friday</th>
                    <th className="px-4 py-3.5">Saturday</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 text-sm dark:divide-slate-800/80">
                  {STUDENT_WEEKLY_TIMETABLE.map((slot) => (
                    <tr
                      key={slot.time}
                      className="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-900/30"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-slate-700 dark:text-slate-200">
                        {slot.time}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {slot.mon}
                      </td>
                      <td className="bg-[#3F5AA6]/[0.06] px-4 py-4 dark:bg-[#3F5AA6]/15">
                        {slot.tueLive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3F5AA6] px-3 py-1 text-xs font-semibold text-white shadow-xs">
                            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-300" />
                            {slot.tue}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#3F5AA6] dark:text-blue-200">
                            {slot.tue}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {slot.wed}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {slot.thu}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {slot.fri}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {slot.sat}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="exams"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            {/* Exam Card Header */}
            <div className="flex flex-col gap-4 border-b border-slate-200/80 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Term 1 Mid-Term Examination Date Sheet
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Morning Shift: 09:00 AM – 12:00 PM • Reporting Time: 08:40 AM
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadAdmitCard}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#3F5AA6] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#344b8c] sm:self-auto"
              >
                <Download className="h-3.5 w-3.5" />
                Download Admit Card
              </button>
            </div>

            {/* Exam Date Sheet Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                    <th className="px-6 py-3.5">Date &amp; Day</th>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Paper Code</th>
                    <th className="px-5 py-3.5">Exam Hall / Seat</th>
                    <th className="px-5 py-3.5">Syllabus Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 text-sm dark:divide-slate-800/80">
                  {STUDENT_EXAM_DATESHEET.map((exam) => (
                    <tr
                      key={exam.code}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-bold text-slate-800 dark:text-slate-100">
                        {exam.date}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-slate-900 dark:text-white">
                        {exam.subject}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex items-center rounded-lg bg-[#3F5AA6]/10 px-2.5 py-1 text-xs font-bold text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                          {exam.code}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          {exam.hall}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                        {exam.scope}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
