import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck2,
  Flame,
  Clock,
  FilePlus2,
  CheckCircle2,
  ShieldCheck,
  X,
  Info,
  Send,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { AttendanceDay, UserRole } from '../../types/portal';
import { DECEMBER_ATTENDANCE, ROLE_PROFILES } from '../../data/campusData';
import { AdminAttendancePage } from './admin/AdminAttendancePage';

export interface AttendanceViewProps {
  role: UserRole;
}

interface SubjectAttendanceRing {
  id: string;
  subject: string;
  teacher: string;
  percentage: number;
  attended: number;
  total: number;
  colorFrom: string;
  colorTo: string;
}

const SUBJECT_ATTENDANCE: SubjectAttendanceRing[] = [
  {
    id: 'math',
    subject: 'Mathematics',
    teacher: 'Mr. Kamran Siddiqui',
    percentage: 98,
    attended: 49,
    total: 50,
    colorFrom: '#0066b3',
    colorTo: '#38bdf8',
  },
  {
    id: 'cs',
    subject: 'Computer Science',
    teacher: 'Ms. Sadia Mehmood',
    percentage: 100,
    attended: 36,
    total: 36,
    colorFrom: '#00a98d',
    colorTo: '#34d399',
  },
  {
    id: 'phy',
    subject: 'Physics',
    teacher: 'Ms. Hina Farooq',
    percentage: 95,
    attended: 38,
    total: 40,
    colorFrom: '#d97706',
    colorTo: '#fbbf24',
  },
  {
    id: 'eng',
    subject: 'English Language',
    teacher: 'Ms. Zara Cheema',
    percentage: 94,
    attended: 45,
    total: 48,
    colorFrom: '#6366f1',
    colorTo: '#a78bfa',
  },
];

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatFullDate(dayNum: number): string {
  const weekdayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  // Dec 1, 2026 is Tuesday (index 1 in Mon..Sun)
  const weekdayIdx = dayNum % 7;
  return `${weekdayNames[weekdayIdx]}, ${dayNum} December 2026`;
}

export function AttendanceView({ role }: AttendanceViewProps) {
  if (role === 'admin') {
    return <AdminAttendancePage />;
  }
  return <StandardAttendanceView role={role} />;
}

