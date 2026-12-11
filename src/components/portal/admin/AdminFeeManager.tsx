import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Eye,
  FileEdit,
  Landmark,
  Minus,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  INITIAL_EDITABLE_VOUCHERS,
  SINGLE_CAMPUS_META,
  type EditableStudentVoucher,
} from '../../../data/adminDirectoryData';

const STORAGE_KEY = 'educators_admin_vouchers_v1';

type StatusFilter = 'All' | 'Draft' | 'Issued' | 'Paid';

interface ToastState {
  id: number;
  title: string;
  message: string;
  tone: 'emerald' | 'blue' | 'amber';
}

const formatPKR = (amount: number): string =>
  `PKR ${Math.max(0, Math.round(amount)).toLocaleString('en-PK')}`;

const formatPsidGrouped = (psid: string): string =>
  psid.replace(/(\d{4})(\d{4})(\d{4})(\d{6})/, '$1 $2 $3 $4');

const calculateNetPayable = (voucher: EditableStudentVoucher): number =>
  Math.max(
    0,
    voucher.tuitionFee + voucher.labFee + voucher.activityFee - voucher.discount
  );

const formatTodayShort = (): string =>
  new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const STATUS_STYLES: Record<
  EditableStudentVoucher['status'],
  { pill: string; dot: string; stamp: string }
> = {
  Draft: {
    pill: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500 dark:bg-amber-400',
    stamp: 'border-amber-600 text-amber-600',
  },
  Issued: {
    pill: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
    dot: 'bg-[#0066b3] dark:bg-blue-400',
    stamp: 'border-[#0066b3] text-[#0066b3]',
  },
  Paid: {
    pill: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    stamp: 'border-emerald-700 text-emerald-700',
  },
};

function loadInitialVouchers(): EditableStudentVoucher[] {
  if (typeof window === 'undefined') return INITIAL_EDITABLE_VOUCHERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EDITABLE_VOUCHERS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_EDITABLE_VOUCHERS;
    }
    const valid = parsed.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as EditableStudentVoucher).id === 'string' &&
        typeof (item as EditableStudentVoucher).studentName === 'string' &&
        typeof (item as EditableStudentVoucher).tuitionFee === 'number' &&
        typeof (item as EditableStudentVoucher).labFee === 'number' &&
        typeof (item as EditableStudentVoucher).activityFee === 'number' &&
        typeof (item as EditableStudentVoucher).discount === 'number'
    );
    return valid
      ? (parsed as EditableStudentVoucher[])
      : INITIAL_EDITABLE_VOUCHERS;
  } catch {
    return INITIAL_EDITABLE_VOUCHERS;
  }
}

function BarcodeGraphic({ value }: { value: string }) {
  const rects = useMemo(() => {
    const widths: number[] = [];
    for (let i = 0; i < value.length; i += 1) {
      const code = value.charCodeAt(i);
      widths.push((code % 3) + 1);
      widths.push(((code >> 2) % 2) + 1);
      widths.push(((code + i) % 3) + 1);
    }

    const items: { x: number; width: number; height: number }[] = [];
    let cursor = 4;
    for (let idx = 0; idx < widths.length; idx += 1) {
      const w = widths[idx];
      if (cursor > 254) break;
      items.push({
        x: cursor,
        width: w,
        height: idx % 7 === 0 ? 38 : 34,
      });
      cursor += w + (idx % 2 === 0 ? 1.8 : 2.4);
    }
    return items;
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 260 44"
        className="h-11 w-full max-w-[260px]"
        aria-label={`Barcode for PSID ${value}`}
      >
        <rect x="0" y="0" width="260" height="44" fill="#ffffff" />
        {rects.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y="3"
            width={bar.width}
            height={bar.height}
            fill="#0e2c62"
          />
        ))}
      </svg>
      <span className="mt-1 font-mono-code text-[11px] tracking-[0.2em] text-slate-600">
        {value}
      </span>
    </div>
  );
}

const NUMBER_INPUT_CLASS =
  'rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-right font-mono-code text-xs font-semibold tabular-nums text-slate-900 transition focus:border-[#0066b3] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-100 dark:focus:border-[#00a98d] dark:focus:ring-[#00a98d]/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

