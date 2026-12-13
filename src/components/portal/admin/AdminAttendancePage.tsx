import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckSquare, Clock, X } from 'lucide-react';

export type RegisterAttendanceStatus = 'Present' | 'Late' | 'Absent';
export type LeaveDecisionStatus = 'Pending' | 'Approved' | 'Declined';

type AttendanceTab = 'students' | 'staff';
type SubmissionStatus = 'Submitted' | 'Pending' | 'Reminded';

interface StudentSectionRow {
  id: string;
  section: string;
  teacher: string;
  total: number;
  present: number;
  absent: number;
  rate: string;
  status: SubmissionStatus;
}

interface StaffDepartmentRow {
  id: string;
  department: string;
  head: string;
  total: number;
  present: number;
  absent: number;
  rate: string;
  status: SubmissionStatus;
}

interface PendingLeaveItem {
  id: string;
  staffName: string;
  department: string;
  leaveType: string;
  dateRange: string;
  status: LeaveDecisionStatus;
}

const INITIAL_STUDENT_SECTIONS: StudentSectionRow[] = [
  {
    id: 'sec-10a',
    section: 'Grade 10-A',
    teacher: 'Ms. Sadia Mehmood',
    total: 36,
    present: 35,
    absent: 1,
    rate: '97.2%',
    status: 'Submitted',
  },
  {
    id: 'sec-10b',
    section: 'Grade 10-B',
    teacher: 'Ms. Hina Farooq',
    total: 36,
    present: 34,
    absent: 2,
    rate: '94.4%',
    status: 'Submitted',
  },
  {
    id: 'sec-9a',
    section: 'Grade 9-A',
    teacher: 'Mr. Kamran Siddiqui',
    total: 35,
    present: 33,
    absent: 2,
    rate: '94.3%',
    status: 'Submitted',
  },
  {
    id: 'sec-8a',
    section: 'Grade 8-A',
    teacher: 'Ms. Zara Cheema',
    total: 34,
    present: 31,
    absent: 3,
    rate: '91.1%',
    status: 'Pending',
  },
  {
    id: 'sec-7a',
    section: 'Grade 7-A',
    teacher: 'Mrs. Bushra Akram',
    total: 32,
    present: 31,
    absent: 1,
    rate: '96.9%',
    status: 'Submitted',
  },
];

const INITIAL_STAFF_DEPARTMENTS: StaffDepartmentRow[] = [
  {
    id: 'dept-stem',
    department: 'STEM & Computing',
    head: 'Ms. Sadia Mehmood',
    total: 18,
    present: 17,
    absent: 1,
    rate: '94.4%',
    status: 'Submitted',
  },
  {
    id: 'dept-math',
    department: 'Mathematics',
    head: 'Mr. Kamran Siddiqui',
    total: 16,
    present: 16,
    absent: 0,
    rate: '100.0%',
    status: 'Submitted',
  },
  {
    id: 'dept-phys',
    department: 'Physical Sciences',
    head: 'Ms. Hina Farooq',
    total: 15,
    present: 14,
    absent: 1,
    rate: '93.3%',
    status: 'Submitted',
  },
  {
    id: 'dept-lang',
    department: 'Languages & Humanities',
    head: 'Mrs. Bushra Akram',
    total: 20,
    present: 19,
    absent: 1,
    rate: '95.0%',
    status: 'Pending',
  },
  {
    id: 'dept-admin',
    department: 'Administration',
    head: 'Mr. Tariq Mahmood',
    total: 16,
    present: 15,
    absent: 1,
    rate: '93.8%',
    status: 'Submitted',
  },
];

const INITIAL_LEAVE_APPROVALS: PendingLeaveItem[] = [
  {
    id: 'lv-staff-1',
    staffName: 'Ms. Hina Farooq',
    department: 'Physical Sciences',
    leaveType: 'Workshop Duty',
    dateRange: '16 Dec 2026',
    status: 'Pending',
  },
  {
    id: 'lv-staff-2',
    staffName: 'Mr. Kamran Siddiqui',
    department: 'Mathematics',
    leaveType: 'Medical Leave',
    dateRange: '15 Dec 2026 (Half Day)',
    status: 'Pending',
  },
  {
    id: 'lv-staff-3',
    staffName: 'Ms. Zara Cheema',
    department: 'Languages & Humanities',
    leaveType: 'Family Event',
    dateRange: '18 Dec 2026',
    status: 'Pending',
  },
];

