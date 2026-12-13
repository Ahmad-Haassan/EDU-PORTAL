import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  MapPin,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { PortalTab } from '../../../types/portal';
import {
  INITIAL_TEACHER_CLASSES,
  TEACHER_STORAGE_KEYS,
  type TeacherClassSection,
} from '../../../data/teacherWorkspaceData';

export interface TeacherClassesPageProps {
  onNavigate?: (tab: PortalTab) => void;
  onQuickAttendance?: (classId?: string) => void;
}

type LessonPlanItem = TeacherClassSection['lessonPlans'][number];
type UnitFilter = 'all' | 'completed' | 'in-progress';

interface ToastState {
  id: number;
  message: string;
}

function isValidClassSection(item: unknown): item is TeacherClassSection {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<TeacherClassSection>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.code === 'string' &&
    typeof candidate.classLabel === 'string' &&
    typeof candidate.fullTitle === 'string' &&
    typeof candidate.studentCount === 'number' &&
    typeof candidate.syllabusPct === 'number' &&
    Array.isArray(candidate.lessonPlans)
  );
}

function loadTeacherClasses(): TeacherClassSection[] {
  if (typeof window === 'undefined') return INITIAL_TEACHER_CLASSES;
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.classes);
    if (!raw) return INITIAL_TEACHER_CLASSES;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValidClassSection)) {
      return parsed;
    }
    return INITIAL_TEACHER_CLASSES;
  } catch {
    return INITIAL_TEACHER_CLASSES;
  }
}

function computeSyllabusPct(lessonPlans: LessonPlanItem[]): number {
  if (lessonPlans.length === 0) return 0;
  const completedCount = lessonPlans.filter((unit) => unit.completed).length;
  return Math.round((completedCount / lessonPlans.length) * 100);
}

