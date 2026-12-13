import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMIN_STUDENTS,
  type AdminStudentRecord,
  type AdminSubjectScore,
} from '../../../data/adminDirectoryData';
import { StudentProfileModal } from './StudentProfileModal';

const STORAGE_KEY = 'educators_admin_students_v1';
const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

const CLASS_FILTER_OPTIONS = [
  'All Classes',
  'Grade 10',
  'Grade 9',
  'Grade 8',
  'Grade 7',
] as const;

const STATUS_FILTER_OPTIONS = [
  'All Statuses',
  'Active',
  'Fee Due',
  'Probation',
  'New',
] as const;

const ENROLL_GRADE_OPTIONS = ['Grade 10', 'Grade 9', 'Grade 8', 'Grade 7'] as const;

const DEFAULT_SECTION_BY_GRADE: Record<string, string> = {
  'Grade 10': 'Emerald',
  'Grade 9': 'Sapphire',
  'Grade 8': 'Pearl',
  'Grade 7': 'Topaz',
};

interface ToastState {
  id: number;
  message: string;
  detail?: string;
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

function getNextAdmissionId(students: AdminStudentRecord[]): string {
  const maxNum = students.reduce((highest, stu) => {
    const match = stu.rollNo.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 840;
    return Number.isNaN(num) ? highest : Math.max(highest, num);
  }, 889);
  return `EDU-26-${String(maxNum + 3).padStart(4, '0')}`;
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

function getStatusPillClasses(status: string): string {
  if (status === 'Active') {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  }
  if (status === 'Fee Due' || status === 'Probation') {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  }
  return 'bg-indigo-50 text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300';
}

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<AdminStudentRecord[]>(loadStoredStudents);
  const [selectedStudent, setSelectedStudent] = useState<AdminStudentRecord | null>(null);

  // Filter dropdowns
  const [classFilter, setClassFilter] = useState<string>('All Classes');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');

  // Add New Student Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [grade, setGrade] = useState<string>('Grade 10');
  const [section, setSection] = useState('Emerald');
  const [sectionTouched, setSectionTouched] = useState(false);
  const [admissionId, setAdmissionId] = useState(() =>
    getNextAdmissionId(loadStoredStudents())
  );
  const [admissionIdTouched, setAdmissionIdTouched] = useState(false);
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState(() => generateStudentPassword());
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Toast Notification State
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors
    }
  }, [students]);

  // Keep auto-suggested Admission ID fresh
  useEffect(() => {
    if (!admissionIdTouched) {
      setAdmissionId(getNextAdmissionId(students));
    }
  }, [students, admissionIdTouched]);

  // Modal Escape key + body scroll lock
  useEffect(() => {
    if (!isAddModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAddModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAddModalOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredStudents = useMemo(() => {
    return students.filter((stu) => {
      if (classFilter !== 'All Classes' && stu.grade !== classFilter) {
        return false;
      }
      if (statusFilter !== 'All Statuses') {
        if (statusFilter === 'Fee Due') {
          return (stu.status as string) === 'Fee Due';
        }
        if (stu.status !== statusFilter) {
          return false;
        }
      }
      return true;
    });
  }, [students, classFilter, statusFilter]);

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
    setAdmissionId(getNextAdmissionId(nextList));
    setAdmissionIdTouched(false);
    setEmail('');
    setEmailTouched(false);
    setPassword(generateStudentPassword());
    setGuardianName('');
    setGuardianPhone('');
    setFormError(null);
  };

  const handleOpenAddModal = () => {
    resetForm(students);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setFormError(null);
  };

  const handleEnrollSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedSection = section.trim();
    const trimmedId = admissionId.trim().toUpperCase();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedGuardian = guardianName.trim();
    const trimmedPhone = guardianPhone.trim();

    if (
      !trimmedName ||
      !trimmedSection ||
      !trimmedId ||
      !trimmedEmail ||
      !trimmedPassword ||
      !trimmedGuardian ||
      !trimmedPhone
    ) {
      setFormError('Please complete all required student, credential, and guardian fields.');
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

    if (students.some((s) => s.rollNo.toLowerCase() === trimmedId.toLowerCase())) {
      setFormError(`Admission ID ${trimmedId} is already assigned to another student.`);
      return;
    }

    if (students.some((s) => s.email.toLowerCase() === trimmedEmail)) {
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
      rollNo: trimmedId,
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
    setIsAddModalOpen(false);
    setToast({
      id: Date.now(),
      message: `${newStudent.name} enrolled`,
      detail: `${newStudent.rollNo} · ${newStudent.email}`,
    });
  };

  const hasActiveFilters =
    classFilter !== 'All Classes' || statusFilter !== 'All Statuses';

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Students Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage student admissions, enrollment records, and guardian profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3c4992] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] focus-visible:ring-offset-2 keep-white dark:focus-visible:ring-offset-[#0b1528]"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Student</span>
        </button>
      </div>

      {/* Clean Filter Bar Card */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex flex-wrap items-center gap-3">
          {/* All Classes Dropdown */}
          <div className="relative">
            <select
              aria-label="Filter by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-600"
            >
              {CLASS_FILTER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {/* All Statuses Dropdown */}
          <div className="relative">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-[#4857a8] focus:ring-2 focus:ring-[#4857a8]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-600"
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setClassFilter('All Classes');
                setStatusFilter('All Statuses');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Showing {filteredStudents.length}{' '}
          {filteredStudents.length === 1 ? 'record' : 'records'}
        </p>
      </div>

      {/* Clean Minimal Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#0b1528]">
        {filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              No student records found
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Adjust your class or status filters to view matching admissions.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setClassFilter('All Classes');
                  setStatusFilter('All Statuses');
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8] hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50">
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Admission ID
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Student Name
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Class / Section
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Guardian &amp; Contact
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Attendance
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                      {student.rollNo}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {student.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300">
                        {student.grade} · {student.section}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      <span>{student.guardianName}</span>{' '}
                      <span className="text-slate-400 dark:text-slate-500">
                        ({student.guardianPhone})
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium tabular-nums text-slate-800 dark:text-slate-200">
                      {student.attendanceRate.toFixed(1)}%
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusPillClasses(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudent(student);
                        }}
                        className="text-xs font-semibold text-[#4857a8] transition-colors hover:text-[#354185] focus:outline-none focus-visible:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add New Student Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-student-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={handleCloseAddModal}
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
                      id="add-student-modal-title"
                      className="text-base font-bold text-slate-900 dark:text-slate-50"
                    >
                      Add New Student
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Enroll a student and provision their campus portal credentials.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseAddModal}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body / Form */}
              <form
                onSubmit={handleEnrollSubmit}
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
                          placeholder="e.g. Abdullah Naveed"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>

                    {/* Class / Grade */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Class <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => handleGradeChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      >
                        {ENROLL_GRADE_OPTIONS.map((g) => (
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
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Admission ID */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Admission ID <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={admissionId}
                        onChange={(e) => {
                          setAdmissionId(e.target.value);
                          setAdmissionIdTouched(true);
                        }}
                        placeholder="EDU-26-0892"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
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
                            placeholder="Edu@8912"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setPassword(generateStudentPassword())}
                          title="Generate random password"
                          className="inline-flex h-[42px] shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4857a8] hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Gen
                        </button>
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
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                        />
                      </div>
                    </div>

                    {/* Guardian Name */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Guardian Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="e.g. Mr. Naveed Iqbal"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                      />
                    </div>

                    {/* Guardian Contact */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Guardian Contact <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={guardianPhone}
                          onChange={(e) => setGuardianPhone(e.target.value)}
                          placeholder="e.g. 0300-8664210"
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
                    onClick={handleCloseAddModal}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#3c4992] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4857a8] keep-white"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Enroll Student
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

      {/* Student Profile Modal */}
      <StudentProfileModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
};

export default AdminStudentsPage;