function StandardAttendanceView({ role }: AttendanceViewProps) {
  const profile = ROLE_PROFILES[role];

  const defaultDay = useMemo(
    () => DECEMBER_ATTENDANCE.find((d) => d.dayNum === 10) ?? DECEMBER_ATTENDANCE[0],
    []
  );
  const [selectedDay, setSelectedDay] = useState<AttendanceDay>(defaultDay);
  const [leaveOpen, setLeaveOpen] = useState(false);

  // Leave Application State
  const [leaveType, setLeaveType] = useState<
    'Medical Leave' | 'Family Event' | 'Urgent Personal'
  >('Medical Leave');
  const [leaveDate, setLeaveDate] = useState('2026-12-14');
  const [leaveReason, setLeaveReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [leaveSubmittedToast, setLeaveSubmittedToast] = useState<{
    refId: string;
    type: string;
    date: string;
  } | null>(null);

  // Allow closing leave panel with Escape key
  useEffect(() => {
    if (!leaveOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLeaveOpen(false);
        setFormError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [leaveOpen]);

  const metrics = useMemo(() => {
    const presentCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'present').length;
    const lateCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'late').length;
    const absentCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'absent').length;
    const workingDays = presentCount + lateCount + absentCount;
    return { presentCount, lateCount, absentCount, workingDays };
  }, []);

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReason = leaveReason.trim();
    if (!leaveDate) {
      setFormError('Please choose an effective leave date.');
      return;
    }
    if (trimmedReason.length < 8) {
      setFormError('Please provide a brief reason (at least 8 characters) for teacher review.');
      return;
    }

    const refId = `LV-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    setLeaveSubmittedToast({
      refId,
      type: leaveType,
      date: leaveDate,
    });
    setLeaveReason('');
    setFormError(null);
    setLeaveOpen(false);
  };

  const getStatusMeta = (day: AttendanceDay) => {
    switch (day.status) {
      case 'present':
        return {
          label: 'Present',
          tileClass:
            'bg-emerald-50 border-emerald-200/90 text-emerald-800 hover:bg-emerald-100/80 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200 dark:hover:bg-emerald-500/25',
          badgeClass:
            'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
          detailText: day.note ?? 'Checked in 08:02 AM · Biometric Gate 1',
        };
      case 'late':
        return {
          label: 'Late Check-In',
          tileClass:
            'bg-amber-50 border-amber-200/90 text-amber-800 hover:bg-amber-100/80 dark:bg-amber-500/15 dark:border-amber-500/35 dark:text-amber-200 dark:hover:bg-amber-500/25',
          badgeClass:
            'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35',
          detailText: day.note ?? 'Arrived after 08:15 AM assembly bell',
        };
      case 'absent':
        return {
          label: 'Approved Leave',
          tileClass:
            'bg-rose-50 border-rose-200/90 text-rose-800 hover:bg-rose-100/80 dark:bg-rose-500/15 dark:border-rose-500/35 dark:text-rose-200 dark:hover:bg-rose-500/25',
          badgeClass:
            'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35',
          detailText: day.note ?? 'Leave recorded in attendance register',
        };
      case 'holiday':
        return {
          label: 'Campus Holiday',
          tileClass:
            'bg-blue-50 border-blue-200/90 text-[#0066b3] hover:bg-blue-100/80 dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-200 dark:hover:bg-blue-500/25',
          badgeClass:
            'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
          detailText: day.note ?? 'Scheduled campus holiday',
        };
      case 'weekend':
        return {
          label: 'Weekend',
          tileClass:
            'bg-slate-50 border-slate-200/70 text-slate-400 hover:text-slate-600 dark:bg-slate-800/35 dark:border-slate-800 dark:text-slate-500 dark:hover:text-slate-300',
          badgeClass:
            'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
          detailText: 'Campus closed for weekend',
        };
    }
  };

  const selectedMeta = getStatusMeta(selectedDay);

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
            RFID Gate Telemetry · Al Ghafoor Campus
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {role === 'admin'
              ? 'Campus-wide December attendance ledger & Grade 10 Emerald audit'
              : `December 2026 attendance log for ${
                  role === 'student' ? profile.name : 'Ayesha Tariq (Grade 10 Emerald)'
                }`}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setLeaveOpen((prev) => !prev);
            setFormError(null);
          }}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors self-start sm:self-auto cursor-pointer ${
            leaveOpen
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              : 'keep-white text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] shadow-xs'
          }`}
        >
          {leaveOpen ? <X className="w-4 h-4" /> : <FilePlus2 className="w-4 h-4" />}
          {leaveOpen ? 'Close Leave Form' : 'Apply for Leave'}
        </motion.button>
      </div>

      {/* Confirmation Toast Banner after Leave Submission */}
      <AnimatePresence>
        {leaveSubmittedToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl p-4 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                  Leave Request Sent to Class Teacher — Ms. Sadia Mehmood
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-mono-code mt-0.5">
                  Ref #{leaveSubmittedToast.refId} · {leaveSubmittedToast.type} · Date:{' '}
                  {leaveSubmittedToast.date}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLeaveSubmittedToast(null)}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-200 hover:underline self-end sm:self-auto px-2.5 py-1 rounded-lg cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Down Apply for Leave Card */}
      <AnimatePresence>
        {leaveOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleLeaveSubmit}
              noValidate
              className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Digital Leave Application
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Routed directly to Class Teacher:{' '}
                    <span className="text-[#0066b3] dark:text-[#38bdf8] font-medium">
                      Ms. Sadia Mehmood
                    </span>
                  </p>
                </div>
                <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                  Submit before 09:00 AM
                </span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Leave Category
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-1 gap-2">
                    {(['Medical Leave', 'Family Event', 'Urgent Personal'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setLeaveType(type)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-medium text-left border transition-colors cursor-pointer ${
                          leaveType === type
                            ? 'bg-blue-50 text-[#0066b3] border-[#0066b3]/45 dark:bg-[#0066b3]/20 dark:text-blue-200 dark:border-[#38bdf8]/45 font-semibold'
                            : 'bg-slate-50 dark:bg-[#071020] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="leave-date"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Effective Date
                      </label>
                      <input
                        id="leave-date"
                        type="date"
                        value={leaveDate}
                        onChange={(e) => {
                          setLeaveDate(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 font-mono-code focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Approving Authority
                      </label>
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-[#071020]/70 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300">
                        Ms. Sadia Mehmood (Class Teacher)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="leave-reason"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Brief Reason / Guardian Note
                    </label>
                    <textarea
                      id="leave-reason"
                      rows={2}
                      value={leaveReason}
                      onChange={(e) => {
                        setLeaveReason(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="e.g., Seasonal flu recovery; medical slip will be shared tomorrow morning."
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8] resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setLeaveOpen(false);
                        setFormError(null);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="keep-white inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit Leave Request
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Present Days (Dec)
            </span>
            <CalendarCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.presentCount}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              / {metrics.workingDays}
            </span>
          </p>
          <p className="text-[11px] font-mono-code text-emerald-700 dark:text-emerald-400">
            RFID Verified
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Attendance Rate
            </span>
            <ShieldCheck className="w-4 h-4 text-[#0066b3] dark:text-[#38bdf8]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            96.4%
          </p>
          <p className="text-[11px] font-mono-code text-[#0066b3] dark:text-[#38bdf8]">
            +11.4% above BISE min
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Current Streak
            </span>
            <Flame className="w-4 h-4 text-amber-500 dark:text-[#fec907]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-amber-600 dark:text-[#fec907]">
            12 Days
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            Consecutive On-Time
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Late / Leave
            </span>
            <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.lateCount}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">Late</span> ·{' '}
            {metrics.absentCount}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">Leave</span>
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            Fog & Medical Logged
          </p>
        </motion.div>
      </section>

      {/* Main Content Grid: December 2026 Calendar (8 cols) + Course Rings (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Interactive December 2026 Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                Interactive Ledger
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                December 2026 Attendance
              </h3>
            </div>

            {/* Status Legend */}
            <div className="flex flex-wrap items-center gap-3.5 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80" />
                Leave
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/80" />
                Holiday
              </span>
            </div>
          </div>

          {/* 7-Column Calendar Grid (Dec 1, 2026 is Tuesday -> 1 leading spacer cell) */}
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-2 text-center">
              {WEEKDAY_HEADERS.map((wd) => (
                <div
                  key={wd}
                  className="text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 py-1 font-medium"
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {/* Leading spacer for Monday Nov 30 */}
              <div className="h-12 sm:h-14 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-dashed border-slate-200/70 dark:border-slate-800/70" />

              {DECEMBER_ATTENDANCE.map((day) => {
                const meta = getStatusMeta(day);
                const isSelected = selectedDay.date === day.date;
                const isToday = day.dayNum === 10;

                return (
                  <motion.button
                    key={day.date}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedDay(day)}
                    aria-pressed={isSelected}
                    aria-label={`${formatFullDate(day.dayNum)} — ${meta.label}`}
                    className={`relative h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      meta.tileClass
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#0066b3] dark:ring-[#38bdf8] ring-offset-2 ring-offset-white dark:ring-offset-[#0b1528] z-10'
                        : ''
                    }`}
                  >
                    <span className="font-mono-code text-xs sm:text-sm font-bold">
                      {day.dayNum}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-wider opacity-80 hidden sm:block">
                      {day.status === 'weekend' ? 'Off' : day.status.slice(0, 4)}
                    </span>

                    {/* Dot marker for days with explicit notes or today */}
                    {(day.note || isToday) && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                          isToday
                            ? 'bg-[#0066b3] dark:bg-[#fec907]'
                            : 'bg-current opacity-55'
                        }`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Inspector Panel */}
          <motion.div
            key={selectedDay.date}
            initial={{ opacity: 0.7, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="rounded-xl p-4 bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 text-[#0066b3] dark:text-[#38bdf8] shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {formatFullDate(selectedDay.dayNum)}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold border ${selectedMeta.badgeClass}`}
                  >
                    {selectedMeta.label}
                  </span>
                  {selectedDay.dayNum === 10 && (
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono-code font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                      Today
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {selectedMeta.detailText}
                </p>
              </div>
            </div>

            <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400 shrink-0">
              {selectedDay.date}
            </span>
          </motion.div>
        </motion.div>

        {/* Right: Subject-Wise Attendance Progress Rings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs"
        >
          <div>
            <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400 font-semibold">
              Subject Breakdown
            </span>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              Course Attendance
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {SUBJECT_ATTENDANCE.map((item, idx) => {
              const r = 34;
              const circ = 2 * Math.PI * r;
              const offset = circ * (1 - item.percentage / 100);
              const gradId = `subj-ring-${item.id}`;

              return (
                <div
                  key={item.id}
                  className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 flex flex-col items-center text-center"
                >
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 84 84">
                      <defs>
                        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={item.colorFrom} />
                          <stop offset="100%" stopColor={item.colorTo} />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="42"
                        cy="42"
                        r={r}
                        fill="none"
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeWidth="6.5"
                      />
                      <motion.circle
                        cx="42"
                        cy="42"
                        r={r}
                        fill="none"
                        stroke={`url(#${gradId})`}
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        initial={{ strokeDashoffset: circ }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{
                          duration: 0.85,
                          delay: idx * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </svg>
                    <span className="absolute font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.percentage}%
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-2 line-clamp-1">
                    {item.subject}
                  </h4>
                  <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.attended}/{item.total} sessions
                  </p>
                </div>
              );
            })}
          </div>

          {/* BISE Compliance Policy Box */}
          <div className="rounded-xl p-4 bg-blue-50/60 dark:bg-[#071020] border border-blue-200/70 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0e2c62] dark:text-slate-100">
              <Sparkles className="w-4 h-4 text-[#0066b3] dark:text-[#fec907]" />
              BISE Eligibility Standing
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Current attendance exceeds the{' '}
              <strong className="text-slate-900 dark:text-slate-100">85%</strong> BISE Faisalabad
              threshold and qualifies for the Perfect Punctuality Badge.
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono-code font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All 4 core subjects ≥ 94%
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
