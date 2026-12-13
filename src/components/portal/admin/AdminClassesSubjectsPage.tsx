import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  INITIAL_ADMIN_TEACHERS,
  SINGLE_CAMPUS_META,
} from '../../../data/adminDirectoryData';

export interface ClassSubjectItem {
  id: string;
  code: string;
  name: string;
  teacher: string;
  weeklyHours: number;
  room: string;
}

export interface CampusClassRecord {
  id: string;
  grade: string;
  section: string;
  room: string;
  classTeacher: string;
  enrolled: number;
  capacity: number;
  subjects: ClassSubjectItem[];
}

const STORAGE_KEY = 'educators_admin_classes_v1';

const EXTRA_FACULTY_SPECIALISTS = [
  { name: 'Ms. Naima Nawaz', department: 'Chemistry & Sciences' },
  { name: 'Mrs. Bushra Akram', department: 'Urdu & Islamiat' },
  { name: 'Mr. Usman Raza', department: 'Pakistan & Social Studies' },
];

const INITIAL_CAMPUS_CLASSES: CampusClassRecord[] = [
  {
    id: 'cls-10-emerald',
    grade: 'Grade 10',
    section: 'Emerald',
    room: 'Room 14',
    classTeacher: 'Ms. Sadia Mehmood',
    enrolled: 28,
    capacity: 32,
    subjects: [
      { id: 's-10-cs', code: 'CS-101', name: 'Computer Science', teacher: 'Ms. Sadia Mehmood', weeklyHours: 6, room: 'STEM Lab B' },
      { id: 's-10-mth', code: 'MTH-102', name: 'Mathematics', teacher: 'Mr. Kamran Siddiqui', weeklyHours: 7, room: 'Room 14' },
      { id: 's-10-phy', code: 'PHY-103', name: 'Physics', teacher: 'Ms. Hina Farooq', weeklyHours: 6, room: 'Physics Lab' },
      { id: 's-10-chm', code: 'CHM-104', name: 'Chemistry', teacher: 'Ms. Naima Nawaz', weeklyHours: 5, room: 'Chem Lab A' },
      { id: 's-10-eng', code: 'ENG-105', name: 'English Language', teacher: 'Ms. Zara Cheema', weeklyHours: 5, room: 'Room 14' },
      { id: 's-10-urd', code: 'URD-106', name: 'Urdu & Islamiat', teacher: 'Mrs. Bushra Akram', weeklyHours: 4, room: 'Room 14' },
    ],
  },
  {
    id: 'cls-9-sapphire',
    grade: 'Grade 9',
    section: 'Sapphire',
    room: 'Room 12',
    classTeacher: 'Mr. Kamran Siddiqui',
    enrolled: 30,
    capacity: 32,
    subjects: [
      { id: 's-9-cs', code: 'CS-091', name: 'Foundations of Computing', teacher: 'Ms. Sadia Mehmood', weeklyHours: 5, room: 'STEM Lab B' },
      { id: 's-9-mth', code: 'MTH-092', name: 'Mathematics', teacher: 'Mr. Kamran Siddiqui', weeklyHours: 6, room: 'Room 12' },
      { id: 's-9-phy', code: 'PHY-093', name: 'Physics', teacher: 'Ms. Hina Farooq', weeklyHours: 5, room: 'Physics Lab' },
      { id: 's-9-chm', code: 'CHM-094', name: 'Chemistry', teacher: 'Ms. Naima Nawaz', weeklyHours: 5, room: 'Chem Lab A' },
      { id: 's-9-eng', code: 'ENG-095', name: 'English Composition', teacher: 'Ms. Zara Cheema', weeklyHours: 5, room: 'Room 12' },
      { id: 's-9-urd', code: 'URD-096', name: 'Urdu & Islamiat', teacher: 'Mrs. Bushra Akram', weeklyHours: 4, room: 'Room 12' },
    ],
  },
  {
    id: 'cls-8-pearl',
    grade: 'Grade 8',
    section: 'Pearl',
    room: 'Room 09',
    classTeacher: 'Ms. Hina Farooq',
    enrolled: 29,
    capacity: 34,
    subjects: [
      { id: 's-8-cs', code: 'CS-081', name: 'Computer Science & Python', teacher: 'Ms. Sadia Mehmood', weeklyHours: 4, room: 'Computer Lab A' },
      { id: 's-8-mth', code: 'MTH-082', name: 'Mathematics', teacher: 'Mr. Kamran Siddiqui', weeklyHours: 6, room: 'Room 09' },
      { id: 's-8-sci', code: 'SCI-083', name: 'General Science', teacher: 'Ms. Hina Farooq', weeklyHours: 5, room: 'Science Lab' },
      { id: 's-8-sst', code: 'SST-084', name: 'Social Studies', teacher: 'Mr. Usman Raza', weeklyHours: 4, room: 'Room 09' },
      { id: 's-8-eng', code: 'ENG-085', name: 'English Language', teacher: 'Ms. Zara Cheema', weeklyHours: 5, room: 'Room 09' },
      { id: 's-8-urd', code: 'URD-086', name: 'Urdu & Islamiat', teacher: 'Mrs. Bushra Akram', weeklyHours: 4, room: 'Room 09' },
    ],
  },
  {
    id: 'cls-7-topaz',
    grade: 'Grade 7',
    section: 'Topaz',
    room: 'Room 06',
    classTeacher: 'Ms. Zara Cheema',
    enrolled: 27,
    capacity: 32,
    subjects: [
      { id: 's-7-cs', code: 'CS-071', name: 'Digital Literacy & Scratch', teacher: 'Ms. Sadia Mehmood', weeklyHours: 4, room: 'Computer Lab A' },
      { id: 's-7-mth', code: 'MTH-072', name: 'Mathematics', teacher: 'Mr. Kamran Siddiqui', weeklyHours: 6, room: 'Room 06' },
      { id: 's-7-sci', code: 'SCI-073', name: 'General Science', teacher: 'Ms. Hina Farooq', weeklyHours: 5, room: 'Science Lab' },
      { id: 's-7-sst', code: 'SST-074', name: 'History & Geography', teacher: 'Mr. Usman Raza', weeklyHours: 4, room: 'Room 06' },
      { id: 's-7-eng', code: 'ENG-075', name: 'English Literature', teacher: 'Ms. Zara Cheema', weeklyHours: 5, room: 'Room 06' },
    ],
  },
  {
    id: 'cls-6-ruby',
    grade: 'Grade 6',
    section: 'Ruby',
    room: 'Room 04',
    classTeacher: 'Mrs. Bushra Akram',
    enrolled: 26,
    capacity: 30,
    subjects: [
      { id: 's-6-cs', code: 'CS-061', name: 'Computing Fundamentals', teacher: 'Ms. Sadia Mehmood', weeklyHours: 3, room: 'Computer Lab A' },
      { id: 's-6-mth', code: 'MTH-062', name: 'Mathematics', teacher: 'Mr. Kamran Siddiqui', weeklyHours: 6, room: 'Room 04' },
      { id: 's-6-sci', code: 'SCI-063', name: 'Integrated Science', teacher: 'Ms. Naima Nawaz', weeklyHours: 5, room: 'Science Lab' },
      { id: 's-6-eng', code: 'ENG-065', name: 'English Language', teacher: 'Ms. Zara Cheema', weeklyHours: 5, room: 'Room 04' },
      { id: 's-6-urd', code: 'URD-066', name: 'Urdu & Islamiat', teacher: 'Mrs. Bushra Akram', weeklyHours: 5, room: 'Room 04' },
    ],
  },
];

