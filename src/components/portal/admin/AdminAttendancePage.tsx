import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck2,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Save,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  INITIAL_ADMIN_STUDENTS,
  SINGLE_CAMPUS_META,
} from '../../../data/adminDirectoryData';

export type RegisterAttendanceStatus = 'Present' | 'Late' | 'Absent';
export type LeaveDecisionStatus = 'Pending' | 'Approved' | 'Declined';

type ClassKey = 'Grade 10 Emerald' | 'Grade 9 Sapphire' | 'Grade 8 Pearl';

interface AttendanceStudentRow {
  id: string;
  rollNo: string;
  name: string;
  classKey: ClassKey;
  guardianPhone: string;
  termAttendancePct: number;
  status: RegisterAttendanceStatus;
  checkInNote: string;
}

interface LeaveApplicationItem {
  id: string;
  refNo: string;
  applicantName: string;
  applicantType: 'Student' | 'Faculty';
  affiliation: string;
  category: 'Medical Leave' | 'Family Event' | 'Workshop Duty';
  dateRange: string;
  reason: string;
  submittedAt: string;
  status: LeaveDecisionStatus;
}

const CLASS_KEYS: ClassKey[] = ['Grade 10 Emerald', 'Grade 9 Sapphire', 'Grade 8 Pearl'];

const CLASS_METADATA: Record<ClassKey, { room: string; classTeacher: string }> = {
  'Grade 10 Emerald': { room: 'Room 14', classTeacher: 'Ms. Sadia Mehmood' },
  'Grade 9 Sapphire': { room: 'Room 12', classTeacher: 'Mr. Kamran Siddiqui' },
  'Grade 8 Pearl': { room: 'Room 09', classTeacher: 'Ms. Hina Farooq' },
};

function buildInitialRoster(): AttendanceStudentRow[] {
  const fromDirectory: AttendanceStudentRow[] = INITIAL_ADMIN_STUDENTS.filter((s) =>
    CLASS_KEYS.includes(`${s.grade} ${s.section}` as ClassKey)
  ).map((s) => {
    const classKey = `${s.grade} ${s.section}` as ClassKey;
    const initialStatus: RegisterAttendanceStatus =
      s.id === 'stu-4' ? 'Absent' : s.id === 'stu-2' ? 'Late' : 'Present';
    return {
      id: s.id,
      rollNo: s.rollNo,
      name: s.name,
      classKey,
      guardianPhone: s.guardianPhone,
      termAttendancePct: s.attendanceRate,
      status: initialStatus,
      checkInNote:
        initialStatus === 'Present'
          ? '07:59 AM · Gate 1'
          : initialStatus === 'Late'
          ? '08:23 AM · Fog Advisory'
          : 'Not Checked In',
    };
  });

  const additionalStudents: AttendanceStudentRow[] = [
    // Grade 10 Emerald extras
    {
      id: 'att-10-3',
      rollNo: 'EDU-26-0848',
      name: 'Hira Naveed',
      classKey: 'Grade 10 Emerald',
      guardianPhone: '0321-7654109',
      termAttendancePct: 97.1,
      status: 'Present',
      checkInNote: '08:01 AM · Gate 1',
    },
    {
      id: 'att-10-4',
      rollNo: 'EDU-26-0850',
      name: 'Usman Ghani',
      classKey: 'Grade 10 Emerald',
      guardianPhone: '0300-7614902',
      termAttendancePct: 91.4,
      status: 'Present',
      checkInNote: '08:05 AM · Gate 1',
    },
    {
      id: 'att-10-5',
      rollNo: 'EDU-26-0854',
      name: 'Maryam Asif',
      classKey: 'Grade 10 Emerald',
      guardianPhone: '0301-7120045',
      termAttendancePct: 95.8,
      status: 'Present',
      checkInNote: '07:55 AM · Gate 1',
    },
    {
      id: 'att-10-6',
      rollNo: 'EDU-26-0857',
      name: 'Abdul Rehman Butt',
      classKey: 'Grade 10 Emerald',
      guardianPhone: '0333-8662310',
      termAttendancePct: 94.0,
      status: 'Present',
      checkInNote: '08:02 AM · Gate 1',
    },
    // Grade 9 Sapphire extras
    {
      id: 'att-9-3',
      rollNo: 'EDU-26-0863',
      name: 'Danish Ali',
      classKey: 'Grade 9 Sapphire',
      guardianPhone: '0302-6619044',
      termAttendancePct: 89.6,
      status: 'Late',
      checkInNote: '08:21 AM · Late Pass',
    },
    {
      id: 'att-9-4',
      rollNo: 'EDU-26-0866',
      name: 'Amina Rasheed',
      classKey: 'Grade 9 Sapphire',
      guardianPhone: '0300-6642019',
      termAttendancePct: 96.7,
      status: 'Present',
      checkInNote: '07:57 AM · Gate 1',
    },
    {
      id: 'att-9-5',
      rollNo: 'EDU-26-0869',
      name: 'Hassan Raza Gill',
      classKey: 'Grade 9 Sapphire',
      guardianPhone: '0321-8660942',
      termAttendancePct: 93.2,
      status: 'Present',
      checkInNote: '08:04 AM · Gate 1',
    },
    {
      id: 'att-9-6',
      rollNo: 'EDU-26-0871',
      name: 'Maham Sikandar',
      classKey: 'Grade 9 Sapphire',
      guardianPhone: '0334-7712095',
      termAttendancePct: 97.5,
      status: 'Present',
      checkInNote: '07:53 AM · Gate 1',
    },
    // Grade 8 Pearl extras
    {
      id: 'att-8-2',
      rollNo: 'EDU-26-0875',
      name: 'Taha Nadeem',
      classKey: 'Grade 8 Pearl',
      guardianPhone: '0301-8664120',
      termAttendancePct: 90.8,
      status: 'Present',
      checkInNote: '08:06 AM · Gate 1',
    },
    {
      id: 'att-8-3',
      rollNo: 'EDU-26-0878',
      name: 'Areesha Imran',
      classKey: 'Grade 8 Pearl',
      guardianPhone: '0300-7419905',
      termAttendancePct: 96.9,
      status: 'Present',
      checkInNote: '07:56 AM · Gate 1',
    },
    {
      id: 'att-8-4',
      rollNo: 'EDU-26-0881',
      name: 'Zain Ul Abideen',
      classKey: 'Grade 8 Pearl',
      guardianPhone: '0322-7651094',
      termAttendancePct: 94.5,
      status: 'Present',
      checkInNote: '08:00 AM · Gate 1',
    },
    {
      id: 'att-8-5',
      rollNo: 'EDU-26-0884',
      name: 'Laiba Shafiq',
      classKey: 'Grade 8 Pearl',
      guardianPhone: '0333-6540198',
      termAttendancePct: 98.0,
      status: 'Present',
      checkInNote: '07:52 AM · Gate 1',
    },
    {
      id: 'att-8-6',
      rollNo: 'EDU-26-0887',
      name: 'Muneeb Ahmad',
      classKey: 'Grade 8 Pearl',
      guardianPhone: '0312-7102944',
      termAttendancePct: 92.1,
      status: 'Present',
      checkInNote: '08:07 AM · Gate 1',
    },
  ];

  // Combine in clean class order
  return [...fromDirectory, ...additionalStudents];
}