export function TeacherClassesPage({
  onNavigate,
  onQuickAttendance,
}: TeacherClassesPageProps) {
  const [classes, setClasses] = useState<TeacherClassSection[]>(() => loadTeacherClasses());
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');

  // Inline "+ Add Lesson Unit" form state
  const [showAddUnitForm, setShowAddUnitForm] = useState(false);
  const [newUnitWeek, setNewUnitWeek] = useState('');
  const [newUnitTopic, setNewUnitTopic] = useState('');
  const [newUnitResources, setNewUnitResources] = useState('');
  const [newUnitCompleted, setNewUnitCompleted] = useState(false);
  const [unitFormError, setUnitFormError] = useState<string | null>(null);

  // Bottom-right dark confirmation toast
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist classes state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.classes, JSON.stringify(classes));
    } catch {
      // Gracefully ignore storage quota / private-browsing errors
    }
  }, [classes]);

  // Auto-dismiss toast after 3.6s
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Escape key cleanly closes modal
  useEffect(() => {
    if (!activeClassId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveClassId(null);
        setShowAddUnitForm(false);
        setUnitFormError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeClassId]);

  const showToast = (message: string) => {
    setToast({ id: Date.now(), message });
  };

  const summary = useMemo(() => {
    const totalSections = classes.length;
    const totalStudents = classes.reduce((sum, cls) => sum + cls.studentCount, 0);
    const avgSyllabusPct =
      totalSections > 0
        ? Math.round(
            classes.reduce((sum, cls) => sum + cls.syllabusPct, 0) / totalSections
          )
        : 0;

    return { totalSections, totalStudents, avgSyllabusPct };
  }, [classes]);

  const activeClass = useMemo(
    () => classes.find((cls) => cls.id === activeClassId) ?? null,
    [classes, activeClassId]
  );

  const filteredLessonPlans = useMemo(() => {
    if (!activeClass) return [];
    if (unitFilter === 'completed') {
      return activeClass.lessonPlans.filter((u) => u.completed);
    }
    if (unitFilter === 'in-progress') {
      return activeClass.lessonPlans.filter((u) => !u.completed);
    }
    return activeClass.lessonPlans;
  }, [activeClass, unitFilter]);

  const resetAddUnitForm = (nextUnitNumber?: number) => {
    setNewUnitWeek(
      nextUnitNumber ? `Unit ${nextUnitNumber} · Weeks ${nextUnitNumber * 3 - 2}–${nextUnitNumber * 3}` : ''
    );
    setNewUnitTopic('');
    setNewUnitResources('');
    setNewUnitCompleted(false);
    setUnitFormError(null);
  };

  const handleMarkAttendance = (classId: string) => {
    if (onQuickAttendance) {
      onQuickAttendance(classId);
    } else {
      onNavigate?.('teacher-attendance');
    }
  };

  const handleOpenLessonPlans = (cls: TeacherClassSection) => {
    setActiveClassId(cls.id);
    setUnitFilter('all');
    setShowAddUnitForm(false);
    resetAddUnitForm(cls.lessonPlans.length + 1);
    showToast(`Opened syllabus & lecture notes for ${cls.classLabel}`);
  };

  const handleCloseModal = () => {
    setActiveClassId(null);
    setShowAddUnitForm(false);
    setUnitFormError(null);
  };

  const handleToggleUnit = (classId: string, unitId: string) => {
    const targetClass = classes.find((cls) => cls.id === classId);
    const targetUnit = targetClass?.lessonPlans.find((unit) => unit.id === unitId);
    if (!targetClass || !targetUnit) return;

    const nextCompleted = !targetUnit.completed;
    const nextPlans = targetClass.lessonPlans.map((unit) =>
      unit.id === unitId ? { ...unit, completed: nextCompleted } : unit
    );
    const nextPct = computeSyllabusPct(nextPlans);

    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== classId) return cls;
        const updatedPlans = cls.lessonPlans.map((unit) =>
          unit.id === unitId ? { ...unit, completed: nextCompleted } : unit
        );
        return {
          ...cls,
          lessonPlans: updatedPlans,
          syllabusPct: computeSyllabusPct(updatedPlans),
        };
      })
    );

    showToast(
      `${targetUnit.week} marked ${nextCompleted ? 'Completed' : 'In Progress'} · ${targetClass.classLabel} (${nextPct}%)`
    );
  };

  const handleOpenAddUnitForm = () => {
    if (!activeClass) return;
    if (showAddUnitForm) {
      setShowAddUnitForm(false);
      setUnitFormError(null);
      return;
    }
    resetAddUnitForm(activeClass.lessonPlans.length + 1);
    setShowAddUnitForm(true);
  };

  const handleAddUnitSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeClass) return;

    const weekClean = newUnitWeek.trim();
    const topicClean = newUnitTopic.trim();
    const resourcesClean = newUnitResources.trim();

    if (weekClean.length < 3) {
      setUnitFormError('Please enter a unit or week label (e.g., Unit 5 · Weeks 13–14).');
      return;
    }
    if (topicClean.length < 4) {
      setUnitFormError('Please enter a lesson topic or syllabus objective.');
      return;
    }

    const newPlan: LessonPlanItem = {
      id: `lp-custom-${Date.now()}`,
      week: weekClean,
      topic: topicClean,
      resources: resourcesClean || 'Teacher Lecture Notes & Practice Sheet',
      completed: newUnitCompleted,
    };

    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== activeClass.id) return cls;
        const updatedPlans = [...cls.lessonPlans, newPlan];
        return {
          ...cls,
          lessonPlans: updatedPlans,
          syllabusPct: computeSyllabusPct(updatedPlans),
        };
      })
    );

    setShowAddUnitForm(false);
    setUnitFilter('all');
    resetAddUnitForm(activeClass.lessonPlans.length + 2);
    showToast(`Added "${weekClean}" to ${activeClass.classLabel} lesson plans`);
  };

  const handleDeleteCustomUnit = (classId: string, unit: LessonPlanItem) => {
    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== classId) return cls;
        const updatedPlans = cls.lessonPlans.filter((item) => item.id !== unit.id);
        return {
          ...cls,
          lessonPlans: updatedPlans,
          syllabusPct: computeSyllabusPct(updatedPlans),
        };
      })
    );
    showToast(`Removed custom unit "${unit.week}"`);
  };

  const activeCompletedCount = activeClass
    ? activeClass.lessonPlans.filter((u) => u.completed).length
    : 0;
  const activeInProgressCount = activeClass
    ? activeClass.lessonPlans.length - activeCompletedCount
    : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header & Compact Stats Pills */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0e2c62] dark:text-slate-100">
            My Classes &amp; Subjects
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage syllabus progress, lesson resources, and class sections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-2xs text-xs">
            <Layers className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8] shrink-0" />
            <span className="font-mono-code font-bold text-[#0e2c62] dark:text-slate-100">
              {summary.totalSections}
            </span>
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Assigned Sections
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-2xs text-xs">
            <Users className="w-3.5 h-3.5 text-[#00a98d] shrink-0" />
            <span className="font-mono-code font-bold text-[#0e2c62] dark:text-slate-100">
              {summary.totalStudents}
            </span>
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Total Students
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-2xs text-xs">
            <BookOpen className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8] shrink-0" />
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Avg Syllabus
            </span>
            <span className="font-mono-code font-bold text-[#0066b3] dark:text-[#38bdf8]">
              {summary.avgSyllabusPct}%
            </span>
          </div>
        </div>
      </div>

      {/* 2x2 Class Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {classes.map((cls, index) => {
          const completedUnits = cls.lessonPlans.filter((u) => u.completed).length;
          const totalUnits = cls.lessonPlans.length;

          return (
            <motion.article
              key={cls.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-6 hover:border-[#0066b3]/40 dark:hover:border-[#00a98d]/45 shadow-2xs hover:shadow-lg hover:shadow-[#0066b3]/[0.06] dark:hover:shadow-black/30 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Card Top Row: Subject Code Pill + Student Count */}
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono-code font-semibold tracking-wide bg-indigo-50 text-[#0066b3] border border-[#0066b3]/20 dark:bg-[#0066b3]/20 dark:text-[#7dd3fc] dark:border-[#0066b3]/35">
                    {cls.code}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span className="font-mono-code font-semibold text-slate-600 dark:text-slate-300">
                      {cls.studentCount}
                    </span>
                    <span>Students</span>
                  </span>
                </div>

                {/* Title & Schedule */}
                <div className="mt-4">
                  <h3 className="font-display text-lg sm:text-[19px] font-bold text-[#0e2c62] dark:text-slate-100 leading-snug group-hover:text-[#0066b3] dark:group-hover:text-[#7dd3fc] transition-colors">
                    {cls.fullTitle}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    <span>{cls.scheduleDays}</span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      •
                    </span>
                    <span className="font-mono-code text-[12.5px]">{cls.timeSlot}</span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      •
                    </span>
                    <span>{cls.room}</span>
                  </p>
                </div>

                {/* Syllabus Completion Progress Section */}
                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Syllabus Completion
                    </span>
                    <span className="font-mono-code text-[13.5px] font-bold text-[#0066b3] dark:text-[#38bdf8]">
                      {cls.syllabusPct}%
                    </span>
                  </div>

                  <div
                    className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={cls.syllabusPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${cls.fullTitle} syllabus completion`}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${cls.syllabusPct}%` }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#0066b3] to-[#00a98d]"
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11.5px] text-slate-400 dark:text-slate-500">
                    <span>
                      <span className="font-mono-code font-medium text-slate-500 dark:text-slate-400">
                        {completedUnits}/{totalUnits}
                      </span>{' '}
                      units completed
                    </span>
                    <span className="font-mono-code">{cls.weeklyHours} hrs/wk</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleMarkAttendance(cls.id)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0e2c62] dark:hover:text-white transition-colors cursor-pointer group/att"
                >
                  <CalendarCheck2 className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover/att:text-[#00a98d] transition-colors" />
                  <span>Mark Attendance</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenLessonPlans(cls)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0066b3] dark:text-[#38bdf8] hover:text-[#0e2c62] dark:hover:text-[#7dd3fc] transition-colors cursor-pointer group/lp"
                >
                  <span>Lesson Plans</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/lp:translate-x-0.5" />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Interactive Syllabus & Lesson Plans Modal */}
      <AnimatePresence>
        {activeClass && (
          <motion.div
            key="lesson-plans-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleCloseModal();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs"
          >
            <motion.div
              key={activeClass.id}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lesson-plans-modal-title"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081022] shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono-code font-semibold bg-indigo-50 text-[#0066b3] border border-[#0066b3]/20 dark:bg-[#0066b3]/20 dark:text-[#7dd3fc] dark:border-[#0066b3]/35">
                        {activeClass.code}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono-code font-medium bg-teal-50 text-[#008d76] border border-[#00a98d]/25 dark:bg-[#00a98d]/15 dark:text-teal-300 dark:border-[#00a98d]/30">
                        <Clock className="w-3 h-3" />
                        {activeClass.weeklyHours} hrs/week
                      </span>
                    </div>

                    <h3
                      id="lesson-plans-modal-title"
                      className="font-display text-lg sm:text-xl font-bold text-[#0e2c62] dark:text-slate-100 mt-2.5"
                    >
                      {activeClass.fullTitle}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                        {activeClass.scheduleDays}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono-code text-[11.5px]">
                        <Clock className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                        {activeClass.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#00a98d]" />
                        {activeClass.room}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
                          {activeClass.studentCount}
                        </span>{' '}
                        Students
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCloseModal}
                    aria-label="Close syllabus modal"
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Live Syllabus Completion Card */}
                <div className="mt-4 p-3.5 rounded-xl bg-white dark:bg-[#0d1930] border border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Live Syllabus Progress
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-mono-code text-slate-500 dark:text-slate-400">
                        {activeCompletedCount} / {activeClass.lessonPlans.length} units
                      </span>
                    </div>
                    <span className="font-mono-code text-sm font-bold text-[#0066b3] dark:text-[#38bdf8]">
                      {activeClass.syllabusPct}%
                    </span>
                  </div>

                  <div
                    className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={activeClass.syllabusPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Live syllabus progress"
                  >
                    <motion.div
                      animate={{ width: `${activeClass.syllabusPct}%` }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#0066b3] to-[#00a98d]"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {/* Filter Tabs & "+ Add Lesson Unit" Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Filter syllabus units"
                    className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800"
                  >
                    {(
                      [
                        {
                          id: 'all',
                          label: 'All Units',
                          count: activeClass.lessonPlans.length,
                        },
                        {
                          id: 'completed',
                          label: 'Completed',
                          count: activeCompletedCount,
                        },
                        {
                          id: 'in-progress',
                          label: 'In Progress',
                          count: activeInProgressCount,
                        },
                      ] as const
                    ).map((tab) => {
                      const selected = unitFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setUnitFilter(tab.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            selected
                              ? 'bg-white dark:bg-[#132240] text-[#0e2c62] dark:text-slate-100 shadow-2xs font-semibold'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className="font-mono-code text-[10.5px] opacity-75">
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAddUnitForm}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      showAddUnitForm
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                        : 'keep-white text-white bg-gradient-to-r from-[#0e2c62] to-[#0066b3] hover:brightness-110 shadow-xs'
                    }`}
                  >
                    {showAddUnitForm ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel Form</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Lesson Unit</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Inline "+ Add Lesson Unit" Form */}
                <AnimatePresence initial={false}>
                  {showAddUnitForm && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleAddUnitSubmit}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-[#0066b3]/25 dark:border-[#0066b3]/35 p-4 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0e2c62] dark:text-[#7dd3fc]">
                            New Lesson Unit &amp; Resource Note
                          </span>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            Auto-updates syllabus %
                          </span>
                        </div>

                        {unitFormError && (
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{unitFormError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="new-unit-week"
                              className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                            >
                              Unit / Week Schedule *
                            </label>
                            <input
                              id="new-unit-week"
                              type="text"
                              value={newUnitWeek}
                              onChange={(e) => {
                                setNewUnitWeek(e.target.value);
                                if (unitFormError) setUnitFormError(null);
                              }}
                              placeholder="e.g., Unit 5 · Weeks 13–14"
                              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066b3] focus:ring-2 focus:ring-[#0066b3]/15"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="new-unit-resources"
                              className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                            >
                              Lecture Notes &amp; Resources
                            </label>
                            <input
                              id="new-unit-resources"
                              type="text"
                              value={newUnitResources}
                              onChange={(e) => setNewUnitResources(e.target.value)}
                              placeholder="e.g., BISE Revision Pack · Lab Manual"
                              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066b3] focus:ring-2 focus:ring-[#0066b3]/15"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="new-unit-topic"
                            className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                          >
                            Lesson Topic &amp; Syllabus Objective *
                          </label>
                          <input
                            id="new-unit-topic"
                            type="text"
                            value={newUnitTopic}
                            onChange={(e) => {
                              setNewUnitTopic(e.target.value);
                              if (unitFormError) setUnitFormError(null);
                            }}
                            placeholder="e.g., Pre-Board Practical Dry Runs & Viva Assessment"
                            className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066b3] focus:ring-2 focus:ring-[#0066b3]/15"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={newUnitCompleted}
                              onChange={(e) => setNewUnitCompleted(e.target.checked)}
                              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#00a98d] focus:ring-[#00a98d]/30 cursor-pointer"
                            />
                            <span>Mark unit as already completed</span>
                          </label>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddUnitForm(false);
                                setUnitFormError(null);
                              }}
                              className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="keep-white text-white px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#00a98d] hover:bg-[#00947b] transition-colors cursor-pointer shadow-xs"
                            >
                              Save Lesson Unit
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Lesson Plan Units List */}
                <div className="space-y-2.5">
                  {filteredLessonPlans.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center">
                      <CheckCircle2 className="w-8 h-8 text-[#00a98d] mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {unitFilter === 'in-progress'
                          ? 'All syllabus units are completed!'
                          : 'No units match this filter.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setUnitFilter('all')}
                        className="mt-2 text-xs font-semibold text-[#0066b3] dark:text-[#38bdf8] hover:underline cursor-pointer"
                      >
                        Show all lesson units
                      </button>
                    </div>
                  ) : (
                    filteredLessonPlans.map((unit) => {
                      const isCustom = unit.id.startsWith('lp-custom-');

                      return (
                        <div
                          key={unit.id}
                          className={`rounded-xl border p-4 transition-all duration-150 ${
                            unit.completed
                              ? 'bg-[#00a98d]/[0.04] dark:bg-[#00a98d]/[0.07] border-[#00a98d]/30 dark:border-[#00a98d]/35'
                              : 'bg-white dark:bg-[#0d1930]/80 border-slate-200/80 dark:border-slate-800 hover:border-[#0066b3]/40'
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            {/* Interactive Checkbox */}
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={unit.completed}
                              aria-label={`Mark ${unit.week} as ${
                                unit.completed ? 'in progress' : 'completed'
                              }`}
                              onClick={() => handleToggleUnit(activeClass.id, unit.id)}
                              className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
                                unit.completed
                                  ? 'bg-[#00a98d] border-[#00a98d] text-white keep-white shadow-2xs'
                                  : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-300 dark:border-slate-600 hover:border-[#0066b3]'
                              }`}
                            >
                              {unit.completed && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                            </button>

                            {/* Unit Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono-code text-[11px] font-semibold text-[#0066b3] dark:text-[#7dd3fc]">
                                  {unit.week}
                                </span>

                                <div className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                                      unit.completed
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                                        : 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#fec907]/15 dark:text-[#fec907] dark:border-[#fec907]/30'
                                    }`}
                                  >
                                    {unit.completed ? 'Completed' : 'In Progress'}
                                  </span>

                                  {isCustom && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteCustomUnit(activeClass.id, unit)
                                      }
                                      aria-label={`Remove custom unit ${unit.week}`}
                                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleUnit(activeClass.id, unit.id)}
                                className="block text-left mt-1 cursor-pointer group/topic"
                              >
                                <p
                                  className={`text-[13.5px] font-semibold leading-snug transition-colors ${
                                    unit.completed
                                      ? 'text-slate-700 dark:text-slate-200'
                                      : 'text-slate-900 dark:text-slate-100 group-hover/topic:text-[#0066b3] dark:group-hover/topic:text-[#7dd3fc]'
                                  }`}
                                >
                                  {unit.topic}
                                </p>
                              </button>

                              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5 leading-snug">
                                <FileText className="w-3.5 h-3.5 mt-0.5 text-slate-400 dark:text-slate-500 shrink-0" />
                                <span>{unit.resources}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081022] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const targetClassId = activeClass.id;
                    handleCloseModal();
                    handleMarkAttendance(targetClassId);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0e2c62] dark:text-slate-200 bg-white dark:bg-[#0d1930] border border-slate-200/90 dark:border-slate-700/80 hover:border-[#00a98d]/60 hover:text-[#008d76] dark:hover:text-teal-300 transition-colors cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4 text-[#00a98d]" />
                  <span>Mark Attendance · {activeClass.classLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="keep-white text-white px-5 py-2 rounded-xl text-xs font-semibold bg-[#0e2c62] hover:bg-[#0066b3] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] transition-colors cursor-pointer shadow-xs"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Dark Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[60] max-w-sm sm:max-w-md"
          >
            <div className="keep-white text-white bg-[#0e2c62] dark:bg-[#0f1f3d] border border-[#00a98d]/40 shadow-2xl shadow-slate-950/35 rounded-xl px-4 py-3 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#00a98d] shrink-0" />
              <span className="text-[13px] font-medium leading-snug text-white">
                {toast.message}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="ml-1 p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherClassesPage;
