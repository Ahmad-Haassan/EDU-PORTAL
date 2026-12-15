import React, { useState, useEffect, useId, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  GraduationCap,
  CalendarCheck2,
  ReceiptText,
  Building2,
  Sparkles,
  LogOut,
  Menu,
  X,
  Calendar,
  ShieldCheck,
  Home,
  Users,
  UserCheck,
  BookOpen,
  CreditCard,
  Award,
  Megaphone,
  Settings,
  Clock,
  Bell,
  FileText,
  Search,
  MessageSquare,
  ClipboardList,
  CalendarDays,
  Library,
} from 'lucide-react';
import type { PortalTab, UserRole } from '../../types/portal';
import { CAMPUS_INFO, ROLE_PROFILES } from '../../data/campusData';
import {
  INITIAL_TEACHER_NOTIFICATIONS,
  type TeacherNotificationItem,
} from '../../data/teacherWorkspaceData';
import {
  INITIAL_STUDENT_ANNOUNCEMENTS,
  INITIAL_STUDENT_HOMEWORK,
  INITIAL_STUDENT_NOTIFICATIONS,
  STUDENT_IDENTITY,
  STUDENT_STORAGE_KEYS,
  readStudentStorage,
  type StudentNotificationItem,
} from '../../data/studentWorkspaceData';
import { ThemeToggle } from '../ui/ThemeToggle';
import { EducatorsCrestSvg } from '../ui/EducatorsLogo';

export interface PortalLayoutProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  onLogout: () => void;
  onOpenAssistantDrawer: () => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  id: PortalTab;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeTone?: 'amber' | 'emerald' | 'dot' | 'default';
}

const STANDARD_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Campus overview & daily summary',
    icon: LayoutDashboard,
  },
  {
    id: 'academics',
    label: 'Academics & Results',
    shortDesc: 'Report cards, timetable & assignments',
    icon: GraduationCap,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    shortDesc: 'December log, streaks & leave desk',
    icon: CalendarCheck2,
  },
  {
    id: 'fees',
    label: 'Fee Challan',
    shortDesc: '1Link PSID billing & receipts',
    icon: ReceiptText,
    badge: 'Due',
  },
  {
    id: 'campus',
    label: 'Campus Hub',
    shortDesc: 'Circulars, faculty & campus directory',
    icon: Building2,
  },
  {
    id: 'assistant',
    label: 'Campus AI RAG',
    shortDesc: 'Grounded policy & academic assistant',
    icon: Sparkles,
    badge: 'AI',
  },
];

const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Executive overview · Al Ghafoor Campus, Faisalabad',
    icon: Home,
  },
  {
    id: 'admin-students',
    label: 'Students Management',
    shortDesc: 'Enrollment directory, credentials & academic profiles',
    icon: Users,
  },
  {
    id: 'admin-teachers',
    label: 'Teachers Management',
    shortDesc: 'Faculty directory, credentials & course assignments',
    icon: UserCheck,
  },
  {
    id: 'admin-classes',
    label: 'Classes & Subjects',
    shortDesc: 'Sections, curriculum syllabi & performance analytics',
    icon: BookOpen,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    shortDesc: 'Campus attendance logs, trends & leave oversight',
    icon: Clock,
  },
  {
    id: 'fees',
    label: 'Fees & Payments',
    shortDesc: 'Editable student fee vouchers, 1Link PSID & collection',
    icon: CreditCard,
    badge: '12 Due',
  },
  {
    id: 'academics',
    label: 'Examinations & Results',
    shortDesc: 'Class performance, grade distribution & result moderation',
    icon: FileText,
  },
  {
    id: 'admin-announcements',
    label: 'Announcements',
    shortDesc: 'Publish circulars & campus-wide notices',
    icon: Megaphone,
  },
  {
    id: 'admin-settings',
    label: 'Settings',
    shortDesc: 'Campus timings, seasonal schedules & system preferences',
    icon: Settings,
  },
];

const TEACHER_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Teaching overview, class performance & daily timetable',
    icon: Home,
  },
  {
    id: 'teacher-academic-progress',
    label: 'Academic Progress',
    shortDesc: 'Subject-wise syllabus mastery, benchmarks & student progress',
    icon: GraduationCap,
  },
  {
    id: 'teacher-homework',
    label: 'Homework',
    shortDesc: 'Monitor daily homework tasks, submissions & graded remarks',
    icon: BookOpen,
    badge: '3 Due',
    badgeTone: 'amber',
  },
  {
    id: 'teacher-attendance',
    label: 'Attendance & Leave',
    shortDesc: 'Daily class attendance logs & parent-submitted leave requests',
    icon: CalendarCheck2,
  },
  {
    id: 'teacher-fees-assignments',
    label: 'Fees & Assignments',
    shortDesc: 'Student fee clearance, lab challans & assignment readiness',
    icon: CreditCard,
    badge: 'Paid',
    badgeTone: 'emerald',
  },
  {
    id: 'teacher-exams',
    label: 'Exam Results',
    shortDesc: 'Verified marksheets, inline grading & report card previews',
    icon: Award,
  },
  {
    id: 'teacher-messages-ptm',
    label: 'Messages & PTM',
    shortDesc: 'Direct parent communication & Parent-Teacher Meeting slots',
    icon: MessageSquare,
    badgeTone: 'dot',
  },
  {
    id: 'teacher-announcements',
    label: 'Announcements',
    shortDesc: 'School circulars, exam notices & class-wide broadcasts',
    icon: Megaphone,
  },
  {
    id: 'teacher-settings',
    label: 'Settings',
    shortDesc: 'Manage faculty profile, office hours & alert preferences',
    icon: Settings,
  },
];

