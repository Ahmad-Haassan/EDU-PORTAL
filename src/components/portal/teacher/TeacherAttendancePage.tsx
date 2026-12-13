import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Radio,
  RotateCcw,
  Save,
  Search,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_DAILY_ATTENDANCE,
  INITIAL_TEACHER_CLASSES,
  TEACHER_STORAGE_KEYS,
  type DailyAttendanceEntry,
  type DailyAttendanceState,
} from '../../../data/teacherWorkspaceData';

export interface TeacherAttendancePageProps {
  initialClassId?: string;
}

const DEFAULT_DATE_ISO = '2026-12-13';
const META_STORAGE_KEY = `${TEACHER_STORAGE_KEYS.attendance}_meta_v1`;
const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

type ClassFilterId = 'all' | '10-B' | '10-A' | '9-A' | '9-B';
type StatusFilterValue = 'All' | DailyAttendanceState;

interface ClassDropdownOption {
  id: ClassFilterId;
  label: string;
  shortLabel: string;
  isLive?: boolean;
}

const CLASS_OPTIONS: ClassDropdownOption[] = [
  {
    id: 'all',
    label: 'All Assigned Sections (Live Roster)',
    shortLabel: 'All Sections',
  },
  {
    id: '10-B',
    label: 'Grade 10-B • Computer Science (Live Period)',
    shortLabel: 'Grade 10-B • CS',
    isLive: true,
  },
  {
    id: '10-A',
    label: 'Grade 10-A • Computer Science',
    shortLabel: 'Grade 10-A • CS',
  },
  {
    id: '9-A',
    label: 'Grade 9-A • Computing & STEM',
    shortLabel: 'Grade 9-A • STEM',
  },
  {
    id: '9-B',
    label: 'Grade 9-B • Computing & STEM',
    shortLabel: 'Grade 9-B • STEM',
  },
];

const VALID_CLASS_IDS = new Set<string>(CLASS_OPTIONS.map((opt) => opt.id));

const STATUS_ORDER: DailyAttendanceState[] = ['Present', 'Absent', 'Late'];

