import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  Landmark,
  Loader2,
  Printer,
  Receipt,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { CAMPUS_INFO, INITIAL_CHALLANS, ROLE_PROFILES } from '../../data/campusData';
import type { FeeChallan, UserRole } from '../../types/portal';
import { AdminFeeManager } from './admin/AdminFeeManager';

interface FeesChallanViewProps {
  role: UserRole;
}

const formatPKR = (amount: number): string =>
  `PKR ${amount.toLocaleString('en-PK')}`;

const formatPsidGrouped = (psid: string): string =>
  psid.replace(/(\d{4})(\d{4})(\d{4})(\d{6})/, '$1 $2 $3 $4');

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

const STATUS_CONFIG = {
  paid: {
    label: 'Paid',
    pillClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
  due: {
    label: 'Due Now',
    pillClass:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300',
    dotClass: 'bg-rose-500 dark:bg-rose-400 animate-pulse',
  },
  upcoming: {
    label: 'Upcoming',
    pillClass:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
  },
} as const;

export function FeesChallanView({ role }: FeesChallanViewProps) {
  if (role === 'admin') {
    return <AdminFeeManager />;
  }
  return <StandardFeesChallanView role={role} />;
}

function StandardFeesChallanView({ role }: FeesChallanViewProps) {
  const [challans, setChallans] = useState<FeeChallan[]>(INITIAL_CHALLANS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [previewChallan, setPreviewChallan] = useState<FeeChallan | null>(null);
  const [recentPaymentBanner, setRecentPaymentBanner] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const activeProfile = ROLE_PROFILES[role];
  const studentProfile = ROLE_PROFILES.student;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Escape key & body scroll lock when voucher preview modal is open
  useEffect(() => {
    if (!previewChallan) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewChallan(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewChallan]);

  const { totalPaid, paidCount, currentPayable, dueCount, nextDueChallan } = useMemo(() => {
    const paid = challans.filter((c) => c.status === 'paid');
    const due = challans.filter((c) => c.status === 'due');
    const upcoming = challans.filter((c) => c.status === 'upcoming');
    return {
      totalPaid: paid.reduce((sum, item) => sum + item.totalAmount, 0),
      paidCount: paid.length,
      currentPayable: due.reduce((sum, item) => sum + item.totalAmount, 0),
      dueCount: due.length,
      nextDueChallan: due[0] ?? upcoming[0] ?? null,
    };
  }, [challans]);

  const handleCopyPsid = async (challan: FeeChallan) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(challan.psid);
      } else {
        const temp = document.createElement('textarea');
        temp.value = challan.psid;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
    } catch {
      // Clipboard fallback silently handled while still providing visual feedback
    }
    setCopiedId(challan.id);
    const id = window.setTimeout(() => {
      setCopiedId((prev) => (prev === challan.id ? null : prev));
    }, 1800);
    timersRef.current.push(id);
  };

  const handleDemoPay = (challanId: string) => {
    if (processingId) return;
    setProcessingId(challanId);

    const id = window.setTimeout(() => {
      let paidMonth = '';
      setChallans((prev) =>
        prev.map((item) => {
          if (item.id !== challanId) return item;
          paidMonth = item.month;
          return {
            ...item,
            status: 'paid',
            paidDate: '10 Dec 2026 · 1Link Instant',
            bankChannel: '1Link / KuickPay · Settled',
          };
        })
      );

      setPreviewChallan((prev) =>
        prev && prev.id === challanId
          ? {
              ...prev,
              status: 'paid',
              paidDate: '10 Dec 2026 · 1Link Instant',
              bankChannel: '1Link / KuickPay · Settled',
            }
          : prev
      );

      setProcessingId(null);
      setRecentPaymentBanner(
        `1Link instant payment confirmed for ${paidMonth || 'Fee Challan'}. Digital receipt updated in your Al Ghafoor ledger.`
      );
    }, 650);
    timersRef.current.push(id);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-800 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15 dark:text-[#7ee8d6]">
              <Landmark className="h-3.5 w-3.5" />
              <span>1Link / KuickPay Verified Campus Ledger</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              Fee Challan &amp; Digital Ledger
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {CAMPUS_INFO.fullTitle} · {CAMPUS_INFO.academicSession}
              {role === 'admin'
                ? ' · Executive Finance Audit'
                : role === 'parent'
                  ? ` · Guardian Portal for ${studentProfile.name}`
                  : ` · Account ${studentProfile.campusId}`}
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-left dark:border-slate-800 dark:bg-slate-900/60 md:text-right">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Profile
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
              {activeProfile.name} · {activeProfile.label}
            </div>
          </div>
        </div>
      </div>

      {/* Live Payment Confirmation Toast Banner */}
      <AnimatePresence>
        {recentPaymentBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-100"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-950 dark:text-emerald-100">
                  Payment Settled Successfully
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-200/85">
                  {recentPaymentBanner}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRecentPaymentBanner(null)}
              className="rounded-lg p-1 text-emerald-700 transition hover:bg-emerald-100 hover:text-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-500/20 dark:hover:text-white"
              aria-label="Dismiss payment confirmation"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Summary Bento Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Annual Paid */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Annual Paid
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <motion.div
            key={totalPaid}
            initial={{ opacity: 0.6, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100"
          >
            {formatPKR(totalPaid)}
          </motion.div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{paidCount} Verified Challans Settled</span>
          </div>
        </div>

        {/* Card 2: Current Payable */}
        <div
          className={`rounded-2xl border bg-white p-5 shadow-xs transition-colors dark:bg-[#0b1528] ${
            currentPayable > 0
              ? 'border-rose-200 dark:border-rose-500/35'
              : 'border-emerald-200 dark:border-emerald-500/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Current Payable
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                currentPayable > 0
                  ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {currentPayable > 0 ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
            </div>
          </div>
          <motion.div
            key={currentPayable}
            initial={{ opacity: 0.6, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mt-3 font-mono-code text-2xl font-bold tabular-nums ${
              currentPayable > 0
                ? 'text-rose-600 dark:text-rose-300'
                : 'text-emerald-600 dark:text-emerald-300'
            }`}
          >
            {formatPKR(currentPayable)}
          </motion.div>
          <div
            className={`mt-2 text-xs font-medium ${
              currentPayable > 0
                ? 'text-rose-600 dark:text-rose-300/90'
                : 'text-emerald-700 dark:text-emerald-300/90'
            }`}
          >
            {currentPayable > 0
              ? `${dueCount} Active Challan · 1Link Ready`
              : 'Zero Dues · Good Standing'}
          </div>
        </div>

        {/* Card 3: Payment Channel */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Payment Channel
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-slate-100">
            1Link / KuickPay · Bank Al-Habib
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            18-Digit 1Bill PSID Auto-Reconciliation
          </div>
        </div>

        {/* Card 4: Next Due Date */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Next Due Date
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-100">
            {nextDueChallan ? nextDueChallan.dueDate : 'No Dues'}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {nextDueChallan
              ? `${nextDueChallan.month} · ${
                  nextDueChallan.status === 'due' ? 'Due Cycle' : 'Upcoming Cycle'
                }`
              : 'All upcoming challans settled'}
          </div>
        </div>
      </div>

      {/* Challan Ledger List */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6">
        <div className="mb-5 flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Monthly Fee Challans
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Copy your 18-digit 1Link PSID for mobile banking, preview the official bank voucher, or settle instantly.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <Receipt className="h-3.5 w-3.5 text-[#00a98d]" />
            <span className="font-mono-code">{CAMPUS_INFO.campusCode}</span>
          </div>
        </div>

        <div className="space-y-3.5">
          {challans.map((challan) => {
            const st = STATUS_CONFIG[challan.status];
            const isCopied = copiedId === challan.id;
            const isProcessing = processingId === challan.id;

            return (
              <div
                key={challan.id}
                className={`relative overflow-hidden rounded-2xl border p-4 transition-colors sm:p-5 ${
                  challan.status === 'due'
                    ? 'border-rose-200 bg-rose-50/40 dark:border-rose-500/30 dark:bg-rose-950/15'
                    : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
                }`}
              >
                {/* Processing overlay */}
                <AnimatePresence>
                  {isProcessing && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 backdrop-blur-xs dark:bg-slate-950/75"
                    >
                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-md dark:border-slate-700 dark:bg-[#0b1528]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#00a98d]" />
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Authorizing 1Link PSID Transaction...
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left: Month, Challan No & Fee Breakdown */}
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                        {challan.month}
                      </h4>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.pillClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`} />
                        {st.label}
                      </span>
                      <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                        {challan.challanNo}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span>
                        Due:{' '}
                        <strong className="font-semibold text-slate-900 dark:text-slate-200">
                          {challan.dueDate}
                        </strong>
                      </span>
                      {challan.paidDate && (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Paid: <strong>{challan.paidDate}</strong>
                        </span>
                      )}
                      <span className="truncate">{challan.bankChannel}</span>
                    </div>

                    {/* Fee Breakdown Strip */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
                        Tuition:{' '}
                        <span className="font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                          {formatPKR(challan.tuitionFee)}
                        </span>
                      </span>
                      <span className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
                        Computer Lab:{' '}
                        <span className="font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                          {formatPKR(challan.computerLabFee)}
                        </span>
                      </span>
                      <span className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
                        Activity:{' '}
                        <span className="font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                          {formatPKR(challan.activityFee)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Amount + PSID + Actions */}
                  <div className="flex flex-col gap-3 sm:items-end">
                    <div className="flex items-baseline justify-between gap-4 sm:justify-end">
                      <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:hidden">
                        Total Amount
                      </span>
                      <div className="font-mono-code text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 sm:text-2xl">
                        {formatPKR(challan.totalAmount)}
                      </div>
                    </div>

                    {/* PSID Copy Button */}
                    <button
                      type="button"
                      onClick={() => handleCopyPsid(challan)}
                      className={`inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs transition sm:w-auto ${
                        isCopied
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066b3] hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-[#00a98d] dark:hover:text-white'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        1Link PSID
                      </span>
                      <span className="font-mono-code text-[11px] font-semibold tracking-wide">
                        {formatPsidGrouped(challan.psid)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#7ee8d6]" />
                        )}
                      </span>
                    </button>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewChallan(challan)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0066b3] hover:text-[#0e2c62] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-white sm:flex-none"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0066b3] dark:text-[#7ee8d6]" />
                        <span>Preview Voucher</span>
                      </button>

                      {challan.status === 'due' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          disabled={isProcessing}
                          onClick={() => handleDemoPay(challan.id)}
                          className="keep-white inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                        >
                          {isProcessing ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" />
                          )}
                          <span>Pay Now (1Link)</span>
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Bank-Copy Voucher Preview Modal */}
      <AnimatePresence>
        {previewChallan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewChallan(null)}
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
              {/* Modal Header */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <Receipt className="h-4 w-4 text-[#00a98d]" />
                  <span>Official Bank / Parent Fee Voucher</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewChallan(null)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                  aria-label="Close challan preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Authentic Paper Bank Voucher Body */}
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-white p-5 text-slate-900 shadow-xs sm:p-6">
                  {/* Subtle Watermark Stamp */}
                  <div className="pointer-events-none absolute right-6 top-24 -rotate-12 select-none opacity-12">
                    <div
                      className={`rounded-lg border-4 px-4 py-1 font-display text-3xl font-extrabold tracking-widest ${
                        previewChallan.status === 'paid'
                          ? 'border-emerald-700 text-emerald-700'
                          : previewChallan.status === 'due'
                            ? 'border-rose-700 text-rose-700'
                            : 'border-blue-700 text-blue-700'
                      }`}
                    >
                      {previewChallan.status === 'paid'
                        ? 'PAID'
                        : previewChallan.status === 'due'
                          ? 'DUE NOW'
                          : 'UPCOMING'}
                    </div>
                  </div>

                  {/* Official School & Bank Header */}
                  <div className="flex flex-col justify-between gap-3 border-b-2 border-[#0e2c62] pb-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3">
                      <div className="keep-white flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0e2c62] font-display text-sm font-extrabold text-[#fec907]">
                        TE
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="font-display text-base font-extrabold tracking-tight text-[#0e2c62]">
                            {CAMPUS_INFO.brandName}
                          </h4>
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                            {CAMPUS_INFO.parentProject}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#0066b3]">
                          {CAMPUS_INFO.campusName}, {CAMPUS_INFO.city} ({CAMPUS_INFO.campusCode})
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {CAMPUS_INFO.address}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Tel: {CAMPUS_INFO.phones.join(' / ')} · {CAMPUS_INFO.email}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left sm:text-right">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Bank / Student Copy
                      </div>
                      <div className="text-xs font-bold text-[#0e2c62]">
                        Bank Al-Habib · 1Link
                      </div>
                    </div>
                  </div>

                  {/* Student & Challan Metadata Grid */}
                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Student Name:</span>
                        <span className="font-bold text-slate-900">{studentProfile.name}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Campus ID:</span>
                        <span className="font-mono-code font-semibold text-slate-800">
                          {studentProfile.campusId}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Class / Section:</span>
                        <span className="font-semibold text-slate-800">
                          Grade 10 · Emerald
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Challan No:</span>
                        <span className="font-mono-code font-semibold text-slate-800">
                          {previewChallan.challanNo}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Billing Month:</span>
                        <span className="font-bold text-slate-900">{previewChallan.month}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Due Date:</span>
                        <span className="font-bold text-rose-700">{previewChallan.dueDate}</span>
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
                        {formatPsidGrouped(previewChallan.psid)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyPsid(previewChallan)}
                      className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0e2c62] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0066b3]"
                    >
                      {copiedId === previewChallan.id ? (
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
                          <th className="px-3.5 py-2.5 font-semibold">Fee Head Description</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Amount (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Monthly Tuition Fee (Matric Science Wing)
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewChallan.tuitionFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Computer &amp; STEM Lab Maintenance Fee
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewChallan.computerLabFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-700">
                            Co-Curricular, Library &amp; Activity Fee
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold tabular-nums text-slate-900">
                            {previewChallan.activityFee.toLocaleString('en-PK')}
                          </td>
                        </tr>
                        <tr className="bg-slate-100">
                          <td className="px-3.5 py-3 font-bold text-[#0e2c62]">
                            Total Payable Within Due Date
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono-code text-sm font-extrabold tabular-nums text-[#0e2c62]">
                            {formatPKR(previewChallan.totalAmount)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Barcode & Bank Stamp Footer */}
                  <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-dashed border-slate-300 pt-4 sm:flex-row">
                    <BarcodeGraphic value={previewChallan.psid} />
                    <div className="text-center text-[11px] text-slate-600 sm:text-right">
                      <div className="inline-flex items-center gap-1 font-semibold text-[#0e2c62]">
                        <Building2 className="h-3.5 w-3.5 text-[#0066b3]" />
                        <span>{previewChallan.bankChannel}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {previewChallan.paidDate
                          ? `Digitally verified paid on ${previewChallan.paidDate}`
                          : 'Payable at any Bank Al-Habib branch or via 1Link / KuickPay apps.'}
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
                  <span>Print Copy</span>
                </button>

                {previewChallan.status === 'due' && (
                  <button
                    type="button"
                    disabled={processingId === previewChallan.id}
                    onClick={() => handleDemoPay(previewChallan.id)}
                    className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0e2c62] via-[#0066b3] to-[#00a98d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
                  >
                    {processingId === previewChallan.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CreditCard className="h-3.5 w-3.5" />
                    )}
                    <span>Pay Now (1Link)</span>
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
