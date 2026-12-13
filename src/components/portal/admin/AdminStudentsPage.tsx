import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  GraduationCap,
  KeyRound,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMIN_STUDENTS,
  SINGLE_CAMPUS_META,
  type AdminStudentRecord,
  type AdminSubjectScore,
} from '../../../data/adminDirectoryData';
import { StudentProfileModal } from './StudentProfileModal';

const STORAGE_KEY = 'educators_admin_students_v1';
const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

const GRADE_OPTIONS = ['Grade 10', 'Grade 9', 'Grade 8', 'Grade 7', 'Grade 6'] as const;
const STATUS_OPTIONS = ['All', 'Active', 'Probation', 'New'] as const;

const DEFAULT_SECTION_BY_GRADE: Record<string, string> = {
  'Grade 10': 'Emerald',
  'Grade 9': 'Sapphire',
  'Grade 8': 'Pearl',
  'Grade 7': 'Topaz',
  'Grade 6': 'Ruby',
};

interface ToastState {
  id: number;
  message: string;
  detail?: string;
  undoStudent?: AdminStudentRecord;
}

function loadStoredStudents(): AdminStudentRecord[] {
  if (typeof window === 'undefined') return INITIAL_ADMIN_STUDENTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ADMIN_STUDENTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as AdminStudentRecord[];
    }
    return INITIAL_ADMIN_STUDENTS;
  } catch {
    return INITIAL_ADMIN_STUDENTS;
  }
}

function getNextRollNo(students: AdminStudentRecord[]): string {
  const maxNum = students.reduce((highest, stu) => {
    const match = stu.rollNo.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 840;
    return Number.isNaN(num) ? highest : Math.max(highest, num);
  }, 889);
  const next = maxNum + 3;
  return `EDU-26-${String(next).padStart(4, '0')}`;
}

function suggestStudentEmail(fullName: string): string {
  const cleaned = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return '';
  const handle =
    cleaned.length === 1
      ? cleaned[0]
      : `${cleaned[0]}.${cleaned[cleaned.length - 1]}`;
  return `${handle}@alghafoor.educators.edu.pk`;
}

function generateStudentPassword(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix = letters[Math.floor(Math.random() * letters.length)];
  return `Edu@${digits}${suffix}`;
}

function getGradeLetter(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 65) return 'C+';
  return 'C';
}