const ADDITIONAL_SECTION_STUDENTS: DailyAttendanceEntry[] = [
  // Grade 10-B additional students (completes 7-student live roster: 5 Present, 1 Absent, 1 Late)
  {
    studentId: 'ts-10b-4',
    rollNo: '10B-04',
    name: 'Ayesha Siddiqui',
    classId: '10-B',
    classSection: 'Grade 10-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-10b-5',
    rollNo: '10B-05',
    name: 'Saad Mehmood',
    classId: '10-B',
    classSection: 'Grade 10-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-10b-6',
    rollNo: '10B-06',
    name: 'Mahnoor Khalid',
    classId: '10-B',
    classSection: 'Grade 10-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-10b-7',
    rollNo: '10B-07',
    name: 'Farhan Qureshi',
    classId: '10-B',
    classSection: 'Grade 10-B',
    status: 'Present',
    remarks: '',
  },
  // Grade 10-A additional students (total 6 in 10-A)
  {
    studentId: 'ts-10a-3',
    rollNo: '10A-03',
    name: 'Fatima Noor',
    classId: '10-A',
    classSection: 'Grade 10-A',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-10a-4',
    rollNo: '10A-04',
    name: 'Abdullah Tariq',
    classId: '10-A',
    classSection: 'Grade 10-A',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-10a-5',
    rollNo: '10A-05',
    name: 'Maryam Yousaf',
    classId: '10-A',
    classSection: 'Grade 10-A',
    status: 'Late',
    remarks: 'Campus van delay (10 mins)',
  },
  {
    studentId: 'ts-10a-6',
    rollNo: '10A-06',
    name: 'Hassaan Butt',
    classId: '10-A',
    classSection: 'Grade 10-A',
    status: 'Present',
    remarks: '',
  },
  // Grade 9-A additional students (total 6 in 9-A)
  {
    studentId: 'ts-8',
    rollNo: '9A-02',
    name: 'Hira Fatima',
    classId: '9-A',
    classSection: 'Grade 9-A',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9a-3',
    rollNo: '9A-03',
    name: 'Omar Farooq',
    classId: '9-A',
    classSection: 'Grade 9-A',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9a-4',
    rollNo: '9A-04',
    name: 'Laiba Shahzad',
    classId: '9-A',
    classSection: 'Grade 9-A',
    status: 'Absent',
    remarks: 'Family travel notice submitted',
  },
  {
    studentId: 'ts-9a-5',
    rollNo: '9A-05',
    name: 'Talha Javed',
    classId: '9-A',
    classSection: 'Grade 9-A',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9a-6',
    rollNo: '9A-06',
    name: 'Nimra Aslam',
    classId: '9-A',
    classSection: 'Grade 9-A',
    status: 'Present',
    remarks: '',
  },
  // Grade 9-B additional students (total 6 in 9-B)
  {
    studentId: 'ts-9b-2',
    rollNo: '9B-02',
    name: 'Eshaal Nadeem',
    classId: '9-B',
    classSection: 'Grade 9-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9b-3',
    rollNo: '9B-03',
    name: 'Rayyan Ahmed',
    classId: '9-B',
    classSection: 'Grade 9-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9b-4',
    rollNo: '9B-04',
    name: 'Arooj Zahid',
    classId: '9-B',
    classSection: 'Grade 9-B',
    status: 'Late',
    remarks: 'Parent drop-off at 08:40 AM',
  },
  {
    studentId: 'ts-9b-5',
    rollNo: '9B-05',
    name: 'Mustafa Kamran',
    classId: '9-B',
    classSection: 'Grade 9-B',
    status: 'Present',
    remarks: '',
  },
  {
    studentId: 'ts-9b-6',
    rollNo: '9B-06',
    name: 'Syeda Dua Ali',
    classId: '9-B',
    classSection: 'Grade 9-B',
    status: 'Present',
    remarks: '',
  },
];

const CLASS_SORT_ORDER: Record<string, number> = {
  '10-B': 0,
  '10-A': 1,
  '9-A': 2,
  '9-B': 3,
};

function buildBaseRoster(allPresent = false): DailyAttendanceEntry[] {
  const combined = [...INITIAL_DAILY_ATTENDANCE, ...ADDITIONAL_SECTION_STUDENTS];
  const deduped = new Map<string, DailyAttendanceEntry>();
  for (const item of combined) {
    deduped.set(item.studentId, {
      ...item,
      status: allPresent ? 'Present' : item.status,
      remarks: allPresent ? '' : item.remarks,
    });
  }
  return Array.from(deduped.values()).sort((a, b) => {
    const classDiff =
      (CLASS_SORT_ORDER[a.classId] ?? 99) - (CLASS_SORT_ORDER[b.classId] ?? 99);
    if (classDiff !== 0) return classDiff;
    return a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true });
  });
}

function mergeWithBaseRoster(
  stored: DailyAttendanceEntry[] | undefined,
  allPresentFallback = false
): DailyAttendanceEntry[] {
  const base = buildBaseRoster(allPresentFallback);
  if (!stored || stored.length === 0) return base;
  const storedById = new Map(stored.map((item) => [item.studentId, item]));
  return base.map((entry) => {
    const match = storedById.get(entry.studentId);
    if (!match) return entry;
    const validStatus: DailyAttendanceState =
      match.status === 'Present' || match.status === 'Absent' || match.status === 'Late'
        ? match.status
        : entry.status;
    return {
      ...entry,
      status: validStatus,
      remarks: typeof match.remarks === 'string' ? match.remarks : entry.remarks,
    };
  });
}

interface StoredAttendanceMeta {
  byDate: Record<string, DailyAttendanceEntry[]>;
  savedAtByDate: Record<string, string>;
}

interface InitialPersistedState {
  byDate: Record<string, DailyAttendanceEntry[]>;
  savedAtByDate: Record<string, string>;
}