export function AdminAttendancePage() {
  const [activeTab, setActiveTab] = useState<AttendanceTab>('students');
  const [studentRows, setStudentRows] = useState<StudentSectionRow[]>(INITIAL_STUDENT_SECTIONS);
  const [staffRows, setStaffRows] = useState<StaffDepartmentRow[]>(INITIAL_STAFF_DEPARTMENTS);
  const [leaveItems, setLeaveItems] = useState<PendingLeaveItem[]>(INITIAL_LEAVE_APPROVALS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSendStudentReminder = (row: StudentSectionRow) => {
    setStudentRows((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, status: 'Reminded' } : item))
    );
    setToastMessage(`Reminder sent to ${row.teacher}`);
  };

  const handleSendStaffReminder = (row: StaffDepartmentRow) => {
    setStaffRows((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, status: 'Reminded' } : item))
    );
    setToastMessage(`Reminder sent to ${row.head}`);
  };

  const handleLeaveAction = (id: string, decision: 'Approved' | 'Declined') => {
    const target = leaveItems.find((item) => item.id === id);
    setLeaveItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
    );
    if (target) {
      setToastMessage(
        decision === 'Approved'
          ? `Leave approved for ${target.staffName}`
          : `Leave declined for ${target.staffName}`
      );
    }
  };

  const pendingLeaveCount = leaveItems.filter((item) => item.status === 'Pending').length;

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Campus Attendance Monitor
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Daily class-by-class attendance submission status across the school.
          </p>
        </div>

        {/* Segmented 2-Tab Pill Switcher */}
        <div
          role="tablist"
          aria-label="Attendance monitor view"
          className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'students'}
            onClick={() => setActiveTab('students')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'students'
                ? 'keep-white bg-[#4857a8] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Students (94.8%)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'staff'}
            onClick={() => setActiveTab('staff')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'staff'
                ? 'keep-white bg-[#4857a8] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Teachers &amp; Staff (95.3%)
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'students' ? (
          <motion.div
            key="students-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40">
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      CLASS / SECTION
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      CLASS TEACHER
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      TOTAL
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      PRESENT
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      ABSENT
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      RATE
                    </th>
                    <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
                      LOG STATUS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {studentRows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-4 px-6 text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.section}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.teacher}
                      </td>
                      <td className="py-4 px-6 text-sm font-medium text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap">
                        {row.total}
                      </td>
                      <td className="py-4 px-6 text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {row.present}
                      </td>
                      <td className="py-4 px-6 text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums whitespace-nowrap">
                        {row.absent}
                      </td>
                      <td className="py-4 px-6 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {row.rate}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {row.status === 'Submitted' ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                            Submitted
                          </span>
                        ) : row.status === 'Reminded' ? (
                          <button
                            type="button"
                            onClick={() => handleSendStudentReminder(row)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-[#4857a8] hover:bg-indigo-100/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Reminder Sent
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSendStudentReminder(row)}
                            className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 transition-colors cursor-pointer"
                          >
                            Send Reminder
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="staff-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            {/* Department-wise Staff Attendance Table Card */}
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40">
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        DEPARTMENT
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        DEPARTMENT HEAD
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        TOTAL
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        PRESENT
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        ABSENT
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        RATE
                      </th>
                      <th className="py-3.5 px-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
                        LOG STATUS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {staffRows.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-4 px-6 text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {row.department}
                        </td>
                        <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {row.head}
                        </td>
                        <td className="py-4 px-6 text-sm font-medium text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap">
                          {row.total}
                        </td>
                        <td className="py-4 px-6 text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {row.present}
                        </td>
                        <td className="py-4 px-6 text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums whitespace-nowrap">
                          {row.absent}
                        </td>
                        <td className="py-4 px-6 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                          {row.rate}
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          {row.status === 'Submitted' ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                              Submitted
                            </span>
                          ) : row.status === 'Reminded' ? (
                            <button
                              type="button"
                              onClick={() => handleSendStaffReminder(row)}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-[#4857a8] hover:bg-indigo-100/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Reminder Sent
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendStaffReminder(row)}
                              className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 transition-colors cursor-pointer"
                            >
                              Send Reminder
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Compact Pending Leave Approvals Card */}
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Pending Leave Approvals
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <Clock className="w-3 h-3" />
                    {pendingLeaveCount} Pending
                  </span>
                </div>
                <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">
                  Faculty &amp; Staff Requests
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {leaveItems.map((item) => (
                  <div
                    key={item.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.staffName}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">·</span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {item.department}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.leaveType} · {item.dateRange}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                      {item.status === 'Pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleLeaveAction(item.id, 'Declined')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLeaveAction(item.id, 'Approved')}
                            className="keep-white inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#4857a8] hover:bg-[#3d4a94] transition-colors cursor-pointer shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        </>
                      ) : item.status === 'Approved' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <Check className="w-3.5 h-3.5" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                          <X className="w-3.5 h-3.5" />
                          Declined
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Dark Confirmation Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1a1f36] dark:bg-[#1e243e] border border-white/10 shadow-xl shadow-slate-900/25 max-w-sm"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#4857a8] text-white keep-white shrink-0">
              <CheckSquare className="w-3.5 h-3.5" />
            </span>
            <span className="keep-white text-xs sm:text-sm font-medium text-white">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminAttendancePage;