const INITIAL_LEAVE_REQUESTS: LeaveApplicationItem[] = [
  {
    id: 'lv-1',
    refNo: 'LV-2026-4108',
    applicantName: 'Hamza Shahzad',
    applicantType: 'Student',
    affiliation: 'Grade 9 Sapphire · Roll EDU-26-0860',
    category: 'Medical Leave',
    dateRange: '13 Dec – 14 Dec 2026',
    reason: 'Recovering from seasonal fever; pediatrician prescription attached by guardian.',
    submittedAt: 'Today · 08:12 AM',
    status: 'Pending',
  },
  {
    id: 'lv-2',
    refNo: 'LV-2026-4112',
    applicantName: 'Ms. Hina Farooq',
    applicantType: 'Faculty',
    affiliation: 'Physics Coordinator · Physical Sciences',
    category: 'Workshop Duty',
    dateRange: '16 Dec 2026',
    reason: 'Representing Al Ghafoor Campus at Beaconhouse Regional STEM Lab Calibration Seminar, Lahore.',
    submittedAt: 'Today · 08:35 AM',
    status: 'Pending',
  },
  {
    id: 'lv-3',
    refNo: 'LV-2026-4115',
    applicantName: 'Ayesha Tariq',
    applicantType: 'Student',
    affiliation: 'Grade 10 Emerald · Roll EDU-26-0842',
    category: 'Family Event',
    dateRange: '17 Dec 2026',
    reason: 'Elder sister’s university convocation ceremony in Islamabad; homework submitted early.',
    submittedAt: 'Today · 08:48 AM',
    status: 'Pending',
  },
  {
    id: 'lv-4',
    refNo: 'LV-2026-4119',
    applicantName: 'Mr. Kamran Siddiqui',
    applicantType: 'Faculty',
    affiliation: 'Senior Mathematics Lead · Mathematics',
    category: 'Medical Leave',
    dateRange: '15 Dec 2026 (Half Day)',
    reason: 'Scheduled dental appointment after 11:30 AM; Grade 10 math period swapped with Ms. Sadia.',
    submittedAt: 'Yesterday · 04:15 PM',
    status: 'Pending',
  },
];

