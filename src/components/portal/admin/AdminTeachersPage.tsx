import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMIN_TEACHERS,
  type AdminTeacherRecord,
  type TeacherCourseDetail,
} from '../../../data/adminDirectoryData';
import { TeacherProfileModal } from './TeacherProfileModal';

const STORAGE_KEY = 'educators_admin_teachers_v1';
const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

const DEPARTMENT_OPTIONS = [
  'STEM & Computing',
  'Mathematics',
  'Physical Sciences',
  'Languages & Humanities',
  'Islamic & Social Studies',
  'Junior Wing',
] as const;

interface ToastState {
  id: number;
  message: string;
  detail?: string;
}

function loadStoredTeachers(): AdminTeacherRecord[] {
  if (typeof window === 'undefined') return INITIAL_ADMIN_TEACHERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ADMIN_TEACHERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as AdminTeacherRecord[];
    }
    return INITIAL_ADMIN_TEACHERS;
  } catch {
    return INITIAL_ADMIN_TEACHERS;
  }
}

function getNextFacultyId(teachers: AdminTeacherRecord[]): string {
  const maxNum = teachers.reduce((highest, tch) => {
    const match = tch.facultyId.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 130;
    return Number.isNaN(num) ? highest : Math.max(highest, num);
  }, 132);
  return `FAC-AG-${maxNum + 5}`;
}

function suggestTeacherEmail(fullName: string): string {
  const stripped = fullName
    .replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Prof\.)\s*/i, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (stripped.length === 0) return '';
  const handle =
    stripped.length === 1
      ? stripped[0]
      : `${stripped[0]}.${stripped[stripped.length - 1]}`;
  return `${handle}@alghafoor.educators.edu.pk`;
}

function generateFacultyPassword(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix = letters[Math.floor(Math.random() * letters.length)];
  return `Fac@${digits}${suffix}`;
}

function getPrimarySubjectLabel(teacher: AdminTeacherRecord): string {
  const firstCourseTitle = teacher.courses[0]?.title;
  if (!firstCourseTitle) return teacher.designation;
  const cleaned = firstCourseTitle
    .split('—')[0]
    .replace(/\(.*?\)/g, '')
    .trim();
  return cleaned || teacher.designation;
}

function getAssignedSectionsLabel(teacher: AdminTeacherRecord): string {
  const uniqueSections = Array.from(
    new Set(teacher.courses.map((c) => c.grade).filter(Boolean))
  );
  return uniqueSections.length > 0 ? uniqueSections.join(', ') : 'Unassigned';
}

function getTotalWeeklyHours(teacher: AdminTeacherRecord): number {
  return teacher.courses.reduce((sum, c) => sum + c.weeklyHours, 0);
}

function buildStarterCourse(
  code: string,
  title: string,
  grade: string,
  weeklyHours: number
): TeacherCourseDetail {
  return {
    id: `c-${code.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}`,
    code: code.toUpperCase(),
    title,
    grade,
    weeklyHours,
    outline: [
      {
        week: 'Weeks 1–4',
        topic: `Foundational Concepts & Diagnostic Orientation (${code.toUpperCase()})`,
        status: 'Completed',
      },
      {
        week: 'Weeks 5–8',
        topic: 'Core Curriculum Modules, Guided Practice & Quiz I',
        status: 'In Progress',
      },
      {
        week: 'Weeks 9–12',
        topic: 'Applied Problem Solving, Lab / Workshop Portfolio',
        status: 'Upcoming',
      },
      {
        week: 'Weeks 13–16',
        topic: 'Term Revision, Past Papers & Comprehensive Assessment',
        status: 'Upcoming',
      },
    ],
    content: [
      `${title} — Term Syllabus & Lesson Pacing Guide`,
      `Weekly Graded Worksheets & Concept Check Bank (${code.toUpperCase()})`,
      'Al Ghafoor Campus Interactive Classroom Slides & Assessment Rubric',
    ],
  };
}

