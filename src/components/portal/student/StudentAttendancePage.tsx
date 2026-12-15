import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, Clock, ShieldCheck, XCircle } from 'lucide-react';
import {
  STUDENT_DEC_CALENDAR,
  STUDENT_IDENTITY,
  STUDENT_SUBJECT_ATTENDANCE,
} from '../../../data/studentWorkspaceData';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const STATUS_STYLE: Record<'P' | 'A' | 'L' | 'H', { bg: string; label: string; badge: string }> = {
  P: {
    bg: 'bg-emerald-50/90 border-emerald-200/80 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300',
    label: 'Present',
    badge: 'P',
  },
  A: {
    bg: 'bg-rose-50/90 border-rose-200/80 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300',
    label: 'Absent',
    badge: 'A',
  },
  L: {
    bg: 'bg-amber-50/90 border-amber-200/80 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300',
    label: 'Late',
    badge: 'L',
  },
  H: {
    bg: 'bg-slate-100/80 border-slate-200/80 text-slate-500 dark:bg-slate-800/70 dark:border-slate-700 dark:text-slate-400',
    label: 'Holiday / Sun',
    badge: 'H',
  },
};

export const StudentAttendancePage: React.FC = () => {
  const present = STUDENT_IDENTITY.presentDays;
  const absent = STUDENT_IDENTITY.absentDays;
  const late = STUDENT_IDENTITY.lateDays;
  const totalDays = present + absent + late;

  // SVG Donut Chart geometry
  const radius = 64;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;

  const presentLength = (present / totalDays) * circumference;
  const absentLength = (absent / totalDays) * circumference;
  const lateLength = (late / totalDays) * circumference;

  const absentOffset = -presentLength;
  const lateOffset = -(presentLength + absentLength);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Attendance Record
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Overall attendance breakdown, subject percentages, and December 2026 calendar.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 sm:self-auto">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Minimum Required: 75% • Your Rate: {STUDENT_IDENTITY.attendanceRate}</span>
        </div>
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Term Attendance Summary + SVG Donut Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Term Attendance Summary
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Total {totalDays} working days recorded
            </p>
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <svg
                viewBox="0 0 160 160"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label={`Attendance breakdown: ${present} present, ${absent} absent, ${late} late`}
              >
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={strokeWidth}
                  className="text-slate-100 dark:text-slate-800"
                />
                {/* Present Segment */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${presentLength} ${circumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="butt"
                />
                {/* Absent Segment */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#F43F5E"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${absentLength} ${circumference}`}
                  strokeDashoffset={absentOffset}
                  strokeLinecap="butt"
                />
                {/* Late Segment */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${lateLength} ${circumference}`}
                  strokeDashoffset={lateOffset}
                  strokeLinecap="butt"
                />
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {STUDENT_IDENTITY.attendanceRate}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Overall Rate
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <div className="rounded-xl bg-emerald-50/70 px-2 py-2.5 dark:bg-emerald-500/10">
              <div className="flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span className="text-lg font-bold">{present}</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Present
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/70 px-2 py-2.5 dark:bg-rose-500/10">
              <div className="flex items-center justify-center gap-1 text-rose-600 dark:text-rose-400">
                <XCircle className="h-3.5 w-3.5" />
                <span className="text-lg font-bold">{absent}</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Absent
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 px-2 py-2.5 dark:bg-amber-500/10">
              <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                <span className="text-lg font-bold">{late}</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Late
              </p>
            </div>
          </div>
        </div>

        {/* Right: December 2026 Attendance Calendar */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528] lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-300">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  December 2026 Attendance Calendar
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily status log across academic working days
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Absent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                Holiday/Sun
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500"
              >
                {day}
              </div>
            ))}

            {STUDENT_DEC_CALENDAR.map((status, idx) => {
              if (!status) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-12 rounded-xl border border-dashed border-slate-200/70 bg-slate-50/40 dark:border-slate-800/70 dark:bg-slate-900/30"
                  />
                );
              }

              const dayNumber = idx;
              const style = STATUS_STYLE[status];
              const isToday = dayNumber === 15;

              return (
                <div
                  key={`dec-${dayNumber}`}
                  title={`Dec ${dayNumber}, 2026 — ${style.label}`}
                  className={`relative flex h-12 flex-col items-center justify-center rounded-xl border text-xs font-semibold transition-transform hover:scale-[1.03] ${style.bg} ${
                    isToday ? 'ring-2 ring-[#3F5AA6] ring-offset-1 dark:ring-offset-[#0b1528]' : ''
                  }`}
                >
                  <span className="text-sm font-bold leading-none">{dayNumber}</span>
                  <span className="mt-1 text-[10px] font-semibold uppercase leading-none opacity-80">
                    {style.badge}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Subject-Wise Attendance Breakdown */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Subject-Wise Attendance Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Course-level attendance tracking for Term 1 ({STUDENT_IDENTITY.academicYear})
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-6 py-3.5">Subject</th>
                <th className="px-6 py-3.5">Instructor</th>
                <th className="px-6 py-3.5 text-center">Classes Held</th>
                <th className="px-6 py-3.5 text-center">Attended</th>
                <th className="px-6 py-3.5">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {STUDENT_SUBJECT_ATTENDANCE.map((row) => {
                const numericPct = parseFloat(row.pct);
                return (
                  <tr
                    key={row.sub}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      {row.sub}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{row.teacher}</td>
                    <td className="px-6 py-4 text-center font-medium text-slate-700 dark:text-slate-300">
                      {row.held}
                    </td>
                    <td className="px-6 py-4 text-center font-semibold text-slate-900 dark:text-white">
                      {row.att}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${Math.min(100, numericPct)}%` }}
                          />
                        </div>
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          {row.pct}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};
