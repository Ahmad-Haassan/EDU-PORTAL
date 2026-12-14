import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  FilePlus2,
  Save,
  X,
  XCircle,
} from 'lucide-react';
import {
  INITIAL_DAILY_ATTENDANCE,
  INITIAL_TEACHER_CLASSES,
  INITIAL_TEACHER_LEAVE_APPLICATIONS,
  TEACHER_STORAGE_KEYS,
  type DailyAttendanceEntry,
  type DailyAttendanceState,
  type TeacherLeaveApplication,
} from '../../../data/teacherWorkspaceData';

export interface TeacherAttendancePageProps {
  initialClassId?: string;
}

type LeaveTypeOption = TeacherLeaveApplication['leaveType'];

const LEAVE_TYPE_OPTIONS: LeaveTypeOption[] = [
  'Medical / Sick Leave',
  'Family Event / Personal',
  'Urgent Leave',
];

const ATTENDANCE_STATES: DailyAttendanceState[] = ['Present', 'Late', 'Absent'];

const TODAY_LABEL = 'Sunday, Dec 13, 2026';

interface ToastState {
  id: number;
  tone: 'success' | 'info' | 'warning';
  message: string;
}

interface LeaveFormState {
  studentName: string;
  classId: string;
  leaveType: LeaveTypeOption;
  dateRange: string;
  reason: string;
}

function loadPersistedAttendance(): DailyAttendanceEntry[] {
  if (typeof window === 'undefined') {
    return INITIAL_DAILY_ATTENDANCE;
  }
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.attendance);
    if (!raw) return INITIAL_DAILY_ATTENDANCE;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_DAILY_ATTENDANCE;
    }
    const storedById = new Map<string, DailyAttendanceEntry>();
    for (const item of parsed as DailyAttendanceEntry[]) {
      if (item && typeof item.studentId === 'string') {
        storedById.set(item.studentId, item);
      }
    }
    return INITIAL_DAILY_ATTENDANCE.map((baseEntry) => {
      const match = storedById.get(baseEntry.studentId);
      if (!match) return baseEntry;
      const validStatus: DailyAttendanceState =
        match.status === 'Present' || match.status === 'Late' || match.status === 'Absent'
          ? match.status
          : baseEntry.status;
      return {
        ...baseEntry,
        status: validStatus,
        remarks: typeof match.remarks === 'string' ? match.remarks : baseEntry.remarks,
      };
    });
  } catch {
    return INITIAL_DAILY_ATTENDANCE;
  }
}

function loadPersistedLeaveRequests(): TeacherLeaveApplication[] {
  if (typeof window === 'undefined') {
    return INITIAL_TEACHER_LEAVE_APPLICATIONS;
  }
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.leaveRequests);
    if (!raw) return INITIAL_TEACHER_LEAVE_APPLICATIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_TEACHER_LEAVE_APPLICATIONS;
    }
    return parsed as TeacherLeaveApplication[];
  } catch {
    return INITIAL_TEACHER_LEAVE_APPLICATIONS;
  }
}

function areEntriesEqual(a: DailyAttendanceEntry[], b: DailyAttendanceEntry[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (
      a[i].studentId !== b[i].studentId ||
      a[i].status !== b[i].status ||
      a[i].remarks !== b[i].remarks
    ) {
      return false;
    }
  }
  return true;
}

