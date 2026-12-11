import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  GraduationCap,
  KeyRound,
  MapPin,
  Megaphone,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Snowflake,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMIN_STUDENTS,
  INITIAL_ADMIN_TEACHERS,
  INITIAL_CAMPUS_TIMINGS,
  SINGLE_CAMPUS_META,
  type AdminStudentRecord,
  type AdminSubjectScore,
  type AdminTeacherRecord,
  type CampusTimingsConfig,
} from '../../../data/adminDirectoryData';
import type { PortalTab } from '../../../types/portal';
import { StudentProfileModal } from '../admin/StudentProfileModal';
import { TeacherProfileModal } from '../admin/TeacherProfileModal';

export interface AdminDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

type NoticeTarget = 'All' | 'Students' | 'Teachers' | 'Parents';
type NoticePriority = 'High' | 'Normal';

interface AdminNoticeItem {
  id: string;
  target: NoticeTarget;
  priority: NoticePriority;
  title: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  students: 'educators_admin_students_v1',
  teachers: 'educators_admin_teachers_v1',
  timings: 'educators_admin_timings_v1',
  notices: 'educators_admin_notices_v1',
} as const;

const GRADE_OPTIONS = ['Grade 10', 'Grade 9', 'Grade 8', 'Grade 7', 'Grade 6'] as const;

const DEFAULT_SECTION_BY_GRADE: Record<string, string> = {
  'Grade 10': 'Emerald',
  'Grade 9': 'Sapphire',
  'Grade 8': 'Pearl',
  'Grade 7': 'Topaz',
  'Grade 6': 'Ruby',
};

const DEPARTMENT_OPTIONS = [
  'STEM & Computing',
  'Mathematics',
  'Physical Sciences',
  'Languages & Humanities',
  'Social Sciences',
  'Islamiat & Urdu',
] as const;

const NOTICE_TARGETS: NoticeTarget[] = ['All', 'Students', 'Teachers', 'Parents'];

const INITIAL_NOTICES: AdminNoticeItem[] = [
  {
    id: 'ntc-1',
    target: 'Parents',
    priority: 'High',
    title: 'Winter Term Parent-Teacher Meeting (PTM)',
    message:
      'All parents at Al Ghafoor Campus are invited on Saturday, 19 Dec (09:00 AM – 01:30 PM) for mid-term progress review and BISE readiness briefing.',
    createdAt: 'Today · 09:30 AM',
  },
  {
    id: 'ntc-2',
    target: 'Teachers',
    priority: 'Normal',
    title: 'Pre-Board Question Bank Moderation',
    message:
      'Grade 9 and Grade 10 faculty leads are requested to submit vetted assessment papers to the Academic Office by Thursday 01:00 PM.',
    createdAt: 'Yesterday · 02:15 PM',
  },
  {
    id: 'ntc-3',
    target: 'Students',
    priority: 'Normal',
    title: 'Winter Uniform & Assembly Punctuality',
    message:
      'Complete navy blazer and maroon tie are mandatory during winter schedule. Campus gates open 20 minutes prior to morning assembly.',
    createdAt: '09 Dec 2026',
  },
];

const CARD_BASE =
  'rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:shadow-none transition-colors';

const INPUT_BASE =
  'w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/90 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528] dark:focus:ring-[#00a98d]/20';

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

function suggestCampusEmail(fullName: string): string {
  const cleaned = fullName
    .toLowerCase()
    .replace(/^(mr|ms|mrs|dr|prof)\.?\s+/i, '')
    .replace(/[^a-z\s]/g, '')
    .trim();
  if (!cleaned) return '';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const local = parts.length === 1 ? parts[0] : `${parts[0]}.${parts[parts.length - 1]}`;
  return `${local}@alghafoor.educators.edu.pk`;
}

