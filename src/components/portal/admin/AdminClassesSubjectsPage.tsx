import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Plus,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { INITIAL_ADMIN_TEACHERS } from '../../../data/adminDirectoryData';

export interface ClassSectionRecord {
  id: string;
  title: string;
  room: string;
  enrolled: number;
  capacity: number;
  classTeacher: string;
  subjects: string[];
}

const STORAGE_KEY = 'educators_admin_classes_v1';

const EXTRA_CAMPUS_TEACHERS = [
  'Ms. Naima Nawaz',
  'Mrs. Bushra Akram',
  'Mr. Usman Raza',
];

const INITIAL_CLASSES: ClassSectionRecord[] = [
  {
    id: 'cls-10-a-sci',
    title: 'Grade 10-A (Science)',
    room: 'Room 204',
    enrolled: 36,
    capacity: 40,
    classTeacher: 'Ms. Sadia Mehmood',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'English', 'Computer'],
  },
  {
    id: 'cls-10-b-sci',
    title: 'Grade 10-B (Science)',
    room: 'Room 206',
    enrolled: 36,
    capacity: 40,
    classTeacher: 'Ms. Hina Farooq',
    subjects: ['Physics', 'Biology', 'Mathematics', 'English', 'ICT'],
  },
  {
    id: 'cls-9-a-gen',
    title: 'Grade 9-A (General)',
    room: 'Room 108',
    enrolled: 35,
    capacity: 40,
    classTeacher: 'Mr. Kamran Siddiqui',
    subjects: ['General Science', 'Mathematics', 'History', 'English'],
  },
  {
    id: 'cls-8-a-mid',
    title: 'Grade 8-A (Middle)',
    room: 'Lab Wing 01',
    enrolled: 34,
    capacity: 40,
    classTeacher: 'Ms. Zara Cheema',
    subjects: ['General Science', 'Mathematics', 'Computer', 'English', 'Urdu'],
  },
];

function isValidClassRecord(item: unknown): item is ClassSectionRecord {
  if (!item || typeof item !== 'object') return false;
  const rec = item as Record<string, unknown>;
  return (
    typeof rec.id === 'string' &&
    typeof rec.title === 'string' &&
    rec.title.trim().length > 0 &&
    typeof rec.room === 'string' &&
    typeof rec.enrolled === 'number' &&
    typeof rec.capacity === 'number' &&
    typeof rec.classTeacher === 'string' &&
    Array.isArray(rec.subjects) &&
    rec.subjects.every((s) => typeof s === 'string')
  );
}

function loadClassesFromStorage(): ClassSectionRecord[] {
  if (typeof window === 'undefined') return INITIAL_CLASSES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CLASSES;
    const parsed = JSON.parse(raw) as unknown;
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(isValidClassRecord)
    ) {
      return parsed;
    }
    return INITIAL_CLASSES;
  } catch {
    return INITIAL_CLASSES;
  }
}