export function TeacherAttendancePage({ initialClassId }: TeacherAttendancePageProps) {
  const validClassIds = useMemo(
    () => new Set(INITIAL_TEACHER_CLASSES.map((cls) => cls.id)),
    []
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(() =>
    initialClassId && validClassIds.has(initialClassId) ? initialClassId : 'all'
  );

  const [savedAttendance, setSavedAttendance] = useState<DailyAttendanceEntry[]>(() =>
    loadPersistedAttendance()
  );
  const [attendanceEntries, setAttendanceEntries] = useState<DailyAttendanceEntry[]>(() =>
    loadPersistedAttendance()
  );
  const [leaveApplications, setLeaveApplications] = useState<TeacherLeaveApplication[]>(() =>
    loadPersistedLeaveRequests()
  );

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState<LeaveFormState>({
    studentName: '',
    classId: INITIAL_TEACHER_CLASSES[0]?.id ?? '10-A',
    leaveType: 'Medical / Sick Leave',
    dateRange: '',
    reason: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialClassId && validClassIds.has(initialClassId)) {
      setSelectedClassId(initialClassId);
    }
  }, [initialClassId, validClassIds]);

  const showToast = useCallback((tone: ToastState['tone'], message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), tone, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isLeaveModalOpen) {
          setIsLeaveModalOpen(false);
        } else if (toast) {
          setToast(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLeaveModalOpen, toast]);

  const filteredAttendance = useMemo(() => {
    if (selectedClassId === 'all') return attendanceEntries;
    return attendanceEntries.filter((entry) => entry.classId === selectedClassId);
  }, [attendanceEntries, selectedClassId]);

  const filteredLeaves = useMemo(() => {
    if (selectedClassId === 'all') return leaveApplications;
    return leaveApplications.filter((item) => item.classId === selectedClassId);
  }, [leaveApplications, selectedClassId]);

  const kpiCounts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const entry of filteredAttendance) {
      if (entry.status === 'Present') present += 1;
      else if (entry.status === 'Absent') absent += 1;
      else late += 1;
    }
    return { present, absent, late };
  }, [filteredAttendance]);

  const hasUnsavedChanges = useMemo(
    () => !areEntriesEqual(attendanceEntries, savedAttendance),
    [attendanceEntries, savedAttendance]
  );

  const handleStatusChange = useCallback(
    (studentId: string, nextStatus: DailyAttendanceState) => {
      setAttendanceEntries((prev) =>
        prev.map((entry) =>
          entry.studentId === studentId ? { ...entry, status: nextStatus } : entry
        )
      );
    },
    []
  );

  const handleRemarksChange = useCallback((studentId: string, nextRemarks: string) => {
    setAttendanceEntries((prev) =>
      prev.map((entry) =>
        entry.studentId === studentId ? { ...entry, remarks: nextRemarks } : entry
      )
    );
  }, []);

  const handleMarkAllPresent = useCallback(() => {
    const visibleIds = new Set(filteredAttendance.map((entry) => entry.studentId));
    if (visibleIds.size === 0) return;
    setAttendanceEntries((prev) =>
      prev.map((entry) =>
        visibleIds.has(entry.studentId) ? { ...entry, status: 'Present' } : entry
      )
    );
    showToast(
      'info',
      `Marked ${visibleIds.size} student${visibleIds.size === 1 ? '' : 's'} as Present. Click Save Attendance to publish.`
    );
  }, [filteredAttendance, showToast]);

  const handleSaveAttendance = useCallback(() => {
    setSavedAttendance(attendanceEntries);
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.attendance,
        JSON.stringify(attendanceEntries)
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
    showToast(
      'success',
      `Attendance saved (${kpiCounts.present} Present, ${kpiCounts.absent} Absent, ${kpiCounts.late} Late) and synced with parents.`
    );
  }, [attendanceEntries, kpiCounts.absent, kpiCounts.late, kpiCounts.present, showToast]);

  const handleLeaveDecision = useCallback(
    (leaveId: string, nextStatus: 'Approved' | 'Declined') => {
      setLeaveApplications((prev) => {
        const updated = prev.map((item) =>
          item.id === leaveId ? { ...item, status: nextStatus } : item
        );
        try {
          window.localStorage.setItem(
            TEACHER_STORAGE_KEYS.leaveRequests,
            JSON.stringify(updated)
          );
        } catch {
          // Ignore storage quota errors gracefully
        }
        return updated;
      });
      const target = leaveApplications.find((item) => item.id === leaveId);
      const studentLabel = target ? target.studentName : 'Student';
      showToast(
        nextStatus === 'Approved' ? 'success' : 'warning',
        `${studentLabel}'s leave request marked as ${nextStatus}.`
      );
    },
    [leaveApplications, showToast]
  );

  const openLeaveModal = () => {
    setFormError(null);
    setLeaveForm({
      studentName: '',
      classId:
        selectedClassId !== 'all'
          ? selectedClassId
          : (INITIAL_TEACHER_CLASSES[0]?.id ?? '10-A'),
      leaveType: 'Medical / Sick Leave',
      dateRange: '',
      reason: '',
    });
    setIsLeaveModalOpen(true);
  };

  const handleCreateLeave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = leaveForm.studentName.trim();
    const trimmedDateRange = leaveForm.dateRange.trim();
    const trimmedReason = leaveForm.reason.trim();

    if (!trimmedName || !trimmedDateRange || !trimmedReason) {
      setFormError('Please fill in Student Name, Date Range, and Reason.');
      return;
    }

    const matchedClass = INITIAL_TEACHER_CLASSES.find(
      (cls) => cls.id === leaveForm.classId
    );
    const matchedStudent = attendanceEntries.find(
      (entry) => entry.name.toLowerCase() === trimmedName.toLowerCase()
    );

    const newLeave: TeacherLeaveApplication = {
      id: `lv-${Date.now()}`,
      studentName: trimmedName,
      rollNo:
        matchedStudent?.rollNo ??
        `${leaveForm.classId.replace('-', '')}-${String(leaveApplications.length + 11).padStart(2, '0')}`,
      classId: leaveForm.classId,
      classSection: matchedClass?.classLabel ?? `Grade ${leaveForm.classId}`,
      parentName: 'Logged by Faculty',
      leaveType: leaveForm.leaveType,
      dateRange: trimmedDateRange,
      reason: trimmedReason,
      submittedAt: 'Just now',
      status: 'Pending',
    };

    const updated = [newLeave, ...leaveApplications];
    setLeaveApplications(updated);
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.leaveRequests,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage quota errors gracefully
    }

    setIsLeaveModalOpen(false);
    showToast('success', `Logged leave application for ${trimmedName}.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Attendance &amp; Leave Requests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Daily class check-in logs and parent-submitted student leave applications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[195px]">
            <label htmlFor="attendance-section-filter" className="sr-only">
              Filter by class section
            </label>
            <select
              id="attendance-section-filter"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] pl-3.5 pr-9 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-100 shadow-[0_1px_2px_rgba(14,44,98,0.04)] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8] transition-colors cursor-pointer"
            >
              <option value="all" className="bg-white dark:bg-[#0b1528]">
                All Sections
              </option>
              {INITIAL_TEACHER_CLASSES.map((cls) => (
                <option
                  key={cls.id}
                  value={cls.id}
                  className="bg-white dark:bg-[#0b1528]"
                >
                  {cls.fullTitle}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          </div>

          <button
            type="button"
            onClick={openLeaveModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] active:scale-[0.98] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#4857a8]/25 transition-all cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" />
            Log Student Leave
          </button>
        </div>
      </div>

      {/* 3 KPI Summary Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              STUDENTS PRESENT
            </p>
            <p className="font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {kpiCounts.present}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/25">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              STUDENTS ABSENT
            </p>
            <p className="font-display text-3xl font-bold text-rose-600 dark:text-rose-400">
              {kpiCounts.absent}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/25">
            <XCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              LATE ARRIVALS
            </p>
            <p className="font-display text-3xl font-bold text-amber-600 dark:text-amber-400">
              {kpiCounts.late}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/25">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left Card: Daily Class Attendance Register */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Daily Class Attendance Register
              </h2>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
                {TODAY_LABEL}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMarkAllPresent}
                disabled={filteredAttendance.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark All Present
              </button>

              <button
                type="button"
                onClick={handleSaveAttendance}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save Attendance
                {hasUnsavedChanges && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-amber-300"
                    aria-label="Unsaved changes"
                  />
                )}
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredAttendance.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No students found for the selected section.
              </div>
            ) : (
              filteredAttendance.map((entry) => (
                <div
                  key={entry.studentId}
                  className="px-5 py-3.5 flex flex-col gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {entry.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Roll {entry.rollNo} • {entry.classSection}
                      </p>
                    </div>

                    <div
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 p-1 border border-slate-200/70 dark:border-slate-800 self-start sm:self-auto"
                      role="group"
                      aria-label={`Attendance status for ${entry.name}`}
                    >
                      {ATTENDANCE_STATES.map((statusOption) => {
                        const isActive = entry.status === statusOption;
                        let activeClasses =
                          'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200';
                        if (isActive && statusOption === 'Present') {
                          activeClasses =
                            'bg-emerald-600 text-white shadow-xs';
                        } else if (isActive && statusOption === 'Late') {
                          activeClasses =
                            'bg-amber-500 text-white shadow-xs';
                        } else if (isActive && statusOption === 'Absent') {
                          activeClasses =
                            'bg-rose-600 text-white shadow-xs';
                        }

                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() =>
                              handleStatusChange(entry.studentId, statusOption)
                            }
                            aria-pressed={isActive}
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${activeClasses}`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={entry.remarks}
                      onChange={(e) =>
                        handleRemarksChange(entry.studentId, e.target.value)
                      }
                      placeholder="Add optional remark (e.g., fog delay, medical note)..."
                      aria-label={`Remarks for ${entry.name}`}
                      className="w-full rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#0b1528] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 focus:border-[#4857a8] transition-colors"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Card: Leave Applications */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-[0_1px_2px_rgba(14,44,98,0.04)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Leave Applications
            </h2>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Synced with Parents
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredLeaves.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No leave applications for this section.
              </div>
            ) : (
              filteredLeaves.map((leave) => (
                <div
                  key={leave.id}
                  className="px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <span>{leave.studentName}</span>
                      <span className="mx-1.5 text-slate-300 dark:text-slate-600">•</span>
                      <span className="text-[#4857a8] dark:text-indigo-400 font-semibold">
                        {leave.leaveType}
                      </span>
                    </p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {leave.dateRange}
                      <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {leave.classSection} ({leave.rollNo})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {leave.reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 sm:pt-0.5">
                    {leave.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleLeaveDecision(leave.id, 'Approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLeaveDecision(leave.id, 'Declined')}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 border border-rose-200/80 dark:border-rose-500/30 px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </>
                    ) : leave.status === 'Approved' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Declined
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Log Student Leave Modal */}
      <AnimatePresence>
        {isLeaveModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
            onClick={() => setIsLeaveModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="log-leave-modal-title"
              className="w-full max-w-lg rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1528] shadow-xl overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
                <div>
                  <h3
                    id="log-leave-modal-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                  >
                    Log Student Leave
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Record a faculty-verified or parent-communicated leave request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLeaveModalOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateLeave} className="p-5 space-y-4">
                {formError && (
                  <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="leave-student-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Student Name
                    </label>
                    <input
                      id="leave-student-name"
                      type="text"
                      value={leaveForm.studentName}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          studentName: e.target.value,
                        }))
                      }
                      placeholder="e.g., Bilal Ahmed"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="leave-section"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Section
                    </label>
                    <select
                      id="leave-section"
                      value={leaveForm.classId}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          classId: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8]"
                    >
                      {INITIAL_TEACHER_CLASSES.map((cls) => (
                        <option
                          key={cls.id}
                          value={cls.id}
                          className="bg-white dark:bg-[#0b1528]"
                        >
                          {cls.classLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="leave-type"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Leave Type
                    </label>
                    <select
                      id="leave-type"
                      value={leaveForm.leaveType}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          leaveType: e.target.value as LeaveTypeOption,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8]"
                    >
                      {LEAVE_TYPE_OPTIONS.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className="bg-white dark:bg-[#0b1528]"
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="leave-date-range"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Date Range
                    </label>
                    <input
                      id="leave-date-range"
                      type="text"
                      value={leaveForm.dateRange}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          dateRange: e.target.value,
                        }))
                      }
                      placeholder="e.g., Dec 16 – Dec 17, 2026"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="leave-reason"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Reason
                  </label>
                  <textarea
                    id="leave-reason"
                    rows={3}
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({
                        ...prev,
                        reason: e.target.value,
                      }))
                    }
                    placeholder="Provide brief context for this leave application..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25 focus:border-[#4857a8] resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLeaveModalOpen(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#4857a8] hover:bg-[#3c4a94] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
                  >
                    Save Leave Request
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[#0b1528] px-4 py-3 shadow-lg flex items-center gap-3"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                toast.tone === 'success'
                  ? 'bg-emerald-500'
                  : toast.tone === 'warning'
                    ? 'bg-rose-500'
                    : 'bg-[#4857a8]'
              }`}
            />
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
