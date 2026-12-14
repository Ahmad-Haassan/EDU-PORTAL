import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  BellRing,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_ASSIGNMENTS,
  INITIAL_TEACHER_FEE_RECORDS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  type TeacherFeeChallanRecord,
} from '../../../data/teacherWorkspaceData';
import type { PortalTab } from '../../../types/portal';

export interface TeacherFeesAssignmentsPageProps {
  onNavigate?: (tab: PortalTab) => void;
}

type ClassFilterOption = 'All' | 'Grade 10-A' | 'Grade 10-B' | 'Grade 9-A';
type FeeStatusFilter = 'All' | 'Paid' | 'Pending' | 'Overdue';

interface ToastState {
  id: number;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}

const CLASS_FILTERS: ClassFilterOption[] = ['All', 'Grade 10-A', 'Grade 10-B', 'Grade 9-A'];
const FEE_STATUS_FILTERS: FeeStatusFilter[] = ['All', 'Paid', 'Pending', 'Overdue'];

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function loadPersistedFeeRecords(): TeacherFeeChallanRecord[] {
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.feeRecords);
    if (!raw) return INITIAL_TEACHER_FEE_RECORDS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as TeacherFeeChallanRecord[];
    }
    return INITIAL_TEACHER_FEE_RECORDS;
  } catch {
    return INITIAL_TEACHER_FEE_RECORDS;
  }
}