// Other campus sections outside the 3 live interactive registers (1,240 total - 18 in register = 1,222)
const OTHER_SECTIONS_PRESENT = 1173; // 1173 + 15 initial present = 1188 => 1188 / 1240 = 95.8%
const OTHER_SECTIONS_LATE = 18;
const OTHER_SECTIONS_ABSENT = 31;
const TOTAL_CAMPUS_STRENGTH = 1240;

export function AdminAttendancePage() {
  const [selectedClass, setSelectedClass] = useState<ClassKey>('Grade 10 Emerald');
  const [roster, setRoster] = useState<AttendanceStudentRow[]>(() => buildInitialRoster());
  const [leaveRequests, setLeaveRequests] = useState<LeaveApplicationItem[]>(INITIAL_LEAVE_REQUESTS);
  const [leaveFilter, setLeaveFilter] = useState<'All' | 'Pending' | 'Reviewed'>('All');
  const [lastSavedByClass, setLastSavedByClass] = useState<Partial<Record<ClassKey, string>>>({});
  const [toast, setToast] = useState<{ title: string; detail: string; tone: 'emerald' | 'blue' | 'amber' } | null>(
    null
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeRoster = useMemo(
    () => roster.filter((student) => student.classKey === selectedClass),
    [roster, selectedClass]
  );

  const activeClassCounts = useMemo(() => {
    const present = activeRoster.filter((s) => s.status === 'Present').length;
    const late = activeRoster.filter((s) => s.status === 'Late').length;
    const absent = activeRoster.filter((s) => s.status === 'Absent').length;
    return { present, late, absent, total: activeRoster.length };
  }, [activeRoster]);

  const campusKpis = useMemo(() => {
    const regPresent = roster.filter((s) => s.status === 'Present').length;
    const regLate = roster.filter((s) => s.status === 'Late').length;
    const regAbsent = roster.filter((s) => s.status === 'Absent').length;

    const totalPresent = OTHER_SECTIONS_PRESENT + regPresent;
    const totalLate = OTHER_SECTIONS_LATE + regLate;
    const totalAbsent = OTHER_SECTIONS_ABSENT + regAbsent;
    const attendanceRate = ((totalPresent / TOTAL_CAMPUS_STRENGTH) * 100).toFixed(1);
    const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length;

    return {
      attendanceRate,
      totalPresent,
      totalLate,
      totalAbsent,
      pendingLeaves,
    };
  }, [roster, leaveRequests]);

  const filteredLeaves = useMemo(() => {
    if (leaveFilter === 'Pending') return leaveRequests.filter((l) => l.status === 'Pending');
    if (leaveFilter === 'Reviewed') return leaveRequests.filter((l) => l.status !== 'Pending');
    return leaveRequests;
  }, [leaveRequests, leaveFilter]);

  const handleStatusChange = (studentId: string, nextStatus: RegisterAttendanceStatus) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setRoster((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        return {
          ...student,
          status: nextStatus,
          checkInNote:
            nextStatus === 'Present'
              ? `${nowTime} · Verified`
              : nextStatus === 'Late'
              ? `${nowTime} · Marked Late`
              : 'Marked Absent',
        };
      })
    );
  };

  const handleMarkAllPresent = () => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setRoster((prev) =>
      prev.map((student) =>
        student.classKey === selectedClass
          ? { ...student, status: 'Present', checkInNote: `${nowTime} · Bulk Present` }
          : student
      )
    );
    setToast({
      title: `All Students Marked Present — ${selectedClass}`,
      detail: `${activeRoster.length} students updated to Present · Click "Save Register" to commit ledger.`,
      tone: 'blue',
    });
  };

  const handleSaveRegister = () => {
    const stamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastSavedByClass((prev) => ({ ...prev, [selectedClass]: stamp }));
    setToast({
      title: `Attendance Register Saved — ${selectedClass}`,
      detail: `Committed at ${stamp} · ${activeClassCounts.present} Present, ${activeClassCounts.late} Late, ${activeClassCounts.absent} Absent`,
      tone: 'emerald',
    });
  };

  const handleLeaveDecision = (leaveId: string, decision: 'Approved' | 'Declined') => {
    const target = leaveRequests.find((l) => l.id === leaveId);
    setLeaveRequests((prev) =>
      prev.map((item) => (item.id === leaveId ? { ...item, status: decision } : item))
    );
    if (target) {
      setToast({
        title: `Leave Request ${decision} — ${target.applicantName}`,
        detail: `${target.refNo} · ${target.category} (${target.dateRange})`,
        tone: decision === 'Approved' ? 'emerald' : 'amber',
      });
    }
  };

  const classMeta = CLASS_METADATA[selectedClass];

  return (
    <div className="space-y-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
            Admin Attendance Control Center · {SINGLE_CAMPUS_META.campusName}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Daily Register &amp; Leave Approvals
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Monitor live campus attendance, update section registers, and action student &amp; faculty leave requests.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 text-xs font-mono-code text-slate-600 dark:text-slate-300 self-start sm:self-auto shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#00a98d] animate-pulse" />
          <span>Winter Term · 13 Dec 2026</span>
        </div>
      </div>

      {/* Live Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              toast.tone === 'emerald'
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30'
                : toast.tone === 'blue'
                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30'
                : 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  toast.tone === 'emerald'
                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-[#00a98d] dark:text-emerald-300'
                    : toast.tone === 'blue'
                    ? 'bg-blue-100 dark:bg-blue-500/20 text-[#0066b3] dark:text-blue-300'
                    : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-[#fec907]'
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {toast.title}
                </p>
                <p className="text-xs font-mono-code text-slate-600 dark:text-slate-300 mt-0.5">
                  {toast.detail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium text-slate-700 dark:text-slate-200 hover:underline self-end sm:self-auto px-2 py-1 rounded-lg cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 p-5 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Campus Attendance Today
            </span>
            <ShieldCheck className="w-4 h-4 text-[#00a98d] dark:text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {campusKpis.attendanceRate}%
          </p>
          <p className="text-[11px] font-mono-code text-[#00a98d] dark:text-emerald-400">
            Al Ghafoor Campus · Live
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
              Present Students
            </span>
            <UserCheck className="w-4 h-4 text-[#0066b3] dark:text-[#38bdf8]" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {campusKpis.totalPresent.toLocaleString()}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              / {TOTAL_CAMPUS_STRENGTH.toLocaleString()}
            </span>
          </p>
          <p className="text-[11px] font-mono-code text-[#0066b3] dark:text-[#38bdf8]">
            84 / 84 Faculty On Duty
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
              Late / Absent Today
            </span>
            <UserX className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {campusKpis.totalLate}{' '}
            <span className="text-sm font-normal text-amber-600 dark:text-[#fec907]">Late</span> ·{' '}
            {campusKpis.totalAbsent}{' '}
            <span className="text-sm font-normal text-rose-600 dark:text-rose-400">Absent</span>
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            SMS alerts queued for absentees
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
              Pending Leave Approvals
            </span>
            <Clock className="w-4 h-4 text-amber-500 dark:text-[#fec907]" />
          </div>
          <p
            className={`font-display text-2xl sm:text-3xl font-bold ${
              campusKpis.pendingLeaves > 0
                ? 'text-amber-600 dark:text-[#fec907]'
                : 'text-[#00a98d] dark:text-emerald-400'
            }`}
          >
            {campusKpis.pendingLeaves}
          </p>
          <p className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            {campusKpis.pendingLeaves === 0
              ? 'All leave requests cleared'
              : 'Awaiting Principal review'}
          </p>
        </motion.div>
      </section>

      {/* Main Grid: Class Attendance Register (7 cols) + Leave Approvals Queue (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Class Attendance Register */}
        <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-[#0066b3] dark:text-[#38bdf8] font-semibold">
                  Interactive Register
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  Class Attendance Register
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-[#00a98d] hover:bg-emerald-100/80 border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 dark:hover:bg-emerald-500/25 transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark All Present
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveRegister}
                  className="keep-white inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0e2c62] hover:bg-[#13387a] dark:bg-[#0066b3] dark:hover:bg-[#0077d1] transition-colors shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Register
                </motion.button>
              </div>
            </div>

            {/* Class Selector Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select class register">
                {CLASS_KEYS.map((key) => {
                  const active = selectedClass === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedClass(key)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'keep-white bg-[#0066b3] text-white border-[#0066b3] shadow-xs'
                          : 'bg-slate-50 dark:bg-[#071020] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {key}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
                {classMeta.room} · {classMeta.classTeacher}
              </div>
            </div>

            {/* Mini Class Summary Bar */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl px-3 py-2 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 flex items-center justify-between">
                <span className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                  Present
                </span>
                <span className="font-mono-code text-sm font-bold text-[#00a98d] dark:text-emerald-300">
                  {activeClassCounts.present}
                </span>
              </div>
              <div className="rounded-xl px-3 py-2 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 flex items-center justify-between">
                <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                  Late
                </span>
                <span className="font-mono-code text-sm font-bold text-amber-700 dark:text-[#fec907]">
                  {activeClassCounts.late}
                </span>
              </div>
              <div className="rounded-xl px-3 py-2 bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/25 flex items-center justify-between">
                <span className="text-[11px] font-medium text-rose-800 dark:text-rose-300">
                  Absent
                </span>
                <span className="font-mono-code text-sm font-bold text-rose-700 dark:text-rose-300">
                  {activeClassCounts.absent}
                </span>
              </div>
            </div>
          </div>

          {/* Student Roster List */}
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {activeRoster.map((student) => (
              <div
                key={student.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {student.name}
                    </p>
                    <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
                      {student.rollNo}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono-code">{student.checkInNote}</span>
                    <span>· Term Avg: {student.termAttendancePct.toFixed(1)}%</span>
                    <span>· {student.guardianPhone}</span>
                  </div>
                </div>

                {/* Present / Late / Absent Segmented Control */}
                <div
                  className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#071020] border border-slate-200/80 dark:border-slate-800 shrink-0 self-start sm:self-auto"
                  role="group"
                  aria-label={`Attendance status for ${student.name}`}
                >
                  {(['Present', 'Late', 'Absent'] as const).map((option) => {
                    const selected = student.status === option;
                    const activeClasses =
                      option === 'Present'
                        ? 'keep-white bg-[#00a98d] text-white shadow-xs'
                        : option === 'Late'
                        ? 'bg-[#fec907] text-slate-950 font-bold shadow-xs'
                        : 'keep-white bg-rose-600 text-white shadow-xs';

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleStatusChange(student.id, option)}
                        aria-pressed={selected}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          selected
                            ? activeClasses
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Register Footer */}
          <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-[#071020]/80 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
              {activeClassCounts.total} students in {selectedClass}
            </span>
            <span>
              {lastSavedByClass[selectedClass] ? (
                <span className="text-[#00a98d] dark:text-emerald-400 font-semibold">
                  Last saved at {lastSavedByClass[selectedClass]}
                </span>
              ) : (
                'Unsaved changes pending commit'
              )}
            </span>
          </div>
        </div>

        {/* Pending Leave Requests Queue */}
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-amber-600 dark:text-[#fec907] font-semibold">
                  Approval Queue
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  Pending Leave Requests
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono-code font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-[#fec907] dark:border-amber-500/30">
                <ClipboardCheck className="w-3.5 h-3.5" />
                {campusKpis.pendingLeaves} Open
              </span>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2">
              {(['All', 'Pending', 'Reviewed'] as const).map((tab) => {
                const active = leaveFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setLeaveFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-[#0066b3] dark:text-white keep-white'
                        : 'bg-slate-100 dark:bg-[#071020] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {filteredLeaves.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-[#00a98d] mx-auto flex items-center justify-center">
                  <CalendarCheck2 className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No leave requests in this view
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All campus leave applications are up to date.
                </p>
              </div>
            ) : (
              filteredLeaves.map((leave) => {
                const statusBadge =
                  leave.status === 'Pending'
                    ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-[#fec907] dark:border-amber-500/30'
                    : leave.status === 'Approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                    : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';

                return (
                  <div key={leave.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {leave.applicantName}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono-code font-semibold border ${
                              leave.applicantType === 'Faculty'
                                ? 'bg-blue-50 text-[#0066b3] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30'
                                : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {leave.applicantType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {leave.affiliation}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono-code font-semibold border shrink-0 ${statusBadge}`}
                      >
                        {leave.status}
                      </span>
                    </div>

                    <div className="rounded-xl p-3 bg-slate-50 dark:bg-[#071020] border border-slate-200/70 dark:border-slate-800/80 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                          <FileText className="w-3.5 h-3.5 text-[#0066b3] dark:text-[#38bdf8]" />
                          {leave.category}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {leave.dateRange}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {leave.reason}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] font-mono-code text-slate-400 dark:text-slate-500">
                        {leave.refNo} · {leave.submittedAt}
                      </span>

                      {leave.status === 'Pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleLeaveDecision(leave.id, 'Declined')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 border border-rose-200/80 dark:border-rose-500/30 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLeaveDecision(leave.id, 'Approved')}
                            className="keep-white inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#00a98d] hover:bg-[#00947b] transition-colors shadow-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono-code font-medium text-slate-500 dark:text-slate-400">
                          {leave.status === 'Approved' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#00a98d]" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          Decision recorded
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminAttendancePage;