function loadClassesFromStorage(): CampusClassRecord[] {
  if (typeof window === 'undefined') return INITIAL_CAMPUS_CLASSES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CAMPUS_CLASSES;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CampusClassRecord[];
    }
    return INITIAL_CAMPUS_CLASSES;
  } catch {
    return INITIAL_CAMPUS_CLASSES;
  }
}

export function AdminClassesSubjectsPage() {
  const [classes, setClasses] = useState<CampusClassRecord[]>(() => loadClassesFromStorage());
  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => loadClassesFromStorage()[0]?.id ?? INITIAL_CAMPUS_CLASSES[0].id
  );

  // Add Class form state
  const [showAddClass, setShowAddClass] = useState(false);
  const [newGrade, setNewGrade] = useState('Grade 5');
  const [newSection, setNewSection] = useState('');
  const [newRoom, setNewRoom] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState(INITIAL_ADMIN_TEACHERS[0].name);
  const [newCapacity, setNewCapacity] = useState('32');
  const [classFormError, setClassFormError] = useState<string | null>(null);

  // Add Subject form state
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');
  const [subjTeacher, setSubjTeacher] = useState(INITIAL_ADMIN_TEACHERS[0].name);
  const [subjHours, setSubjHours] = useState('4');
  const [subjRoom, setSubjRoom] = useState('');
  const [subjFormError, setSubjFormError] = useState<string | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ title: string; detail: string } | null>(null);

  // Persist classes safely to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [classes]);

  // Auto-dismiss toast after 4.5s
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const triggerToast = (title: string, detail: string) => {
    setToast({ title, detail });
  };

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) ?? classes[0] ?? null,
    [classes, selectedClassId]
  );

  const summary = useMemo(() => {
    const totalClasses = classes.length;
    const totalSubjects = classes.reduce((acc, c) => acc + c.subjects.length, 0);
    const totalWeeklyHours = classes.reduce(
      (acc, c) => acc + c.subjects.reduce((sAcc, s) => sAcc + s.weeklyHours, 0),
      0
    );
    const totalEnrolled = classes.reduce((acc, c) => acc + c.enrolled, 0);
    const totalCapacity = classes.reduce((acc, c) => acc + c.capacity, 0);
    const utilizationPct =
      totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 1000) / 10 : 0;

    return {
      totalClasses,
      totalSubjects,
      totalWeeklyHours,
      totalEnrolled,
      totalCapacity,
      utilizationPct,
    };
  }, [classes]);

  const allTeacherNames = useMemo(() => {
    const core = INITIAL_ADMIN_TEACHERS.map((t) => ({
      name: t.name,
      meta: t.department,
      isCore: true,
    }));
    const extras = EXTRA_FACULTY_SPECIALISTS.filter(
      (e) => !core.some((c) => c.name === e.name)
    ).map((e) => ({
      name: e.name,
      meta: e.department,
      isCore: false,
    }));
    return { core, extras };
  }, []);

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const gradeClean = newGrade.trim();
    const sectionClean = newSection.trim();
    const roomClean = newRoom.trim();
    const capNum = Number(newCapacity);

    if (!gradeClean) {
      setClassFormError('Please enter a Grade label (e.g., Grade 5 or Montessori).');
      return;
    }
    if (!sectionClean) {
      setClassFormError('Please enter a Section name (e.g., Diamond, Amber, Coral).');
      return;
    }
    if (!roomClean) {
      setClassFormError('Please assign a Room No. (e.g., Room 03).');
      return;
    }
    if (!Number.isFinite(capNum) || capNum < 10 || capNum > 60) {
      setClassFormError('Capacity must be between 10 and 60 seats.');
      return;
    }

    const duplicate = classes.some(
      (c) =>
        c.grade.toLowerCase() === gradeClean.toLowerCase() &&
        c.section.toLowerCase() === sectionClean.toLowerCase()
    );
    if (duplicate) {
      setClassFormError(`${gradeClean} — ${sectionClean} already exists in this campus.`);
      return;
    }

    const newRecord: CampusClassRecord = {
      id: `cls-${Date.now()}`,
      grade: gradeClean,
      section: sectionClean,
      room: roomClean,
      classTeacher: newClassTeacher,
      enrolled: 0,
      capacity: Math.round(capNum),
      subjects: [],
    };

    setClasses((prev) => [...prev, newRecord]);
    setSelectedClassId(newRecord.id);
    setNewSection('');
    setNewRoom('');
    setNewCapacity('32');
    setClassFormError(null);
    setShowAddClass(false);

    triggerToast(
      `Class Created: ${gradeClean} — ${sectionClean}`,
      `${roomClean} · Class Teacher: ${newClassTeacher} · Capacity ${Math.round(capNum)} seats`
    );
  };

  const handleReassignTeacher = (classId: string, subjectId: string, newTeacher: string) => {
    let subjectLabel = '';
    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== classId) return cls;
        return {
          ...cls,
          subjects: cls.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            subjectLabel = `${sub.code} · ${sub.name}`;
            return { ...sub, teacher: newTeacher };
          }),
        };
      })
    );

    if (subjectLabel) {
      triggerToast('Faculty Assignment Updated', `${subjectLabel} assigned to ${newTeacher}`);
    }
  };

  const handleRemoveSubject = (classId: string, subject: ClassSubjectItem) => {
    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== classId) return cls;
        return {
          ...cls,
          subjects: cls.subjects.filter((s) => s.id !== subject.id),
        };
      })
    );
    triggerToast(
      'Subject Removed',
      `${subject.code} (${subject.name}) removed from ${selectedClass?.grade} — ${selectedClass?.section}`
    );
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;

    const codeClean = subjCode.trim().toUpperCase();
    const nameClean = subjName.trim();
    const roomClean = (subjRoom.trim() || selectedClass.room).trim();
    const hoursNum = Number(subjHours);

    if (codeClean.length < 3) {
      setSubjFormError('Enter a valid Subject Code (e.g., BIO-107 or ART-088).');
      return;
    }
    if (nameClean.length < 2) {
      setSubjFormError('Enter a Subject Name.');
      return;
    }
    if (!Number.isFinite(hoursNum) || hoursNum < 1 || hoursNum > 12) {
      setSubjFormError('Weekly hours must be between 1 and 12.');
      return;
    }

    const codeExists = selectedClass.subjects.some(
      (s) => s.code.toLowerCase() === codeClean.toLowerCase()
    );
    if (codeExists) {
      setSubjFormError(`Subject code ${codeClean} is already mapped to ${selectedClass.grade} — ${selectedClass.section}.`);
      return;
    }

    const newItem: ClassSubjectItem = {
      id: `sub-${Date.now()}`,
      code: codeClean,
      name: nameClean,
      teacher: subjTeacher,
      weeklyHours: Math.round(hoursNum),
      room: roomClean,
    };

    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === selectedClass.id
          ? { ...cls, subjects: [...cls.subjects, newItem] }
          : cls
      )
    );

    setSubjCode('');
    setSubjName('');
    setSubjHours('4');
    setSubjRoom('');
    setSubjFormError(null);
    setShowAddSubject(false);

    triggerToast(
      `Subject Mapped: ${codeClean} — ${nameClean}`,
      `Added to ${selectedClass.grade} — ${selectedClass.section} (${subjTeacher}, ${Math.round(hoursNum)} hrs/wk)`
    );
  };

  const selectedClassWeeklyHours = useMemo(
    () => selectedClass?.subjects.reduce((sum, s) => sum + s.weeklyHours, 0) ?? 0,
    [selectedClass]
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
            Academic Structure · {SINGLE_CAMPUS_META.campusName}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Classes &amp; Subjects Registry
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Configure sections, classroom allocations, weekly credit hours, and faculty subject assignments.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setShowAddClass((prev) => !prev);
            setClassFormError(null);
          }}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors self-start sm:self-auto cursor-pointer ${
            showAddClass
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              : 'keep-white text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] shadow-xs'
          }`}
        >
          {showAddClass ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddClass ? 'Close Form' : '+ Add New Class'}
        </motion.button>
      </div>

      {/* Live Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl p-4 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-[#00a98d] dark:text-emerald-300 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  {toast.title}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-mono-code mt-0.5">
                  {toast.detail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-200 hover:underline self-end sm:self-auto px-2 py-1 rounded-lg cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Total Classes
            </span>
            <Layers className="w-4 h-4 text-[#0066b3] dark:text-[#38bdf8]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {summary.totalClasses}
          </p>
          <p className="text-[11px] font-mono-code text-[#0066b3] dark:text-[#38bdf8]">
            {SINGLE_CAMPUS_META.session}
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
              Total Subjects Mapped
            </span>
            <BookOpen className="w-4 h-4 text-[#00a98d] dark:text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {summary.totalSubjects}
          </p>
          <p className="text-[11px] font-mono-code text-[#00a98d] dark:text-emerald-400">
            BISE &amp; Beaconhouse Curriculum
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
              Weekly Credit Hours
            </span>
            <Clock className="w-4 h-4 text-amber-500 dark:text-[#fec907]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {summary.totalWeeklyHours}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">hrs</span>
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            Across all active sections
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
              Campus Capacity
            </span>
            <Users className="w-4 h-4 text-[#00a98d] dark:text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {summary.utilizationPct}%
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            {summary.totalEnrolled} / {summary.totalCapacity} seats filled
          </p>
        </motion.div>
      </section>

      {/* Collapsible "+ Add New Class" Form */}
      <AnimatePresence>
        {showAddClass && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleAddClass}
              noValidate
              className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Register New Class Section
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Creates a new academic section in Al Ghafoor Campus and saves directly to local registry.
                  </p>
                </div>
                <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/15 border border-blue-200/80 dark:border-blue-500/30 text-[#0066b3] dark:text-blue-300">
                  {SINGLE_CAMPUS_META.campusCode}
                </span>
              </div>

              {classFormError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{classFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cls-grade" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Grade
                  </label>
                  <input
                    id="cls-grade"
                    type="text"
                    value={newGrade}
                    onChange={(e) => {
                      setNewGrade(e.target.value);
                      if (classFormError) setClassFormError(null);
                    }}
                    placeholder="e.g. Grade 5"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cls-section" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Section Name
                  </label>
                  <input
                    id="cls-section"
                    type="text"
                    value={newSection}
                    onChange={(e) => {
                      setNewSection(e.target.value);
                      if (classFormError) setClassFormError(null);
                    }}
                    placeholder="e.g. Coral"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cls-room" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Room No.
                  </label>
                  <input
                    id="cls-room"
                    type="text"
                    value={newRoom}
                    onChange={(e) => {
                      setNewRoom(e.target.value);
                      if (classFormError) setClassFormError(null);
                    }}
                    placeholder="e.g. Room 03"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cls-teacher" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Class Teacher
                  </label>
                  <select
                    id="cls-teacher"
                    value={newClassTeacher}
                    onChange={(e) => setNewClassTeacher(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                  >
                    <optgroup label="Core Faculty Directory">
                      {allTeacherNames.core.map((t) => (
                        <option key={t.name} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Campus Specialists">
                      {allTeacherNames.extras.map((t) => (
                        <option key={t.name} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cls-capacity" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Seat Capacity
                  </label>
                  <input
                    id="cls-capacity"
                    type="number"
                    min={10}
                    max={60}
                    value={newCapacity}
                    onChange={(e) => {
                      setNewCapacity(e.target.value);
                      if (classFormError) setClassFormError(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-sm font-mono-code text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddClass(false);
                    setClassFormError(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="keep-white inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#00a98d] hover:bg-[#00947b] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Class Section
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Split Grid: Left Classes Selector (4 cols) + Right Subjects Table (8 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Classes Selector Grid */}
        <div className="xl:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <div>
              <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                Active Sections
              </span>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Select a Class ({classes.length})
              </h3>
            </div>
            <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
              Click to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
            {classes.map((cls) => {
              const isSelected = selectedClass?.id === cls.id;
              const fillPct = cls.capacity > 0 ? Math.min(100, Math.round((cls.enrolled / cls.capacity) * 100)) : 0;

              return (
                <motion.button
                  key={cls.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    setShowAddSubject(false);
                    setSubjFormError(null);
                  }}
                  aria-pressed={isSelected}
                  className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-[#0066b3]/15 border-[#0066b3] dark:border-[#38bdf8] shadow-xs ring-1 ring-[#0066b3]/25 dark:ring-[#38bdf8]/30'
                      : 'bg-white dark:bg-[#0b1528] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                          {cls.grade} — {cls.section}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 truncate">
                        <UserCheck className="w-3.5 h-3.5 text-[#00a98d] shrink-0" />
                        <span className="truncate">{cls.classTeacher}</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                      {cls.room}
                    </span>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono-code">
                      <span className="text-slate-600 dark:text-slate-400">
                        {cls.subjects.length} Subjects Mapped
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {cls.enrolled}/{cls.capacity} Seats
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${fillPct}%`,
                          backgroundColor: fillPct >= 90 ? '#fec907' : '#00a98d',
                        }}
                      />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right: Subjects & Teacher Assignment Table for Selected Class */}
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          {selectedClass ? (
            <>
              {/* Selected Class Banner Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-code font-semibold bg-emerald-50 text-[#00a98d] border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                      <GraduationCap className="w-3.5 h-3.5" />
                      Selected Section
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono-code text-slate-500 dark:text-slate-400">
                      <Building2 className="w-3.5 h-3.5" />
                      {selectedClass.room}
                    </span>
                    <span className="text-xs font-mono-code text-slate-500 dark:text-slate-400">
                      · {selectedClassWeeklyHours} hrs/wk
                    </span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    {selectedClass.grade} — {selectedClass.section}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Class Teacher:{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-200">
                      {selectedClass.classTeacher}
                    </span>{' '}
                    · Strength:{' '}
                    <span className="font-mono-code font-semibold text-[#0066b3] dark:text-[#38bdf8]">
                      {selectedClass.enrolled}/{selectedClass.capacity}
                    </span>
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowAddSubject((prev) => !prev);
                    setSubjFormError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors self-start sm:self-auto shrink-0 cursor-pointer ${
                    showAddSubject
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                      : 'keep-white text-white bg-[#00a98d] hover:bg-[#00947b] shadow-xs'
                  }`}
                >
                  {showAddSubject ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {showAddSubject ? 'Cancel' : '+ Add Subject'}
                </motion.button>
              </div>

              {/* Collapsible "+ Add Subject" Form */}
              <AnimatePresence>
                {showAddSubject && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#071020]"
                  >
                    <form onSubmit={handleAddSubject} noValidate className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#0066b3] dark:text-[#fec907]" />
                          Map New Subject to {selectedClass.grade} — {selectedClass.section}
                        </h4>
                      </div>

                      {subjFormError && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{subjFormError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                        <div className="space-y-1">
                          <label htmlFor="sub-code" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Code
                          </label>
                          <input
                            id="sub-code"
                            type="text"
                            value={subjCode}
                            onChange={(e) => {
                              setSubjCode(e.target.value);
                              if (subjFormError) setSubjFormError(null);
                            }}
                            placeholder="e.g. BIO-107"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono-code text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3]"
                          />
                        </div>

                        <div className="space-y-1 lg:col-span-2">
                          <label htmlFor="sub-name" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Subject Name
                          </label>
                          <input
                            id="sub-name"
                            type="text"
                            value={subjName}
                            onChange={(e) => {
                              setSubjName(e.target.value);
                              if (subjFormError) setSubjFormError(null);
                            }}
                            placeholder="e.g. Biology & Lab Practical"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="sub-hours" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Weekly Hours
                          </label>
                          <input
                            id="sub-hours"
                            type="number"
                            min={1}
                            max={12}
                            value={subjHours}
                            onChange={(e) => {
                              setSubjHours(e.target.value);
                              if (subjFormError) setSubjFormError(null);
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono-code text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="sub-room" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Room / Lab
                          </label>
                          <input
                            id="sub-room"
                            type="text"
                            value={subjRoom}
                            onChange={(e) => setSubjRoom(e.target.value)}
                            placeholder={selectedClass.room}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
                        <div className="space-y-1 sm:w-72">
                          <label htmlFor="sub-teacher" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Assigned Faculty
                          </label>
                          <select
                            id="sub-teacher"
                            value={subjTeacher}
                            onChange={(e) => setSubjTeacher(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3]"
                          >
                            <optgroup label="Core Faculty Directory">
                              {allTeacherNames.core.map((t) => (
                                <option key={t.name} value={t.name}>
                                  {t.name} ({t.meta})
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="Campus Specialists">
                              {allTeacherNames.extras.map((t) => (
                                <option key={t.name} value={t.name}>
                                  {t.name} ({t.meta})
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>

                        <div className="flex items-center gap-2 self-end">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddSubject(false);
                              setSubjFormError(null);
                            }}
                            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="keep-white inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Save Subject
                          </button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Subjects & Inline Teacher Assignment Table */}
              {selectedClass.subjects.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 mx-auto flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <p className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                    No subjects mapped to {selectedClass.grade} — {selectedClass.section} yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click <strong className="text-[#00a98d]">+ Add Subject</strong> above to assign curriculum subjects and faculty.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071020]/70">
                        <th className="py-3 px-4 sm:px-5 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                          Code
                        </th>
                        <th className="py-3 px-4 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                          Subject Name
                        </th>
                        <th className="py-3 px-4 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                          Assigned Teacher
                        </th>
                        <th className="py-3 px-4 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold text-center">
                          Hrs/Wk
                        </th>
                        <th className="py-3 px-4 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                          Room / Lab
                        </th>
                        <th className="py-3 px-4 sm:px-5 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                      {selectedClass.subjects.map((subject) => {
                        const knownTeacher =
                          allTeacherNames.core.some((t) => t.name === subject.teacher) ||
                          allTeacherNames.extras.some((t) => t.name === subject.teacher);

                        return (
                          <tr
                            key={subject.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                          >
                            <td className="py-3.5 px-4 sm:px-5">
                              <span className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold bg-blue-50 text-[#0066b3] border border-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30">
                                {subject.code}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {subject.name}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Assign teacher for ${subject.name}`}
                                value={subject.teacher}
                                onChange={(e) =>
                                  handleReassignTeacher(selectedClass.id, subject.id, e.target.value)
                                }
                                className="w-full max-w-[215px] px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#071020] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30 focus:border-[#0066b3] dark:focus:border-[#38bdf8] cursor-pointer"
                              >
                                <optgroup label="Core Faculty Directory">
                                  {allTeacherNames.core.map((t) => (
                                    <option key={t.name} value={t.name}>
                                      {t.name}
                                    </option>
                                  ))}
                                </optgroup>
                                <optgroup label="Campus Specialists">
                                  {allTeacherNames.extras.map((t) => (
                                    <option key={t.name} value={t.name}>
                                      {t.name}
                                    </option>
                                  ))}
                                </optgroup>
                                {!knownTeacher && (
                                  <option value={subject.teacher}>{subject.teacher}</option>
                                )}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-mono-code font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-500/15 dark:text-[#fec907] dark:border-amber-500/30">
                                {subject.weeklyHours}h
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="text-xs font-mono-code text-slate-600 dark:text-slate-300">
                                {subject.room}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 sm:px-5 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveSubject(selectedClass.id, subject)}
                                aria-label={`Remove ${subject.name}`}
                                title="Remove subject"
                                className="inline-flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Footer Info Strip */}
              <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-[#071020]/80 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
                <span>
                  Inline teacher dropdown changes save immediately to campus registry
                </span>
                <span className="text-[#00a98d] dark:text-emerald-400 font-semibold">
                  {selectedClass.subjects.length} subjects · {selectedClassWeeklyHours} weekly hrs
                </span>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default AdminClassesSubjectsPage;
