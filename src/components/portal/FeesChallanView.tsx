import { useMemo, useState } from 'react';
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
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { CAMPUS_INFO, INITIAL_CHALLANS, ROLE_PROFILES } from '../../data/campusData';
import type { FeeChallan, UserRole } from '../../types/portal';

interface FeesChallanViewProps {
  role: UserRole;
}

const formatPKR = (amount: number): string =>
  `PKR ${amount.toLocaleString('en-PK')}`;

const formatPsidGrouped = (psid: string): string =>
  psid.replace(/(\d{4})(\d{4})(\d{4})(\d{6})/, '$1 $2 $3 $4');

function BarcodeGraphic({ value }: { value: string }) {
  const bars = useMemo(() => {
    const widths: number[] = [];
    for (let i = 0; i < value.length; i++) {
      const code = value.charCodeAt(i);
      widths.push((code % 3) + 1);
      widths.push(((code >> 2) % 2) + 1);
      widths.push(((code + i) % 3) + 1);
    }
    return widths;
  }, [value]);

  let cursor = 4;
  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 260 44"
        className="h-11 w-full max-w-[260px]"
        aria-label={`Barcode for PSID ${value}`}
      >
        <rect x="0" y="0" width="260" height="44" fill="#ffffff" />
        {bars.map((w, idx) => {
          const x = cursor;
          cursor += w + (idx % 2 === 0 ? 1.8 : 2.4);
          if (x > 254) return null;
          return (
            <rect
              key={`${idx}-${x}`}
              x={x}
              y="3"
              width={w}
              height={idx % 7 === 0 ? 38 : 34}
              fill="#071633"
            />
          );
        })}
      </svg>
      <span className="mt-1 font-mono-code text-[11px] tracking-[0.22em] text-slate-700">
        {value}
      </span>
    </div>
  );
}

