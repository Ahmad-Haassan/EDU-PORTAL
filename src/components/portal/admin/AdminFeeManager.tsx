import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Minus,
  Pencil,
  Plus,
  Printer,
  Receipt,
  X,
} from 'lucide-react';
import { SINGLE_CAMPUS_META } from '../../../data/adminDirectoryData';

const STORAGE_KEY = 'educators_admin_invoices_v2';

type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';
type FilterOption = 'All Invoices' | InvoiceStatus;
type FeeTypeOption =
  | 'Term 2 Tuition Fee'
  | 'Exam & Lab Fee'
  | 'Annual Activity Fee'
  | 'Admission Fee';

interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentAndClass: string;
  feeCategory: FeeTypeOption;
  amount: number;
  status: InvoiceStatus;
  date: string;
  paidAt?: string;
  psid: string;
}

interface ToastState {
  id: number;
  title: string;
  message: string;
  invoiceId?: string;
}

const FEE_TYPES: FeeTypeOption[] = [
  'Term 2 Tuition Fee',
  'Exam & Lab Fee',
  'Annual Activity Fee',
  'Admission Fee',
];

const DEFAULT_FEE_AMOUNTS: Record<FeeTypeOption, number> = {
  'Term 2 Tuition Fee': 14500,
  'Exam & Lab Fee': 4500,
  'Annual Activity Fee': 3500,
  'Admission Fee': 25000,
};

const FILTER_OPTIONS: FilterOption[] = [
  'All Invoices',
  'Paid',
  'Pending',
  'Overdue',
];

const INITIAL_INVOICES: FeeInvoice[] = [
  {
    id: 'inv-8841',
    invoiceNo: 'INV-8841',
    studentAndClass: 'Amina Tariq (Grade 10-A)',
    feeCategory: 'Term 2 Tuition Fee',
    amount: 14500,
    status: 'Paid',
    date: '04 Dec 2026',
    paidAt: '05 Dec 2026',
    psid: '100994827163008841',
  },
  {
    id: 'inv-8840',
    invoiceNo: 'INV-8840',
    studentAndClass: 'Bilal Ahmed (Grade 10-B)',
    feeCategory: 'Term 2 Tuition Fee',
    amount: 14500,
    status: 'Pending',
    date: '04 Dec 2026',
    psid: '100994827163008840',
  },
  {
    id: 'inv-8839',
    invoiceNo: 'INV-8839',
    studentAndClass: 'Sara Malik (Grade 11-Sci)',
    feeCategory: 'Exam & Lab Fee',
    amount: 6500,
    status: 'Paid',
    date: '03 Dec 2026',
    paidAt: '04 Dec 2026',
    psid: '100994827163008839',
  },
  {
    id: 'inv-8838',
    invoiceNo: 'INV-8838',
    studentAndClass: 'Usman Ali (Grade 10-B)',
    feeCategory: 'Term 2 Tuition Fee',
    amount: 15500,
    status: 'Overdue',
    date: '18 Nov 2026',
    psid: '100994827163008838',
  },
  {
    id: 'inv-8837',
    invoiceNo: 'INV-8837',
    studentAndClass: 'Zainab Khalid (Grade 9-A)',
    feeCategory: 'Term 2 Tuition Fee',
    amount: 13500,
    status: 'Paid',
    date: '02 Dec 2026',
    paidAt: '03 Dec 2026',
    psid: '100994827163008837',
  },
  {
    id: 'inv-8836',
    invoiceNo: 'INV-8836',
    studentAndClass: 'Hamza Shahzad (Grade 9-B)',
    feeCategory: 'Annual Activity Fee',
    amount: 4500,
    status: 'Pending',
    date: '01 Dec 2026',
    psid: '100994827163008836',
  },
  {
    id: 'inv-8835',
    invoiceNo: 'INV-8835',
    studentAndClass: 'Hira Fatima (Grade 8-A)',
    feeCategory: 'Term 2 Tuition Fee',
    amount: 12500,
    status: 'Paid',
    date: '01 Dec 2026',
    paidAt: '02 Dec 2026',
    psid: '100994827163008835',
  },
];