function loadPersistedAttendance(): InitialPersistedState {
  const defaultEntries = buildBaseRoster(false);
  const fallback: InitialPersistedState = {
    byDate: { [DEFAULT_DATE_ISO]: defaultEntries },
    savedAtByDate: {},
  };

  if (typeof window === 'undefined') return fallback;

  try {
    let byDate: Record<string, DailyAttendanceEntry[]> = {
      [DEFAULT_DATE_ISO]: defaultEntries,
    };
    let savedAtByDate: Record<string, string> = {};

    const metaRaw = window.localStorage.getItem(META_STORAGE_KEY);
    if (metaRaw) {
      const parsedMeta = JSON.parse(metaRaw) as Partial<StoredAttendanceMeta>;
      if (parsedMeta && typeof parsedMeta === 'object') {
        if (parsedMeta.byDate && typeof parsedMeta.byDate === 'object') {
          for (const [dateKey, list] of Object.entries(parsedMeta.byDate)) {
            if (Array.isArray(list)) {
              byDate[dateKey] = mergeWithBaseRoster(list, dateKey !== DEFAULT_DATE_ISO);
            }
          }
        }
        if (parsedMeta.savedAtByDate && typeof parsedMeta.savedAtByDate === 'object') {
          savedAtByDate = { ...parsedMeta.savedAtByDate };
        }
      }
    }

    const primaryRaw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.attendance);
    if (primaryRaw) {
      const parsedPrimary = JSON.parse(primaryRaw);
      if (Array.isArray(parsedPrimary) && parsedPrimary.length > 0) {
        byDate[DEFAULT_DATE_ISO] = mergeWithBaseRoster(
          parsedPrimary as DailyAttendanceEntry[],
          false
        );
      }
    }

    return { byDate, savedAtByDate };
  } catch {
    return fallback;
  }
}

function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return 'Sunday, Dec 13, 2026';
  }
  const [year, month, day] = parts;
  const localDate = new Date(year, month - 1, day);
  if (Number.isNaN(localDate.getTime())) {
    return 'Sunday, Dec 13, 2026';
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(localDate);
}