export function AdminFeeManager() {
  const [vouchers, setVouchers] = useState<EditableStudentVoucher[]>(() =>
    loadInitialVouchers()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewVoucherId, setPreviewVoucherId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showBulkBar, setShowBulkBar] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Persist voucher state safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vouchers));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [vouchers]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const previewVoucher = useMemo(
    () => vouchers.find((v) => v.id === previewVoucherId) ?? null,
    [vouchers, previewVoucherId]
  );

  // Escape key & scroll lock for Preview Modal
  useEffect(() => {
    if (!previewVoucher) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewVoucherId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewVoucher]);

  const showToast = (
    title: string,
    message: string,
    tone: ToastState['tone'] = 'emerald'
  ) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), title, message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4200);
  };

  // Live KPI metrics
  const metrics = useMemo(() => {
    let totalBilled = 0;
    let totalDiscount = 0;
    let draftCount = 0;
    let draftAmount = 0;
    let issuedCount = 0;
    let paidCount = 0;
    let paidAmount = 0;

    for (const v of vouchers) {
      const net = calculateNetPayable(v);
      totalBilled += net;
      totalDiscount += v.discount;
      if (v.status === 'Draft') {
        draftCount += 1;
        draftAmount += net;
      } else if (v.status === 'Issued') {
        issuedCount += 1;
      } else if (v.status === 'Paid') {
        paidCount += 1;
        paidAmount += net;
      }
    }

    return {
      totalCount: vouchers.length,
      totalBilled,
      totalDiscount,
      draftCount,
      draftAmount,
      issuedCount,
      paidCount,
      paidAmount,
    };
  }, [vouchers]);

  const filteredVouchers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vouchers.filter((v) => {
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        v.studentName.toLowerCase().includes(q) ||
        v.rollNo.toLowerCase().includes(q) ||
        v.grade.toLowerCase().includes(q) ||
        v.psid.includes(q)
      );
    });
  }, [vouchers, searchQuery, statusFilter]);

  const handleFieldChange = (
    voucherId: string,
    field: 'tuitionFee' | 'labFee' | 'activityFee' | 'discount',
    rawValue: string
  ) => {
    const numeric = rawValue === '' ? 0 : Math.max(0, Math.floor(Number(rawValue) || 0));
    setVouchers((prev) =>
      prev.map((item) =>
        item.id === voucherId ? { ...item, [field]: numeric } : item
      )
    );
  };

  const handleTuitionStep = (voucherId: string, delta: number) => {
    setVouchers((prev) =>
      prev.map((item) =>
        item.id === voucherId
          ? { ...item, tuitionFee: Math.max(0, item.tuitionFee + delta) }
          : item
      )
    );
  };

  const handleIssueVoucher = (voucher: EditableStudentVoucher) => {
    const net = calculateNetPayable(voucher);
    const wasIssued = voucher.status === 'Issued';
    const today = formatTodayShort();

    setVouchers((prev) =>
      prev.map((item) =>
        item.id === voucher.id
          ? { ...item, status: 'Issued', issuedAt: today }
          : item
      )
    );

    showToast(
      wasIssued ? 'Voucher Re-Sent' : 'Voucher Issued',
      `Voucher issued to ${voucher.studentName} (${formatPKR(net)})`,
      'blue'
    );
  };

  const handleTogglePaid = (voucher: EditableStudentVoucher) => {
    const net = calculateNetPayable(voucher);
    const nextStatus: EditableStudentVoucher['status'] =
      voucher.status === 'Paid' ? 'Issued' : 'Paid';

    setVouchers((prev) =>
      prev.map((item) =>
        item.id === voucher.id
          ? {
              ...item,
              status: nextStatus,
              issuedAt: item.issuedAt ?? formatTodayShort(),
            }
          : item
      )
    );

    if (nextStatus === 'Paid') {
      showToast(
        'Payment Recorded',
        `Marked ${voucher.studentName}'s voucher (${formatPKR(net)}) as Paid.`,
        'emerald'
      );
    } else {
      showToast(
        'Status Reverted to Issued',
        `${voucher.studentName}'s voucher moved back to Issued status.`,
        'amber'
      );
    }
  };

  const handleIssueAllDrafts = () => {
    const drafts = vouchers.filter((v) => v.status === 'Draft');
    if (drafts.length === 0) return;

    const today = formatTodayShort();
    const totalDraftSum = drafts.reduce(
      (sum, v) => sum + calculateNetPayable(v),
      0
    );

    setVouchers((prev) =>
      prev.map((item) =>
        item.status === 'Draft'
          ? { ...item, status: 'Issued', issuedAt: today }
          : item
      )
    );

    showToast(
      'All Draft Vouchers Issued',
      `Issued ${drafts.length} draft voucher${drafts.length > 1 ? 's' : ''} totaling ${formatPKR(totalDraftSum)} to student & guardian ledgers.`,
      'emerald'
    );
  };

  const handleBulkAdjustTuition = (delta: number) => {
    const targetIds = new Set(
      filteredVouchers.filter((v) => v.status !== 'Paid').map((v) => v.id)
    );
    if (targetIds.size === 0) {
      showToast(
        'No Editable Vouchers Matched',
        'Bulk adjustment applies to unpaid (Draft/Issued) vouchers in the current filter.',
        'amber'
      );
      return;
    }

    setVouchers((prev) =>
      prev.map((item) =>
        targetIds.has(item.id)
          ? { ...item, tuitionFee: Math.max(0, item.tuitionFee + delta) }
          : item
      )
    );

    showToast(
      'Bulk Tuition Adjustment Applied',
      `Adjusted tuition by ${delta > 0 ? `+${formatPKR(delta)}` : `-${formatPKR(Math.abs(delta))}`} across ${targetIds.size} unpaid voucher${targetIds.size > 1 ? 's' : ''}.`,
      'blue'
    );
  };

  const handleBulkDiscount = (delta: number) => {
    const targetIds = new Set(
      filteredVouchers.filter((v) => v.status !== 'Paid').map((v) => v.id)
    );
    if (targetIds.size === 0) {
      showToast(
        'No Editable Vouchers Matched',
        'Bulk concession applies to unpaid (Draft/Issued) vouchers in the current filter.',
        'amber'
      );
      return;
    }

    setVouchers((prev) =>
      prev.map((item) =>
        targetIds.has(item.id)
          ? { ...item, discount: Math.max(0, item.discount + delta) }
          : item
      )
    );

    showToast(
      'Bulk Concession Updated',
      `Added ${formatPKR(delta)} concession across ${targetIds.size} unpaid voucher${targetIds.size > 1 ? 's' : ''}.`,
      'emerald'
    );
  };

  const handleResetDemoData = () => {
    setVouchers(INITIAL_EDITABLE_VOUCHERS);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(INITIAL_EDITABLE_VOUCHERS)
      );
    } catch {
      // ignore
    }
    setSearchQuery('');
    setStatusFilter('All');
    showToast(
      'Demo Data Restored',
      'Reset all Al Ghafoor Campus student fee vouchers to initial session records.',
      'amber'
    );
  };

  const handleCopyPsid = async (voucher: EditableStudentVoucher) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(voucher.psid);
      } else {
        const temp = document.createElement('textarea');
        temp.value = voucher.psid;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
    } catch {
      // fallback silently handled
    }

    setCopiedId(voucher.id);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId((prev) => (prev === voucher.id ? null : prev));
    }, 1700);
  };

  const filterCounts: Record<StatusFilter, number> = {
    All: metrics.totalCount,
    Draft: metrics.draftCount,
    Issued: metrics.issuedCount,
    Paid: metrics.paidCount,
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-800 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
              <Landmark className="h-3.5 w-3.5" />
              <span>Admin Fee Billing · 1Link / KuickPay Console</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              Editable Fee Challan &amp; Voucher Manager
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {SINGLE_CAMPUS_META.brand} — {SINGLE_CAMPUS_META.campusName} (
              <span className="font-mono-code font-medium text-slate-700 dark:text-slate-300">
                {SINGLE_CAMPUS_META.campusCode}
              </span>
              ) · {SINGLE_CAMPUS_META.session}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-left dark:border-slate-800 dark:bg-slate-900/60">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Billing Cycle
              </div>
              <div className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                December 2026 · Due 15 Dec
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Toast Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
              toast.tone === 'emerald'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-100'
                : toast.tone === 'blue'
                  ? 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-500/35 dark:bg-blue-500/12 dark:text-blue-100'
                  : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-100'
            }`}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  toast.tone === 'emerald'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : toast.tone === 'blue'
                      ? 'text-[#0066b3] dark:text-blue-400'
                      : 'text-amber-600 dark:text-amber-400'
                }`}
              />
              <div>
                <p className="font-semibold">{toast.title}</p>
                <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Summary KPI Row (4 Clean Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Students Vouchers */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Student Vouchers
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-[#00a98d] dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.totalCount}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Grades 7–10 · Al Ghafoor Campus
          </div>
        </div>

        {/* Card 2: Total Billed Amount */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Billed Amount
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#0066b3] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <motion.div
            key={metrics.totalBilled}
            initial={{ opacity: 0.7, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100"
          >
            {formatPKR(metrics.totalBilled)}
          </motion.div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Net after{' '}
            <span className="font-mono-code font-semibold text-emerald-700 dark:text-emerald-400">
              {formatPKR(metrics.totalDiscount)}
            </span>{' '}
            concessions
          </div>
        </div>

        {/* Card 3: Issued / Sent + Paid */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Issued &amp; Paid
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <BadgeCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {metrics.issuedCount}
            </span>
            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
              Issued
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="font-mono-code text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {metrics.paidCount}
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Paid
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Collected:{' '}
            <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-300">
              {formatPKR(metrics.paidAmount)}
            </span>
          </div>
        </div>

        {/* Card 4: Draft / Pending Issue */}
        <div
          className={`rounded-2xl border bg-white p-5 shadow-xs transition-colors dark:bg-[#0b1528] ${
            metrics.draftCount > 0
              ? 'border-amber-200 dark:border-amber-500/35'
              : 'border-emerald-200 dark:border-emerald-500/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Draft / Pending Issue
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                metrics.draftCount > 0
                  ? 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {metrics.draftCount > 0 ? (
                <Clock3 className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
            </div>
          </div>
          <div
            className={`mt-3 font-mono-code text-2xl font-bold tabular-nums ${
              metrics.draftCount > 0
                ? 'text-amber-600 dark:text-amber-300'
                : 'text-emerald-600 dark:text-emerald-300'
            }`}
          >
            {metrics.draftCount}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {metrics.draftCount > 0 ? (
              <>
                Pending release:{' '}
                <span className="font-mono-code font-semibold text-amber-700 dark:text-amber-300">
                  {formatPKR(metrics.draftAmount)}
                </span>
              </>
            ) : (
              'All student vouchers issued'
            )}
          </div>
        </div>
      </div>

      {/* Main Editable Voucher Container */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Toolbar */}
        <div className="space-y-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search + Status Pills */}
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student, roll no., grade..."
                  aria-label="Search student vouchers"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pl-9 pr-8 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-slate-900"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Draft', 'Issued', 'Paid'] as StatusFilter[]).map(
                  (tab) => {
                    const active = statusFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#0066b3] bg-[#0066b3] text-white shadow-xs dark:border-[#00a98d] dark:bg-[#00a98d] dark:text-slate-950'
                            : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <span>{tab}</span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono-code text-[10px] ${
                            active
                              ? 'bg-white/20 text-current dark:bg-slate-950/20'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {filterCounts[tab]}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Bulk Helper Toggle + Issue All Drafts CTA */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBulkBar((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  showBulkBar
                    ? 'border-[#0066b3]/40 bg-blue-50 text-[#0066b3] dark:border-[#00a98d]/40 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]'
                    : 'border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Bulk Adjust</span>
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={metrics.draftCount === 0}
                onClick={handleIssueAllDrafts}
                className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  Issue All Draft Vouchers
                  {metrics.draftCount > 0 ? ` (${metrics.draftCount})` : ''}
                </span>
              </motion.button>
            </div>
          </div>

          {/* Collapsible Bulk Quick Adjustment Strip */}
          <AnimatePresence>
            {showBulkBar && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <FileEdit className="h-3.5 w-3.5 text-[#00a98d]" />
                    <span>
                      Quickly adjust all{' '}
                      <strong className="font-semibold text-slate-900 dark:text-slate-100">
                        unpaid visible vouchers
                      </strong>
                      :
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkAdjustTuition(-500)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono-code text-[11px] font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
                    >
                      <Minus className="h-3 w-3" />
                      <span>Tuition 500</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkAdjustTuition(500)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono-code text-[11px] font-semibold text-slate-700 transition hover:border-[#0066b3] hover:bg-blue-50 hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#7ee8d6]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Tuition 500</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkDiscount(500)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono-code text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                    >
                      <Plus className="h-3 w-3" />
                      <span>PKR 500 Concession</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredVouchers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              <Receipt className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
              No matching student vouchers
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your search term or switching the status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-[#7ee8d6]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Clean Ledger Table (xl+) */}
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                    <th className="py-3.5 pl-5 pr-3">Student &amp; 1Link PSID</th>
                    <th className="px-3 py-3.5">Tuition Fee (PKR)</th>
                    <th className="px-3 py-3.5">Lab &amp; Activity (PKR)</th>
                    <th className="px-3 py-3.5">Discount (PKR)</th>
                    <th className="px-3 py-3.5 text-right">Net Payable</th>
                    <th className="px-3 py-3.5">Status</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {filteredVouchers.map((voucher) => {
                    const netPayable = calculateNetPayable(voucher);
                    const st = STATUS_STYLES[voucher.status];
                    const isCopied = copiedId === voucher.id;

                    return (
                      <tr
                        key={voucher.id}
                        className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                      >
                        {/* Student Info + PSID */}
                        <td className="py-4 pl-5 pr-3 align-middle">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                              {voucher.studentName}
                            </span>
                            <span className="rounded-md border border-slate-200/90 bg-slate-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {voucher.grade}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-mono-code font-medium text-slate-600 dark:text-slate-300">
                              {voucher.rollNo}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700">•</span>
                            <button
                              type="button"
                              onClick={() => handleCopyPsid(voucher)}
                              title="Copy 18-digit 1Link PSID"
                              className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 font-mono-code text-[10.5px] transition hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                              <span>{voucher.psid}</span>
                              {isCopied ? (
                                <Check className="h-3 w-3 text-emerald-500" />
                              ) : (
                                <Copy className="h-3 w-3 opacity-60" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Tuition Fee Inline Input + Stepper */}
                        <td className="px-3 py-4 align-middle">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleTuitionStep(voucher.id, -500)}
                              title="Decrease tuition by PKR 500"
                              aria-label={`Decrease ${voucher.studentName} tuition by 500`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              step={100}
                              value={voucher.tuitionFee}
                              onChange={(e) =>
                                handleFieldChange(
                                  voucher.id,
                                  'tuitionFee',
                                  e.target.value
                                )
                              }
                              aria-label={`${voucher.studentName} tuition fee in PKR`}
                              className={`${NUMBER_INPUT_CLASS} w-22`}
                            />
                            <button
                              type="button"
                              onClick={() => handleTuitionStep(voucher.id, 500)}
                              title="Increase tuition by PKR 500"
                              aria-label={`Increase ${voucher.studentName} tuition by 500`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-[#0066b3] hover:bg-blue-50 hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-[#7ee8d6]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>

                        {/* Lab & Activity Fee Inline Inputs */}
                        <td className="px-3 py-4 align-middle">
                          <div className="flex items-center gap-1.5">
                            <label className="flex flex-col gap-0.5">
                              <span className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                                Lab
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={50}
                                value={voucher.labFee}
                                onChange={(e) =>
                                  handleFieldChange(
                                    voucher.id,
                                    'labFee',
                                    e.target.value
                                  )
                                }
                                aria-label={`${voucher.studentName} lab fee in PKR`}
                                className={`${NUMBER_INPUT_CLASS} w-18`}
                              />
                            </label>
                            <label className="flex flex-col gap-0.5">
                              <span className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                                Activity
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={50}
                                value={voucher.activityFee}
                                onChange={(e) =>
                                  handleFieldChange(
                                    voucher.id,
                                    'activityFee',
                                    e.target.value
                                  )
                                }
                                aria-label={`${voucher.studentName} activity fee in PKR`}
                                className={`${NUMBER_INPUT_CLASS} w-18`}
                              />
                            </label>
                          </div>
                        </td>

                        {/* Discount / Concession Inline Input */}
                        <td className="px-3 py-4 align-middle">
                          <div className="relative inline-flex items-center">
                            <span className="pointer-events-none absolute left-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              −
                            </span>
                            <input
                              type="number"
                              min={0}
                              step={100}
                              value={voucher.discount}
                              onChange={(e) =>
                                handleFieldChange(
                                  voucher.id,
                                  'discount',
                                  e.target.value
                                )
                              }
                              aria-label={`${voucher.studentName} discount or concession in PKR`}
                              className={`${NUMBER_INPUT_CLASS} w-22 pl-5 ${
                                voucher.discount > 0
                                  ? 'border-emerald-200 text-emerald-700 dark:border-emerald-500/35 dark:text-emerald-300'
                                  : ''
                              }`}
                            />
                          </div>
                        </td>

                        {/* Net Payable Total */}
                        <td className="px-3 py-4 text-right align-middle">
                          <div className="font-mono-code text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatPKR(netPayable)}
                          </div>
                          {voucher.issuedAt && (
                            <div className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                              Sent {voucher.issuedAt}
                            </div>
                          )}
                        </td>

                        {/* Status Pill */}
                        <td className="px-3 py-4 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                            {voucher.status}
                          </span>
                        </td>

                        {/* Row Actions */}
                        <td className="py-4 pl-3 pr-5 align-middle">
                          <div className="flex items-center justify-end gap-1.5">
                            {voucher.status !== 'Paid' && (
                              <button
                                type="button"
                                onClick={() => handleIssueVoucher(voucher)}
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                  voucher.status === 'Draft'
                                    ? 'keep-white bg-[#0066b3] text-white hover:bg-[#0e2c62] dark:bg-[#00a98d] dark:text-slate-950 dark:hover:brightness-110'
                                    : 'border border-blue-200 bg-blue-50 text-[#0066b3] hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25'
                                }`}
                              >
                                <Send className="h-3 w-3" />
                                <span>
                                  {voucher.status === 'Draft'
                                    ? 'Issue Voucher'
                                    : 'Re-Send'}
                                </span>
                              </button>
                            )}

                            {voucher.status === 'Issued' && (
                              <button
                                type="button"
                                onClick={() => handleTogglePaid(voucher)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                              >
                                <Check className="h-3 w-3" />
                                <span>Mark Paid</span>
                              </button>
                            )}

                            {voucher.status === 'Paid' && (
                              <button
                                type="button"
                                onClick={() => handleTogglePaid(voucher)}
                                title="Revert status back to Issued"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-amber-300 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-amber-500/40 dark:hover:text-amber-300"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Re-Open</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setPreviewVoucherId(voucher.id)}
                              title="Preview printable bank voucher"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#0066b3] hover:text-[#0e2c62] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#7ee8d6]" />
                              <span>Preview</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Responsive Cards Layout (< xl) */}
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 xl:hidden">
              {filteredVouchers.map((voucher) => {
                const netPayable = calculateNetPayable(voucher);
                const st = STATUS_STYLES[voucher.status];
                const isCopied = copiedId === voucher.id;

                return (
                  <div key={voucher.id} className="space-y-4 p-4 sm:p-5">
                    {/* Top Row: Student + Status + Net Total */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                            {voucher.studentName}
                          </h4>
                          <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {voucher.grade}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                            {voucher.status}
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono-code font-medium text-slate-700 dark:text-slate-300">
                            {voucher.rollNo}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPsid(voucher)}
                            className="inline-flex cursor-pointer items-center gap-1 font-mono-code text-[11px] hover:text-[#0066b3] dark:hover:text-[#7ee8d6]"
                          >
                            <span>PSID: {formatPsidGrouped(voucher.psid)}</span>
                            {isCopied ? (
                              <Check className="h-3 w-3 text-emerald-500" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Net Payable
                        </div>
                        <div className="font-mono-code text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {formatPKR(netPayable)}
                        </div>
                      </div>
                    </div>

                    {/* Editable Fee Grid */}
                    <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-2 lg:grid-cols-4">
                      {/* Tuition with -500 / +500 */}
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Tuition Fee (PKR)
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTuitionStep(voucher.id, -500)}
                            aria-label={`Decrease ${voucher.studentName} tuition by 500`}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={voucher.tuitionFee}
                            onChange={(e) =>
                              handleFieldChange(
                                voucher.id,
                                'tuitionFee',
                                e.target.value
                              )
                            }
                            className={`${NUMBER_INPUT_CLASS} h-8 w-full`}
                          />
                          <button
                            type="button"
                            onClick={() => handleTuitionStep(voucher.id, 500)}
                            aria-label={`Increase ${voucher.studentName} tuition by 500`}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#0066b3] hover:text-[#0066b3] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Lab Fee */}
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Lab Fee (PKR)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={voucher.labFee}
                          onChange={(e) =>
                            handleFieldChange(
                              voucher.id,
                              'labFee',
                              e.target.value
                            )
                          }
                          className={`${NUMBER_INPUT_CLASS} h-8 w-full`}
                        />
                      </div>

                      {/* Activity Fee */}
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Activity Fee (PKR)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={voucher.activityFee}
                          onChange={(e) =>
                            handleFieldChange(
                              voucher.id,
                              'activityFee',
                              e.target.value
                            )
                          }
                          className={`${NUMBER_INPUT_CLASS} h-8 w-full`}
                        />
                      </div>

                      {/* Discount */}
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Discount / Concession (PKR)
                        </label>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            −
                          </span>
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={voucher.discount}
                            onChange={(e) =>
                              handleFieldChange(
                                voucher.id,
                                'discount',
                                e.target.value
                              )
                            }
                            className={`${NUMBER_INPUT_CLASS} h-8 w-full pl-6`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {voucher.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => handleIssueVoucher(voucher)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            voucher.status === 'Draft'
                              ? 'keep-white bg-[#0066b3] text-white hover:bg-[#0e2c62] dark:bg-[#00a98d] dark:text-slate-950'
                              : 'border border-blue-200 bg-blue-50 text-[#0066b3] hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300'
                          }`}
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>
                            {voucher.status === 'Draft'
                              ? 'Issue Voucher'
                              : 'Re-Send'}
                          </span>
                        </button>
                      )}

                      {voucher.status === 'Issued' && (
                        <button
                          type="button"
                          onClick={() => handleTogglePaid(voucher)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Mark Paid</span>
                        </button>
                      )}

                      {voucher.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => handleTogglePaid(voucher)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-amber-300 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Re-Open</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setPreviewVoucherId(voucher.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0066b3] hover:text-[#0e2c62] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#00a98d]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#7ee8d6]" />
                        <span>Preview</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Footer Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/60 px-5 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-200">
              {filteredVouchers.length}
            </strong>{' '}
            of {vouchers.length} student vouchers · Changes auto-save locally
          </span>
          <span className="font-mono-code font-semibold text-slate-800 dark:text-slate-200">
            Filtered Subtotal:{' '}
            {formatPKR(
              filteredVouchers.reduce(
                (sum, v) => sum + calculateNetPayable(v),
                0
              )
            )}
          </span>
        </div>
      </div>

      {/* Official Bank Voucher Preview Modal */}
      <AnimatePresence>
        {previewVoucher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewVoucherId(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Official Bank Fee Voucher Preview"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Top Bar */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <Receipt className="h-4 w-4 text-[#00a98d]" />
                  <span>Official Bank / Student Fee Voucher</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewVoucherId(null)}
                  aria-label="Close voucher preview"
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Printable Paper Voucher Body */}
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-white p-5 text-slate-900 shadow-xs sm:p-6">
                  {/* Status Watermark */}
                  <div className="pointer-events-none absolute right-6 top-24 -rotate-12 select-none opacity-12">
                    <div
                      className={`rounded-lg border-4 px-4 py-1 font-display text-3xl font-extrabold uppercase tracking-widest ${
                        STATUS_STYLES[previewVoucher.status].stamp
                      }`}
                    >
                      {previewVoucher.status}
                    </div>
                  </div>

                  {/* School & Bank Header */}
                  <div className="flex flex-col justify-between gap-3 border-b-2 border-[#0e2c62] pb-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3">
                      <div className="keep-white flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0e2c62] font-display text-sm font-extrabold text-[#fec907]">
                        TE
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="font-display text-base font-extrabold tracking-tight text-[#0e2c62]">
                            {SINGLE_CAMPUS_META.brand}
                          </h4>
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                            {SINGLE_CAMPUS_META.subtitle}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#0066b3]">
                          {SINGLE_CAMPUS_META.campusName} ({SINGLE_CAMPUS_META.campusCode})
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {SINGLE_CAMPUS_META.address}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Tel: {SINGLE_CAMPUS_META.phone} · {SINGLE_CAMPUS_META.email}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left sm:text-right">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Official Bank Copy
                      </div>
                      <div className="text-xs font-bold text-[#0e2c62]">
                        Bank Al-Habib · 1Link
                      </div>
                    </div>
                  </div>

                  {/* Student & Challan Metadata */}
                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Student Name:</span>
                        <span className="font-bold text-slate-900">
                          {previewVoucher.studentName}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Roll No.:</span>
                        <span className="font-mono-code font-semibold text-slate-800">
                          {previewVoucher.rollNo}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Class / Wing:</span>
                        <span className="font-semibold text-slate-800">
                          {previewVoucher.grade}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Billing Month:</span>
                        <span className="font-bold text-slate-900">
                          {previewVoucher.month}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Due Date:</span>
                        <span className="font-bold text-rose-700">
                          {previewVoucher.dueDate}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Voucher Status:</span>
                        <span className="font-bold text-slate-900">
                          {previewVoucher.status}
                          {previewVoucher.issuedAt
                            ? ` · ${previewVoucher.issuedAt}`
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 1Link PSID Highlight Bar */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066b3]">
                        1Link / KuickPay 18-Digit PSID
                      </div>
                      <div className="font-mono-code text-sm font-bold tracking-wider text-[#0e2c62]">
                        {formatPsidGrouped(previewVoucher.psid)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyPsid(previewVoucher)}
                      className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0e2c62] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0066b3]"
                    >
                      {copiedId === previewVoucher.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#fec907]" />
                          <span>Copy PSID</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Itemized Fee Table */}
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="keep-white bg-[#0e2c62] text-white">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Fee Head Description
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">
                            Amount (PKR)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Monthly Tuition Fee ({previewVoucher.grade})
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewVoucher.tuitionFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Computer &amp; Science Lab Fee
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewVoucher.labFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Co-Curricular &amp; Activity Fee
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewVoucher.activityFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-emerald-700">
                            Scholarship / Fee Concession
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-emerald-700">
                            {previewVoucher.discount > 0
                              ? `- ${previewVoucher.discount.toLocaleString('en-PK')}`
                              : '0'}
                          </td>
                        </tr>
                        <tr className="bg-slate-100">
                          <td className="px-3.5 py-3 font-bold text-[#0e2c62]">
                            Net Payable Within Due Date
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono-code text-sm font-extrabold tabular-nums text-[#0e2c62]">
                            {formatPKR(calculateNetPayable(previewVoucher))}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Barcode & Bank Stamp Footer */}
                  <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-dashed border-slate-300 pt-4 sm:flex-row">
                    <BarcodeGraphic value={previewVoucher.psid} />
                    <div className="text-center text-[11px] text-slate-600 sm:text-right">
                      <div className="inline-flex items-center gap-1 font-semibold text-[#0e2c62]">
                        <Building2 className="h-3.5 w-3.5 text-[#0066b3]" />
                        <span>Bank Al-Habib · 1Link / KuickPay</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        Payable at any Bank Al-Habib branch or via 1Link banking apps.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Bottom Action Bar */}
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Voucher</span>
                </button>

                {previewVoucher.status !== 'Paid' && (
                  <button
                    type="button"
                    onClick={() => handleIssueVoucher(previewVoucher)}
                    className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {previewVoucher.status === 'Draft'
                        ? 'Issue Voucher'
                        : 'Re-Send Voucher'}
                    </span>
                  </button>
                )}

                {previewVoucher.status === 'Issued' && (
                  <button
                    type="button"
                    onClick={() => handleTogglePaid(previewVoucher)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Mark Paid</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