export function TeacherFeesAssignmentsPage({ onNavigate }: TeacherFeesAssignmentsPageProps) {
  const [records, setRecords] = useState<TeacherFeeChallanRecord[]>(() => loadPersistedFeeRecords());
  const [selectedClass, setSelectedClass] = useState<ClassFilterOption>('All');
  const [statusFilter, setStatusFilter] = useState<FeeStatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<TeacherFeeChallanRecord | null>(null);
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_STORAGE_KEYS.feeRecords, JSON.stringify(records));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [records]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (title: string, description?: string, tone: ToastState['tone'] = 'success') => {
    setToast({
      id: Date.now(),
      title,
      description,
      tone,
    });
  };

  // Records filtered by top class pills (drives KPI cards)
  const classScopedRecords = useMemo(() => {
    if (selectedClass === 'All') return records;
    return records.filter((rec) => rec.classSection === selectedClass);
  }, [records, selectedClass]);

  // Records filtered further by table search and fee status
  const visibleRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return classScopedRecords.filter((rec) => {
      const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
      const matchesQuery =
        !query ||
        rec.studentName.toLowerCase().includes(query) ||
        rec.invoiceNo.toLowerCase().includes(query) ||
        rec.rollNo.toLowerCase().includes(query) ||
        rec.termDescription.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [classScopedRecords, statusFilter, searchQuery]);

  // KPI metrics computed from classScopedRecords
  const kpiStats = useMemo(() => {
    const totalFeePkr = classScopedRecords.reduce((sum, rec) => sum + rec.amountPkr, 0);
    const paidRecords = classScopedRecords.filter((rec) => rec.status === 'Paid');
    const totalPaidPkr = paidRecords.reduce((sum, rec) => sum + rec.amountPkr, 0);
    const pendingBalancePkr = classScopedRecords
      .filter((rec) => rec.status !== 'Paid')
      .reduce((sum, rec) => sum + rec.amountPkr, 0);
    const clearedStudentsCount = classScopedRecords.filter(
      (rec) => rec.assignmentClearance === 'Cleared'
    ).length;
    const pendingAssignmentsCount = classScopedRecords.filter(
      (rec) => rec.assignmentClearance === 'Pending Review'
    ).length;
    const overdueCount = classScopedRecords.filter((rec) => rec.status === 'Overdue').length;

    return {
      totalFeePkr,
      totalPaidPkr,
      pendingBalancePkr,
      paidCount: paidRecords.length,
      totalCount: classScopedRecords.length,
      clearedStudentsCount,
      pendingAssignmentsCount,
      overdueCount,
    };
  }, [classScopedRecords]);

  // Active assignments for the readiness strip
  const filteredAssignments = useMemo(() => {
    if (selectedClass === 'All') return INITIAL_TEACHER_ASSIGNMENTS;
    return INITIAL_TEACHER_ASSIGNMENTS.filter((item) => item.classBadge.startsWith(selectedClass));
  }, [selectedClass]);

  const handleToggleClearance = (record: TeacherFeeChallanRecord) => {
    const nextClearance: TeacherFeeChallanRecord['assignmentClearance'] =
      record.assignmentClearance === 'Cleared' ? 'Pending Review' : 'Cleared';

    setRecords((prev) =>
      prev.map((item) =>
        item.id === record.id
          ? {
              ...item,
              assignmentClearance: nextClearance,
            }
          : item
      )
    );

    setActiveReceipt((prev) =>
      prev && prev.id === record.id
        ? {
            ...prev,
            assignmentClearance: nextClearance,
          }
        : prev
    );

    showToast(
      `Assignment clearance updated`,
      `${record.studentName} (${record.invoiceNo}) marked as ${nextClearance}.`,
      nextClearance === 'Cleared' ? 'success' : 'info'
    );
  };

  const handleSendReminder = (record: TeacherFeeChallanRecord) => {
    setRemindedIds((prev) => ({ ...prev, [record.id]: true }));
    const reasonText =
      record.status !== 'Paid' && record.assignmentClearance === 'Pending Review'
        ? 'fee challan & pending assignment clearance'
        : record.status !== 'Paid'
          ? `term fee challan (${formatPkr(record.amountPkr)})`
          : 'pending assignment submission review';

    showToast(
      `Reminder sent to parent`,
      `Notified ${record.studentName}'s guardian regarding ${reasonText}.`,
      'warning'
    );
  };

  const handlePrintSlip = () => {
    window.print();
    showToast('Print dialog opened', 'Fee & Assignment Clearance Slip formatted for printing.', 'info');
  };

  const renderFeeStatusBadge = (status: TeacherFeeChallanRecord['status']) => {
    if (status === 'Paid') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Paid
        </span>
      );
    }
    if (status === 'Overdue') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-3.5 w-3.5" />
          Overdue
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
        <Clock className="h-3.5 w-3.5" />
        Pending
      </span>
    );
  };

  const renderAssignmentStatusBadge = (
    clearance: TeacherFeeChallanRecord['assignmentClearance']
  ) => {
    if (clearance === 'Cleared') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Cleared
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300">
        <ClipboardCheck className="h-3.5 w-3.5" />
        Pending Review
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-[#4857a8] dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
            <Receipt className="h-3.5 w-3.5" />
            Term 2 Clearance & Challan Desk
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[28px]">
            Fees &amp; Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track student term lab/tuition fee clearance, challan status, and assignment submission readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/90 bg-white p-1 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
            {CLASS_FILTERS.map((cls) => {
              const isActive = selectedClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#4857a8] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`}
                >
                  {cls}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.('teacher-homework')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0066b3] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#005596] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/40"
          >
            <BookOpenCheck className="h-4 w-4" />
            Open Homework Desk
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 3 KPI Summary Cards Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1 */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.03 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              TOTAL TERM TUITION &amp; LAB FEE
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-[#4857a8] dark:bg-indigo-950/50 dark:text-indigo-300">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[26px]">
            {formatPkr(kpiStats.totalFeePkr)}
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{kpiStats.totalCount} active term challans</span>
            <span className="font-medium text-[#4857a8] dark:text-indigo-300">
              {selectedClass === 'All' ? 'All Sections' : selectedClass}
            </span>
          </div>
        </motion.div>

        {/* Card 2 */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.06 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              TOTAL PAID / CLEARED
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#00a98d] dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 sm:text-[26px]">
            {formatPkr(kpiStats.totalPaidPkr)}
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {kpiStats.paidCount} of {kpiStats.totalCount} challans paid
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              {kpiStats.clearedStudentsCount} students cleared
            </span>
          </div>
        </motion.div>

        {/* Card 3 */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.09 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              PENDING BALANCE &amp; SUBMISSIONS
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 sm:text-[26px]">
            {formatPkr(kpiStats.pendingBalancePkr)}
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {kpiStats.overdueCount > 0 ? `${kpiStats.overdueCount} overdue challan` : 'No overdue challans'}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {kpiStats.pendingAssignmentsCount} pending assignment review
            </span>
          </div>
        </motion.div>
      </div>

      {/* Main Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Table Utility Header */}
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Student Challans &amp; Assignment Clearance Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {visibleRecords.length} of {classScopedRecords.length} records · Changes auto-save locally
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or invoice..."
                className="w-52 rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 p-0.5 dark:border-slate-700 dark:bg-slate-900/70">
              {FEE_STATUS_FILTERS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <th className="px-5 py-3.5">INVOICE #</th>
                <th className="px-4 py-3.5">STUDENT &amp; CLASS</th>
                <th className="px-4 py-3.5">FEE TERM / DESCRIPTION</th>
                <th className="px-4 py-3.5">DUE / PAID DATE</th>
                <th className="px-4 py-3.5">AMOUNT</th>
                <th className="px-4 py-3.5">FEE STATUS</th>
                <th className="px-4 py-3.5">ASSIGNMENT STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
              {visibleRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <FileText className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        No matching fee or assignment records
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Try adjusting the class filter, fee status pill, or search term.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleRecords.map((rec) => {
                  const hasSentReminder = Boolean(remindedIds[rec.id]);
                  const needsAttention =
                    rec.status !== 'Paid' || rec.assignmentClearance === 'Pending Review';

                  return (
                    <tr
                      key={rec.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                    >
                      {/* INVOICE # */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-mono text-xs font-semibold text-[#4857a8] dark:text-indigo-300">
                          {rec.invoiceNo}
                        </span>
                      </td>

                      {/* STUDENT & CLASS */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {rec.studentName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {rec.rollNo} · {rec.classSection}
                        </div>
                      </td>

                      {/* FEE TERM / DESCRIPTION */}
                      <td className="px-4 py-4">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {rec.termDescription}
                        </span>
                      </td>

                      {/* DUE / PAID DATE */}
                      <td className="whitespace-nowrap px-4 py-4">
                        {rec.paidDate ? (
                          <div>
                            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {rec.paidDate}
                            </div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500">
                              Due {rec.dueDate}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div
                              className={`text-xs font-semibold ${
                                rec.status === 'Overdue'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              Due {rec.dueDate}
                            </div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500">
                              Awaiting payment
                            </div>
                          </div>
                        )}
                      </td>

                      {/* AMOUNT */}
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900 dark:text-slate-100">
                        {formatPkr(rec.amountPkr)}
                      </td>

                      {/* FEE STATUS */}
                      <td className="whitespace-nowrap px-4 py-4">
                        {renderFeeStatusBadge(rec.status)}
                      </td>

                      {/* ASSIGNMENT STATUS */}
                      <td className="whitespace-nowrap px-4 py-4">
                        {renderAssignmentStatusBadge(rec.assignmentClearance)}
                      </td>

                      {/* ACTION */}
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveReceipt(rec)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#4857a8]/40 hover:bg-indigo-50/60 hover:text-[#4857a8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            View Receipt
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleClearance(rec)}
                            title="Toggle Assignment Clearance"
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-semibold text-[#4857a8] transition hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Toggle Clearance
                          </button>

                          {needsAttention && (
                            <button
                              type="button"
                              onClick={() => handleSendReminder(rec)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                                hasSentReminder
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50'
                              }`}
                            >
                              <BellRing className="h-3.5 w-3.5" />
                              {hasSentReminder ? 'Reminded' : 'Send Reminder'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact Assignment Readiness Summary Strip */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Active Assignment Submission Readiness
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live submission progress across active Term 2 assignments linked to student clearance
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.('teacher-homework')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066b3] hover:underline dark:text-sky-400"
          >
            Manage all submissions
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {filteredAssignments.map((assignment) => {
            const pct = Math.round((assignment.submittedCount / assignment.totalStudents) * 100);
            const remaining = Math.max(0, assignment.totalStudents - assignment.submittedCount);
            const isHighCompletion = pct >= 85;

            return (
              <div
                key={assignment.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-indigo-800/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-[#4857a8] dark:bg-indigo-950/60 dark:text-indigo-300">
                      {assignment.classBadge}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Due {assignment.dueDate}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {assignment.title}
                  </h3>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {assignment.submittedCount} / {assignment.totalStudents} submitted
                    </span>
                    <span
                      className={`font-bold ${
                        isHighCompletion
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#4857a8] dark:text-indigo-300'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHighCompletion ? 'bg-[#00a98d]' : 'bg-[#4857a8]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Max {assignment.maxMarks} marks</span>
                    <span>{remaining === 0 ? 'All submitted' : `${remaining} remaining`}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable Fee & Assignment Clearance Slip Modal */}
      <AnimatePresence>
        {activeReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
            onClick={() => setActiveReceipt(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Top Strip */}
              <div className="flex items-start justify-between border-b border-slate-200 bg-gradient-to-r from-[#4857a8] to-[#0066b3] px-6 py-5 text-white dark:border-slate-800">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-100">
                    {TEACHER_IDENTITY.campus}
                  </p>
                  <h3 className="mt-1 text-lg font-bold">
                    Fee &amp; Assignment Clearance Slip
                  </h3>
                  <p className="mt-0.5 text-xs text-indigo-100">
                    Official Term 2 Verification Receipt · {TEACHER_IDENTITY.termLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                  aria-label="Close receipt modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Slip Body */}
              <div className="space-y-4 p-6">
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Invoice Number
                    </p>
                    <p className="font-mono text-base font-bold text-[#4857a8] dark:text-indigo-300">
                      {activeReceipt.invoiceNo}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Total Amount
                    </p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {formatPkr(activeReceipt.amountPkr)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
                    <p className="text-[11px] text-slate-400">Student Name</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {activeReceipt.studentName}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
                    <p className="text-[11px] text-slate-400">Roll No &amp; Class</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {activeReceipt.rollNo} · {activeReceipt.classSection}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
                    <p className="text-[11px] text-slate-400">Fee Term / Description</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {activeReceipt.termDescription}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
                    <p className="text-[11px] text-slate-400">Due / Payment Date</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {activeReceipt.paidDate ? activeReceipt.paidDate : `Due ${activeReceipt.dueDate}`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
                    <p className="text-[11px] text-slate-400">Verified By</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {TEACHER_IDENTITY.name}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Fee Status:
                    </span>
                    {renderFeeStatusBadge(activeReceipt.status)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Assignments:
                    </span>
                    {renderAssignmentStatusBadge(activeReceipt.assignmentClearance)}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
                <button
                  type="button"
                  onClick={() => handleToggleClearance(activeReceipt)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-[#4857a8] transition hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Toggle Clearance
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveReceipt(null)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintSlip}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3c4992]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Slip
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#0f1d36]"
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.tone === 'success'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                  : toast.tone === 'warning'
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                    : 'bg-indigo-50 text-[#4857a8] dark:bg-indigo-950/60 dark:text-indigo-300'
              }`}
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : toast.tone === 'warning' ? (
                <BellRing className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