function generateSecurePassword(prefix: 'Edu' | 'Fac'): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const symbols = ['@', '#', '$', '!'];
  const sym = symbols[Math.floor(Math.random() * symbols.length)];
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const tail = chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}${sym}${digits}${tail}`;
}

function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

function subtractMinutes(time24: string, mins: number): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const total = Number(hStr) * 60 + Number(mStr) - mins;
  const normalized = ((total % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return formatTime12h(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
}

function buildStarterSubjects(grade: string): AdminSubjectScore[] {
  const gradeNum = grade.replace(/\D/g, '').padStart(2, '0') || '09';
  const isSenior = grade === 'Grade 10' || grade === 'Grade 9';
  if (isSenior) {
    return [
      { subject: 'Computer Science', code: `CS-${gradeNum}1`, score: 86, maxScore: 100, grade: 'A', remarks: 'Strong entry diagnostic performance.' },
      { subject: 'Mathematics', code: `MTH-${gradeNum}2`, score: 84, maxScore: 100, grade: 'A', remarks: 'Solid foundational concepts.' },
      { subject: 'Physics', code: `PHY-${gradeNum}3`, score: 80, maxScore: 100, grade: 'A', remarks: 'Baseline diagnostic recorded.' },
      { subject: 'Chemistry', code: `CHM-${gradeNum}4`, score: 78, maxScore: 100, grade: 'B+', remarks: 'Orientation lab scheduled.' },
      { subject: 'English Language', code: `ENG-${gradeNum}5`, score: 85, maxScore: 100, grade: 'A', remarks: 'Confident reading & writing skills.' },
      { subject: 'Urdu & Islamiat', code: `URD-${gradeNum}6`, score: 82, maxScore: 100, grade: 'A', remarks: 'Consistent classroom engagement.' },
    ];
  }
  return [
    { subject: 'Computer Science', code: `CS-${gradeNum}1`, score: 88, maxScore: 100, grade: 'A', remarks: 'Quick adaptation in STEM lab.' },
    { subject: 'Mathematics', code: `MTH-${gradeNum}2`, score: 84, maxScore: 100, grade: 'A', remarks: 'Strong numerical diagnostic.' },
    { subject: 'General Science', code: `SCI-${gradeNum}3`, score: 82, maxScore: 100, grade: 'A', remarks: 'Curious and methodical.' },
    { subject: 'English Language', code: `ENG-${gradeNum}5`, score: 85, maxScore: 100, grade: 'A', remarks: 'Good comprehension & vocabulary.' },
    { subject: 'Social Studies', code: `SST-${gradeNum}4`, score: 79, maxScore: 100, grade: 'B+', remarks: 'Active participation.' },
    { subject: 'Urdu & Islamiat', code: `URD-${gradeNum}6`, score: 83, maxScore: 100, grade: 'A', remarks: 'Well-organized written work.' },
  ];
}

function getNextRollNo(students: AdminStudentRecord[]): string {
  const maxNum = students.reduce((acc, s) => {
    const match = s.rollNo.match(/(\d+)$/);
    const num = match ? Number(match[1]) : 889;
    return Math.max(acc, num);
  }, 890);
  return `EDU-26-${String(maxNum + 1).padStart(4, '0')}`;
}

function getNextFacultyId(teachers: AdminTeacherRecord[]): string {
  const maxNum = teachers.reduce((acc, t) => {
    const match = t.facultyId.match(/(\d+)$/);
    const num = match ? Number(match[1]) : 132;
    return Math.max(acc, num);
  }, 135);
  return `FAC-AG-${maxNum + 1}`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  // Persisted directories & operational state
  const [students, setStudents] = useState<AdminStudentRecord[]>(() =>
    readStorage<AdminStudentRecord[]>(STORAGE_KEYS.students, INITIAL_ADMIN_STUDENTS)
  );
  const [teachers, setTeachers] = useState<AdminTeacherRecord[]>(() =>
    readStorage<AdminTeacherRecord[]>(STORAGE_KEYS.teachers, INITIAL_ADMIN_TEACHERS)
  );
  const [savedTimings, setSavedTimings] = useState<CampusTimingsConfig>(() =>
    readStorage<CampusTimingsConfig>(STORAGE_KEYS.timings, INITIAL_CAMPUS_TIMINGS)
  );
  const [draftTimings, setDraftTimings] = useState<CampusTimingsConfig>(() =>
    readStorage<CampusTimingsConfig>(STORAGE_KEYS.timings, INITIAL_CAMPUS_TIMINGS)
  );
  const [notices, setNotices] = useState<AdminNoticeItem[]>(() =>
    readStorage<AdminNoticeItem[]>(STORAGE_KEYS.notices, INITIAL_NOTICES)
  );

  // Selected profile modals
  const [selectedStudent, setSelectedStudent] = useState<AdminStudentRecord | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<AdminTeacherRecord | null>(null);

  // Toast feedback banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Persist updates to localStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.students, students);
  }, [students]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.teachers, teachers);
  }, [teachers]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notices, notices);
  }, [notices]);

  // Refs for smooth scroll shortcuts
  const studentSectionRef = useRef<HTMLElement | null>(null);
  const teacherSectionRef = useRef<HTMLElement | null>(null);

  // --- Student Table Filters & Enrollment Form State ---
  const [studentSearch, setStudentSearch] = useState('');
  const [studentGradeFilter, setStudentGradeFilter] = useState<string>('All');
  const [showEnrollStudent, setShowEnrollStudent] = useState(false);

  const [stuName, setStuName] = useState('');
  const [stuGrade, setStuGrade] = useState<string>('Grade 9');
  const [stuSection, setStuSection] = useState('Sapphire');
  const [stuRollNo, setStuRollNo] = useState(() => getNextRollNo(students));
  const [stuEmail, setStuEmail] = useState('');
  const [stuEmailTouched, setStuEmailTouched] = useState(false);
  const [stuPassword, setStuPassword] = useState(() => generateSecurePassword('Edu'));
  const [stuGuardianName, setStuGuardianName] = useState('');
  const [stuGuardianPhone, setStuGuardianPhone] = useState('');
  const [stuFormError, setStuFormError] = useState<string | null>(null);

  // --- Teacher Table Filter & Enrollment Form State ---
  const [teacherSearch, setTeacherSearch] = useState('');
  const [showEnrollTeacher, setShowEnrollTeacher] = useState(false);

  const [tchName, setTchName] = useState('');
  const [tchDesignation, setTchDesignation] = useState('');
  const [tchDepartment, setTchDepartment] = useState<string>(DEPARTMENT_OPTIONS[0]);
  const [tchCourseTitle, setTchCourseTitle] = useState('');
  const [tchCourseCode, setTchCourseCode] = useState('');
  const [tchEmail, setTchEmail] = useState('');
  const [tchEmailTouched, setTchEmailTouched] = useState(false);
  const [tchPassword, setTchPassword] = useState(() => generateSecurePassword('Fac'));
  const [tchFormError, setTchFormError] = useState<string | null>(null);

  // --- Notices Form State ---
  const [noticeTarget, setNoticeTarget] = useState<NoticeTarget>('All');
  const [noticePriority, setNoticePriority] = useState<NoticePriority>('Normal');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeError, setNoticeError] = useState<string | null>(null);

  // --- Timings Saved Inline Feedback ---
  const [timingsSavedBadge, setTimingsSavedBadge] = useState(false);

  // Filtered students
  const filteredStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase();
    return students.filter((student) => {
      const matchesGrade = studentGradeFilter === 'All' || student.grade === studentGradeFilter;
      if (!matchesGrade) return false;
      if (!query) return true;
      return (
        student.name.toLowerCase().includes(query) ||
        student.rollNo.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.guardianName.toLowerCase().includes(query) ||
        student.section.toLowerCase().includes(query)
      );
    });
  }, [students, studentSearch, studentGradeFilter]);

  // Filtered teachers
  const filteredTeachers = useMemo(() => {
    const query = teacherSearch.trim().toLowerCase();
    if (!query) return teachers;
    return teachers.filter(
      (teacher) =>
        teacher.name.toLowerCase().includes(query) ||
        teacher.facultyId.toLowerCase().includes(query) ||
        teacher.department.toLowerCase().includes(query) ||
        teacher.designation.toLowerCase().includes(query) ||
        teacher.email.toLowerCase().includes(query) ||
        teacher.courses.some(
          (c) =>
            c.title.toLowerCase().includes(query) || c.code.toLowerCase().includes(query)
        )
    );
  }, [teachers, teacherSearch]);

  // Derived KPI metrics
  const kpiSummary = useMemo(() => {
    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const newStudents = students.filter((s) => s.status === 'New').length;
    const totalCourses = teachers.reduce((sum, t) => sum + t.courses.length, 0);
    const activeTeachers = teachers.filter((t) => t.status === 'Active').length;

    return {
      activeStudents,
      newStudents,
      totalCourses,
      activeTeachers,
    };
  }, [students, teachers]);

  // Shortcut helpers
  const handleShortcutEnrollStudent = () => {
    setShowEnrollStudent(true);
    setStuRollNo(getNextRollNo(students));
    window.setTimeout(() => {
      studentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleShortcutEnrollTeacher = () => {
    setShowEnrollTeacher(true);
    window.setTimeout(() => {
      teacherSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Enroll Student handlers
  const handleStuNameChange = (value: string) => {
    setStuName(value);
    if (!stuEmailTouched) {
      setStuEmail(suggestCampusEmail(value));
    }
    if (stuFormError) setStuFormError(null);
  };

  const handleStuGradeChange = (value: string) => {
    setStuGrade(value);
    setStuSection(DEFAULT_SECTION_BY_GRADE[value] ?? 'Emerald');
  };

  const handleEnrollStudentSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = stuName.trim();
    const trimmedRoll = stuRollNo.trim();
    const trimmedEmail = stuEmail.trim().toLowerCase();
    const trimmedPassword = stuPassword.trim();
    const trimmedGuardian = stuGuardianName.trim();
    const trimmedPhone = stuGuardianPhone.trim();

    if (trimmedName.length < 3) {
      setStuFormError('Please enter the student full name (at least 3 characters).');
      return;
    }
    if (!trimmedRoll) {
      setStuFormError('Roll number is required.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setStuFormError('Please assign a valid official campus email address.');
      return;
    }
    if (trimmedPassword.length < 6) {
      setStuFormError('Assigned password must be at least 6 characters.');
      return;
    }
    if (trimmedGuardian.length < 3) {
      setStuFormError('Please enter the guardian name.');
      return;
    }
    if (trimmedPhone.length < 7) {
      setStuFormError('Please provide a valid guardian phone number.');
      return;
    }

    const duplicateEmail = students.some((s) => s.email.toLowerCase() === trimmedEmail);
    if (duplicateEmail) {
      setStuFormError('A student with this assigned campus email already exists.');
      return;
    }

    const starterSubjects = buildStarterSubjects(stuGrade);
    const avgScore =
      starterSubjects.reduce((sum, item) => sum + item.score, 0) / starterSubjects.length;

    const newStudent: AdminStudentRecord = {
      id: `stu-${Date.now()}`,
      rollNo: trimmedRoll,
      name: trimmedName,
      grade: stuGrade,
      section: stuSection.trim() || 'Emerald',
      email: trimmedEmail,
      password: trimmedPassword,
      guardianName: trimmedGuardian,
      guardianPhone: trimmedPhone,
      attendanceRate: 100.0,
      overallPct: Number(avgScore.toFixed(1)),
      status: 'New',
      subjects: starterSubjects,
    };

    const nextStudents = [newStudent, ...students];
    setStudents(nextStudents);

    // Reset form
    setStuName('');
    setStuGrade('Grade 9');
    setStuSection('Sapphire');
    setStuRollNo(getNextRollNo(nextStudents));
    setStuEmail('');
    setStuEmailTouched(false);
    setStuPassword(generateSecurePassword('Edu'));
    setStuGuardianName('');
    setStuGuardianPhone('');
    setStuFormError(null);
    setShowEnrollStudent(false);

    showToast(`Enrolled ${newStudent.name} (${newStudent.rollNo}) with portal credentials.`);
  };

  // Enroll Teacher handlers
  const handleTchNameChange = (value: string) => {
    setTchName(value);
    if (!tchEmailTouched) {
      setTchEmail(suggestCampusEmail(value));
    }
    if (tchFormError) setTchFormError(null);
  };

  const handleEnrollTeacherSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = tchName.trim();
    const trimmedDesignation = tchDesignation.trim();
    const trimmedCourseTitle = tchCourseTitle.trim();
    const trimmedCourseCode = tchCourseCode.trim().toUpperCase();
    const trimmedEmail = tchEmail.trim().toLowerCase();
    const trimmedPassword = tchPassword.trim();

    if (trimmedName.length < 3) {
      setTchFormError('Please enter the faculty member full name.');
      return;
    }
    if (trimmedDesignation.length < 3) {
      setTchFormError('Please enter a designation (e.g. Senior Chemistry Lecturer).');
      return;
    }
    if (trimmedCourseTitle.length < 3 || trimmedCourseCode.length < 2) {
      setTchFormError('Please enter both Primary Course Title and Course Code.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setTchFormError('Please assign a valid official faculty email.');
      return;
    }
    if (trimmedPassword.length < 6) {
      setTchFormError('Assigned password must be at least 6 characters.');
      return;
    }

    const duplicateEmail = teachers.some((t) => t.email.toLowerCase() === trimmedEmail);
    if (duplicateEmail) {
      setTchFormError('A faculty member with this official email already exists.');
      return;
    }

    const facultyId = getNextFacultyId(teachers);
    const newTeacher: AdminTeacherRecord = {
      id: `tch-${Date.now()}`,
      facultyId,
      name: trimmedName,
      designation: trimmedDesignation,
      department: tchDepartment,
      email: trimmedEmail,
      password: trimmedPassword,
      phone: '041-8548113',
      experience: 'Newly Inducted · Al Ghafoor Campus',
      status: 'Active',
      courses: [
        {
          id: `c-${Date.now()}`,
          code: trimmedCourseCode,
          title: trimmedCourseTitle,
          grade: 'Grades 9–10',
          weeklyHours: 6,
          outline: [
            {
              week: 'Weeks 1–4',
              topic: `${trimmedCourseTitle}: Core Foundations & Diagnostic Assessment`,
              status: 'Completed',
            },
            {
              week: 'Weeks 5–9',
              topic: 'Applied Concepts, Classroom Labs & Formative Quizzes',
              status: 'In Progress',
            },
            {
              week: 'Weeks 10–14',
              topic: 'BISE Faisalabad Past Paper Practice & Term Review',
              status: 'Upcoming',
            },
          ],
          content: [
            `${trimmedCourseCode} Syllabus Pacing Guide & Lesson Plans`,
            'Weekly Topic Worksheets & Assessment Rubrics',
            'Interactive Lecture Slides & Revision Handouts',
          ],
        },
      ],
    };

    setTeachers((prev) => [newTeacher, ...prev]);

    // Reset form
    setTchName('');
    setTchDesignation('');
    setTchDepartment(DEPARTMENT_OPTIONS[0]);
    setTchCourseTitle('');
    setTchCourseCode('');
    setTchEmail('');
    setTchEmailTouched(false);
    setTchPassword(generateSecurePassword('Fac'));
    setTchFormError(null);
    setShowEnrollTeacher(false);

    showToast(`Enrolled ${newTeacher.name} (${newTeacher.facultyId}) into faculty directory.`);
  };

  // Important Notices handlers
  const handlePublishNotice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = noticeTitle.trim();
    const trimmedMessage = noticeMessage.trim();

    if (trimmedTitle.length < 4) {
      setNoticeError('Notice title must be at least 4 characters.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setNoticeError('Notice message must be at least 10 characters.');
      return;
    }

    const newNotice: AdminNoticeItem = {
      id: `ntc-${Date.now()}`,
      target: noticeTarget,
      priority: noticePriority,
      title: trimmedTitle,
      message: trimmedMessage,
      createdAt: 'Just now',
    };

    setNotices((prev) => [newNotice, ...prev]);
    setNoticeTitle('');
    setNoticeMessage('');
    setNoticeError(null);
    showToast(`Notice published to ${noticeTarget}.`);
  };

  const handleDeleteNotice = (id: string) => {
    setNotices((prev) => prev.filter((item) => item.id !== id));
    showToast('Notice removed from campus noticeboard.');
  };

  // Campus Timings handlers
  const handleSwitchSeason = (season: 'Winter' | 'Summer') => {
    if (season === 'Winter') {
      setDraftTimings((prev) => ({
        ...prev,
        activeSeason: 'Winter',
        monThuStart: '08:15',
        monThuEnd: '14:00',
        fridayStart: '08:15',
        fridayEnd: '12:30',
      }));
    } else {
      setDraftTimings((prev) => ({
        ...prev,
        activeSeason: 'Summer',
        monThuStart: '07:30',
        monThuEnd: '13:15',
        fridayStart: '07:30',
        fridayEnd: '12:00',
      }));
    }
  };

  const handleSaveTimings = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clampedAssembly = Math.max(5, Math.min(45, Number(draftTimings.assemblyMinutes) || 15));
    const finalConfig: CampusTimingsConfig = {
      ...draftTimings,
      assemblyMinutes: clampedAssembly,
    };
    setDraftTimings(finalConfig);
    setSavedTimings(finalConfig);
    writeStorage(STORAGE_KEYS.timings, finalConfig);
    setTimingsSavedBadge(true);
    showToast(
      `Saved ${finalConfig.activeSeason} timings (${formatTime12h(finalConfig.monThuStart)} – ${formatTime12h(finalConfig.monThuEnd)}).`
    );
    window.setTimeout(() => {
      setTimingsSavedBadge(false);
    }, 3000);
  };

  const hasUnsavedTimings =
    draftTimings.activeSeason !== savedTimings.activeSeason ||
    draftTimings.monThuStart !== savedTimings.monThuStart ||
    draftTimings.monThuEnd !== savedTimings.monThuEnd ||
    draftTimings.fridayStart !== savedTimings.fridayStart ||
    draftTimings.fridayEnd !== savedTimings.fridayEnd ||
    draftTimings.assemblyMinutes !== savedTimings.assemblyMinutes;

  const kpiCards = [
    {
      id: 'students',
      label: 'Total Enrolled Students',
      value: String(students.length),
      sub: `${kpiSummary.activeStudents} active · ${kpiSummary.newStudents} new enrollment${
        kpiSummary.newStudents === 1 ? '' : 's'
      }`,
      icon: Users,
      accentBg: 'bg-[#0066b3]/10 dark:bg-[#0066b3]/20',
      accentText: 'text-[#0066b3] dark:text-[#60b0f4]',
      barColor: 'bg-[#0066b3]',
    },
    {
      id: 'faculty',
      label: 'Enrolled Faculty',
      value: String(teachers.length),
      sub: `${kpiSummary.activeTeachers} active · ${kpiSummary.totalCourses} assigned courses`,
      icon: Briefcase,
      accentBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      accentText: 'text-[#00a98d] dark:text-[#2dd4bf]',
      barColor: 'bg-[#00a98d]',
    },
    {
      id: 'timings',
      label: 'Active Campus Timings',
      value: `${formatTime12h(savedTimings.monThuStart)} – ${formatTime12h(savedTimings.monThuEnd)}`,
      sub: `${savedTimings.activeSeason} Schedule · Fri until ${formatTime12h(
        savedTimings.fridayEnd
      )}`,
      icon: Clock,
      accentBg: 'bg-[#fec907]/15 dark:bg-[#fec907]/15',
      accentText: 'text-amber-700 dark:text-[#fec907]',
      barColor: 'bg-[#fec907]',
    },
    {
      id: 'fees',
      label: 'Monthly Fee Collection',
      value: '91.2%',
      sub: 'December 2026 cycle · Al Ghafoor Campus',
      icon: Wallet,
      accentBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      accentText: 'text-emerald-700 dark:text-emerald-400',
      barColor: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Floating Confirmation Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            role="status"
            aria-live="polite"
            className="fixed right-5 bottom-5 z-40 flex max-w-md items-center gap-2.5 rounded-xl border border-[#00a98d]/30 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-lg dark:border-[#00a98d]/40 dark:bg-[#0b1528] dark:text-slate-100"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00a98d]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section 1: Executive Welcome Banner + Operations Shortcuts */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: MOTION_EASE }}
        className={`${CARD_BASE} p-5 sm:p-6`}
      >
        <div className="flex flex-col gap-5">
          {/* Top Principal Identity & Single Campus Meta */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0e2c62] to-[#0066b3] text-sm font-bold tracking-wide text-white shadow-sm keep-white">
                RJ
                <span
                  className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#00a98d] dark:border-[#0b1528]"
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a98d]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#008972] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Al Ghafoor Campus, Faisalabad · Session 2026–27
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-code text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {SINGLE_CAMPUS_META.campusCode}
                  </span>
                </div>

                <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
                  Welcome back, Mrs. Riffat Jabeen
                </h1>

                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    The Educators — {SINGLE_CAMPUS_META.campusName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs">
                    <MapPin className="h-3.5 w-3.5 text-[#00a98d]" />
                    {SINGLE_CAMPUS_META.address}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-code text-xs">
                    <Phone className="h-3 w-3 text-[#0066b3] dark:text-[#60b0f4]" />
                    {SINGLE_CAMPUS_META.phone}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start lg:self-center">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                <GraduationCap className="h-4 w-4 text-[#0066b3] dark:text-[#60b0f4]" />
                Principal Command Desk
              </span>
            </div>
          </div>

          {/* Sleek Operations Shortcuts Bar */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/75 pt-4 dark:border-slate-800/90">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Quick Actions
            </span>

            <button
              type="button"
              onClick={handleShortcutEnrollStudent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066b3] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Enroll Student
            </button>

            <button
              type="button"
              onClick={handleShortcutEnrollTeacher}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a98d] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#008f77] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Enroll Teacher
            </button>

            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-slate-700/90 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-[#60b0f4] dark:hover:text-[#60b0f4]"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Fee Vouchers
            </button>

            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] dark:border-slate-700/90 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-[#2dd4bf] dark:hover:text-[#2dd4bf]"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Academic Graphs
            </button>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#fec907]/50 bg-[#fec907]/15 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-[#fec907]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907] dark:border-[#fec907]/35 dark:bg-[#fec907]/12 dark:text-[#fec907] dark:hover:bg-[#fec907]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Campus AI RAG
            </button>
          </div>
        </div>
      </motion.section>

      {/* Section 2: 4 Clean Single-Campus KPI Cards */}
      <section aria-label="Single-campus key performance indicators">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.04, ease: MOTION_EASE }}
                className={`${CARD_BASE} relative overflow-hidden p-5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="mt-2 truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50">
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.accentBg} ${kpi.accentText}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>

                <div
                  className={`absolute bottom-0 left-0 h-0.5 w-full opacity-80 ${kpi.barColor}`}
                  aria-hidden="true"
                />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Table 1 — Student Enrollment & Directory Table */}
      <motion.section
        ref={studentSectionRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.06, ease: MOTION_EASE }}
        className={`${CARD_BASE} overflow-hidden`}
      >
        {/* Table Header + Controls */}
        <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Student Enrollment &amp; Directory
              </h2>
              <span className="rounded-full bg-[#0066b3]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                {filteredStudents.length} / {students.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Click any student row to inspect subject strengths, weak areas &amp; assigned login credentials
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search name, roll, email..."
                aria-label="Search enrolled students"
                className={`${INPUT_BASE} pl-8.5`}
              />
            </div>

            {/* Grade Filter */}
            <select
              value={studentGradeFilter}
              onChange={(e) => setStudentGradeFilter(e.target.value)}
              aria-label="Filter students by grade"
              className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/90 dark:bg-slate-900/70 dark:text-slate-200 dark:focus:border-[#00a98d]"
            >
              <option value="All">All Grades</option>
              {GRADE_OPTIONS.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>

            {/* Primary Enroll Button */}
            <button
              type="button"
              onClick={() => {
                setShowEnrollStudent((prev) => !prev);
                setStuRollNo(getNextRollNo(students));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066b3] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
            >
              {showEnrollStudent ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showEnrollStudent ? 'Close Form' : '+ Enroll New Student'}
            </button>
          </div>
        </div>

        {/* Expanding Enroll New Student Form */}
        <AnimatePresence initial={false}>
          {showEnrollStudent && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: MOTION_EASE }}
              className="overflow-hidden border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/45"
            >
              <form onSubmit={handleEnrollStudentSubmit} noValidate className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      Enroll New Student — Al Ghafoor Campus
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Assign official campus credentials and register student into the live directory
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="enroll-stu-name"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Full Name *
                    </label>
                    <input
                      id="enroll-stu-name"
                      type="text"
                      value={stuName}
                      onChange={(e) => handleStuNameChange(e.target.value)}
                      placeholder="e.g. Abdullah Naveed"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Grade */}
                  <div>
                    <label
                      htmlFor="enroll-stu-grade"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Grade *
                    </label>
                    <select
                      id="enroll-stu-grade"
                      value={stuGrade}
                      onChange={(e) => handleStuGradeChange(e.target.value)}
                      className={INPUT_BASE}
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
                    <label
                      htmlFor="enroll-stu-section"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Section *
                    </label>
                    <input
                      id="enroll-stu-section"
                      type="text"
                      value={stuSection}
                      onChange={(e) => setStuSection(e.target.value)}
                      placeholder="e.g. Sapphire"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Roll No */}
                  <div>
                    <label
                      htmlFor="enroll-stu-roll"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Roll No. *
                    </label>
                    <input
                      id="enroll-stu-roll"
                      type="text"
                      value={stuRollNo}
                      onChange={(e) => setStuRollNo(e.target.value)}
                      placeholder="EDU-26-0891"
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>

                  {/* Assign Official Email */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-stu-email"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Assign Official Email *
                    </label>
                    <input
                      id="enroll-stu-email"
                      type="email"
                      value={stuEmail}
                      onChange={(e) => {
                        setStuEmail(e.target.value);
                        setStuEmailTouched(true);
                        if (stuFormError) setStuFormError(null);
                      }}
                      placeholder="firstname.lastname@alghafoor.educators.edu.pk"
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>

                  {/* Assign Password + Generator */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-stu-password"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Assign Portal Password *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="enroll-stu-password"
                        type="text"
                        value={stuPassword}
                        onChange={(e) => {
                          setStuPassword(e.target.value);
                          if (stuFormError) setStuFormError(null);
                        }}
                        className={`${INPUT_BASE} font-mono-code`}
                      />
                      <button
                        type="button"
                        onClick={() => setStuPassword(generateSecurePassword('Edu'))}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Generate
                      </button>
                    </div>
                  </div>

                  {/* Guardian Name */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-stu-guardian"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Guardian Name *
                    </label>
                    <input
                      id="enroll-stu-guardian"
                      type="text"
                      value={stuGuardianName}
                      onChange={(e) => {
                        setStuGuardianName(e.target.value);
                        if (stuFormError) setStuFormError(null);
                      }}
                      placeholder="e.g. Mr. Naveed Iqbal"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Guardian Phone */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-stu-phone"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Guardian Phone *
                    </label>
                    <input
                      id="enroll-stu-phone"
                      type="tel"
                      value={stuGuardianPhone}
                      onChange={(e) => {
                        setStuGuardianPhone(e.target.value);
                        if (stuFormError) setStuFormError(null);
                      }}
                      placeholder="e.g. 0300-8661234"
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>
                </div>

                {stuFormError && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {stuFormError}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEnrollStudent(false);
                      setStuFormError(null);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#008f77] keep-white"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Save &amp; Enroll Student
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Students Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-5 py-3">Student</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Grade / Section</th>
                <th className="px-4 py-3">Assigned Email</th>
                <th className="px-4 py-3">Overall %</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs dark:divide-slate-800/80">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No students matched your current search or grade filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-900/55"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-[#2dd4bf]">
                        {student.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Guardian: {student.guardianName}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono-code text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {student.rollNo}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {student.grade} · {student.section}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono-code text-[11px] text-slate-600 dark:text-slate-400">
                      {student.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono-code text-[11px] font-bold ${
                          student.overallPct >= 85
                            ? 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                            : student.overallPct >= 75
                            ? 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]'
                            : 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        }`}
                      >
                        {student.overallPct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono-code font-semibold text-slate-700 dark:text-slate-300">
                      {student.attendanceRate.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          student.status === 'Active'
                            ? 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                            : student.status === 'Probation'
                            ? 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            : 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]'
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudent(student);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* Section 4: Table 2 — Teacher Enrollment & Directory Table */}
      <motion.section
        ref={teacherSectionRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: MOTION_EASE }}
        className={`${CARD_BASE} overflow-hidden`}
      >
        {/* Table Header + Controls */}
        <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Faculty Enrollment &amp; Courses Directory
              </h2>
              <span className="rounded-full bg-[#00a98d]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                {filteredTeachers.length} / {teachers.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Click any faculty row to inspect assigned courses, week-by-week syllabus outlines &amp; content
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                placeholder="Search faculty, dept, course..."
                aria-label="Search enrolled teachers"
                className={`${INPUT_BASE} pl-8.5`}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowEnrollTeacher((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a98d] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#008f77] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
            >
              {showEnrollTeacher ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showEnrollTeacher ? 'Close Form' : '+ Enroll New Teacher'}
            </button>
          </div>
        </div>

        {/* Expanding Enroll New Teacher Form */}
        <AnimatePresence initial={false}>
          {showEnrollTeacher && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: MOTION_EASE }}
              className="overflow-hidden border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/45"
            >
              <form onSubmit={handleEnrollTeacherSubmit} noValidate className="p-5 sm:p-6">
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    Enroll New Faculty Member — Al Ghafoor Campus
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Assign primary course allocation and generate official faculty portal credentials
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="enroll-tch-name"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Full Name *
                    </label>
                    <input
                      id="enroll-tch-name"
                      type="text"
                      value={tchName}
                      onChange={(e) => handleTchNameChange(e.target.value)}
                      placeholder="e.g. Mr. Usman Tariq"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Designation */}
                  <div>
                    <label
                      htmlFor="enroll-tch-designation"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Designation *
                    </label>
                    <input
                      id="enroll-tch-designation"
                      type="text"
                      value={tchDesignation}
                      onChange={(e) => {
                        setTchDesignation(e.target.value);
                        if (tchFormError) setTchFormError(null);
                      }}
                      placeholder="e.g. Chemistry Lecturer"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Department */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-tch-dept"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Department *
                    </label>
                    <select
                      id="enroll-tch-dept"
                      value={tchDepartment}
                      onChange={(e) => setTchDepartment(e.target.value)}
                      className={INPUT_BASE}
                    >
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Primary Course Title */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-tch-course-title"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Primary Course Title *
                    </label>
                    <input
                      id="enroll-tch-course-title"
                      type="text"
                      value={tchCourseTitle}
                      onChange={(e) => {
                        setTchCourseTitle(e.target.value);
                        if (tchFormError) setTchFormError(null);
                      }}
                      placeholder="e.g. Organic Chemistry & Lab (Grade 10)"
                      className={INPUT_BASE}
                    />
                  </div>

                  {/* Primary Course Code */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-tch-course-code"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Primary Course Code *
                    </label>
                    <input
                      id="enroll-tch-course-code"
                      type="text"
                      value={tchCourseCode}
                      onChange={(e) => {
                        setTchCourseCode(e.target.value);
                        if (tchFormError) setTchFormError(null);
                      }}
                      placeholder="e.g. CHM-104"
                      className={`${INPUT_BASE} font-mono-code uppercase`}
                    />
                  </div>

                  {/* Official Email */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-tch-email"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Assign Official Email *
                    </label>
                    <input
                      id="enroll-tch-email"
                      type="email"
                      value={tchEmail}
                      onChange={(e) => {
                        setTchEmail(e.target.value);
                        setTchEmailTouched(true);
                        if (tchFormError) setTchFormError(null);
                      }}
                      placeholder="firstname.lastname@alghafoor.educators.edu.pk"
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>

                  {/* Assign Password */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-tch-password"
                      className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Assign Faculty Password *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="enroll-tch-password"
                        type="text"
                        value={tchPassword}
                        onChange={(e) => {
                          setTchPassword(e.target.value);
                          if (tchFormError) setTchFormError(null);
                        }}
                        className={`${INPUT_BASE} font-mono-code`}
                      />
                      <button
                        type="button"
                        onClick={() => setTchPassword(generateSecurePassword('Fac'))}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Generate
                      </button>
                    </div>
                  </div>
                </div>

                {tchFormError && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {tchFormError}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEnrollTeacher(false);
                      setTchFormError(null);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066b3] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] keep-white"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Save &amp; Enroll Teacher
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Teachers Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-5 py-3">Faculty Member</th>
                <th className="px-4 py-3">Faculty ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Assigned Courses</th>
                <th className="px-4 py-3">Assigned Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs dark:divide-slate-800/80">
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No faculty members matched your search query.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((teacher) => (
                  <tr
                    key={teacher.id}
                    onClick={() => setSelectedTeacher(teacher)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-900/55"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 group-hover:text-[#0066b3] dark:text-slate-100 dark:group-hover:text-[#2dd4bf]">
                        {teacher.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {teacher.designation}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono-code text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {teacher.facultyId}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                      {teacher.department}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#0066b3]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                        <BookOpen className="h-3 w-3" />
                        {teacher.courses.length}{' '}
                        {teacher.courses.length === 1 ? 'Course' : 'Courses'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono-code text-[11px] text-slate-600 dark:text-slate-400">
                      {teacher.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          teacher.status === 'Active'
                            ? 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                            : 'bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                        }`}
                      >
                        {teacher.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTeacher(teacher);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Inspect Courses
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* Section 5: Bottom Grid — Important Notices Manager + Adjustable Campus Timings Manager */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Important Notices Manager */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14, ease: MOTION_EASE }}
          className={`${CARD_BASE} flex flex-col p-5 sm:p-6`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                <Megaphone className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Important Notices Manager
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Publish &amp; manage live notices for Al Ghafoor Campus
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {notices.length} Live
            </span>
          </div>

          <form onSubmit={handlePublishNotice} noValidate className="mt-5 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Target Selector */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Target Audience
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {NOTICE_TARGETS.map((target) => {
                    const active = noticeTarget === target;
                    return (
                      <button
                        key={target}
                        type="button"
                        onClick={() => setNoticeTarget(target)}
                        aria-pressed={active}
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-all ${
                          active
                            ? 'border-[#0066b3] bg-[#0066b3] text-white keep-white dark:border-[#00a98d] dark:bg-[#00a98d]'
                            : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {target}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Selector */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Priority Level
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Normal', 'High'] as const).map((prio) => {
                    const active = noticePriority === prio;
                    return (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setNoticePriority(prio)}
                        aria-pressed={active}
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-all ${
                          active
                            ? prio === 'High'
                              ? 'border-rose-600 bg-rose-600 text-white keep-white'
                              : 'border-[#00a98d] bg-[#00a98d] text-white keep-white'
                            : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {prio === 'High' ? 'High Priority' : 'Normal'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-notice-title"
                className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                Notice Title
              </label>
              <input
                id="admin-notice-title"
                type="text"
                value={noticeTitle}
                onChange={(e) => {
                  setNoticeTitle(e.target.value);
                  if (noticeError) setNoticeError(null);
                }}
                placeholder="e.g. Science Fair Registration Deadline"
                className={INPUT_BASE}
              />
            </div>

            <div>
              <label
                htmlFor="admin-notice-message"
                className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                Message
              </label>
              <textarea
                id="admin-notice-message"
                rows={2}
                value={noticeMessage}
                onChange={(e) => {
                  setNoticeMessage(e.target.value);
                  if (noticeError) setNoticeError(null);
                }}
                placeholder="Write a concise announcement for the selected audience..."
                className={`${INPUT_BASE} resize-none`}
              />
            </div>

            {noticeError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                {noticeError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#005596] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
            >
              <Send className="h-3.5 w-3.5" />
              Publish Campus Notice
            </button>
          </form>

          {/* Live List of Posted Notices */}
          <div className="mt-5 flex-1 space-y-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Active Noticeboard
            </h3>

            {notices.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
                No active notices. Publish an announcement above.
              </p>
            ) : (
              <div className="max-h-[290px] space-y-2.5 overflow-y-auto pr-1">
                {notices.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[#0066b3]/10 px-2 py-0.5 text-[10px] font-bold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                          {item.target}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            item.priority === 'High'
                              ? 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              : 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                          }`}
                        >
                          {item.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          {item.createdAt}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(item.id)}
                        aria-label={`Delete notice ${item.title}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.section>

        {/* Card 2: Adjustable Campus Timings Manager */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18, ease: MOTION_EASE }}
          className={`${CARD_BASE} flex flex-col justify-between p-5 sm:p-6`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                  <Clock className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    Adjustable Campus Timings
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Configure seasonal bell schedules for Al Ghafoor Campus
                  </p>
                </div>
              </div>

              {timingsSavedBadge && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/15 px-2.5 py-1 text-[11px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved
                </span>
              )}
            </div>

            <form onSubmit={handleSaveTimings} className="mt-5 space-y-4">
              {/* Winter / Summer Season Switcher */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Active Seasonal Schedule
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSwitchSeason('Winter')}
                    aria-pressed={draftTimings.activeSeason === 'Winter'}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                      draftTimings.activeSeason === 'Winter'
                        ? 'border-[#0066b3] bg-[#0066b3] text-white shadow-xs keep-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    <Snowflake className="h-4 w-4" />
                    Winter Schedule
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchSeason('Summer')}
                    aria-pressed={draftTimings.activeSeason === 'Summer'}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                      draftTimings.activeSeason === 'Summer'
                        ? 'border-[#fec907] bg-[#fec907] text-slate-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Summer Schedule
                  </button>
                </div>
              </div>

              {/* Mon–Thu Start & End Time */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                <p className="mb-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  Monday – Thursday Timings
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="timing-monthu-start"
                      className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                    >
                      Start Time
                    </label>
                    <input
                      id="timing-monthu-start"
                      type="time"
                      value={draftTimings.monThuStart}
                      onChange={(e) =>
                        setDraftTimings((prev) => ({ ...prev, monThuStart: e.target.value }))
                      }
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="timing-monthu-end"
                      className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                    >
                      Dismissal Time
                    </label>
                    <input
                      id="timing-monthu-end"
                      type="time"
                      value={draftTimings.monThuEnd}
                      onChange={(e) =>
                        setDraftTimings((prev) => ({ ...prev, monThuEnd: e.target.value }))
                      }
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>
                </div>
              </div>

              {/* Friday Start & End Time */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                <p className="mb-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  Friday Timings
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="timing-fri-start"
                      className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                    >
                      Start Time
                    </label>
                    <input
                      id="timing-fri-start"
                      type="time"
                      value={draftTimings.fridayStart}
                      onChange={(e) =>
                        setDraftTimings((prev) => ({ ...prev, fridayStart: e.target.value }))
                      }
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="timing-fri-end"
                      className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                    >
                      Dismissal Time
                    </label>
                    <input
                      id="timing-fri-end"
                      type="time"
                      value={draftTimings.fridayEnd}
                      onChange={(e) =>
                        setDraftTimings((prev) => ({ ...prev, fridayEnd: e.target.value }))
                      }
                      className={`${INPUT_BASE} font-mono-code`}
                    />
                  </div>
                </div>
              </div>

              {/* Assembly Duration */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="timing-assembly-min"
                    className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Morning Assembly (Minutes)
                  </label>
                  <input
                    id="timing-assembly-min"
                    type="number"
                    min={5}
                    max={45}
                    value={draftTimings.assemblyMinutes}
                    onChange={(e) =>
                      setDraftTimings((prev) => ({
                        ...prev,
                        assemblyMinutes: Number(e.target.value),
                      }))
                    }
                    className={`${INPUT_BASE} font-mono-code`}
                  />
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Campus Gate Opens
                  </p>
                  <p className="mt-1 font-mono-code text-sm font-bold text-slate-900 dark:text-slate-100">
                    {subtractMinutes(draftTimings.monThuStart, draftTimings.gateOpensBeforeMin)}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {draftTimings.gateOpensBeforeMin} min before assembly
                  </p>
                </div>
              </div>

              {/* Live Preview Summary */}
              <div className="rounded-xl border border-[#00a98d]/25 bg-[#00a98d]/[0.05] px-4 py-3 text-xs dark:border-[#00a98d]/30 dark:bg-[#00a98d]/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#007a65] dark:text-[#2dd4bf]">
                    {draftTimings.activeSeason} Schedule Preview
                  </span>
                  {hasUnsavedTimings && (
                    <span className="rounded-full bg-[#fec907]/25 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:text-[#fec907]">
                      Unsaved Changes
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700 dark:text-slate-200">
                  <span>
                    Mon–Thu:{' '}
                    <strong className="font-mono-code">
                      {formatTime12h(draftTimings.monThuStart)} – {formatTime12h(draftTimings.monThuEnd)}
                    </strong>
                  </span>
                  <span>
                    Fri:{' '}
                    <strong className="font-mono-code">
                      {formatTime12h(draftTimings.fridayStart)} – {formatTime12h(draftTimings.fridayEnd)}
                    </strong>
                  </span>
                  <span>
                    Assembly: <strong className="font-mono-code">{draftTimings.assemblyMinutes}m</strong>
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a98d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#008f77] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] keep-white"
              >
                <Save className="h-3.5 w-3.5" />
                Save Timings
              </button>
            </form>
          </div>
        </motion.section>
      </div>

      {/* Modals */}
      <StudentProfileModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
      <TeacherProfileModal
        teacher={selectedTeacher}
        onClose={() => setSelectedTeacher(null)}
      />
    </div>
  );
};

export default AdminDashboard;