function buildStarterSubjects(grade: string): AdminSubjectScore[] {
  const gradeDigits = grade.replace(/\D/g, '') || '08';
  const prefix = gradeDigits.length === 1 ? `0${gradeDigits}` : gradeDigits;
  const isSenior = grade === 'Grade 10' || grade === 'Grade 9';

  const definitions = isSenior
    ? [
        { subject: 'Computer Science', code: `CS-${prefix}1`, score: 88, remarks: 'Strong admission diagnostic in logic & computing.' },
        { subject: 'Mathematics', code: `MTH-${prefix}2`, score: 84, remarks: 'Solid analytical foundation in placement assessment.' },
        { subject: 'English Language', code: `ENG-${prefix}5`, score: 86, remarks: 'Confident written expression and comprehension.' },
        { subject: 'Physics', code: `PHY-${prefix}3`, score: 80, remarks: 'Good conceptual grasp; lab orientation scheduled.' },
        { subject: 'Chemistry', code: `CHM-${prefix}4`, score: 77, remarks: 'Baseline diagnostic completed; equation drills planned.' },
        { subject: 'Urdu & Islamiat', code: `URD-${prefix}6`, score: 85, remarks: 'Consistent written fluency.' },
      ]
    : [
        { subject: 'Computer Science', code: `CS-${prefix}1`, score: 89, remarks: 'Quick adaptability in campus digital lab.' },
        { subject: 'Mathematics', code: `MTH-${prefix}2`, score: 83, remarks: 'Accurate mental math & problem-solving approach.' },
        { subject: 'General Science', code: `SCI-${prefix}3`, score: 85, remarks: 'Curious participation in practical demonstrations.' },
        { subject: 'English Language', code: `ENG-${prefix}5`, score: 81, remarks: 'Good reading comprehension; essay drills underway.' },
        { subject: 'Social Studies', code: `SST-${prefix}4`, score: 78, remarks: 'Baseline orientation module completed.' },
        { subject: 'Urdu & Islamiat', code: `URD-${prefix}6`, score: 86, remarks: 'Neat written presentation.' },
      ];

  return definitions.map((item) => ({
    ...item,
    maxScore: 100,
    grade: getGradeLetter(item.score),
  }));
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getScoreBadgeClasses(pct: number): string {
  if (pct >= 90) {
    return 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]';
  }
  if (pct >= 80) {
    return 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';
  }
  if (pct >= 70) {
    return 'bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300';
}

function getStatusBadgeClasses(status: AdminStudentRecord['status']): string {
  if (status === 'Active') {
    return 'border-[#00a98d]/25 bg-[#00a98d]/12 text-[#008972] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]';
  }
  if (status === 'Probation') {
    return 'border-rose-500/25 bg-rose-500/12 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/20 dark:text-rose-300';
  }
  return 'border-[#0066b3]/25 bg-[#0066b3]/12 text-[#0066b3] dark:border-[#0066b3]/30 dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';
}

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<AdminStudentRecord[]>(loadStoredStudents);
  const [selectedStudent, setSelectedStudent] = useState<AdminStudentRecord | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_OPTIONS)[number]>('All');

  // Enrollment Panel State
  const [showEnrollPanel, setShowEnrollPanel] = useState(false);
  const [fullName, setFullName] = useState('');
  const [grade, setGrade] = useState<string>('Grade 10');
  const [section, setSection] = useState('Emerald');
  const [sectionTouched, setSectionTouched] = useState(false);
  const [rollNo, setRollNo] = useState(() => getNextRollNo(loadStoredStudents()));
  const [rollNoTouched, setRollNoTouched] = useState(false);
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState(() => generateStudentPassword());
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist to localStorage safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore quota / storage errors silently
    }
  }, [students]);

  // Keep auto-suggested rollNo synced if user hasn't manually edited it
  useEffect(() => {
    if (!rollNoTouched) {
      setRollNo(getNextRollNo(students));
    }
  }, [students, rollNoTouched]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, detail?: string, undoStudent?: AdminStudentRecord) => {
    setToast({ id: Date.now(), message, detail, undoStudent });
  };

  // KPI Metrics
  const kpis = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === 'Active').length;
    const newCount = students.filter((s) => s.status === 'New').length;
    const probationCount = students.filter((s) => s.status === 'Probation').length;
    const avgAcademic =
      total > 0 ? students.reduce((sum, s) => sum + s.overallPct, 0) / total : 0;
    const avgAttendance =
      total > 0 ? students.reduce((sum, s) => sum + s.attendanceRate, 0) / total : 0;

    return {
      total,
      active,
      newCount,
      probationCount,
      avgAcademic,
      avgAttendance,
    };
  }, [students]);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((stu) => {
      if (gradeFilter !== 'All' && stu.grade !== gradeFilter) return false;
      if (statusFilter !== 'All' && stu.status !== statusFilter) return false;
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.rollNo.toLowerCase().includes(q) ||
        stu.email.toLowerCase().includes(q) ||
        stu.guardianName.toLowerCase().includes(q)
      );
    });
  }, [students, searchQuery, gradeFilter, statusFilter]);

  const handleNameChange = (value: string) => {
    setFullName(value);
    if (!emailTouched) {
      setEmail(suggestStudentEmail(value));
    }
    if (formError) setFormError(null);
  };

  const handleGradeChange = (value: string) => {
    setGrade(value);
    if (!sectionTouched) {
      setSection(DEFAULT_SECTION_BY_GRADE[value] ?? 'Emerald');
    }
  };

  const resetForm = (nextList: AdminStudentRecord[]) => {
    setFullName('');
    setGrade('Grade 10');
    setSection('Emerald');
    setSectionTouched(false);
    setRollNo(getNextRollNo(nextList));
    setRollNoTouched(false);
    setEmail('');
    setEmailTouched(false);
    setPassword(generateStudentPassword());
    setGuardianName('');
    setGuardianPhone('');
    setFormError(null);
  };

  const handleEnrollSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedSection = section.trim();
    const trimmedRoll = rollNo.trim().toUpperCase();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedGuardian = guardianName.trim();
    const trimmedPhone = guardianPhone.trim();

    if (
      !trimmedName ||
      !trimmedSection ||
      !trimmedRoll ||
      !trimmedEmail ||
      !trimmedPassword ||
      !trimmedGuardian ||
      !trimmedPhone
    ) {
      setFormError('Please fill in all required student, credential, and guardian fields.');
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

    const duplicateRoll = students.some(
      (s) => s.rollNo.toLowerCase() === trimmedRoll.toLowerCase()
    );
    if (duplicateRoll) {
      setFormError(`Roll number ${trimmedRoll} is already assigned to another student.`);
      return;
    }

    const duplicateEmail = students.some((s) => s.email.toLowerCase() === trimmedEmail);
    if (duplicateEmail) {
      setFormError(`Email ${trimmedEmail} is already assigned to another student.`);
      return;
    }

    const starterSubjects = buildStarterSubjects(grade);
    const computedOverall =
      Math.round(
        (starterSubjects.reduce((sum, subj) => sum + subj.score, 0) /
          starterSubjects.length) *
          10
      ) / 10;

    const newStudent: AdminStudentRecord = {
      id: `stu-${Date.now()}`,
      rollNo: trimmedRoll,
      name: trimmedName,
      grade,
      section: trimmedSection,
      email: trimmedEmail,
      password: trimmedPassword,
      guardianName: trimmedGuardian,
      guardianPhone: trimmedPhone,
      attendanceRate: 100.0,
      overallPct: computedOverall,
      status: 'New',
      subjects: starterSubjects,
    };

    const nextStudents = [newStudent, ...students];
    setStudents(nextStudents);
    resetForm(nextStudents);
    setShowEnrollPanel(false);
    showToast(
      `${newStudent.name} enrolled successfully`,
      `${newStudent.rollNo} · ${newStudent.email}`
    );
  };

  const handleRemoveStudent = (
    event: React.MouseEvent,
    studentToRemove: AdminStudentRecord
  ) => {
    event.stopPropagation();
    setStudents((prev) => prev.filter((s) => s.id !== studentToRemove.id));
    if (selectedStudent?.id === studentToRemove.id) {
      setSelectedStudent(null);
    }
    showToast(
      `Removed ${studentToRemove.name}`,
      `${studentToRemove.rollNo} removed from campus directory`,
      studentToRemove
    );
  };

  const handleUndoRemove = (studentToRestore: AdminStudentRecord) => {
    setStudents((prev) => {
      if (prev.some((s) => s.id === studentToRestore.id)) return prev;
      return [studentToRestore, ...prev];
    });
    setToast(null);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || gradeFilter !== 'All' || statusFilter !== 'All';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00a98d]/25 bg-[#00a98d]/10 px-3 py-1 text-[11px] font-semibold text-[#008972] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
            <Building2 className="h-3.5 w-3.5" />
            <span>{SINGLE_CAMPUS_META.campusName}</span>
            <span aria-hidden="true">·</span>
            <span>{SINGLE_CAMPUS_META.session}</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Students Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enroll students, assign campus portal credentials, and inspect subject-level academic records.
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
              Enroll New Student
            </>
          )}
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Enrolled
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Grades 6–10 · Al Ghafoor Campus
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Students
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.active}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {kpis.newCount} New · {kpis.probationCount} Probation
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Average Academic %
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.avgAcademic.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-[#008972] dark:text-[#2dd4bf]">
            Campus overall subject average
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Average Attendance %
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {kpis.avgAttendance.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Term-to-date verified attendance
          </p>
        </div>
      </div>

      {/* Collapsible Enroll New Student Panel */}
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
                      Enroll New Student
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Creates student record, official campus credentials, and baseline subject profile.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono-code text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {SINGLE_CAMPUS_META.campusCode}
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
                      placeholder="e.g. Abdullah Naveed"
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>

                {/* Grade */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Grade <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => handleGradeChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Section */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Section <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => {
                      setSection(e.target.value);
                      setSectionTouched(true);
                    }}
                    placeholder="e.g. Emerald"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Roll No. */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Roll No. <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => {
                      setRollNo(e.target.value);
                      setRollNoTouched(true);
                    }}
                    placeholder="EDU-26-0892"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 font-mono-code text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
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
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono-code text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>

                {/* Assign Password with One-Click Generator */}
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
                        placeholder="Edu@8912"
                        className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-2.5 font-mono-code text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPassword(generateStudentPassword())}
                      title="Generate random secure password"
                      aria-label="Generate random password"
                      className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Gen
                    </button>
                  </div>
                </div>

                {/* Guardian Name */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Guardian Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="e.g. Mr. Naveed Iqbal"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Guardian Phone */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Guardian Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      placeholder="e.g. 0300-8664210"
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono-code text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    resetForm(students);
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
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Toolbar: Search, Grade Filter Pills & Status Filter */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, roll no., or email..."
              aria-label="Search students"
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

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Status:
            </span>
            {STATUS_OPTIONS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white keep-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...GRADE_OPTIONS] as const).map((g) => {
              const active = gradeFilter === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0066b3] text-white keep-white dark:bg-[#00a98d]'
                      : 'border border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-800 dark:text-slate-200">{filteredStudents.length}</strong> of{' '}
            {students.length} students
          </span>
        </div>
      </div>

      {/* Responsive Students Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        {filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
              No matching students found
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Adjust your search terms or clear active grade and status filters to view all enrolled students.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setGradeFilter('All');
                  setStatusFilter('All');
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
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Roll No.</th>
                  <th className="px-4 py-3.5">Grade &amp; Section</th>
                  <th className="px-4 py-3.5">Assigned Email</th>
                  <th className="px-4 py-3.5">Overall %</th>
                  <th className="px-4 py-3.5">Attendance</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-900/45"
                  >
                    {/* Student Name + Guardian */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066b3] to-[#00a98d] text-xs font-bold text-white shadow-xs keep-white">
                          {getInitials(student.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-[#2dd4bf]">
                            {student.name}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {student.guardianName}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Roll No */}
                    <td className="px-4 py-3.5 font-mono-code text-xs font-medium text-slate-700 dark:text-slate-300">
                      {student.rollNo}
                    </td>

                    {/* Grade & Section */}
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {student.grade}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {student.section}
                      </p>
                    </td>

                    {/* Assigned Email */}
                    <td className="px-4 py-3.5">
                      <span className="block max-w-[230px] truncate font-mono-code text-xs text-slate-600 dark:text-slate-300">
                        {student.email}
                      </span>
                    </td>

                    {/* Overall % */}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-lg px-2.5 py-1 font-mono-code text-xs font-bold ${getScoreBadgeClasses(
                          student.overallPct
                        )}`}
                      >
                        {student.overallPct.toFixed(1)}%
                      </span>
                    </td>

                    {/* Attendance % */}
                    <td className="px-4 py-3.5">
                      <span className="font-mono-code text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {student.attendanceRate.toFixed(1)}%
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudent(student);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleRemoveStudent(e, student)}
                          title={`Remove ${student.name}`}
                          aria-label={`Remove ${student.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
            {toast.undoStudent && (
              <button
                type="button"
                onClick={() => handleUndoRemove(toast.undoStudent!)}
                className="rounded-lg bg-[#0066b3]/10 px-2.5 py-1 text-xs font-semibold text-[#0066b3] transition-colors hover:bg-[#0066b3]/20 dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]"
              >
                Undo
              </button>
            )}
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

      {/* Student Profile Modal */}
      <StudentProfileModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
};

export default AdminStudentsPage;