const formatPKR = (amount: number): string =>
  `PKR ${Math.max(0, Math.round(amount)).toLocaleString('en-PK')}`;

const formatTodayShort = (): string =>
  new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatPsidGrouped = (psid: string): string =>
  psid.replace(/(\d{4})(\d{4})(\d{4})(\d{6})/, '$1 $2 $3 $4');

const STATUS_PILL_STYLES: Record<InvoiceStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
  Pending:
    'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25',
  Overdue:
    'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/25',
};

function loadInitialInvoices(): FeeInvoice[] {
  if (typeof window === 'undefined') return INITIAL_INVOICES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_INVOICES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_INVOICES;
    const valid = parsed.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as FeeInvoice).id === 'string' &&
        typeof (item as FeeInvoice).invoiceNo === 'string' &&
        typeof (item as FeeInvoice).studentAndClass === 'string' &&
        typeof (item as FeeInvoice).amount === 'number' &&
        ((item as FeeInvoice).status === 'Paid' ||
          (item as FeeInvoice).status === 'Pending' ||
          (item as FeeInvoice).status === 'Overdue')
    );
    return valid ? (parsed as FeeInvoice[]) : INITIAL_INVOICES;
  } catch {
    return INITIAL_INVOICES;
  }
}

function getNextInvoiceNumber(invoices: FeeInvoice[]): string {
  let maxNum = 8841;
  for (const inv of invoices) {
    const match = inv.invoiceNo.match(/INV-(\d+)/i);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `INV-${maxNum + 1}`;
}

export function AdminFeeManager() {
  const [invoices, setInvoices] = useState<FeeInvoice[]>(() =>
    loadInitialInvoices()
  );
  const [statusFilter, setStatusFilter] =
    useState<FilterOption>('All Invoices');

  // Inline amount editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');

  // Record Fee Payment modal state
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [studentInput, setStudentInput] = useState('');
  const [feeTypeInput, setFeeTypeInput] =
    useState<FeeTypeOption>('Term 2 Tuition Fee');
  const [amountInput, setAmountInput] = useState<string>(
    String(DEFAULT_FEE_AMOUNTS['Term 2 Tuition Fee'])
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Receipt modal state
  const [receiptInvoiceId, setReceiptInvoiceId] = useState<string | null>(null);

  // Toast state
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist invoices safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [invoices]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const receiptInvoice = useMemo(
    () => invoices.find((inv) => inv.id === receiptInvoiceId) ?? null,
    [invoices, receiptInvoiceId]
  );

  // Escape key & scroll lock for modals
  useEffect(() => {
    const hasModal = isRecordModalOpen || receiptInvoice !== null;
    if (!hasModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (receiptInvoice) setReceiptInvoiceId(null);
        else if (isRecordModalOpen) setIsRecordModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRecordModalOpen, receiptInvoice]);

  const showToast = (title: string, message: string, invoiceId?: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), title, message, invoiceId });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Live computed totals for the 3 top KPI cards
  const totals = useMemo(() => {
    let collected = 0;
    let pending = 0;
    let overdue = 0;

    for (const inv of invoices) {
      if (inv.status === 'Paid') collected += inv.amount;
      else if (inv.status === 'Pending') pending += inv.amount;
      else if (inv.status === 'Overdue') overdue += inv.amount;
    }

    return { collected, pending, overdue };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'All Invoices') return invoices;
    return invoices.filter((inv) => inv.status === statusFilter);
  }, [invoices, statusFilter]);

  // Adjust invoice amount by +/- 500
  const handleStepAmount = (invoiceId: string, delta: number) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, amount: Math.max(0, inv.amount + delta) }
          : inv
      )
    );
  };

  // Start inline editing an invoice amount
  const startEditingAmount = (invoice: FeeInvoice) => {
    setEditingId(invoice.id);
    setEditingValue(String(invoice.amount));
  };

  const commitEditingAmount = (invoiceId: string) => {
    const parsed = Math.max(0, Math.floor(Number(editingValue) || 0));
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, amount: parsed } : inv
      )
    );
    setEditingId(null);
  };

  const cancelEditingAmount = () => {
    setEditingId(null);
  };

  // Mark Pending / Overdue invoice as Paid
  const handleMarkPaid = (invoice: FeeInvoice) => {
    const today = formatTodayShort();
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoice.id
          ? { ...inv, status: 'Paid', paidAt: today }
          : inv
      )
    );
    showToast(
      'Payment Confirmed',
      `${invoice.invoiceNo} for ${invoice.studentAndClass} (${formatPKR(invoice.amount)}) marked as Paid.`,
      invoice.id
    );
  };

  // Open Record Fee Payment modal
  const openRecordModal = () => {
    setStudentInput('');
    setFeeTypeInput('Term 2 Tuition Fee');
    setAmountInput(String(DEFAULT_FEE_AMOUNTS['Term 2 Tuition Fee']));
    setFormError(null);
    setIsRecordModalOpen(true);
  };

  const handleFeeTypeChange = (nextType: FeeTypeOption) => {
    setFeeTypeInput(nextType);
    setAmountInput(String(DEFAULT_FEE_AMOUNTS[nextType]));
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedStudent = studentInput.trim();
    const numericAmount = Math.floor(Number(amountInput));

    if (!trimmedStudent) {
      setFormError('Please enter the student name and class.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid fee amount in PKR.');
      return;
    }

    const nextInvoiceNo = getNextInvoiceNumber(invoices);
    const digits = nextInvoiceNo.replace(/\D/g, '').padStart(4, '0');
    const today = formatTodayShort();
    const newInvoice: FeeInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNo: nextInvoiceNo,
      studentAndClass: trimmedStudent,
      feeCategory: feeTypeInput,
      amount: numericAmount,
      status: 'Paid',
      date: today,
      paidAt: today,
      psid: `10099482716300${digits}`,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setIsRecordModalOpen(false);
    setFormError(null);
    showToast(
      'Fee Payment Recorded',
      `Receipt ${newInvoice.invoiceNo} generated for ${newInvoice.studentAndClass} (${formatPKR(newInvoice.amount)}).`,
      newInvoice.id
    );
  };

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Fees &amp; Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track tuition fee invoices, online payments, and overdue balances.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={openRecordModal}
          className="keep-white inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3d4a94] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
        >
          <Plus className="h-4 w-4 stroke-[2.25]" />
          <span>Record Fee Payment</span>
        </motion.button>
      </div>

      {/* Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-xs dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-100"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="font-semibold">{toast.title}: </span>
                <span className="text-emerald-800 dark:text-emerald-200">
                  {toast.message}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {toast.invoiceId && (
                <button
                  type="button"
                  onClick={() => {
                    setReceiptInvoiceId(toast.invoiceId ?? null);
                    setToast(null);
                  }}
                  className="cursor-pointer rounded-lg bg-emerald-600/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600/20 dark:bg-emerald-400/15 dark:text-emerald-200 dark:hover:bg-emerald-400/25"
                >
                  View Receipt
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-lg p-1 text-emerald-700/70 transition hover:bg-emerald-600/10 hover:text-emerald-900 dark:text-emerald-300/70 dark:hover:bg-emerald-400/15 dark:hover:text-emerald-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3 Crisp Top Metric Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: TOTAL COLLECTED (TERM 2) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#0b1528]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            TOTAL COLLECTED (TERM 2)
          </p>
          <motion.p
            key={totals.collected}
            initial={{ opacity: 0.75, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-2 font-display text-2xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-[28px]"
          >
            {formatPKR(totals.collected)}
          </motion.p>
        </div>

        {/* Card 2: PENDING INVOICES */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#0b1528]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            PENDING INVOICES
          </p>
          <motion.p
            key={totals.pending}
            initial={{ opacity: 0.75, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-2 font-display text-2xl font-bold tracking-tight tabular-nums text-amber-600 dark:text-amber-400 sm:text-[28px]"
          >
            {formatPKR(totals.pending)}
          </motion.p>
        </div>

        {/* Card 3: OVERDUE BALANCE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#0b1528]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            OVERDUE BALANCE
          </p>
          <motion.p
            key={totals.overdue}
            initial={{ opacity: 0.75, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-2 font-display text-2xl font-bold tracking-tight tabular-nums text-rose-600 dark:text-rose-400 sm:text-[28px]"
          >
            {formatPKR(totals.overdue)}
          </motion.p>
        </div>
      </div>

      {/* Fee Ledger & Invoices Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Ledger Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800/90">
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-slate-100">
            Fee Ledger &amp; Invoices
          </h2>

          {/* Filter Dropdown */}
          <div className="relative">
            <select
              aria-label="Filter invoices by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterOption)}
              className="cursor-pointer appearance-none rounded-xl border border-slate-200/90 bg-slate-50/70 py-1.5 pl-3.5 pr-9 text-xs font-semibold text-slate-700 transition hover:border-slate-300 focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-600 dark:focus:border-[#4857a8]"
            >
              {FILTER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 dark:border-slate-800/80 dark:bg-slate-900/40">
                <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  INVOICE #
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  STUDENT &amp; CLASS
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  FEE CATEGORY
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  AMOUNT
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  STATUS
                </th>
                <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  ACTION
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No invoices found for{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {statusFilter}
                    </span>
                    .
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => {
                  const isEditing = editingId === invoice.id;
                  return (
                    <tr
                      key={invoice.id}
                      className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                    >
                      {/* INVOICE # */}
                      <td className="whitespace-nowrap px-6 py-4 font-mono-code text-xs font-medium text-slate-500 dark:text-slate-400">
                        {invoice.invoiceNo}
                      </td>

                      {/* STUDENT & CLASS */}
                      <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {invoice.studentAndClass}
                      </td>

                      {/* FEE CATEGORY */}
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                        {invoice.feeCategory}
                      </td>

                      {/* EDITABLE AMOUNT */}
                      <td className="whitespace-nowrap px-4 py-4">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                              PKR
                            </span>
                            <input
                              type="number"
                              min={0}
                              step={100}
                              autoFocus
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              onBlur={() => commitEditingAmount(invoice.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  commitEditingAmount(invoice.id);
                                } else if (e.key === 'Escape') {
                                  cancelEditingAmount();
                                }
                              }}
                              aria-label={`Edit amount for ${invoice.studentAndClass}`}
                              className="w-24 rounded-lg border border-[#4857a8] bg-white px-2 py-1 text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:bg-slate-900 dark:text-slate-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                commitEditingAmount(invoice.id);
                              }}
                              aria-label="Save fee amount"
                              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-[#4857a8] text-white transition hover:bg-[#3d4a94]"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStepAmount(invoice.id, -500)}
                              title="Decrease by PKR 500"
                              aria-label={`Decrease fee for ${invoice.studentAndClass} by 500 PKR`}
                              className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-md border border-slate-200/90 bg-white px-1.5 text-[11px] font-semibold text-slate-500 opacity-75 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 group-hover:opacity-100 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            >
                              <Minus className="h-2.5 w-2.5" />
                              <span className="hidden xl:inline">500</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => startEditingAmount(invoice)}
                              title="Click to edit amount"
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-bold tabular-nums text-slate-900 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800/80"
                            >
                              <span>{formatPKR(invoice.amount)}</span>
                              <Pencil className="h-3 w-3 text-slate-400 opacity-0 transition group-hover:opacity-100 dark:text-slate-500" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStepAmount(invoice.id, 500)}
                              title="Increase by PKR 500"
                              aria-label={`Increase fee for ${invoice.studentAndClass} by 500 PKR`}
                              className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-md border border-slate-200/90 bg-white px-1.5 text-[11px] font-semibold text-slate-500 opacity-75 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 group-hover:opacity-100 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            >
                              <Plus className="h-2.5 w-2.5" />
                              <span className="hidden xl:inline">500</span>
                            </button>
                          </div>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_PILL_STYLES[invoice.status]}`}
                        >
                          {invoice.status}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        {invoice.status === 'Paid' ? (
                          <button
                            type="button"
                            onClick={() => setReceiptInvoiceId(invoice.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                          >
                            <Receipt className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                            <span>Receipt</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(invoice)}
                            className="keep-white inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#4857a8] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#3d4a94] active:scale-[0.98]"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Centered Modal: Record Fee Payment */}
      <AnimatePresence>
        {isRecordModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsRecordModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="record-fee-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0f172a]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3
                  id="record-fee-modal-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  Record Fee Payment
                </h3>
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  aria-label="Close modal"
                  className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleRecordSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="fee-student-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Student Name &amp; Class{' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="fee-student-name"
                    type="text"
                    autoFocus
                    required
                    value={studentInput}
                    onChange={(e) => {
                      setStudentInput(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. Bilal Ahmed (Grade 10-B)"
                    className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#6374cc]"
                  />
                </div>

                {/* 2-Column Row: Fee Type + Amount (PKR) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fee-type-select"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Fee Type
                    </label>
                    <div className="relative mt-1.5">
                      <select
                        id="fee-type-select"
                        value={feeTypeInput}
                        onChange={(e) =>
                          handleFeeTypeChange(e.target.value as FeeTypeOption)
                        }
                        className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200/90 bg-white py-2.5 pl-3.5 pr-9 text-sm text-slate-900 transition focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#6374cc]"
                      >
                        {FEE_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fee-amount-pkr"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Amount (PKR) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="fee-amount-pkr"
                      type="number"
                      min={1}
                      step={50}
                      required
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="14500"
                      className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-medium tabular-nums text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#6374cc]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formError}
                  </p>
                )}

                {/* Bottom Right Actions */}
                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsRecordModalOpen(false)}
                    className="cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="keep-white cursor-pointer rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3d4a94] active:scale-[0.98]"
                  >
                    Confirm &amp; Generate Receipt
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean Printable Receipt / Voucher Modal */}
      <AnimatePresence>
        {receiptInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setReceiptInvoiceId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="receipt-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[480px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f172a]"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#4857a8] dark:text-indigo-400" />
                  <h3
                    id="receipt-modal-title"
                    className="text-sm font-bold text-slate-900 dark:text-slate-100"
                  >
                    Official Fee Payment Receipt
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptInvoiceId(null)}
                  aria-label="Close receipt modal"
                  className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Printable Voucher Body */}
              <div className="space-y-5 px-6 py-5">
                <div className="flex items-start justify-between gap-4 border-b border-dashed border-slate-200 pb-4 dark:border-slate-700/80">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4857a8] dark:text-indigo-400">
                      {SINGLE_CAMPUS_META.brand}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {SINGLE_CAMPUS_META.campusName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {SINGLE_CAMPUS_META.address} · {SINGLE_CAMPUS_META.phone}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    PAID
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-y-3.5 text-xs">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Invoice Number
                    </p>
                    <p className="mt-0.5 font-mono-code text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {receiptInvoice.invoiceNo}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Payment Date
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {receiptInvoice.paidAt ?? receiptInvoice.date}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Student &amp; Class
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {receiptInvoice.studentAndClass}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Fee Category
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {receiptInvoice.feeCategory}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      1Link / PSID Ref
                    </p>
                    <p className="mt-0.5 font-mono-code text-xs font-medium text-slate-600 dark:text-slate-300">
                      {formatPsidGrouped(receiptInvoice.psid)}
                    </p>
                  </div>
                </div>

                {/* Amount Summary */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                  <div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Total Amount Received
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {SINGLE_CAMPUS_META.session} · Verified by Accounts
                    </p>
                  </div>
                  <p className="font-display text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatPKR(receiptInvoice.amount)}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                <button
                  type="button"
                  onClick={() => setReceiptInvoiceId(null)}
                  className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#3d4a94]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminFeeManager;
