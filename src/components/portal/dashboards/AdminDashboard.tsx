import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck2,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  MapPin,
  Megaphone,
  Phone,
  Settings,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import {
  INITIAL_ADMIN_STUDENTS,
  INITIAL_ADMIN_TEACHERS,
  INITIAL_CAMPUS_TIMINGS,
  INITIAL_EDITABLE_VOUCHERS,
  SINGLE_CAMPUS_META,
  type AdminStudentRecord,
  type AdminTeacherRecord,
  type CampusTimingsConfig,
  type EditableStudentVoucher,
} from '../../../data/adminDirectoryData';
import type { PortalTab } from '../../../types/portal';
import { StudentProfileModal } from '../admin/StudentProfileModal';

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
  vouchers: 'educators_admin_vouchers_v1',
} as const;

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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getStatusBadge(status: AdminStudentRecord['status']): string {
  if (status === 'Active') {
    return 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]';
  }
  if (status === 'Probation') {
    return 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300';
  }
  return 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';
}

interface QuickOperationTile {
  tab: PortalTab;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  const [students, setStudents] = useState<AdminStudentRecord[]>(() =>
    readStorage<AdminStudentRecord[]>(STORAGE_KEYS.students, INITIAL_ADMIN_STUDENTS)
  );
  const [teachers, setTeachers] = useState<AdminTeacherRecord[]>(() =>
    readStorage<AdminTeacherRecord[]>(STORAGE_KEYS.teachers, INITIAL_ADMIN_TEACHERS)
  );
  const [timings, setTimings] = useState<CampusTimingsConfig>(() =>
    readStorage<CampusTimingsConfig>(STORAGE_KEYS.timings, INITIAL_CAMPUS_TIMINGS)
  );
  const [notices, setNotices] = useState<AdminNoticeItem[]>(() =>
    readStorage<AdminNoticeItem[]>(STORAGE_KEYS.notices, INITIAL_NOTICES)
  );
  const [vouchers, setVouchers] = useState<EditableStudentVoucher[]>(() =>
    readStorage<EditableStudentVoucher[]>(STORAGE_KEYS.vouchers, INITIAL_EDITABLE_VOUCHERS)
  );
  const [selectedStudent, setSelectedStudent] = useState<AdminStudentRecord | null>(null);