const STUDENT_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    shortDesc: 'Student overview, classes & academic progress',
    icon: Home,
  },
  {
    id: 'student-courses',
    label: 'My Courses & Subjects',
    shortDesc: 'Enrolled subjects, syllabus progress & study notes',
    icon: BookOpen,
  },
  {
    id: 'student-homework',
    label: 'Homework',
    shortDesc: 'Pending assignments, submissions & teacher feedback',
    icon: ClipboardList,
    badge: '3 Due',
    badgeTone: 'amber',
  },
  {
    id: 'student-timetable',
    label: 'Class Timetable',
    shortDesc: 'Weekly period schedule & mid-term exam datesheet',
    icon: CalendarDays,
  },
  {
    id: 'student-attendance',
    label: 'Attendance',
    shortDesc: 'Monthly presence calendar, streaks & subject logs',
    icon: Clock,
  },
  {
    id: 'student-exams',
    label: 'Exams & Report Card',
    shortDesc: 'Verified term marksheets, GPA & printable transcript',
    icon: Award,
  },
  {
    id: 'student-library',
    label: 'Library & Resources',
    shortDesc: 'Issued library books, past papers & digital study guides',
    icon: Library,
  },
  {
    id: 'student-announcements',
    label: 'Announcements',
    shortDesc: 'Campus circulars, exam notices & holiday updates',
    icon: Megaphone,
    badgeTone: 'dot',
  },
  {
    id: 'student-settings',
    label: 'Settings',
    shortDesc: 'Student profile, guardian info & alert preferences',
    icon: Settings,
  },
];

const TAB_META_FALLBACK: Record<PortalTab, { label: string; shortDesc: string }> = {
  overview: {
    label: 'Dashboard',
    shortDesc: 'Campus overview & daily summary',
  },
  academics: {
    label: 'Academics & Results',
    shortDesc: 'Report cards, timetable & assignments',
  },
  attendance: {
    label: 'Attendance',
    shortDesc: 'December log, streaks & leave desk',
  },
  fees: {
    label: 'Fee Challan',
    shortDesc: '1Link PSID billing & receipts',
  },
  campus: {
    label: 'Campus Hub',
    shortDesc: 'Circulars, faculty & campus directory',
  },
  assistant: {
    label: 'Campus AI RAG',
    shortDesc: 'Grounded policy & academic assistant',
  },
  'admin-students': {
    label: 'Students Management',
    shortDesc: 'Enrollment directory, credentials & academic profiles',
  },
  'admin-teachers': {
    label: 'Teachers Management',
    shortDesc: 'Faculty directory, credentials & course assignments',
  },
  'admin-classes': {
    label: 'Classes & Subjects',
    shortDesc: 'Sections, curriculum syllabi & performance analytics',
  },
  'admin-announcements': {
    label: 'Announcements',
    shortDesc: 'Publish circulars & campus-wide notices',
  },
  'admin-settings': {
    label: 'Settings',
    shortDesc: 'Campus timings, seasonal schedules & system preferences',
  },
  'teacher-students': {
    label: 'My Students',
    shortDesc: 'Directory of students enrolled across your assigned classes',
  },
  'teacher-classes': {
    label: 'My Classes & Subjects',
    shortDesc: 'Manage syllabus progress, lesson resources & class sections',
  },
  'teacher-academic-progress': {
    label: 'Academic Progress',
    shortDesc: 'Subject-wise syllabus mastery, benchmarks & student progress',
  },
  'teacher-homework': {
    label: 'Homework',
    shortDesc: 'Monitor daily homework tasks, submissions & graded remarks',
  },
  'teacher-attendance': {
    label: 'Attendance & Leave',
    shortDesc: 'Daily class attendance logs & parent-submitted leave requests',
  },
  'teacher-fees-assignments': {
    label: 'Fees & Assignments',
    shortDesc: 'Student fee clearance, lab challans & assignment readiness',
  },
  'teacher-assignments': {
    label: 'Homework',
    shortDesc: 'Create homework tasks and grade student submissions',
  },
  'teacher-exams': {
    label: 'Exam Results',
    shortDesc: 'Verified marksheets, inline grading & report card previews',
  },
  'teacher-messages-ptm': {
    label: 'Messages & PTM',
    shortDesc: 'Direct parent communication & Parent-Teacher Meeting slots',
  },
  'teacher-announcements': {
    label: 'Announcements',
    shortDesc: 'School circulars, exam notices & class-wide broadcasts',
  },
  'teacher-settings': {
    label: 'Settings',
    shortDesc: 'Manage faculty profile, office hours & alert preferences',
  },
  'student-courses': {
    label: 'My Courses & Subjects',
    shortDesc: 'Enrolled subjects, syllabus progress & study notes',
  },
  'student-homework': {
    label: 'Homework',
    shortDesc: 'Pending assignments, submissions & teacher feedback',
  },
  'student-timetable': {
    label: 'Class Timetable',
    shortDesc: 'Weekly period schedule & mid-term exam datesheet',
  },
  'student-attendance': {
    label: 'Attendance',
    shortDesc: 'Monthly presence calendar, streaks & subject logs',
  },
  'student-exams': {
    label: 'Exams & Report Card',
    shortDesc: 'Verified term marksheets, GPA & printable transcript',
  },
  'student-library': {
    label: 'Library & Resources',
    shortDesc: 'Issued library books, past papers & digital study guides',
  },
  'student-announcements': {
    label: 'Announcements',
    shortDesc: 'Campus circulars, exam notices & holiday updates',
  },
  'student-settings': {
    label: 'Settings',
    shortDesc: 'Student profile, guardian info & alert preferences',
  },
};

