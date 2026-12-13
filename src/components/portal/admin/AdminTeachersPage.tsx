import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  KeyRound,
  Layers,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMIN_TEACHERS,
  SINGLE_CAMPUS_META,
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

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Prof\.)\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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

  // Toolbar Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');

  // Collapsible Enroll New Teacher Form State
  const [showEnrollPanel, setShowEnrollPanel] = useState(false);
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState<string>(DEPARTMENT_OPTIONS[0]);
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseGrade, setCourseGrade] = useState('Grade 9 Sapphire');
  const [weeklyHours, setWeeklyHours] = useState('6');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState(() => generateFacultyPassword());
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist to localStorage safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(teachers));
    } catch {
      // Ignore storage write errors
    }
  }, [teachers]);

  // Keep selectedTeacher synchronized if status changes while modal could re-open
  useEffect(() => {
    if (!selectedTeacher) return;
    const latest = teachers.find((t) => t.id === selectedTeacher.id) ?? null;
    setSelectedTeacher(latest);
  }, [teachers, selectedTeacher?.id]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, detail?: string) => {
    setToast({ id: Date.now(), message, detail });
  };

  // Unique departments for pills & KPI
  const departments = useMemo(() => {
    const unique = Array.from(new Set(teachers.map((t) => t.department)));
    return unique;
  }, [teachers]);

  // KPI Metrics
  const kpis = useMemo(() => {
    const totalFaculty = teachers.length;
    const activeFaculty = teachers.filter((t) => t.status === 'Active').length;
    const onLeaveFaculty = totalFaculty - activeFaculty;
    const totalCourses = teachers.reduce((sum, t) => sum + t.courses.length, 0);
    const totalWeeklyHours = teachers.reduce(
      (sum, t) => sum + t.courses.reduce((cSum, c) => cSum + c.weeklyHours, 0),
      0
    );

    return {
      totalFaculty,
      activeFaculty,
      onLeaveFaculty,
      totalCourses,
      totalWeeklyHours,
      departmentCount: departments.length,
    };
  }, [teachers, departments]);

  // Filtered Teachers
  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teachers.filter((tch) => {
      if (departmentFilter !== 'All' && tch.department !== departmentFilter) return false;
      if (!q) return true;
      const matchesCourse = tch.courses.some(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.grade.toLowerCase().includes(q)
      );
      return (
        tch.name.toLowerCase().includes(q) ||
        tch.facultyId.toLowerCase().includes(q) ||
        tch.email.toLowerCase().includes(q) ||
        tch.designation.toLowerCase().includes(q) ||
        matchesCourse
      );
    });
  }, [teachers, searchQuery, departmentFilter]);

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
    setCourseGrade('Grade 9 Sapphire');
    setWeeklyHours('6');
    setEmail('');
    setEmailTouched(false);
    setPassword(generateFacultyPassword());
    setPhone('');
    setFormError(null);
  };

  const handleEnrollSubmit = (event: React.FormEvent) => {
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
    const trimmedPhone = phone.trim();

    if (
      !trimmedName ||
      !trimmedDesignation ||
      !trimmedDepartment ||
      !trimmedCode ||
      !trimmedTitle ||
      !trimmedGrade ||
      !trimmedEmail ||
      !trimmedPassword ||
      !trimmedPhone
    ) {
      setFormError('Please fill in all required faculty, course, and credential fields.');
      return;
    }

    if (Number.isNaN(parsedHours) || parsedHours < 1 || parsedHours > 30) {
      setFormError('Weekly hours must be a number between 1 and 30.');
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

    const duplicateEmail = teachers.some((t) => t.email.toLowerCase() === trimmedEmail);
    if (duplicateEmail) {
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
    setShowEnrollPanel(false);
    showToast(
      `${newTeacher.name} added to faculty`,
      `${newTeacher.facultyId} · ${trimmedCode} (${trimmedGrade})`
    );
  };

  const handleToggleStatus = (
    event: React.MouseEvent,
    teacher: AdminTeacherRecord
  ) => {
    event.stopPropagation();
    const nextStatus: AdminTeacherRecord['status'] =
      teacher.status === 'Active' ? 'On Leave' : 'Active';

    setTeachers((prev) =>
      prev.map((item) =>
        item.id === teacher.id ? { ...item, status: nextStatus } : item
      )
    );
    showToast(
      `Status updated for ${teacher.name}`,
      `${teacher.facultyId} marked as ${nextStatus}`
    );
  };

  const hasActiveFilters = searchQuery.trim() !== '' || departmentFilter !== 'All';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0066b3]/25 bg-[#0066b3]/10 px-3 py-1 text-[11px] font-semibold text-[#0066b3] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
            <Building2 className="h-3.5 w-3.5" />
            <span>{SINGLE_CAMPUS_META.campusName}</span>
            <span aria-hidden="true">·</span>
            <span>{SINGLE_CAMPUS_META.session}</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Teachers Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Onboard faculty members, manage active duty status, and audit course outlines &amp; curriculum content.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowEnrollPanel((prev) => !prev);
            setFormError(null);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] focus-visible:ring-offset-2 keep-white dark:bg-[#00a98d] dark:hover:bg-[#00947b] dark:focus-visible:ring-offset-[#0b1528]"
        >
          {showEnrollPanel ? (
            <>
              <X className="h-4 w-4" />
              Close Enrollment Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Enroll New Teacher
            </>
          )}
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Faculty
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.totalFaculty}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Verified Al Ghafoor teaching staff
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Faculty
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.activeFaculty}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {kpis.onLeaveFaculty === 0
              ? '100% on campus duty'
              : `${kpis.onLeaveFaculty} currently on leave`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Assigned Courses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.totalCourses}
          </p>
          <p className="mt-1 text-xs text-[#008972] dark:text-[#2dd4bf]">
            {kpis.totalWeeklyHours} instructional hrs/week
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Academic Departments
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.departmentCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Active subject wings
          </p>
        </div>
      </div>

      {/* Collapsible Enroll New Teacher Panel */}
      <AnimatePresence initial={false}>
        {showEnrollPanel && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleEnrollSubmit}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                    <UserPlus className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                      Enroll New Teacher
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Provision faculty credentials along with an initial assigned course outline and curriculum pack.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono-code text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Next ID: {getNextFacultyId(teachers)}
                </span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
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
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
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
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  >
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Primary Course Code */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Primary Course Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="e.g. CHM-104"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 font-mono-code text-sm uppercase text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Primary Course Title */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Primary Course Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="e.g. Organic & Analytical Chemistry (Grade 10)"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Grade & Weekly Hours */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Grade <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={courseGrade}
                      onChange={(e) => setCourseGrade(e.target.value)}
                      placeholder="Grade 10 Emerald"
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Hrs/Wk <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={weeklyHours}
                      onChange={(e) => setWeeklyHours(e.target.value)}
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-2.5 font-mono-code text-sm text-slate-900 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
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
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono-code text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>

                {/* Assign Password + Generator */}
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
                        className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-2.5 font-mono-code text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPassword(generateFacultyPassword())}
                      title="Generate random secure password"
                      aria-label="Generate random password"
                      className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Gen
                    </button>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-7412988"
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono-code text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowEnrollPanel(false);
                  }}
                  className="rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#00947b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Faculty Member
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Toolbar: Search + Department Filter Pills */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, faculty ID, email, or course..."
              aria-label="Search teachers"
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-800 dark:text-slate-200">{filteredTeachers.length}</strong> of{' '}
            {teachers.length} faculty members
          </span>
        </div>

        {/* Department Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-3 dark:border-slate-800">
          {['All', ...departments].map((dept) => {
            const active = departmentFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#0066b3] text-white keep-white dark:bg-[#00a98d]'
                    : 'border border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Teachers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        {filteredTeachers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
              No matching faculty members
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Try a different name, course code, or reset the selected academic department filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDepartmentFilter('All');
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-5 py-3.5">Teacher</th>
                  <th className="px-4 py-3.5">Faculty ID</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Assigned Courses</th>
                  <th className="px-4 py-3.5">Assigned Email</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {filteredTeachers.map((teacher) => {
                  const totalHrs = teacher.courses.reduce(
                    (sum, c) => sum + c.weeklyHours,
                    0
                  );
                  return (
                    <tr
                      key={teacher.id}
                      onClick={() => setSelectedTeacher(teacher)}
                      className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-900/45"
                    >
                      {/* Teacher Name + Designation */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0e2c62] to-[#0066b3] text-xs font-bold text-white shadow-xs keep-white">
                            {getInitials(teacher.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-[#2dd4bf]">
                              {teacher.name}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {teacher.designation}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Faculty ID */}
                      <td className="px-4 py-3.5 font-mono-code text-xs font-medium text-slate-700 dark:text-slate-300">
                        {teacher.facultyId}
                      </td>

                      {/* Department */}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-lg bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                          {teacher.department}
                        </span>
                      </td>

                      {/* Assigned Courses Count */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#0066b3]/10 px-2 py-0.5 font-mono-code text-xs font-bold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                            {teacher.courses.length}{' '}
                            {teacher.courses.length === 1 ? 'Course' : 'Courses'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            {totalHrs}h/wk
                          </span>
                        </div>
                      </td>

                      {/* Assigned Email */}
                      <td className="px-4 py-3.5">
                        <span className="block max-w-[230px] truncate font-mono-code text-xs text-slate-600 dark:text-slate-300">
                          {teacher.email}
                        </span>
                      </td>

                      {/* Clickable Status Toggle */}
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={(e) => handleToggleStatus(e, teacher)}
                          title="Click to toggle Active / On Leave status"
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                            teacher.status === 'Active'
                              ? 'border-[#00a98d]/25 bg-[#00a98d]/12 text-[#008972] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                              : 'border-amber-500/30 bg-[#fec907]/20 text-amber-800 dark:border-[#fec907]/30 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              teacher.status === 'Active'
                                ? 'bg-[#00a98d]'
                                : 'bg-amber-500 dark:bg-[#fec907]'
                            }`}
                          />
                          {teacher.status}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTeacher(teacher);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          Inspect Courses
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed bottom-5 right-5 z-40 flex max-w-md items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00a98d]/15 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {toast.message}
              </p>
              {toast.detail && (
                <p className="truncate font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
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