function formatCurrentTime24(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getStudentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function areRostersEqual(
  a: DailyAttendanceEntry[],
  b: DailyAttendanceEntry[]
): boolean {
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

interface ToastNotification {
  id: number;
  tone: 'success' | 'info';
  title: string;
  subtitle: string;
}

export function TeacherAttendancePage({ initialClassId }: TeacherAttendancePageProps) {
  const initialStateRef = useRef<InitialPersistedState | null>(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = loadPersistedAttendance();
  }

  const [selectedClassId, setSelectedClassId] = useState<ClassFilterId>(() =>
    initialClassId && VALID_CLASS_IDS.has(initialClassId)
      ? (initialClassId as ClassFilterId)
      : '10-B'
  );
  const [selectedDate, setSelectedDate] = useState<string>(DEFAULT_DATE_ISO);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('All');

  const [savedByDate, setSavedByDate] = useState<Record<string, DailyAttendanceEntry[]>>(
    () => initialStateRef.current!.byDate
  );
  const [draftByDate, setDraftByDate] = useState<Record<string, DailyAttendanceEntry[]>>(
    () => initialStateRef.current!.byDate
  );
  const [savedAtByDate, setSavedAtByDate] = useState<Record<string, string>>(
    () => initialStateRef.current!.savedAtByDate
  );
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialClassId && VALID_CLASS_IDS.has(initialClassId)) {
      setSelectedClassId(initialClassId as ClassFilterId);
      setStatusFilter('All');
    }
  }, [initialClassId]);

  const showToast = useCallback(
    (tone: ToastNotification['tone'], title: string, subtitle: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        tone,
        title,
        subtitle,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 4600);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const currentDateEntries = useMemo(() => {
    return (
      draftByDate[selectedDate] ??
      savedByDate[selectedDate] ??
      buildBaseRoster(selectedDate !== DEFAULT_DATE_ISO)
    );
  }, [draftByDate, savedByDate, selectedDate]);

  const savedDateEntries = useMemo(() => {
    return (
      savedByDate[selectedDate] ??
      buildBaseRoster(selectedDate !== DEFAULT_DATE_ISO)
    );
  }, [savedByDate, selectedDate]);

  const hasUnsavedChanges = useMemo(
    () => !areRostersEqual(currentDateEntries, savedDateEntries),
    [currentDateEntries, savedDateEntries]
  );

  const classRoster = useMemo(() => {
    if (selectedClassId === 'all') return currentDateEntries;
    return currentDateEntries.filter((entry) => entry.classId === selectedClassId);
  }, [currentDateEntries, selectedClassId]);

  const visibleRoster = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return classRoster.filter((entry) => {
      if (statusFilter !== 'All' && entry.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        entry.name.toLowerCase().includes(query) ||
        entry.rollNo.toLowerCase().includes(query) ||
        entry.classSection.toLowerCase().includes(query) ||
        entry.remarks.toLowerCase().includes(query)
      );
    });
  }, [classRoster, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const entry of classRoster) {
      if (entry.status === 'Present') present += 1;
      else if (entry.status === 'Absent') absent += 1;
      else late += 1;
    }
    const total = classRoster.length;
    const attendanceRate =
      total > 0 ? Math.round(((present + late) / total) * 1000) / 10 : 0;
    return { present, absent, late, total, attendanceRate };
  }, [classRoster]);

  const selectedClassOption = useMemo(
    () =>
      CLASS_OPTIONS.find((opt) => opt.id === selectedClassId) ?? CLASS_OPTIONS[1],
    [selectedClassId]
  );

  const selectedClassMeta = useMemo(
    () => INITIAL_TEACHER_CLASSES.find((cls) => cls.id === selectedClassId) ?? null,
    [selectedClassId]
  );

  const readableDate = useMemo(
    () => formatReadableDate(selectedDate),
    [selectedDate]
  );

  const lastSavedTime = savedAtByDate[selectedDate] ?? null;

  const updateCurrentDateRoster = useCallback(
    (updater: (entries: DailyAttendanceEntry[]) => DailyAttendanceEntry[]) => {
      setDraftByDate((prev) => {
        const base =
          prev[selectedDate] ??
          savedByDate[selectedDate] ??
          buildBaseRoster(selectedDate !== DEFAULT_DATE_ISO);
        return {
          ...prev,
          [selectedDate]: updater(base),
        };
      });
    },
    [savedByDate, selectedDate]
  );

  const handleStatusChange = useCallback(
    (studentId: string, nextStatus: DailyAttendanceState) => {
      updateCurrentDateRoster((entries) =>
        entries.map((item) =>
          item.studentId === studentId ? { ...item, status: nextStatus } : item
        )
      );
    },
    [updateCurrentDateRoster]
  );

  const handleRemarkChange = useCallback(
    (studentId: string, nextRemarks: string) => {
      updateCurrentDateRoster((entries) =>
        entries.map((item) =>
          item.studentId === studentId ? { ...item, remarks: nextRemarks } : item
        )
      );
    },
    [updateCurrentDateRoster]
  );

  const handleMarkAllPresent = useCallback(() => {
    const visibleIds = new Set(visibleRoster.map((item) => item.studentId));
    if (visibleIds.size === 0) return;

    updateCurrentDateRoster((entries) =>
      entries.map((item) =>
        visibleIds.has(item.studentId) ? { ...item, status: 'Present' } : item
      )
    );

    if (statusFilter !== 'All') {
      setStatusFilter('All');
    }

    showToast(
      'info',
      `Marked all ${visibleIds.size} visible students Present`,
      `${selectedClassOption.shortLabel} · Click Save Attendance to publish & sync`
    );
  }, [
    selectedClassOption.shortLabel,
    showToast,
    statusFilter,
    updateCurrentDateRoster,
    visibleRoster,
  ]);

  const handleDiscardChanges = useCallback(() => {
    setDraftByDate((prev) => ({
      ...prev,
      [selectedDate]: savedDateEntries,
    }));
    showToast(
      'info',
      'Unsaved edits discarded',
      `Restored last saved roster for ${readableDate}`
    );
  }, [readableDate, savedDateEntries, selectedDate, showToast]);

  const handleSaveAttendance = useCallback(() => {
    const savedTime = formatCurrentTime24();
    const nextSavedByDate: Record<string, DailyAttendanceEntry[]> = {
      ...savedByDate,
      [selectedDate]: currentDateEntries,
    };
    const nextSavedAtByDate: Record<string, string> = {
      ...savedAtByDate,
      [selectedDate]: savedTime,
    };

    setSavedByDate(nextSavedByDate);
    setDraftByDate((prev) => ({
      ...prev,
      [selectedDate]: currentDateEntries,
    }));
    setSavedAtByDate(nextSavedAtByDate);

    try {
      const defaultEntriesToStore =
        nextSavedByDate[DEFAULT_DATE_ISO] ?? currentDateEntries;
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.attendance,
        JSON.stringify(defaultEntriesToStore)
      );
      const metaPayload: StoredAttendanceMeta = {
        byDate: nextSavedByDate,
        savedAtByDate: nextSavedAtByDate,
      };
      window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(metaPayload));
    } catch {
      // Ignore storage quota / privacy mode restrictions gracefully
    }

    showToast(
      'success',
      `Attendance saved at ${savedTime} · ${counts.present}P, ${counts.absent}A, ${counts.late}L synced with Parent Portal`,
      `${selectedClassOption.shortLabel} · ${readableDate}`
    );
  }, [
    counts.absent,
    counts.late,
    counts.present,
    currentDateEntries,
    readableDate,
    savedAtByDate,
    savedByDate,
    selectedClassOption.shortLabel,
    selectedDate,
    showToast,
  ]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (toast) {
          setToast(null);
        } else if (searchQuery) {
          setSearchQuery('');
        } else if (statusFilter !== 'All') {
          setStatusFilter('All');
        }
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        handleSaveAttendance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSaveAttendance, searchQuery, statusFilter, toast]);

  const handleToggleStatFilter = (status: DailyAttendanceState) => {
    setStatusFilter((prev) => (prev === status ? 'All' : status));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: MOTION_EASE }}
      className="space-y-5"
    >
      {/* Top Action Header Row */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-[1.7rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Daily Class Attendance
            </h1>
            {selectedClassOption.isLive && selectedDate === DEFAULT_DATE_ISO && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a98d]/12 dark:bg-[#00a98d]/20 border border-[#00a98d]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#008972] dark:text-[#2dd4bf]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d] animate-pulse" />
                Live Period
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-500 dark:text-slate-400">
            <span>Mark or update student attendance for {readableDate}.</span>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-[#0b1528] px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-2xs hover:border-[#0066b3]/50 dark:hover:border-[#00a98d]/50 transition-colors cursor-pointer">
              <Calendar className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#00a98d]" />
              <span className="sr-only">Select attendance date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setStatusFilter('All');
                  }
                }}
                aria-label="Attendance date"
                className="font-mono-code text-xs bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[260px] flex-1 sm:flex-none">
            <label htmlFor="teacher-attendance-class-select" className="sr-only">
              Select class section
            </label>
            <select
              id="teacher-attendance-class-select"
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value as ClassFilterId);
                setStatusFilter('All');
              }}
              className="w-full appearance-none rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-700/80 pl-3.5 pr-9 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0066b3]/25 focus:border-[#0066b3] dark:focus:ring-[#00a98d]/30 dark:focus:border-[#00a98d] transition-all cursor-pointer"
            >
              {CLASS_OPTIONS.map((option) => (
                <option
                  key={option.id}
                  value={option.id}
                  className="bg-white dark:bg-[#0b1528] text-slate-900 dark:text-slate-100"
                >
                  {option.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
              <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>

          <button
            type="button"
            onClick={handleMarkAllPresent}
            disabled={visibleRoster.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:scale-[0.98] border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 dark:border-emerald-500/30 px-4 py-2.5 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Present
          </button>

          <button
            type="button"
            onClick={handleSaveAttendance}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] active:scale-[0.98] keep-white text-white px-4 py-2.5 text-sm font-semibold shadow-sm shadow-[#0e2c62]/20 dark:shadow-[#0066b3]/25 transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Attendance
            {hasUnsavedChanges && (
              <span
                className="h-2 w-2 rounded-full bg-[#fec907] shadow-xs"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      {/* 3 Live Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* PRESENT */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => handleToggleStatFilter('Present')}
          aria-pressed={statusFilter === 'Present'}
          className={`group text-left rounded-2xl bg-white dark:bg-[#0b1528] border px-5 py-4 shadow-2xs transition-all cursor-pointer ${
            statusFilter === 'Present'
              ? 'border-emerald-500 ring-2 ring-emerald-500/20 dark:border-emerald-400'
              : 'border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <UserCheck className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500 dark:text-slate-400">
                  Present
                </span>
              </div>
              <p className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                {counts.total > 0
                  ? `${Math.round((counts.present / counts.total) * 100)}% of roster`
                  : '0% of roster'}
              </p>
            </div>
            <div className="overflow-hidden h-11 flex items-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`present-${counts.present}`}
                  initial={{ y: -12, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 12, opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE }}
                  className="font-display text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums"
                >
                  {counts.present}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </motion.button>

        {/* ABSENT */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => handleToggleStatFilter('Absent')}
          aria-pressed={statusFilter === 'Absent'}
          className={`group text-left rounded-2xl bg-white dark:bg-[#0b1528] border px-5 py-4 shadow-2xs transition-all cursor-pointer ${
            statusFilter === 'Absent'
              ? 'border-rose-500 ring-2 ring-rose-500/20 dark:border-rose-400'
              : 'border-slate-200/80 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <UserX className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500 dark:text-slate-400">
                  Absent
                </span>
              </div>
              <p className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                {counts.absent > 0 ? 'Parent SMS queued' : 'Zero absences logged'}
              </p>
            </div>
            <div className="overflow-hidden h-11 flex items-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`absent-${counts.absent}`}
                  initial={{ y: -12, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 12, opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE }}
                  className="font-display text-3xl sm:text-4xl font-bold text-rose-600 dark:text-rose-400 tabular-nums"
                >
                  {counts.absent}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </motion.button>

        {/* LATE */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => handleToggleStatFilter('Late')}
          aria-pressed={statusFilter === 'Late'}
          className={`group text-left rounded-2xl bg-white dark:bg-[#0b1528] border px-5 py-4 shadow-2xs transition-all cursor-pointer ${
            statusFilter === 'Late'
              ? 'border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400'
              : 'border-slate-200/80 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Clock className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500 dark:text-slate-400">
                  Late
                </span>
              </div>
              <p className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                {counts.late > 0 ? 'Tardiness noted' : 'All arrivals on time'}
              </p>
            </div>
            <div className="overflow-hidden h-11 flex items-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`late-${counts.late}`}
                  initial={{ y: -12, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 12, opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE }}
                  className="font-display text-3xl sm:text-4xl font-bold text-amber-500 dark:text-amber-400 tabular-nums"
                >
                  {counts.late}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Interactive Attendance Roster Table Card */}
      <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Roster Sub-Header Toolbar */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-slate-50/50 dark:bg-slate-900/30">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e2c62]/8 dark:bg-[#0066b3]/20 text-[#0e2c62] dark:text-sky-300 px-2.5 py-1 text-xs font-semibold">
              {selectedClassOption.isLive ? (
                <Radio className="h-3.5 w-3.5 text-[#00a98d]" />
              ) : (
                <Users className="h-3.5 w-3.5 text-[#0066b3] dark:text-sky-400" />
              )}
              {selectedClassOption.shortLabel}
            </span>

            {selectedClassMeta && (
              <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                {selectedClassMeta.timeSlot} · {selectedClassMeta.room}
              </span>
            )}

            <span className="font-mono-code inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold">
              {counts.attendanceRate.toFixed(1)}% Attended
            </span>

            {statusFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Filter: {statusFilter}
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <label htmlFor="attendance-roster-search" className="sr-only">
              Search student by name or roll number
            </label>
            <input
              id="attendance-roster-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter roll no or student..."
              className="w-full rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 pl-9 pr-8 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/25 focus:border-[#0066b3] dark:focus:ring-[#00a98d]/30 dark:focus:border-[#00a98d] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <th className="py-3.5 pl-6 pr-4 text-[11px] font-bold tracking-[0.1em] uppercase text-slate-500 dark:text-slate-400 w-32">
                  Roll No
                </th>
                <th className="py-3.5 px-4 text-[11px] font-bold tracking-[0.1em] uppercase text-slate-500 dark:text-slate-400 min-w-[200px]">
                  Student Name
                </th>
                <th className="py-3.5 px-4 text-[11px] font-bold tracking-[0.1em] uppercase text-slate-500 dark:text-slate-400 w-[290px]">
                  Status Toggle
                </th>
                <th className="py-3.5 pl-4 pr-6 text-[11px] font-bold tracking-[0.1em] uppercase text-slate-500 dark:text-slate-400 min-w-[220px]">
                  Remarks
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleRoster.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        No students match the current filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('All');
                        }}
                        className="text-xs font-semibold text-[#0066b3] dark:text-[#00a98d] hover:underline cursor-pointer"
                      >
                        Reset search & status filter
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleRoster.map((entry) => (
                  <tr
                    key={entry.studentId}
                    className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-4 align-middle">
                      <span className="font-mono-code text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100/90 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200/60 dark:border-slate-700/60">
                        {entry.rollNo}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold border ${
                            entry.status === 'Present'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                              : entry.status === 'Absent'
                                ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
                                : 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                          }`}
                        >
                          {getStudentInitials(entry.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                            {entry.name}
                          </div>
                          {selectedClassId === 'all' && (
                            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                              {entry.classSection}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div
                        role="group"
                        aria-label={`Attendance status for ${entry.name}`}
                        className="inline-flex items-center gap-1.5"
                      >
                        {STATUS_ORDER.map((statusOption) => {
                          const isActive = entry.status === statusOption;
                          const activeClasses =
                            statusOption === 'Present'
                              ? 'bg-emerald-600 text-white keep-white border-emerald-600 shadow-xs shadow-emerald-600/25'
                              : statusOption === 'Absent'
                                ? 'bg-rose-600 text-white keep-white border-rose-600 shadow-xs shadow-rose-600/25'
                                : 'bg-amber-500 text-white keep-white border-amber-500 shadow-xs shadow-amber-500/25';

                          const inactiveClasses =
                            statusOption === 'Present'
                              ? 'bg-slate-100/90 text-slate-600 border-slate-200/80 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300 dark:hover:border-emerald-500/30'
                              : statusOption === 'Absent'
                                ? 'bg-slate-100/90 text-slate-600 border-slate-200/80 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 dark:hover:border-rose-500/30'
                                : 'bg-slate-100/90 text-slate-600 border-slate-200/80 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 dark:hover:border-amber-500/30';

                          return (
                            <button
                              key={statusOption}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() =>
                                handleStatusChange(entry.studentId, statusOption)
                              }
                              className={`inline-flex items-center justify-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                                isActive ? activeClasses : inactiveClasses
                              }`}
                            >
                              {isActive && <Check className="h-3 w-3 stroke-[2.5]" />}
                              {statusOption}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    <td className="py-3.5 pl-4 pr-6 align-middle">
                      <input
                        type="text"
                        value={entry.remarks}
                        onChange={(e) =>
                          handleRemarkChange(entry.studentId, e.target.value)
                        }
                        placeholder="Optional note..."
                        aria-label={`Remarks for ${entry.name}`}
                        className="w-full rounded-lg bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 px-3 py-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/25 focus:border-[#0066b3] dark:focus:ring-[#00a98d]/30 dark:focus:border-[#00a98d] transition-all"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          {visibleRoster.length === 0 ? (
            <div className="py-10 px-5 text-center text-sm text-slate-500 dark:text-slate-400 space-y-2">
              <p className="font-medium text-slate-700 dark:text-slate-300">
                No students match the current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
                className="text-xs font-semibold text-[#0066b3] dark:text-[#00a98d] hover:underline"
              >
                Reset search & status filter
              </button>
            </div>
          ) : (
            visibleRoster.map((entry) => (
              <div key={entry.studentId} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-code text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                      {entry.rollNo}
                    </span>
                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {entry.name}
                    </span>
                  </div>
                  {selectedClassId === 'all' && (
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                      {entry.classSection}
                    </span>
                  )}
                </div>

                <div
                  role="group"
                  aria-label={`Attendance status for ${entry.name}`}
                  className="grid grid-cols-3 gap-2"
                >
                  {STATUS_ORDER.map((statusOption) => {
                    const isActive = entry.status === statusOption;
                    const activeClasses =
                      statusOption === 'Present'
                        ? 'bg-emerald-600 text-white keep-white border-emerald-600'
                        : statusOption === 'Absent'
                          ? 'bg-rose-600 text-white keep-white border-rose-600'
                          : 'bg-amber-500 text-white keep-white border-amber-500';

                    const inactiveClasses =
                      'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80';

                    return (
                      <button
                        key={statusOption}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() =>
                          handleStatusChange(entry.studentId, statusOption)
                        }
                        className={`inline-flex items-center justify-center gap-1 rounded-full border py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                          isActive ? activeClasses : inactiveClasses
                        }`}
                      >
                        {isActive && <Check className="h-3 w-3 stroke-[2.5]" />}
                        {statusOption}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={entry.remarks}
                  onChange={(e) =>
                    handleRemarkChange(entry.studentId, e.target.value)
                  }
                  placeholder="Optional note..."
                  aria-label={`Remarks for ${entry.name}`}
                  className="w-full rounded-lg bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/25 focus:border-[#0066b3] dark:focus:ring-[#00a98d]/30 dark:focus:border-[#00a98d]"
                />
              </div>
            ))
          )}
        </div>

        {/* Unsaved Indicator & Saved Timestamp Footer */}
        <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-900/40 border-t border-slate-200/80 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {hasUnsavedChanges ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 rounded-full px-2.5 py-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Unsaved changes
                </span>
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Revert
                </button>
              </>
            ) : lastSavedTime ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 rounded-full px-2.5 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved at{' '}
                <span className="font-mono-code">{lastSavedTime}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                Up to date · Click Save Attendance to sync with Parent Portal
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
              Showing {visibleRoster.length} / {counts.total} students
            </span>
            <div
              className="hidden sm:block w-24 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
              title={`${counts.attendanceRate.toFixed(1)}% attendance rate`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00a98d] to-emerald-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, counts.attendanceRate))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)] rounded-2xl bg-[#0e2c62] dark:bg-[#0b1d3d] border border-white/15 dark:border-[#00a98d]/35 px-4 py-3.5 shadow-xl shadow-[#0e2c62]/25 dark:shadow-black/50 text-white keep-white"
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  toast.tone === 'success'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-[#fec907]/20 text-[#fec907]'
                }`}
              >
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <CheckCheck className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-white keep-white">
                  {toast.title}
                </p>
                <p className="mt-0.5 font-mono-code text-[11px] text-slate-300">
                  {toast.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default TeacherAttendancePage;
