import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import type { AttendanceDay, UserRole } from '../../types/portal';
import { DECEMBER_ATTENDANCE, ROLE_PROFILES } from '../../data/campusData';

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
    colorFrom: '#3b82f6',
    colorTo: '#60a5fa',
  },
  {
    id: 'cs',
    subject: 'Computer Science',
    teacher: 'Ms. Sadia Mehmood',
    percentage: 100,
    attended: 36,
    total: 36,
    colorFrom: '#10b981',
    colorTo: '#34d399',
  },
  {
    id: 'phy',
    subject: 'Physics',
    teacher: 'Ms. Hina Farooq',
    percentage: 95,
    attended: 38,
    total: 40,
    colorFrom: '#f5b335',
    colorTo: '#fde08d',
  },
  {
    id: 'eng',
    subject: 'English Language',
    teacher: 'Ms. Zara Cheema',
    percentage: 94,
    attended: 45,
    total: 48,
    colorFrom: '#8b5cf6',
    colorTo: '#c084fc',
  },
];

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatFullDate(dayNum: number): string {
  const weekdayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  // Dec 1, 2026 is Tuesday (index 1 in Mon..Sun)
  const weekdayIdx = (dayNum + 0) % 7;
  return `${weekdayNames[weekdayIdx]}, ${dayNum} December 2026`;
}