export const AdminTeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<AdminTeacherRecord[]>(loadStoredTeachers);
  const [selectedTeacher, setSelectedTeacher] = useState<AdminTeacherRecord | null>(null);

  // Onboard Teacher Modal State
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState<string>(DEPARTMENT_OPTIONS[0]);
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseGrade, setCourseGrade] = useState('Grade 10 Emerald');
  const [weeklyHours, setWeeklyHours] = useState('18');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState(() => generateFacultyPassword());
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(teachers));
    } catch {
      // Ignore storage write errors
    }
  }, [teachers]);

  // Keep open modal synced with teacher state updates
  useEffect(() => {
    if (!selectedTeacher) return;
    const latest = teachers.find((t) => t.id === selectedTeacher.id) ?? null;
    setSelectedTeacher(latest);
  }, [teachers, selectedTeacher?.id]);

  // Onboard Modal Escape key + scroll lock
  useEffect(() => {
    if (!isOnboardModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOnboardModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOnboardModalOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleNameChange = (value: string) => {
    setFullName(value);
    if (!emailTouched) {
      setEmail(suggestTeacherEmail(value));
    }
    if (formError) setFormError(null);
  };

  const resetForm = () => {
    setFullName('');
    setDesignation('');
    setDepartment(DEPARTMENT_OPTIONS[0]);
    setCourseCode('');
    setCourseTitle('');
    setCourseGrade('Grade 10 Emerald');
    setWeeklyHours('18');
    setEmail('');
    setEmailTouched(false);
    setPassword(generateFacultyPassword());
    setPhone('');
    setFormError(null);
  };

  const handleOpenOnboardModal = () => {
    resetForm();
    setIsOnboardModalOpen(true);
  };

  const handleCloseOnboardModal = () => {
    setIsOnboardModalOpen(false);
    setFormError(null);
  };

  const handleOnboardSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedDesignation = designation.trim();
    const trimmedDepartment = department.trim();
    const trimmedCode = courseCode.trim().toUpperCase();
    const trimmedTitle = courseTitle.trim();
    const trimmedGrade = courseGrade.trim();
    const parsedHours = parseInt(weeklyHours, 10);
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedPhone = phone.trim() || '0300-7410000';

    if (
      !trimmedName ||
      !trimmedDesignation ||
      !trimmedDepartment ||
      !trimmedCode ||
      !trimmedTitle ||
      !trimmedGrade ||
      !trimmedEmail ||
      !trimmedPassword
    ) {
      setFormError('Please complete all required faculty, course, and credential fields.');
      return;
    }

    if (Number.isNaN(parsedHours) || parsedHours < 1 || parsedHours > 40) {
      setFormError('Weekly hours must be a number between 1 and 40.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid official campus email address.');
      return;
    }

    if (trimmedPassword.length < 6) {
      setFormError('Assigned password must be at least 6 characters long.');
      return;
    }

    if (teachers.some((t) => t.email.toLowerCase() === trimmedEmail)) {
      setFormError(`Email ${trimmedEmail} is already assigned to another faculty member.`);
      return;
    }

    const newTeacher: AdminTeacherRecord = {
      id: `tch-${Date.now()}`,
      facultyId: getNextFacultyId(teachers),
      name: trimmedName,
      designation: trimmedDesignation,
      department: trimmedDepartment,
      email: trimmedEmail,
      password: trimmedPassword,
      phone: trimmedPhone,
      experience: 'New Faculty · Session 2026–2027',
      status: 'Active',
      courses: [buildStarterCourse(trimmedCode, trimmedTitle, trimmedGrade, parsedHours)],
    };

    setTeachers((prev) => [newTeacher, ...prev]);
    resetForm();
    setIsOnboardModalOpen(false);
    setToast({
      id: Date.now(),
      message: `${newTeacher.name} onboarded`,
      detail: `${newTeacher.facultyId} · ${trimmedCode} (${parsedHours} hrs/wk)`,
    });
  };

  const handleToggleStatus = (teacher: AdminTeacherRecord) => {
    const nextStatus: AdminTeacherRecord['status'] =
      teacher.status === 'Active' ? 'On Leave' : 'Active';

    setTeachers((prev) =>
      prev.map((item) =>
        item.id === teacher.id ? { ...item, status: nextStatus } : item
      )
    );
    setToast({
      id: Date.now(),
      message: `${teacher.name} marked as ${nextStatus}`,
      detail: teacher.facultyId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Teachers Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Faculty directory, subject assignments, and weekly teaching workload.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenOnboardModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3c4992] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] focus-visible:ring-offset-2 keep-white dark:focus-visible:ring-offset-[#0b1528]"
        >
          <Plus className="h-4 w-4" />
          <span>Onboard Teacher</span>
        </button>
      </div>

      {/* Clean 3-Column Teacher Card Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {teachers.map((teacher) => {
          const isActive = teacher.status === 'Active';
          const primarySubject = getPrimarySubjectLabel(teacher);
          const assignedSections = getAssignedSectionsLabel(teacher);
          const totalWeeklyHours = getTotalWeeklyHours(teacher);

          return (
            <div
              key={teacher.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-slate-300/90 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700"
            >
              <div>
                {/* Top Row: Faculty ID + Clickable Status Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-slate-400 dark:text-slate-500">
                    {teacher.facultyId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(teacher)}
                    title="Click to toggle status"
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
                    }`}
                  >
                    {teacher.status}
                  </button>
                </div>

                {/* Teacher Name & Indigo Department/Subject Subtitle */}
                <div className="mt-4">
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {teacher.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#4857a8] dark:text-indigo-400">
                    {teacher.department} · {primarySubject}
                  </p>
                </div>

                {/* Clean Metadata Lines */}
                <div className="mt-4 space-y-1.5 text-xs">
                  <p className="text-slate-400 dark:text-slate-500">
                    Assigned Sections:{' '}
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {assignedSections}
                    </span>
                  </p>
                  <p className="text-slate-400 dark:text-slate-500">
                    Weekly Workload:{' '}
                    <span className="font-medium tabular-nums text-slate-600 dark:text-slate-300">
                      {totalWeeklyHours} hrs/wk
                    </span>
                  </p>
                </div>
              </div>

              {/* Clean Bottom Divider Row */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setSelectedTeacher(teacher)}
                  className="text-xs font-semibold text-[#4857a8] transition-colors hover:text-[#354185] focus:outline-none focus-visible:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Manage Schedule &amp; Courses
                </button>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  Verified
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Onboard Teacher Modal */}
      <AnimatePresence>
        {isOnboardModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboard-teacher-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={handleCloseOnboardModal}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300">
                    <UserPlus className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="onboard-teacher-modal-title"
                      className="text-base font-bold text-slate-900 dark:text-slate-50"
                    >
                      Onboard Teacher
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Assign department, course workload, and official faculty credentials.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseOnboardModal}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body / Form */}
              <form
                onSubmit={handleOnboardSubmit}
                className="flex flex-1 flex-col overflow-hidden"
              >
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/25 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => handleNameChange(e.target.value)}
                          placeholder="e.g. Mr. Usman Farooq"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>

                    {/* Designation */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Designation <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="e.g. Chemistry Lecturer"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>

                    {/* Department */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Department <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      >
                        {DEPARTMENT_OPTIONS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Course Code */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Course Code <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value)}
                        placeholder="e.g. CHM-104"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Course Title */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Course Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={courseTitle}
                        onChange={(e) => setCourseTitle(e.target.value)}
                        placeholder="e.g. Organic Chemistry"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Assigned Section */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Assigned Section <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={courseGrade}
                        onChange={(e) => setCourseGrade(e.target.value)}
                        placeholder="e.g. Grade 10 Emerald"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Weekly Hours */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Weekly Hours <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={weeklyHours}
                        onChange={(e) => setWeeklyHours(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Assign Official Email */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Assign Official Email <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailTouched(true);
                          }}
                          placeholder="name@alghafoor.educators.edu.pk"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>

                    {/* Assign Password with Generator */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Assign Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-1.5">
                        <div className="relative flex-1">
                          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Fac@1392"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setPassword(generateFacultyPassword())}
                          title="Generate random password"
                          className="inline-flex h-[42px] shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8] hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Gen
                        </button>
                      </div>
                    </div>

                    {/* Contact Phone */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0300-7412988"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
                  <button
                    type="button"
                    onClick={handleCloseOnboardModal}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#3c4992] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] keep-white"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Onboard Teacher
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-[#0f1c33]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {toast.message}
              </p>
              {toast.detail && (
                <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Teacher Profile Modal */}
      <TeacherProfileModal
        teacher={selectedTeacher}
        onClose={() => setSelectedTeacher(null)}
      />
    </div>
  );
};

export default AdminTeachersPage;