  // Sync live updates when returning from dedicated admin modules or another tab
  useEffect(() => {
    const syncFromStorage = () => {
      setStudents(readStorage<AdminStudentRecord[]>(STORAGE_KEYS.students, INITIAL_ADMIN_STUDENTS));
      setTeachers(readStorage<AdminTeacherRecord[]>(STORAGE_KEYS.teachers, INITIAL_ADMIN_TEACHERS));
      setTimings(readStorage<CampusTimingsConfig>(STORAGE_KEYS.timings, INITIAL_CAMPUS_TIMINGS));
      setNotices(readStorage<AdminNoticeItem[]>(STORAGE_KEYS.notices, INITIAL_NOTICES));
      setVouchers(readStorage<EditableStudentVoucher[]>(STORAGE_KEYS.vouchers, INITIAL_EDITABLE_VOUCHERS));
    };

    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  const summary = useMemo(() => {
    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const newStudents = students.filter((s) => s.status === 'New').length;
    const totalCourses = teachers.reduce((sum, t) => sum + t.courses.length, 0);
    const activeTeachers = teachers.filter((t) => t.status === 'Active').length;
    const paidOrIssued = vouchers.filter((v) => v.status === 'Paid' || v.status === 'Issued').length;
    return {
      activeStudents,
      newStudents,
      totalCourses,
      activeTeachers,
      paidOrIssued,
    };
  }, [students, teachers, vouchers]);

  const kpiCards = [
    {
      id: 'students',
      tab: 'admin-students' as PortalTab,
      label: 'Enrolled Students',
      value: String(students.length),
      sub: `${summary.activeStudents} active · ${summary.newStudents} new enrollment${
        summary.newStudents === 1 ? '' : 's'
      }`,
      icon: Users,
      accentBg: 'bg-[#0066b3]/10 dark:bg-[#0066b3]/20',
      accentText: 'text-[#0066b3] dark:text-[#60b0f4]',
      hoverBorder: 'hover:border-[#0066b3]/50 dark:hover:border-[#0066b3]/60',
    },
    {
      id: 'teachers',
      tab: 'admin-teachers' as PortalTab,
      label: 'Enrolled Teachers',
      value: String(teachers.length),
      sub: `${summary.activeTeachers} active · ${summary.totalCourses} assigned courses`,
      icon: UserCheck,
      accentBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      accentText: 'text-[#008972] dark:text-[#2dd4bf]',
      hoverBorder: 'hover:border-[#00a98d]/50 dark:hover:border-[#00a98d]/60',
    },
    {
      id: 'fees',
      tab: 'fees' as PortalTab,
      label: 'Monthly Fee Collection',
      value: '91.2%',
      sub: `${vouchers.length} editable vouchers · ${summary.paidOrIssued} issued/paid`,
      icon: Wallet,
      accentBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      accentText: 'text-emerald-700 dark:text-emerald-400',
      hoverBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-500/50',
    },
    {
      id: 'attendance',
      tab: 'attendance' as PortalTab,
      label: 'Campus Attendance',
      value: '95.8%',
      sub: 'December 2026 average · Al Ghafoor Campus',
      icon: CalendarCheck2,
      accentBg: 'bg-[#fec907]/15 dark:bg-[#fec907]/15',
      accentText: 'text-amber-700 dark:text-[#fec907]',
      hoverBorder: 'hover:border-amber-400/60 dark:hover:border-[#fec907]/50',
    },
  ];

  const quickOperations: QuickOperationTile[] = [
    {
      tab: 'admin-students',
      title: 'Students Management',
      desc: 'Enroll students, issue credentials & inspect transcripts',
      icon: Users,
      iconBg: 'bg-[#0066b3]/10 dark:bg-[#0066b3]/20',
      iconColor: 'text-[#0066b3] dark:text-[#60b0f4]',
    },
    {
      tab: 'admin-teachers',
      title: 'Teachers Management',
      desc: 'Faculty roster, course syllabi & portal accounts',
      icon: UserCheck,
      iconBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      iconColor: 'text-[#008972] dark:text-[#2dd4bf]',
    },
    {
      tab: 'admin-classes',
      title: 'Classes & Subjects',
      desc: 'Grade sections, subject mapping & weekly loads',
      icon: BookOpen,
      iconBg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      tab: 'attendance',
      title: 'Attendance',
      desc: 'Daily attendance register, streaks & leave approvals',
      icon: CalendarCheck2,
      iconBg: 'bg-[#fec907]/15 dark:bg-[#fec907]/15',
      iconColor: 'text-amber-700 dark:text-[#fec907]',
    },
    {
      tab: 'fees',
      title: 'Fees & Payments',
      desc: 'Edit student vouchers, discounts & 1Link PSID',
      icon: CreditCard,
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      iconColor: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      tab: 'academics',
      title: 'Examinations & Results',
      desc: 'Class analytics, grade curves & BISE readiness',
      icon: Award,
      iconBg: 'bg-violet-500/10 dark:bg-violet-500/20',
      iconColor: 'text-violet-600 dark:text-violet-400',
    },
    {
      tab: 'admin-announcements',
      title: 'Announcements',
      desc: 'Broadcast circulars to parents, faculty & students',
      icon: Megaphone,
      iconBg: 'bg-rose-500/10 dark:bg-rose-500/15',
      iconColor: 'text-rose-600 dark:text-rose-400',
    },
    {
      tab: 'admin-settings',
      title: 'Settings',
      desc: 'Winter/Summer school hours & campus policies',
      icon: Settings,
      iconBg: 'bg-slate-500/10 dark:bg-slate-700/40',
      iconColor: 'text-slate-700 dark:text-slate-300',
    },
  ];

  const recentStudents = students.slice(0, 4);
  const recentNotices = notices.slice(0, 3);
  const isWinter = timings.activeSeason === 'Winter';

  return (
    <div className="space-y-6">
      {/* 1. Executive Welcome Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: MOTION_EASE }}
        className={`${CARD_BASE} p-5 sm:p-6`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 min-w-0">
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

              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#0e2c62] sm:text-2xl dark:text-slate-50">
                Welcome back, Mrs. Riffat Jabeen
              </h2>

              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  The Educators — {SINGLE_CAMPUS_META.campusName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#00a98d]" />
                  {SINGLE_CAMPUS_META.address}
                </span>
                <span className="inline-flex items-center gap-1 font-mono-code">
                  <Phone className="h-3 w-3 text-[#0066b3] dark:text-[#60b0f4]" />
                  {SINGLE_CAMPUS_META.phone}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Live Active Timings Pill */}
            <button
              type="button"
              onClick={() => onNavigate('admin-settings')}
              title="Edit campus timings in Settings"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#0066b3]/40 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#00a98d]/50 transition-colors cursor-pointer"
            >
              {isWinter ? (
                <Snowflake className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-500" />
              )}
              <span className="font-semibold text-[#0e2c62] dark:text-slate-100">
                {timings.activeSeason}
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-mono-code text-[11.5px]">
                {formatTime12h(timings.monThuStart)} – {formatTime12h(timings.monThuEnd)}
              </span>
            </button>

            {/* Ask Campus AI CTA */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenAssistant}
              className="keep-white inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 transition-all cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask Campus AI
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* 2. Four Crisp Clickable Executive KPI Cards */}
      <section aria-label="Campus Key Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04, ease: MOTION_EASE }}
              whileHover={{ y: -2 }}
              onClick={() => onNavigate(card.tab)}
              className={`group ${CARD_BASE} ${card.hoverBorder} p-5 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0066b3]/30`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accentBg}`}>
                  <Icon className={`h-5 w-5 ${card.accentText}`} />
                </div>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 group-hover:bg-slate-100 group-hover:text-[#0e2c62] dark:text-slate-500 dark:group-hover:bg-slate-800 dark:group-hover:text-slate-100 transition-colors">
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#0e2c62] dark:text-slate-50">
                  {card.value}
                </p>
                <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                  {card.sub}
                </p>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* 3. Quick Operations Grid (Clean 4x2 Shortcut Tiles) */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.08, ease: MOTION_EASE }}
        className={`${CARD_BASE} p-5 sm:p-6`}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-[#0e2c62] sm:text-base dark:text-slate-100">
              Quick Operations
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Direct access to every Al Ghafoor Campus management module
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
            8 Modules
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickOperations.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-left hover:border-[#0066b3]/40 hover:bg-white dark:border-slate-800 dark:bg-[#0d182e]/70 dark:hover:border-[#00a98d]/50 dark:hover:bg-[#101f3a] transition-all cursor-pointer"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconBg}`}
                >
                  <Icon className={`h-[18px] w-[18px] ${item.iconColor}`} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[13px] font-semibold text-[#0e2c62] dark:text-slate-100 truncate">
                      {item.title}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#0066b3] dark:group-hover:text-[#38bdf8] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400 line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* 4. Clean Two-Column Executive Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recent Enrolled Students (4-Row Preview) */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.12, ease: MOTION_EASE }}
          className={`${CARD_BASE} lg:col-span-7 flex flex-col`}
        >
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-[#0e2c62] sm:text-base dark:text-slate-100">
                Recent Enrolled Students
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any student to view credentials &amp; subject breakdown
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('admin-students')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0066b3] hover:bg-[#0066b3]/8 dark:text-[#60b0f4] dark:hover:bg-[#0066b3]/15 transition-colors cursor-pointer shrink-0"
            >
              Manage All Students
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
            {recentStudents.map((student) => (
              <div
                key={student.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedStudent(student)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedStudent(student);
                  }
                }}
                className="group flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/90 dark:hover:bg-slate-800/35 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0e2c62]/8 text-xs font-bold text-[#0e2c62] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                    {getInitials(student.name)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {student.name}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${getStatusBadge(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </div>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11.5px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono-code text-[11px]">{student.rollNo}</span>
                      <span>·</span>
                      <span>
                        {student.grade} ({student.section})
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:block text-right">
                    <p className="text-xs font-bold text-[#0e2c62] dark:text-slate-100">
                      {student.overallPct.toFixed(1)}%
                    </p>
                    <p className="text-[10.5px] text-slate-400 dark:text-slate-500">
                      {student.attendanceRate.toFixed(0)}% att.
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-600 group-hover:border-[#0066b3]/40 group-hover:text-[#0066b3] dark:border-slate-700/80 dark:bg-[#0d182e] dark:text-slate-300 dark:group-hover:border-[#00a98d]/50 dark:group-hover:text-[#2dd4bf] transition-colors">
                    <Eye className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Profile</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Right: Recent Announcements & Campus Timings */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.16, ease: MOTION_EASE }}
          className="lg:col-span-5 space-y-5 flex flex-col"
        >
          {/* Recent Announcements Card */}
          <div className={`${CARD_BASE} flex flex-col`}>
            <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 min-w-0">
                <Megaphone className="h-4 w-4 text-[#0066b3] dark:text-[#60b0f4] shrink-0" />
                <h3 className="text-sm font-bold tracking-tight text-[#0e2c62] dark:text-slate-100 truncate">
                  Recent Announcements
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('admin-announcements')}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#0066b3] hover:bg-[#0066b3]/8 dark:text-[#60b0f4] dark:hover:bg-[#0066b3]/15 transition-colors cursor-pointer shrink-0"
              >
                Manage Announcements
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentNotices.map((notice) => (
                <div key={notice.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          notice.priority === 'High'
                            ? 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {notice.target}
                      </span>
                      {notice.priority === 'High' && (
                        <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                          Priority
                        </span>
                      )}
                    </div>
                    <span className="text-[10.5px] text-slate-400 dark:text-slate-500 shrink-0">
                      {notice.createdAt}
                    </span>
                  </div>

                  <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {notice.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {notice.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Campus Timings Snapshot Card */}
          <div className={`${CARD_BASE} p-5`}>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#00a98d] shrink-0" />
                <h3 className="text-sm font-bold tracking-tight text-[#0e2c62] dark:text-slate-100">
                  Campus Timings
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0066b3]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                  {isWinter ? <Snowflake className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
                  {timings.activeSeason}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('admin-settings')}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#0066b3] hover:bg-[#0066b3]/8 dark:text-[#60b0f4] dark:hover:bg-[#0066b3]/15 transition-colors cursor-pointer shrink-0"
              >
                Edit Settings
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0d182e]">
                <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Mon – Thu
                </p>
                <p className="mt-0.5 font-mono-code text-xs font-semibold text-[#0e2c62] dark:text-slate-100">
                  {formatTime12h(timings.monThuStart)} – {formatTime12h(timings.monThuEnd)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0d182e]">
                <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Friday
                </p>
                <p className="mt-0.5 font-mono-code text-xs font-semibold text-[#0e2c62] dark:text-slate-100">
                  {formatTime12h(timings.fridayStart)} – {formatTime12h(timings.fridayEnd)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[11.5px] text-slate-500 dark:text-slate-400">
              Gates open at{' '}
              <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-200">
                {subtractMinutes(timings.monThuStart, timings.gateOpensBeforeMin)}
              </span>{' '}
              · Morning assembly {timings.assemblyMinutes} min
            </p>
          </div>
        </motion.section>
      </div>

      {/* Student Profile Quick-Inspect Modal */}
      <StudentProfileModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
};

export default AdminDashboard;