export function AttendanceView({ role }: AttendanceViewProps) {
  const profile = ROLE_PROFILES[role];

  // Default focus day: Dec 10 (today in scenario)
  const defaultDay = useMemo(
    () => DECEMBER_ATTENDANCE.find((d) => d.dayNum === 10) ?? DECEMBER_ATTENDANCE[0],
    []
  );
  const [selectedDay, setSelectedDay] = useState<AttendanceDay>(defaultDay);
  const [leaveOpen, setLeaveOpen] = useState(false);

  // Leave Application State
  const [leaveType, setLeaveType] = useState<'Medical Leave' | 'Family Event' | 'Urgent Personal'>('Medical Leave');
  const [leaveDate, setLeaveDate] = useState('2026-12-14');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveSubmittedToast, setLeaveSubmittedToast] = useState<{
    refId: string;
    type: string;
    date: string;
  } | null>(null);

  const metrics = useMemo(() => {
    const presentCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'present').length;
    const lateCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'late').length;
    const absentCount = DECEMBER_ATTENDANCE.filter((d) => d.status === 'absent').length;
    const workingDays = presentCount + lateCount + absentCount;
    return { presentCount, lateCount, absentCount, workingDays };
  }, []);

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refId = `LV-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    setLeaveSubmittedToast({
      refId,
      type: leaveType,
      date: leaveDate,
    });
    setLeaveReason('');
    setLeaveOpen(false);
  };

  const getStatusMeta = (day: AttendanceDay) => {
    switch (day.status) {
      case 'present':
        return {
          label: 'Present',
          tileClass:
            'bg-emerald-500/16 border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25 hover:border-emerald-400/60',
          badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
          detailText: day.note ?? 'Checked in 08:02 AM · Biometric Gate 1',
        };
      case 'late':
        return {
          label: 'Late Check-In',
          tileClass:
            'bg-amber-500/18 border-amber-400/40 text-amber-200 hover:bg-amber-500/28 hover:border-amber-300/70',
          badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
          detailText: day.note ?? 'Arrived after 08:15 AM assembly bell',
        };
      case 'absent':
        return {
          label: 'Approved Leave',
          tileClass:
            'bg-rose-500/18 border-rose-500/40 text-rose-200 hover:bg-rose-500/28 hover:border-rose-400/70',
          badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
          detailText: day.note ?? 'Leave recorded in attendance register',
        };
      case 'holiday':
        return {
          label: 'Campus Holiday',
          tileClass:
            'bg-blue-500/16 border-blue-400/35 text-blue-200 hover:bg-blue-500/25 hover:border-blue-300/60',
          badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-400/35',
          detailText: day.note ?? 'Scheduled campus holiday',
        };
      case 'weekend':
        return {
          label: 'Weekend',
          tileClass:
            'bg-slate-800/40 border-slate-700/40 text-slate-500 hover:border-slate-600/70 hover:text-slate-300',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
          detailText: 'Campus closed for weekend',
        };
    }
  };

  const selectedMeta = getStatusMeta(selectedDay);

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono-code uppercase tracking-[0.2em] text-[#f5b335]">
            RFID Gate Telemetry · Al Ghafoor Campus
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {role === 'admin'
              ? 'Campus-wide December attendance ledger & Grade 10 Emerald audit'
              : `December 2026 attendance log for ${role === 'student' ? profile.name : 'Ayesha Tariq (Grade 10 Emerald)'}`}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setLeaveOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#050914] bg-gradient-to-r from-[#fde08d] via-[#f5b335] to-[#e8a324] shadow-[0_10px_28px_-8px_rgba(245,179,53,0.5)] hover:brightness-105 transition-all self-start sm:self-auto"
        >
          {leaveOpen ? <X className="w-4 h-4" /> : <FilePlus2 className="w-4 h-4" />}
          {leaveOpen ? 'Close Leave Form' : 'Apply for Leave'}
        </motion.button>
      </div>

      {/* Confirmation Toast Banner after Leave Submission */}
      <AnimatePresence>
        {leaveSubmittedToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="rounded-2xl p-4 bg-gradient-to-r from-emerald-500/18 via-emerald-500/10 to-blue-500/12 border border-emerald-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Leave Request Sent to Class Teacher — Ms. Sadia Mehmood
                </p>
                <p className="text-xs text-emerald-200/85 font-mono-code mt-0.5">
                  Ref #{leaveSubmittedToast.refId} · {leaveSubmittedToast.type} · Date: {leaveSubmittedToast.date}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLeaveSubmittedToast(null)}
              className="text-xs font-medium text-emerald-200 hover:text-white self-end sm:self-auto px-2.5 py-1 rounded-lg bg-black/20"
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
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleLeaveSubmit}
              className="glass-panel rounded-3xl p-5 sm:p-6 border-[#f5b335]/35 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Digital Leave Application
                  </h3>
                  <p className="text-xs text-slate-400">
                    Routed directly to Class Teacher: <span className="text-[#f5b335] font-medium">Ms. Sadia Mehmood</span>
                  </p>
                </div>
                <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                  Submit before 09:00 AM
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    Leave Category
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-1 gap-1.5">
                    {(['Medical Leave', 'Family Event', 'Urgent Personal'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setLeaveType(type)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition-colors ${
                          leaveType === type
                            ? 'bg-[#113b86]/65 text-white border-[#f5b335]/50'
                            : 'bg-[#040814]/80 text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="leave-date" className="block text-xs font-medium text-slate-300">
                        Effective Date
                      </label>
                      <input
                        id="leave-date"
                        type="date"
                        value={leaveDate}
                        onChange={(e) => setLeaveDate(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#040814]/90 border border-slate-800 text-sm text-white font-mono-code focus:outline-none focus:border-[#f5b335]/60"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-300">
                        Approving Authority
                      </label>
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-slate-300">
                        Ms. Sadia Mehmood (Class Teacher)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="leave-reason" className="block text-xs font-medium text-slate-300">
                      Brief Reason / Guardian Note
                    </label>
                    <textarea
                      id="leave-reason"
                      rows={2}
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      placeholder="e.g., Seasonal flu recovery; medical slip will be shared tomorrow morning."
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#040814]/90 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#f5b335]/60 resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setLeaveOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#113b86] to-[#1b4db1] border border-[#f5b335]/45 hover:brightness-110 transition-all"
                    >
                      <Send className="w-3.5 h-3.5 text-[#f5b335]" />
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
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Present Days (Dec)</span>
            <CalendarCheck2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-white">
            {metrics.presentCount} <span className="text-sm font-normal text-slate-400">/ {metrics.workingDays}</span>
          </p>
          <p className="text-[11px] font-mono-code text-emerald-400">RFID Verified</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Attendance Rate</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-white">96.4%</p>
          <p className="text-[11px] font-mono-code text-blue-300">+11.4% above BISE min</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2 border-[#f5b335]/25"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Current Streak</span>
            <Flame className="w-4 h-4 text-[#f5b335]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#f5b335]">12 Days</p>
          <p className="text-[11px] font-mono-code text-amber-200/80">Consecutive On-Time</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Late / Leave</span>
            <Clock className="w-4 h-4 text-rose-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-white">
            {metrics.lateCount} <span className="text-sm font-normal text-slate-500">Late</span> · {metrics.absentCount}{' '}
            <span className="text-sm font-normal text-slate-500">Leave</span>
          </p>
          <p className="text-[11px] font-mono-code text-slate-400">Fog & Medical Logged</p>
        </motion.div>
      </section>

      {/* Main Content Grid: December 2026 Heatmap Calendar (8 cols) + Subject Progress Rings (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Interactive December 2026 Heatmap Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="xl:col-span-8 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-[#f5b335]">
                Interactive Heatmap
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                December 2026 Attendance Ledger
              </h3>
            </div>

            {/* Status Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-code">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-400" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-2.5 h-2.5 rounded bg-amber-500/40 border border-amber-400" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <span className="w-2.5 h-2.5 rounded bg-rose-500/40 border border-rose-400" />
                Leave
              </span>
              <span className="inline-flex items-center gap-1.5 text-blue-300">
                <span className="w-2.5 h-2.5 rounded bg-blue-500/40 border border-blue-400" />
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
                  className="text-[11px] font-mono-code uppercase tracking-wider text-slate-500 py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {/* Leading spacer for Monday Nov 30 */}
              <div className="h-12 sm:h-14 rounded-xl bg-slate-950/30 border border-slate-900/60" />

              {DECEMBER_ATTENDANCE.map((day) => {
                const meta = getStatusMeta(day);
                const isSelected = selectedDay.date === day.date;
                const isToday = day.dayNum === 10;

                return (
                  <motion.button
                    key={day.date}
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onMouseEnter={() => setSelectedDay(day)}
                    onClick={() => setSelectedDay(day)}
                    className={`relative h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all ${meta.tileClass} ${
                      isSelected
                        ? 'ring-2 ring-[#f5b335] ring-offset-2 ring-offset-[#060d1f] z-10'
                        : ''
                    }`}
                  >
                    <span className="font-mono-code text-xs sm:text-sm font-bold">
                      {day.dayNum}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80 hidden sm:block">
                      {day.status === 'weekend' ? 'Off' : day.status.slice(0, 4)}
                    </span>

                    {/* Dot marker for days with explicit notes or today */}
                    {(day.note || isToday) && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                          isToday ? 'bg-[#f5b335] animate-pulse' : 'bg-white/70'
                        }`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Interactive Selected Day Detail Telemetry Panel */}
          <motion.div
            key={selectedDay.date}
            initial={{ opacity: 0.6, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl p-4 bg-[#040814]/85 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[#f5b335] shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm sm:text-base font-bold text-white">
                    {formatFullDate(selectedDay.dayNum)}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold border ${selectedMeta.badgeClass}`}
                  >
                    {selectedMeta.label}
                  </span>
                  {selectedDay.dayNum === 10 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-[#f5b335]/15 text-[#f5b335] border border-[#f5b335]/35">
                      Today
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1">{selectedMeta.detailText}</p>
              </div>
            </div>

            <span className="text-[11px] font-mono-code text-slate-500 shrink-0">
              {selectedDay.date}
            </span>
          </motion.div>
        </motion.div>

        {/* Right: Subject-Wise Attendance Progress Rings */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="xl:col-span-4 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div>
            <span className="text-[10.5px] font-mono-code uppercase tracking-[0.2em] text-emerald-400">
              Subject Breakdown
            </span>
            <h3 className="font-display text-lg font-bold text-white mt-0.5">
              Course Attendance Rings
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
                  className="rounded-2xl p-3.5 bg-[#040814]/75 border border-slate-800/85 hover:border-slate-700 transition-colors flex flex-col items-center text-center"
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
                        stroke="rgba(148,163,184,0.14)"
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
                        transition={{ duration: 0.95, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <span className="absolute font-display text-sm font-bold text-white">
                      {item.percentage}%
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-white mt-2 line-clamp-1">
                    {item.subject}
                  </h4>
                  <p className="text-[10.5px] font-mono-code text-slate-400 mt-0.5">
                    {item.attended}/{item.total} sessions
                  </p>
                </div>
              );
            })}
          </div>

          {/* BISE Compliance Policy Box */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#113b86]/25 to-[#060d20] border border-blue-500/25 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="w-4 h-4 text-[#f5b335]" />
              BISE Excellence Standing
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Current attendance exceeds the <strong className="text-white">85%</strong> BISE Faisalabad eligibility threshold and qualifies for the Perfect Punctuality Badge.
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono-code text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All 4 core subjects ≥ 94%
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