export function FeesChallanView({ role }: FeesChallanViewProps) {
  const [challans, setChallans] = useState<FeeChallan[]>(INITIAL_CHALLANS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [previewChallan, setPreviewChallan] = useState<FeeChallan | null>(null);
  const [recentPaymentBanner, setRecentPaymentBanner] = useState<string | null>(null);

  const activeProfile = ROLE_PROFILES[role];
  const studentProfile = ROLE_PROFILES.student;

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
      // Clipboard fallback silently handled while still providing user feedback
    }
    setCopiedId(challan.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === challan.id ? null : prev));
    }, 1800);
  };

  const handleDemoPay = (challanId: string) => {
    if (processingId) return;
    setProcessingId(challanId);

    window.setTimeout(() => {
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
    }, 700);
  };

  const statusConfig = {
    paid: {
      label: 'Paid',
      pillClass:
        'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      dotClass: 'bg-emerald-400',
    },
    due: {
      label: 'Due Now',
      pillClass:
        'bg-rose-500/15 text-rose-300 border-rose-400/35',
      dotClass: 'bg-rose-400 animate-pulse',
    },
    upcoming: {
      label: 'Upcoming',
      pillClass:
        'bg-sky-500/15 text-sky-300 border-sky-400/30',
      dotClass: 'bg-sky-400',
    },
  } as const;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245,179,53,0.45) 0%, rgba(17,59,134,0.12) 65%, transparent 100%)',
          }}
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
              <Landmark className="h-3.5 w-3.5" />
              <span>1Link / KuickPay Verified Campus Ledger</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Fee Challan & Digital Ledger
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {CAMPUS_INFO.fullTitle} · {CAMPUS_INFO.academicSession}
              {role === 'admin'
                ? ' · Executive Finance Audit Preview'
                : role === 'parent'
                  ? ` · Guardian Portal for ${studentProfile.name}`
                  : ` · Account ${studentProfile.campusId}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-slate-700/60 bg-slate-900/70 px-3.5 py-2 text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Active Profile
              </div>
              <div className="text-xs font-semibold text-slate-100">
                {activeProfile.name} · {activeProfile.label}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Payment Confirmation Toast Banner */}
      <AnimatePresence>
        {recentPaymentBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-3.5 text-sm text-emerald-200 shadow-lg shadow-emerald-950/30"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-100">
                  Payment Settled Successfully
                </p>
                <p className="mt-0.5 text-xs text-emerald-200/85">
                  {recentPaymentBanner}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRecentPaymentBanner(null)}
              className="rounded-lg p-1 text-emerald-300/80 transition hover:bg-emerald-500/20 hover:text-white"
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
        <motion.div
          layout
          className="glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Annual Paid
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <motion.div
            key={totalPaid}
            initial={{ opacity: 0.6, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 font-mono-code text-2xl font-bold text-white"
          >
            {formatPKR(totalPaid)}
          </motion.div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{paidCount} Verified Challans Settled</span>
          </div>
        </motion.div>

        {/* Card 2: Current Payable */}
        <motion.div
          layout
          className={`glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5 ${
            currentPayable > 0
              ? 'border-rose-400/30 shadow-[0_0_30px_-14px_rgba(225,45,57,0.45)]'
              : 'border-emerald-400/30 shadow-[0_0_30px_-14px_rgba(16,185,129,0.35)]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Current Payable
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                currentPayable > 0
                  ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
                  : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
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
            initial={{ opacity: 0.5, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mt-3 font-mono-code text-2xl font-bold ${
              currentPayable > 0 ? 'text-rose-200' : 'text-emerald-300'
            }`}
          >
            {formatPKR(currentPayable)}
          </motion.div>
          <div
            className={`mt-2 text-xs ${
              currentPayable > 0 ? 'text-rose-300/90' : 'text-emerald-300/90'
            }`}
          >
            {currentPayable > 0
              ? `${dueCount} Active Challan · Instant 1Link Ready`
              : 'Zero Dues · Account In Good Standing'}
          </div>
        </motion.div>

        {/* Card 3: Payment Channel */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Payment Channel
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/15 text-amber-300">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-base font-semibold leading-snug text-white">
            1Link / KuickPay · Bank Al-Habib
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>18-Digit 1Bill PSID Auto-Reconciliation</span>
          </div>
        </div>

        {/* Card 4: Next Due Date */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Next Due Date
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/15 text-blue-300">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono-code text-2xl font-bold text-white">
            {nextDueChallan ? nextDueChallan.dueDate : 'No Dues'}
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {nextDueChallan
              ? `${nextDueChallan.month} · ${
                  nextDueChallan.status === 'due' ? 'Due Cycle' : 'Upcoming Cycle'
                }`
              : 'All upcoming challans settled'}
          </div>
        </div>
      </div>

      {/* Challan Ledger Section */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Monthly Fee Challans
            </h3>
            <p className="text-xs text-slate-400">
              Copy your 18-digit 1Link PSID for mobile banking, inspect the official bank copy, or settle instantly via demo 1Link.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Receipt className="h-4 w-4 text-amber-400" />
            <span>Campus Code: {CAMPUS_INFO.campusCode}</span>
          </div>
        </div>

        <div className="space-y-3.5">
          {challans.map((challan) => {
            const st = statusConfig[challan.status];
            const isCopied = copiedId === challan.id;
            const isProcessing = processingId === challan.id;

            return (
              <motion.div
                key={challan.id}
                layout
                className={`group relative overflow-hidden rounded-2xl border p-4 transition-all sm:p-5 ${
                  challan.status === 'due'
                    ? 'border-rose-400/30 bg-gradient-to-br from-rose-950/25 via-slate-900/75 to-slate-950/90'
                    : 'border-slate-800/80 bg-slate-900/55 hover:border-slate-700/90'
                }`}
              >
                {/* Processing shimmer overlay */}
                <AnimatePresence>
                  {isProcessing && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs"
                    >
                      <div className="flex items-center gap-3 rounded-xl border border-amber-400/35 bg-slate-900/95 px-4 py-2.5 shadow-xl">
                        <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                        <span className="text-xs font-semibold text-amber-200">
                          Authorizing 1Link PSID Transaction...
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left: Month, Challan No & Breakdown */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="font-display text-base font-bold text-white sm:text-lg">
                        {challan.month}
                      </h4>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.pillClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`} />
                        {st.label}
                      </span>
                      <span className="font-mono-code text-xs text-slate-400">
                        {challan.challanNo}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>
                        Due: <strong className="text-slate-200">{challan.dueDate}</strong>
                      </span>
                      {challan.paidDate && (
                        <span className="text-emerald-300">
                          Paid: <strong>{challan.paidDate}</strong>
                        </span>
                      )}
                      <span className="truncate">{challan.bankChannel}</span>
                    </div>

                    {/* Fee Breakdown Strip */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                      <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-slate-300">
                        Tuition: <span className="font-mono-code text-white">{formatPKR(challan.tuitionFee)}</span>
                      </span>
                      <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-slate-300">
                        Computer Lab: <span className="font-mono-code text-white">{formatPKR(challan.computerLabFee)}</span>
                      </span>
                      <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-slate-300">
                        Activity: <span className="font-mono-code text-white">{formatPKR(challan.activityFee)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Amount + PSID + Actions */}
                  <div className="flex flex-col gap-3 sm:items-end">
                    <div className="flex items-baseline justify-between gap-4 sm:justify-end">
                      <span className="text-xs uppercase tracking-wider text-slate-400 sm:hidden">
                        Total Amount
                      </span>
                      <div className="font-mono-code text-xl font-bold text-white sm:text-2xl">
                        {formatPKR(challan.totalAmount)}
                      </div>
                    </div>

                    {/* PSID Copy Chip */}
                    <button
                      type="button"
                      onClick={() => handleCopyPsid(challan)}
                      className={`inline-flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs transition sm:w-auto ${
                        isCopied
                          ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-slate-700/80 bg-slate-950/80 text-slate-300 hover:border-amber-400/45 hover:text-white'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        1Link PSID
                      </span>
                      <span className="font-mono-code text-[11px] font-medium tracking-wide">
                        {formatPsidGrouped(challan.psid)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Copied!</span>
                          </>
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </span>
                    </button>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewChallan(challan)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-blue-400/50 hover:bg-slate-800 sm:flex-none"
                      >
                        <Eye className="h-3.5 w-3.5 text-blue-300" />
                        <span>Preview Challan</span>
                      </button>

                      {challan.status === 'due' && (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isProcessing}
                          onClick={() => handleDemoPay(challan.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e12d39] via-[#d9462f] to-[#f5b335] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-950/40 transition hover:brightness-110 disabled:opacity-60 sm:flex-none"
                        >
                          {isProcessing ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" />
                          )}
                          <span>Pay Now (Demo 1Link)</span>
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Authentic Bank-Copy Voucher Preview Modal */}
      <AnimatePresence>
        {previewChallan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewChallan(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-700/70 bg-slate-900 p-4 shadow-2xl sm:p-6"
            >
              {/* Modal Top Toolbar */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <Receipt className="h-4 w-4 text-amber-400" />
                  <span>Official Bank / Parent Fee Voucher</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewChallan(null)}
                  className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-1.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
                  aria-label="Close challan preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Clean Authentic Paper Bank Voucher */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-300 bg-[#fcfdff] p-5 text-slate-900 shadow-inner sm:p-7">
                {/* Subtle Watermark Stamp */}
                <div className="pointer-events-none absolute right-6 top-24 -rotate-12 select-none opacity-15">
                  <div
                    className={`rounded-xl border-4 px-4 py-1.5 font-display text-3xl font-extrabold tracking-widest ${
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

                {/* School & Bank Header */}
                <div className="flex flex-col justify-between gap-3 border-b-2 border-[#071633] pb-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#071633] font-display text-sm font-extrabold text-[#f5b335]">
                      TE
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-display text-base font-extrabold tracking-tight text-[#071633]">
                          {CAMPUS_INFO.brandName}
                        </h4>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          {CAMPUS_INFO.parentProject}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#113b86]">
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

                  <div className="shrink-0 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-left sm:text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Bank / Student Copy
                    </div>
                    <div className="text-xs font-bold text-[#071633]">
                      Bank Al-Habib · 1Link
                    </div>
                  </div>
                </div>

                {/* Student & Challan Metadata Grid */}
                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs sm:grid-cols-2">
                  <div className="space-y-1">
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

                  <div className="space-y-1">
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
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      1Link / KuickPay 18-Digit PSID
                    </div>
                    <div className="font-mono-code text-sm font-bold tracking-wider text-[#071633]">
                      {formatPsidGrouped(previewChallan.psid)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPsid(previewChallan)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#071633] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#113b86]"
                  >
                    {copiedId === previewChallan.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-amber-300" />
                        <span>Copy PSID</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Itemized Fee Table */}
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#071633] text-white">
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
                        <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold text-slate-900">
                          {previewChallan.tuitionFee.toLocaleString('en-PK')}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-700">
                          Computer & STEM Lab Maintenance Fee
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold text-slate-900">
                          {previewChallan.computerLabFee.toLocaleString('en-PK')}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-700">
                          Co-Curricular, Library & Activity Fee
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-code font-semibold text-slate-900">
                          {previewChallan.activityFee.toLocaleString('en-PK')}
                        </td>
                      </tr>
                      <tr className="bg-slate-100/90">
                        <td className="px-3.5 py-3 font-bold text-[#071633]">
                          Total Payable Within Due Date
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono-code text-sm font-extrabold text-[#071633]">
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
                    <div className="inline-flex items-center gap-1 font-semibold text-[#071633]">
                      <Building2 className="h-3.5 w-3.5 text-[#113b86]" />
                      <span>{previewChallan.bankChannel}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {previewChallan.paidDate
                        ? `Digitally verified paid on ${previewChallan.paidDate}`
                        : 'Payable at any Bank Al-Habib branch or via 1Link / KuickPay mobile apps.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Bottom Action Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Copy</span>
                </button>

                {previewChallan.status === 'due' && (
                  <button
                    type="button"
                    disabled={processingId === previewChallan.id}
                    onClick={() => handleDemoPay(previewChallan.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e12d39] to-[#f5b335] px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                  >
                    {processingId === previewChallan.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CreditCard className="h-3.5 w-3.5" />
                    )}
                    <span>Pay Now (Demo 1Link)</span>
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