const ROLE_OPTIONS: { id: UserRole; shortLabel: string; dotColor: string }[] = [
  { id: 'student', shortLabel: 'Student', dotColor: '#0066b3' },
  { id: 'teacher', shortLabel: 'Teacher', dotColor: '#d97706' },
  { id: 'parent', shortLabel: 'Parent', dotColor: '#00a98d' },
  { id: 'admin', shortLabel: 'Admin', dotColor: '#6366f1' },
];

interface AdminNotificationItem {
  id: string;
  title: string;
  meta: string;
  timeAgo: string;
  read: boolean;
  targetTab: PortalTab;
  kind: 'fee' | 'attendance' | 'notice';
}

const INITIAL_ADMIN_NOTIFICATIONS: AdminNotificationItem[] = [
  {
    id: 'adm-n1',
    title: '12 December fee invoices pending clearance',
    meta: 'PKR 1.4M outstanding · Due 15 Dec 2026',
    timeAgo: '14m ago',
    read: false,
    targetTab: 'fees',
    kind: 'fee',
  },
  {
    id: 'adm-n2',
    title: 'Daily campus attendance reached 94.8%',
    meta: '1,217 Present · 67 Absent across 36 sections',
    timeAgo: '1h ago',
    read: false,
    targetTab: 'attendance',
    kind: 'attendance',
  },
  {
    id: 'adm-n3',
    title: 'Winter PTM circular ready for parent broadcast',
    meta: 'Scheduled for Saturday, 19 Dec 2026',
    timeAgo: '3h ago',
    read: true,
    targetTab: 'admin-announcements',
    kind: 'notice',
  },
];

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  student:
    'bg-blue-50 text-[#0066b3] border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  teacher:
    'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  parent:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  admin:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

/**
 * Official "The Educators" Crest Emblem — matches the exact official shield logo.
 */
function MiniCrestEmblem({ className = 'w-10 h-11' }: { className?: string }) {
  return <EducatorsCrestSvg className={className} showRibbon />;
}