function parseSubjectsList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export function AdminClassesSubjectsPage() {
  const [classes, setClasses] = useState<ClassSectionRecord[]>(() =>
    loadClassesFromStorage()
  );

  // Create New Class Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRoom, setNewRoom] = useState('');
  const [newTeacher, setNewTeacher] = useState(
    INITIAL_ADMIN_TEACHERS[0]?.name ?? 'Ms. Sadia Mehmood'
  );
  const [newCapacity, setNewCapacity] = useState('36');
  const [newSubjectsInput, setNewSubjectsInput] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  // Manage Subjects & Class Teacher Modal state
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [editTeacher, setEditTeacher] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editSubjects, setEditSubjects] = useState<string[]>([]);
  const [subjectDraft, setSubjectDraft] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);
  const [focusSubjectOnOpen, setFocusSubjectOnOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ title: string; detail: string } | null>(
    null
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [classes]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Escape key closes open modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCreateModal) setShowCreateModal(false);
        if (editingClassId) setEditingClassId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCreateModal, editingClassId]);

  // Focus subject input when opened via "+ Add Subject"
  useEffect(() => {
    if (editingClassId && focusSubjectOnOpen) {
      const timer = window.setTimeout(() => {
        subjectInputRef.current?.focus();
        setFocusSubjectOnOpen(false);
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [editingClassId, focusSubjectOnOpen]);

  const teacherOptions = useMemo(() => {
    const names = INITIAL_ADMIN_TEACHERS.map((t) => t.name);
    for (const extra of EXTRA_CAMPUS_TEACHERS) {
      if (!names.includes(extra)) names.push(extra);
    }
    for (const cls of classes) {
      if (cls.classTeacher && !names.includes(cls.classTeacher)) {
        names.push(cls.classTeacher);
      }
    }
    return names;
  }, [classes]);

  const editingClass = useMemo(
    () => classes.find((c) => c.id === editingClassId) ?? null,
    [classes, editingClassId]
  );

  const openCreateModal = () => {
    setNewTitle('');
    setNewRoom('');
    setNewTeacher(teacherOptions[0] ?? 'Ms. Sadia Mehmood');
    setNewCapacity('36');
    setNewSubjectsInput('');
    setCreateError(null);
    setShowCreateModal(true);
  };

  const openManageModal = (cls: ClassSectionRecord, focusSubject = false) => {
    setEditingClassId(cls.id);
    setEditTeacher(cls.classTeacher);
    setEditRoom(cls.room);
    setEditSubjects([...cls.subjects]);
    setSubjectDraft('');
    setEditError(null);
    setFocusSubjectOnOpen(focusSubject);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const titleClean = newTitle.trim();
    const roomClean = newRoom.trim();
    const capNum = Number(newCapacity);
    const parsedSubjects = parseSubjectsList(newSubjectsInput);

    if (titleClean.length < 2) {
      setCreateError(
        'Please enter a Class / Section Name (e.g. Grade 11-A (Pre-Eng)).'
      );
      return;
    }
    if (!roomClean) {
      setCreateError('Please enter a Room No. (e.g. Room 208).');
      return;
    }
    if (!Number.isFinite(capNum) || capNum < 10 || capNum > 60) {
      setCreateError('Capacity must be a number between 10 and 60.');
      return;
    }
    const exists = classes.some(
      (c) => c.title.toLowerCase() === titleClean.toLowerCase()
    );
    if (exists) {
      setCreateError(`"${titleClean}" already exists in the campus registry.`);
      return;
    }

    const created: ClassSectionRecord = {
      id: `cls-${Date.now()}`,
      title: titleClean,
      room: roomClean,
      enrolled: 0,
      capacity: Math.round(capNum),
      classTeacher: newTeacher,
      subjects:
        parsedSubjects.length > 0
          ? parsedSubjects
          : ['Mathematics', 'English', 'General Science'],
    };

    setClasses((prev) => [...prev, created]);
    setShowCreateModal(false);
    setToast({
      title: `Created ${created.title}`,
      detail: `${created.room} · Class Teacher: ${created.classTeacher} · ${created.subjects.length} subjects`,
    });
  };

  const handleAddSubjectToEdit = () => {
    const additions = parseSubjectsList(subjectDraft);
    if (additions.length === 0) return;

    const existingLower = new Set(editSubjects.map((s) => s.toLowerCase()));
    const fresh = additions.filter((s) => !existingLower.has(s.toLowerCase()));

    if (fresh.length === 0) {
      setEditError('That subject is already allocated to this class.');
      return;
    }

    setEditSubjects((prev) => [...prev, ...fresh]);
    setSubjectDraft('');
    setEditError(null);
  };

  const handleRemoveSubjectFromEdit = (subjectName: string) => {
    setEditSubjects((prev) => prev.filter((s) => s !== subjectName));
    if (editError) setEditError(null);
  };

  const handleSaveManage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;

    const roomClean = editRoom.trim();
    if (!roomClean) {
      setEditError('Room number cannot be empty.');
      return;
    }

    // Include any uncommitted text in the subject draft input
    let finalSubjects = [...editSubjects];
    if (subjectDraft.trim()) {
      const additions = parseSubjectsList(subjectDraft);
      const existingLower = new Set(finalSubjects.map((s) => s.toLowerCase()));
      for (const item of additions) {
        if (!existingLower.has(item.toLowerCase())) {
          finalSubjects.push(item);
          existingLower.add(item.toLowerCase());
        }
      }
    }

    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === editingClass.id
          ? {
              ...cls,
              room: roomClean,
              classTeacher: editTeacher,
              subjects: finalSubjects,
            }
          : cls
      )
    );

    setEditingClassId(null);
    setToast({
      title: `Updated ${editingClass.title}`,
      detail: `${roomClean} · Class Teacher: ${editTeacher} · ${finalSubjects.length} subjects`,
    });
  };

  const handleDeleteClass = () => {
    if (!editingClass) return;
    const removedTitle = editingClass.title;
    setClasses((prev) => prev.filter((cls) => cls.id !== editingClass.id));
    setEditingClassId(null);
    setToast({
      title: `Removed ${removedTitle}`,
      detail: 'Academic section removed from campus registry.',
    });
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Classes &amp; Subjects
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure academic sections, class teachers, rooms, and subject
            allocations.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={openCreateModal}
          className="keep-white inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#4857a8] hover:bg-[#3d4a94] shadow-xs transition-colors self-start sm:self-auto cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.25]" />
          Create New Class
        </motion.button>
      </div>

      {/* Subtle Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-xl px-4 py-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100 truncate">
                  {toast.title}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 truncate">
                  {toast.detail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean 2-Column Class Cards Grid */}
      {classes.length === 0 ? (
        <div className="bg-white dark:bg-[#0b1528] rounded-2xl p-12 border border-slate-200/80 dark:border-slate-800 shadow-sm text-center space-y-3">
          <div className="mx-auto w-11 h-11 rounded-xl bg-[#eef0fb] dark:bg-[#4857a8]/20 text-[#4857a8] dark:text-[#a5b0f5] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            No Academic Classes Configured
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Create your first class section to assign a room, class teacher, and
            subject allocations.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="keep-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#4857a8] hover:bg-[#3d4a94] transition-colors cursor-pointer mt-2"
          >
            <Plus className="w-4 h-4" />
            Create New Class
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {classes.map((cls, index) => (
            <motion.div
              key={cls.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.2) }}
              role="button"
              tabIndex={0}
              onClick={() => openManageModal(cls, false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openManageModal(cls, false);
                }
              }}
              aria-label={`Manage ${cls.title}`}
              className="group bg-white dark:bg-[#0b1528] rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-[#4857a8]/40 dark:hover:border-[#6f7fd4]/50 hover:shadow-md transition-all cursor-pointer text-left flex flex-col justify-between"
            >
              <div>
                {/* Top Row: Room Pill + Enrolled Count */}
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-[#eef0fb] dark:bg-[#4857a8]/20 text-[#4857a8] dark:text-[#a5b0f5]">
                    {cls.room}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {cls.enrolled} Enrolled
                  </span>
                </div>

                {/* Bold Class Title */}
                <h2 className="mt-4 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#4857a8] dark:group-hover:text-[#a5b0f5] transition-colors">
                  {cls.title}
                </h2>

                {/* Subtitle: Class Teacher */}
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Class Teacher:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {cls.classTeacher}
                  </span>
                </p>
              </div>

              {/* Soft Slate Subject Pills + Subtle + Add Subject Pill */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {cls.subjects.map((subject) => (
                  <span
                    key={subject}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/60"
                  >
                    {subject}
                  </span>
                ))}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openManageModal(cls, true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4857a8] dark:hover:text-[#a5b0f5] border border-dashed border-slate-300/90 dark:border-slate-700 hover:border-[#4857a8]/50 dark:hover:border-[#6f7fd4]/60 hover:bg-[#eef0fb]/60 dark:hover:bg-[#4857a8]/15 transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add Subject
                </button>
              </div>
            </motion.div>
          ))}
        </section>
      )}

      {/* Modal 1: Create New Class */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-class-modal-title"
              className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="create-class-modal-title"
                    className="text-lg font-bold text-slate-900 dark:text-slate-100"
                  >
                    Create New Class
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Add a new academic section with room, class teacher, and
                    subjects.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  aria-label="Close modal"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateClass} noValidate className="p-6 space-y-4">
                {createError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-class-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Class / Section Name
                  </label>
                  <input
                    id="new-class-title"
                    type="text"
                    value={newTitle}
                    onChange={(e) => {
                      setNewTitle(e.target.value);
                      if (createError) setCreateError(null);
                    }}
                    placeholder="e.g. Grade 11-A (Pre-Med)"
                    autoFocus
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-class-room"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Room No.
                    </label>
                    <input
                      id="new-class-room"
                      type="text"
                      value={newRoom}
                      onChange={(e) => {
                        setNewRoom(e.target.value);
                        if (createError) setCreateError(null);
                      }}
                      placeholder="e.g. Room 208"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-class-capacity"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Capacity
                    </label>
                    <input
                      id="new-class-capacity"
                      type="number"
                      min={10}
                      max={60}
                      value={newCapacity}
                      onChange={(e) => {
                        setNewCapacity(e.target.value);
                        if (createError) setCreateError(null);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-class-teacher"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Class Teacher
                  </label>
                  <select
                    id="new-class-teacher"
                    value={newTeacher}
                    onChange={(e) => setNewTeacher(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                  >
                    {teacherOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-class-subjects"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Subjects (comma-separated)
                  </label>
                  <input
                    id="new-class-subjects"
                    type="text"
                    value={newSubjectsInput}
                    onChange={(e) => setNewSubjectsInput(e.target.value)}
                    placeholder="e.g. Physics, Chemistry, Mathematics, English, Computer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Leave blank to assign default core subjects automatically.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="keep-white inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#4857a8] hover:bg-[#3d4a94] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Create Class
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2: Manage Subjects & Class Teacher */}
      <AnimatePresence>
        {editingClass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingClassId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="manage-class-modal-title"
              className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#eef0fb] dark:bg-[#4857a8]/20 text-[#4857a8] dark:text-[#a5b0f5]">
                      {editingClass.room}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {editingClass.enrolled} / {editingClass.capacity} Enrolled
                    </span>
                  </div>
                  <h2
                    id="manage-class-modal-title"
                    className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1.5 truncate"
                  >
                    Manage Subjects &amp; Class Teacher
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {editingClass.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingClassId(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveManage} className="p-6 space-y-5">
                {editError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{editError}</span>
                  </div>
                )}

                {/* Reassign Class Teacher & Room */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="edit-class-teacher"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#4857a8] dark:text-[#a5b0f5]" />
                      Class Teacher
                    </label>
                    <select
                      id="edit-class-teacher"
                      value={editTeacher}
                      onChange={(e) => setEditTeacher(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                    >
                      {teacherOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="edit-class-room"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Room No.
                    </label>
                    <input
                      id="edit-class-room"
                      type="text"
                      value={editRoom}
                      onChange={(e) => {
                        setEditRoom(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                    />
                  </div>
                </div>

                {/* Allocated Subjects Pills */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Allocated Subjects ({editSubjects.length})
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Click × to remove
                    </span>
                  </div>

                  {editSubjects.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-3 px-3.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-dashed border-slate-200 dark:border-slate-700">
                      No subjects assigned yet. Add one below.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {editSubjects.map((subj) => (
                        <span
                          key={subj}
                          className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700"
                        >
                          {subj}
                          <button
                            type="button"
                            onClick={() => handleRemoveSubjectFromEdit(subj)}
                            aria-label={`Remove ${subj}`}
                            className="p-0.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Add Subject Inline Row */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      ref={subjectInputRef}
                      type="text"
                      value={subjectDraft}
                      onChange={(e) => {
                        setSubjectDraft(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubjectToEdit();
                        }
                      }}
                      placeholder="Add subject (e.g. Islamiat, Urdu)..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/30 focus:border-[#4857a8]"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubjectToEdit}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#4857a8] dark:text-[#a5b0f5] bg-[#eef0fb] dark:bg-[#4857a8]/20 hover:bg-[#e1e5f8] dark:hover:bg-[#4857a8]/30 transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleDeleteClass}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Class
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingClassId(null)}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="keep-white px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#4857a8] hover:bg-[#3d4a94] transition-colors cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminClassesSubjectsPage;