export function PortalLayout({
  role,
  onChangeRole,
  activeTab,
  onSelectTab,
  onLogout,
  onOpenAssistantDrawer,
  children,
}: PortalLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [adminNotifOpen, setAdminNotifOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminSearchFocused, setAdminSearchFocused] = useState(false);
  const [notifications, setNotifications] = useState<TeacherNotificationItem[]>(
    INITIAL_TEACHER_NOTIFICATIONS
  );
  const [adminNotifications, setAdminNotifications] = useState<AdminNotificationItem[]>(
    INITIAL_ADMIN_NOTIFICATIONS
  );
  const [studentNotifOpen, setStudentNotifOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentSearchFocused, setStudentSearchFocused] = useState(false);
  const [studentNotifications, setStudentNotifications] = useState<StudentNotificationItem[]>(
    INITIAL_STUDENT_NOTIFICATIONS
  );
  const [studentPendingHwCount, setStudentPendingHwCount] = useState<number>(() => {
    const hwList = readStudentStorage(STUDENT_STORAGE_KEYS.homework, INITIAL_STUDENT_HOMEWORK);
    return hwList.filter((item) => item.status === 'Pending').length;
  });
  const [studentHasUnreadAnn, setStudentHasUnreadAnn] = useState<boolean>(() => {
    const annList = readStudentStorage(
      STUDENT_STORAGE_KEYS.announcements,
      INITIAL_STUDENT_ANNOUNCEMENTS
    );
    return annList.some((item) => item.unread);
  });
  const notifRef = useRef<HTMLDivElement | null>(null);
  const adminNotifRef = useRef<HTMLDivElement | null>(null);
  const adminSearchRef = useRef<HTMLDivElement | null>(null);
  const studentNotifRef = useRef<HTMLDivElement | null>(null);
  const studentSearchRef = useRef<HTMLDivElement | null>(null);

  const profile = ROLE_PROFILES[role];
  const isAdmin = role === 'admin';
  const isTeacher = role === 'teacher';
  const isStudent = role === 'student';
  const isCompactNav = isAdmin || isTeacher || isStudent;

  const studentNavItems: NavItemConfig[] = STUDENT_NAV_ITEMS.map((item) => {
    if (item.id === 'student-homework') {
      return {
        ...item,
        badge: studentPendingHwCount > 0 ? `${studentPendingHwCount} Due` : undefined,
        badgeTone: studentPendingHwCount > 0 ? 'amber' : undefined,
      };
    }
    if (item.id === 'student-announcements') {
      return {
        ...item,
        badgeTone: studentHasUnreadAnn ? 'dot' : undefined,
      };
    }
    return item;
  });

  const navItems = isAdmin
    ? ADMIN_NAV_ITEMS
    : isTeacher
    ? TEACHER_NAV_ITEMS
    : isStudent
    ? studentNavItems
    : STANDARD_NAV_ITEMS;
  const activeMeta =
    navItems.find((n) => n.id === activeTab) ??
    TAB_META_FALLBACK[activeTab] ??
    navItems[0];

  const unreadCount = notifications.filter((n) => !n.read).length;
  const adminUnreadCount = adminNotifications.filter((n) => !n.read).length;
  const studentUnreadCount = studentNotifications.filter((n) => !n.read).length;

  const adminSearchMatches = adminSearch.trim()
    ? ADMIN_NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(adminSearch.toLowerCase()) ||
          item.shortDesc.toLowerCase().includes(adminSearch.toLowerCase())
      )
    : [];

  const studentSearchMatches = studentSearch.trim()
    ? studentNavItems.filter(
        (item) =>
          item.label.toLowerCase().includes(studentSearch.toLowerCase()) ||
          item.shortDesc.toLowerCase().includes(studentSearch.toLowerCase())
      )
    : [];

  useEffect(() => {
    const syncStudentBadges = () => {
      const hwList = readStudentStorage(STUDENT_STORAGE_KEYS.homework, INITIAL_STUDENT_HOMEWORK);
      setStudentPendingHwCount(hwList.filter((item) => item.status === 'Pending').length);
      const annList = readStudentStorage(
        STUDENT_STORAGE_KEYS.announcements,
        INITIAL_STUDENT_ANNOUNCEMENTS
      );
      setStudentHasUnreadAnn(annList.some((item) => item.unread));
    };

    window.addEventListener('student-workspace-sync', syncStudentBadges);
    window.addEventListener('storage', syncStudentBadges);
    return () => {
      window.removeEventListener('student-workspace-sync', syncStudentBadges);
      window.removeEventListener('storage', syncStudentBadges);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (
      !notifOpen &&
      !adminNotifOpen &&
      !adminSearchFocused &&
      !studentNotifOpen &&
      !studentSearchFocused
    ) {
      return;
    }
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (adminNotifOpen && adminNotifRef.current && !adminNotifRef.current.contains(target)) {
        setAdminNotifOpen(false);
      }
      if (
        adminSearchFocused &&
        adminSearchRef.current &&
        !adminSearchRef.current.contains(target)
      ) {
        setAdminSearchFocused(false);
      }
      if (
        studentNotifOpen &&
        studentNotifRef.current &&
        !studentNotifRef.current.contains(target)
      ) {
        setStudentNotifOpen(false);
      }
      if (
        studentSearchFocused &&
        studentSearchRef.current &&
        !studentSearchRef.current.contains(target)
      ) {
        setStudentSearchFocused(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setAdminNotifOpen(false);
        setAdminSearchFocused(false);
        setStudentNotifOpen(false);
        setStudentSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen, adminNotifOpen, adminSearchFocused, studentNotifOpen, studentSearchFocused]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkAllAdminRead = () => {
    setAdminNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkAllStudentRead = () => {
    setStudentNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleAdminNotificationClick = (item: AdminNotificationItem) => {
    setAdminNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setAdminNotifOpen(false);
    onSelectTab(item.targetTab);
  };

  const handleStudentNotificationClick = (item: StudentNotificationItem) => {
    setStudentNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setStudentNotifOpen(false);
    onSelectTab(item.targetTab);
  };

  const handleNotificationClick = (item: TeacherNotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setNotifOpen(false);
    if (item.type === 'submission') onSelectTab('teacher-homework');
    else if (item.type === 'notice') onSelectTab('teacher-announcements');
    else if (item.type === 'attendance') onSelectTab('teacher-attendance');
  };

  const handleSelectNav = (tab: PortalTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSidebarLogout = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  const renderMidnightSidebarContent = (
    isMobile = false,
    variant: 'admin' | 'teacher' | 'student' = 'admin'
  ) => {
    const items =
      variant === 'admin'
        ? ADMIN_NAV_ITEMS
        : variant === 'teacher'
        ? TEACHER_NAV_ITEMS
        : studentNavItems;
    const subtitle =
      variant === 'admin'
        ? 'Admin Control Center · Al Ghafoor'
        : variant === 'teacher'
        ? 'Teacher Companion · Al Ghafoor'
        : 'Student Workspace · Al Ghafoor';
    const navAria =
      variant === 'admin'
        ? 'Admin Control Center Navigation'
        : variant === 'teacher'
        ? 'Teacher Companion Navigation'
        : 'Student Workspace Navigation';
    const activePillId =
      variant === 'admin'
        ? isMobile
          ? 'adminSidebarActivePillMobile'
          : 'adminSidebarActivePill'
        : variant === 'teacher'
        ? isMobile
          ? 'teacherSidebarActivePillMobile'
          : 'teacherSidebarActivePill'
        : isMobile
        ? 'studentSidebarActivePillMobile'
        : 'studentSidebarActivePill';
    const rolePillId =
      variant === 'admin'
        ? isMobile
          ? 'adminRolePillMobile'
          : 'adminRolePill'
        : variant === 'teacher'
        ? isMobile
          ? 'teacherRolePillMobile'
          : 'teacherRolePill'
        : isMobile
        ? 'studentRolePillMobile'
        : 'studentRolePill';
    const activePillBg = variant === 'student' ? 'bg-[#3F5AA6]' : 'bg-[#4857a8]';

    return (
      <div className="flex flex-col h-full bg-[#141933] text-slate-200 border-r border-white/[0.08] select-none">
        {/* Executive Midnight Brand Lockup */}
        <div className="px-4 py-4 shrink-0">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0">
                <MiniCrestEmblem className="w-7 h-8" />
              </div>
              <div className="min-w-0">
                <span className="block text-[15px] font-bold tracking-tight text-white leading-tight truncate">
                  The Educators
                </span>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                  {subtitle}
                </p>
              </div>
            </div>

            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Exact 9 Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1" aria-label={navAria}>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-white keep-white'
                    : 'text-slate-300/90 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId={activePillId}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className={`absolute inset-0 rounded-xl ${activePillBg} shadow-sm`}
                  />
                )}

                <Icon
                  className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />

                <span className="relative z-10 flex-1 text-[13.5px] font-medium truncate">
                  {item.label}
                </span>

                {item.badgeTone === 'dot' ? (
                  <span
                    className={`relative z-10 w-2 h-2 rounded-full ${
                      isActive ? 'bg-white' : 'bg-[#6c7ce0]'
                    }`}
                    aria-label="Unread messages"
                  />
                ) : item.badge ? (
                  <span
                    className={`relative z-10 px-2 py-0.5 rounded-md text-[10.5px] font-semibold tracking-tight ${
                      item.badgeTone === 'emerald'
                        ? isActive
                          ? 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/20'
                        : isActive
                        ? 'bg-amber-400/25 text-amber-200 border border-amber-300/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/20'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Bottom Divider + Logout + Compact 4-Role Switcher */}
        <div className="px-3 pt-3 pb-3.5 border-t border-white/10 space-y-3 shrink-0">
          <button
            type="button"
            onClick={handleSidebarLogout}
            className="group w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-left text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors duration-150 cursor-pointer"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0 text-slate-400 group-hover:text-rose-300 transition-colors" />
            <span className="text-[13.5px] font-medium">Logout</span>
          </button>

          {/* Compact 4-Role Switcher Pill */}
          <div
            role="radiogroup"
            aria-label="Portal user role"
            className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08]"
          >
            {ROLE_OPTIONS.map((opt) => {
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRole(opt.id)}
                  className={`relative flex items-center justify-center py-1 px-1 rounded-lg text-[10.5px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {selected && (
                    <motion.div
                      layoutId={rolePillId}
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className={`absolute inset-0 rounded-lg ${activePillBg} shadow-xs`}
                    />
                  )}
                  <span className="relative z-10 truncate">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderSidebarContent = (isMobile = false) => {
    if (isAdmin) {
      return renderMidnightSidebarContent(isMobile, 'admin');
    }
    if (isTeacher) {
      return renderMidnightSidebarContent(isMobile, 'teacher');
    }
    if (isStudent) {
      return renderMidnightSidebarContent(isMobile, 'student');
    }

    return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0a1326] border-r border-slate-200/80 dark:border-slate-800/80 select-none transition-colors duration-200">
      {/* Official Brand Lockup */}
      <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <MiniCrestEmblem className="w-9 h-[42px] shrink-0" />
            <div className="min-w-0">
              <span className="block font-educators-wordmark text-[14.5px] font-bold uppercase tracking-[0.1em] text-[#0e2c62] dark:text-slate-100 leading-tight truncate">
                {CAMPUS_INFO.brandName}
              </span>
              <p className="text-[11px] font-medium text-[#0066b3] dark:text-[#38bdf8] mt-0.5 truncate">
                {CAMPUS_INFO.campusName} · {CAMPUS_INFO.city}
              </p>
            </div>
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <nav
        className={`flex-1 overflow-y-auto px-3 ${isCompactNav ? 'py-3 space-y-0.5' : 'py-4 space-y-1'}`}
        aria-label="Portal Navigation"
      >
        <div className="px-3 pb-1.5 flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            {isAdmin ? 'Principal Admin' : isTeacher ? 'Teacher Workspace' : 'Workspace'}
          </span>
          <span className="text-[10.5px] font-mono-code text-slate-400 dark:text-slate-500">
            {CAMPUS_INFO.campusCode}
          </span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full flex items-center gap-3 px-3 ${
                isCompactNav ? 'py-2' : 'py-2.5'
              } rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'text-white keep-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0e2c62] dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/55'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId={isMobile ? 'sidebarActivePillMobile' : 'sidebarActivePill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#0e2c62] dark:bg-[#0066b3] shadow-sm"
                />
              )}

              <Icon
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0066b3] dark:group-hover:text-[#38bdf8]'
                }`}
              />

              <span className="relative z-10 flex-1 text-[13px] font-medium truncate">
                {item.label}
              </span>

              {item.badge && (
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-mono-code font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : item.id === 'assistant'
                      ? 'bg-teal-50 text-[#008d76] dark:bg-teal-500/15 dark:text-teal-300'
                      : item.id === 'teacher-assignments'
                      ? 'bg-amber-100 text-amber-800 dark:bg-[#fec907]/20 dark:text-[#fec907]'
                      : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Crisp Horizontal Divider + Logout directly below Admin / Teacher items */}
        {(isAdmin || isTeacher) && (
          <div className="pt-2.5 mt-2.5 border-t border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={handleSidebarLogout}
              className="group w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-500/10 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-[17px] h-[17px] shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
              <span className="text-[13px] font-medium">Logout</span>
            </button>
          </div>
        )}
      </nav>

      {/* Active Profile, Role Switcher & Footer */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5 bg-slate-50/70 dark:bg-[#070f20] shrink-0">
        {/* Compact Active Profile Card */}
        <div className="rounded-xl px-2.5 py-2 bg-white dark:bg-[#0d182e] border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div
              className="keep-white w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{
                background: `linear-gradient(135deg, ${profile.accentFrom}, ${profile.accentTo})`,
              }}
            >
              {profile.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[#0e2c62] dark:text-slate-100 truncate">
                  {profile.name}
                </p>
                <ShieldCheck className="w-3.5 h-3.5 text-[#00a98d] shrink-0" />
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                {profile.gradeOrDept}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Compact 4-Role Switcher */}
        <div className="space-y-1">
          <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Switch Portal Role
          </span>

          <div
            role="radiogroup"
            aria-label="Portal user role"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-[#050b18] border border-slate-200/80 dark:border-slate-800/80"
          >
            {ROLE_OPTIONS.map((opt) => {
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRole(opt.id)}
                  className={`relative flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'text-[#0e2c62] dark:text-slate-100 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0e2c62] dark:hover:text-slate-200'
                  }`}
                >
                  {selected && (
                    <motion.div
                      layoutId={isMobile ? 'sidebarRolePillMobile' : 'sidebarRolePill'}
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#132240] border border-slate-200/90 dark:border-slate-700/80 shadow-xs"
                    />
                  )}
                  <span
                    className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: opt.dotColor }}
                  />
                  <span className="relative z-10 truncate">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
    );
  };

  return (
    <div
      className={`min-h-screen w-full ${
        isAdmin || isStudent ? 'bg-[#f4f6fb] dark:bg-[#050b18]' : 'bg-[#f8fafc] dark:bg-[#050b18]'
      } text-slate-900 dark:text-slate-100 flex overflow-x-hidden relative transition-colors duration-200`}
    >
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen z-30">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/50 dark:bg-black/70 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] lg:hidden shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Clean Sticky Top Header */}
        {isAdmin ? (
          <header className="sticky top-0 z-20 bg-white dark:bg-[#091224] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
            <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-7 h-16 flex items-center justify-between gap-3">
              {/* Left: Mobile Menu Trigger + Global Search Input */}
              <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div ref={adminSearchRef} className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={adminSearch}
                    onFocus={() => setAdminSearchFocused(true)}
                    onChange={(e) => {
                      setAdminSearch(e.target.value);
                      setAdminSearchFocused(true);
                    }}
                    placeholder="Quick search students, teachers, invoices, or classes..."
                    aria-label="Quick search students, teachers, invoices, or classes"
                    className="w-full min-w-0 h-10 pl-10 pr-4 rounded-xl bg-slate-100/85 dark:bg-slate-800/70 border border-transparent focus:border-[#4857a8]/40 dark:focus:border-indigo-400/50 focus:bg-white dark:focus:bg-[#0d182e] text-[13px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 transition-all"
                  />

                  <AnimatePresence>
                    {adminSearchFocused && adminSearch.trim().length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden z-40"
                      >
                        <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Jump to Module
                        </div>
                        {adminSearchMatches.length > 0 ? (
                          <div className="py-1">
                            {adminSearchMatches.map((match) => {
                              const MatchIcon = match.icon;
                              return (
                                <button
                                  key={match.id}
                                  type="button"
                                  onClick={() => {
                                    onSelectTab(match.id);
                                    setAdminSearch('');
                                    setAdminSearchFocused(false);
                                  }}
                                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-[#eef1fa] dark:bg-indigo-500/15 text-[#4857a8] dark:text-indigo-300 flex items-center justify-center shrink-0">
                                    <MatchIcon className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                                      {match.label}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                      {match.shortDesc}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                            No matching campus sections for &ldquo;{adminSearch}&rdquo;. Try students, teachers, fees, or classes.
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right: Session Pill + ThemeToggle + Notification Bell + Principal Chip + Ask Campus AI */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                {/* Session 2026–2027 Pill */}
                <div className="hidden 2xl:inline-flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#eef1fa] dark:bg-indigo-500/15 border border-[#dfe5f7] dark:border-indigo-500/25 text-xs font-semibold text-[#3f4d97] dark:text-indigo-300">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Session 2026–2027</span>
                </div>

                {/* Light / Dark Mode Toggle */}
                <ThemeToggle className="hidden sm:inline-flex" />
                <ThemeToggle compact className="sm:hidden" />

                {/* Notification Bell with Subtle Red Dot */}
                <div ref={adminNotifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAdminNotifOpen((prev) => !prev)}
                    aria-label="Admin notifications"
                    aria-expanded={adminNotifOpen}
                    className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {adminUnreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#091224]" />
                    )}
                  </button>

                  <AnimatePresence>
                    {adminNotifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden z-40"
                      >
                        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              Executive Alerts
                            </span>
                            {adminUnreadCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                                {adminUnreadCount} new
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleMarkAllAdminRead}
                            className="text-xs font-semibold text-[#4857a8] dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            Mark read
                          </button>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-72 overflow-y-auto">
                          {adminNotifications.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleAdminNotificationClick(item)}
                              className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer ${
                                !item.read ? 'bg-[#eef1fa]/50 dark:bg-indigo-500/10' : ''
                              }`}
                            >
                              <div
                                className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  item.kind === 'fee'
                                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                                    : item.kind === 'attendance'
                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300'
                                    : 'bg-[#eef1fa] text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300'
                                }`}
                              >
                                {item.kind === 'fee' ? (
                                  <CreditCard className="w-4 h-4" />
                                ) : item.kind === 'attendance' ? (
                                  <Clock className="w-4 h-4" />
                                ) : (
                                  <Megaphone className="w-4 h-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                  {item.title}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  {item.meta}
                                </p>
                                <p className="text-[10.5px] text-slate-400 dark:text-slate-500 mt-1">
                                  {item.timeAgo}
                                </p>
                              </div>
                              {!item.read && (
                                <span className="mt-1.5 w-2 h-2 rounded-full bg-[#4857a8] dark:bg-indigo-400 shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Principal Profile Chip */}
                <div className="hidden md:flex items-center gap-2.5 pl-2 pr-2.5 py-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d182e]">
                  <div className="keep-white w-8 h-8 rounded-full bg-gradient-to-br from-[#141933] to-[#4857a8] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                    RJ
                  </div>
                  <div className="leading-tight">
                    <p className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Mrs. Riffat Jabeen
                    </p>
                    <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Principal &amp; Super Admin
                    </p>
                  </div>
                </div>

                {/* Ask Campus AI Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenAssistantDrawer}
                  className="keep-white inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#4857a8] hover:bg-[#3d4b96] shadow-xs transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Ask Campus AI</span>
                  <span className="sm:hidden">AI</span>
                </motion.button>
              </div>
            </div>
          </header>
        ) : isStudent ? (
          <header className="sticky top-0 z-20 bg-white dark:bg-[#091224] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
            <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-7 h-16 flex items-center justify-between gap-3">
              {/* Left: Mobile Menu Trigger + Global Student Search Input */}
              <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div ref={studentSearchRef} className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={studentSearch}
                    onFocus={() => setStudentSearchFocused(true)}
                    onChange={(e) => {
                      setStudentSearch(e.target.value);
                      setStudentSearchFocused(true);
                    }}
                    placeholder="Search subjects, homework, notes, or library books..."
                    aria-label="Search subjects, homework, notes, or library books"
                    className="w-full min-w-0 h-10 pl-10 pr-4 rounded-xl bg-slate-100/85 dark:bg-slate-800/70 border border-transparent focus:border-[#3F5AA6]/40 dark:focus:border-indigo-400/50 focus:bg-white dark:focus:bg-[#0d182e] text-[13px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#3F5AA6]/15 transition-all"
                  />

                  <AnimatePresence>
                    {studentSearchFocused && studentSearch.trim().length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden z-40"
                      >
                        <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Jump to Module
                        </div>
                        {studentSearchMatches.length > 0 ? (
                          <div className="py-1">
                            {studentSearchMatches.map((match) => {
                              const MatchIcon = match.icon;
                              return (
                                <button
                                  key={match.id}
                                  type="button"
                                  onClick={() => {
                                    onSelectTab(match.id);
                                    setStudentSearch('');
                                    setStudentSearchFocused(false);
                                  }}
                                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-[#eef1fa] dark:bg-indigo-500/15 text-[#3F5AA6] dark:text-indigo-300 flex items-center justify-center shrink-0">
                                    <MatchIcon className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                                      {match.label}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                      {match.shortDesc}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                            No matching student modules for &ldquo;{studentSearch}&rdquo;. Try courses, homework, timetable, or library.
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right: Academic Year + Checked In + ThemeToggle + Notifications + Student Chip + Ask Campus AI */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                {/* Academic Year Pill */}
                <div className="hidden 2xl:inline-flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#eef1fa] dark:bg-indigo-500/15 border border-[#dfe5f7] dark:border-indigo-500/25 text-xs font-semibold text-[#3F5AA6] dark:text-indigo-300">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Academic Year: {STUDENT_IDENTITY.academicYear}</span>
                </div>

                {/* Live Checked In Pill */}
                <div className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span>Checked In</span>
                </div>

                {/* Light / Dark Mode Toggle */}
                <ThemeToggle className="hidden sm:inline-flex" />
                <ThemeToggle compact className="sm:hidden" />

                {/* Student Notifications Bell Dropdown */}
                <div ref={studentNotifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setStudentNotifOpen((prev) => !prev)}
                    aria-label="Student notifications"
                    aria-expanded={studentNotifOpen}
                    className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {studentUnreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#091224]" />
                    )}
                  </button>

                  <AnimatePresence>
                    {studentNotifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden z-40"
                      >
                        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              Student Alerts
                            </span>
                            {studentUnreadCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                                {studentUnreadCount} new
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleMarkAllStudentRead}
                            className="text-xs font-semibold text-[#3F5AA6] dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            Mark read
                          </button>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-72 overflow-y-auto">
                          {studentNotifications.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleStudentNotificationClick(item)}
                              className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer ${
                                !item.read ? 'bg-[#eef1fa]/50 dark:bg-indigo-500/10' : ''
                              }`}
                            >
                              <div
                                className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  item.tone === 'amber'
                                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                                    : item.tone === 'emerald'
                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300'
                                    : 'bg-[#eef1fa] text-[#3F5AA6] dark:bg-indigo-500/15 dark:text-indigo-300'
                                }`}
                              >
                                {item.tone === 'amber' ? (
                                  <ClipboardList className="w-4 h-4" />
                                ) : item.tone === 'emerald' ? (
                                  <CalendarDays className="w-4 h-4" />
                                ) : (
                                  <Award className="w-4 h-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                  {item.title}
                                  {item.highlight && (
                                    <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-[#eef1fa] text-[#3F5AA6] dark:bg-indigo-500/20 dark:text-indigo-300">
                                      {item.highlight}
                                    </span>
                                  )}
                                </p>
                                <p className="text-[10.5px] text-slate-400 dark:text-slate-500 mt-1">
                                  {item.timeAgo}
                                </p>
                              </div>
                              {!item.read && (
                                <span className="mt-1.5 w-2 h-2 rounded-full bg-[#3F5AA6] dark:bg-indigo-400 shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Student Profile Chip */}
                <div className="hidden md:flex items-center gap-2.5 pl-2 pr-2.5 py-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d182e]">
                  <div className="keep-white w-8 h-8 rounded-full bg-gradient-to-br from-[#141933] to-[#3F5AA6] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                    {STUDENT_IDENTITY.initials}
                  </div>
                  <div className="leading-tight">
                    <p className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {STUDENT_IDENTITY.name}
                    </p>
                    <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {STUDENT_IDENTITY.gradeSection} • {STUDENT_IDENTITY.rollNo}
                    </p>
                  </div>
                </div>

                {/* Ask Campus AI Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenAssistantDrawer}
                  className="keep-white inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#3F5AA6] hover:bg-[#354c8f] shadow-xs transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Ask Campus AI</span>
                  <span className="sm:hidden">AI</span>
                </motion.button>
              </div>
            </div>
          </header>
        ) : (
        <header className="sticky top-0 z-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0a1326]/90 backdrop-blur-xl transition-colors duration-200">
          <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Trigger + View Heading */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-[#0e2c62] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0e2c62] dark:text-slate-100 truncate">
                    {activeMeta.label}
                  </h1>
                  <span
                    className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${ROLE_BADGE_CLASSES[role]}`}
                  >
                    {profile.label}
                  </span>
                </div>
                <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400 truncate">
                  {activeMeta.shortDesc}
                </p>
              </div>
            </div>

            {/* Right: Term Pill + ThemeToggle + Ask Campus AI + Sign Out */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Term Pill */}
              <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex rounded-full h-2 w-2 bg-[#00a98d]" />
                <Calendar className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                <span className="font-medium text-[#0e2c62] dark:text-slate-100">
                  {isTeacher ? 'Academic Term: 2026–27' : 'Winter Term 2026'}
                </span>
                <span className="text-slate-400 dark:text-slate-500">·</span>
                <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                  13 Dec
                </span>
              </div>

              {/* Teacher Notifications Bell Dropdown */}
              {isTeacher && (
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((prev) => !prev)}
                    aria-label="Teacher notifications"
                    aria-expanded={notifOpen}
                    className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0a1326]" />
                    )}
                  </button>

                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden z-40"
                      >
                        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              Notifications
                            </span>
                            {unreadCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-code font-semibold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                                {unreadCount} new
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-[#0066b3] dark:text-[#38bdf8] hover:underline cursor-pointer"
                          >
                            Mark read
                          </button>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-72 overflow-y-auto">
                          {notifications.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleNotificationClick(item)}
                              className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer ${
                                !item.read ? 'bg-blue-50/40 dark:bg-[#0066b3]/10' : ''
                              }`}
                            >
                              <div
                                className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  item.type === 'submission'
                                    ? 'bg-blue-50 text-[#0066b3] dark:bg-blue-500/15 dark:text-sky-400'
                                    : item.type === 'notice'
                                    ? 'bg-amber-50 text-amber-600 dark:bg-[#fec907]/15 dark:text-[#fec907]'
                                    : 'bg-emerald-50 text-[#00a98d] dark:bg-emerald-500/15 dark:text-teal-400'
                                }`}
                              >
                                {item.type === 'submission' ? (
                                  <FileText className="w-4 h-4" />
                                ) : item.type === 'notice' ? (
                                  <Megaphone className="w-4 h-4" />
                                ) : (
                                  <Clock className="w-4 h-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-slate-800 dark:text-slate-100 leading-snug">
                                  {item.title}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                                  {item.timeAgo}
                                </p>
                              </div>
                              {!item.read && (
                                <span className="mt-1.5 w-2 h-2 rounded-full bg-[#0066b3] dark:bg-[#38bdf8] shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Prominent Light / Dark Theme Toggle (Mobile & Desktop) */}
              <ThemeToggle className="hidden sm:inline-flex" />
              <ThemeToggle compact className="sm:hidden" />

              {/* Ask Campus AI CTA */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenAssistantDrawer}
                className="keep-white brand-gradient inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-white hover:brightness-105 shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Ask Campus AI</span>
                <span className="sm:hidden">AI</span>
              </motion.button>

              {/* Sign Out / Replay Intro */}
              <button
                type="button"
                onClick={onLogout}
                title="Replay Intro / Sign Out"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0e2c62] dark:hover:text-slate-100 bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
                <span className="md:hidden sr-only">Sign Out</span>
              </button>
            </div>
          </div>
        </header>
        )}

        {/* Scrollable Workspace Content */}
        <main
          className={`portal-adaptive-scope flex-1 w-full ${
            isAdmin || isStudent
              ? 'max-w-[1440px] px-4 sm:px-6 lg:px-7 py-6'
              : 'max-w-[1400px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8'
          } mx-auto min-w-0`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
