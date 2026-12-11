import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  GraduationCap,
  MapPin,
  MessageSquareText,
  ReceiptText,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CAMPUS_INFO,
  INITIAL_CHALLANS,
  ROLE_PROFILES,
  SUBJECT_RESULTS,
} from '../../../data/campusData';
import type { PortalTab } from '../../../types/portal';

export interface ParentDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

type PtmSlot = '09:30 AM' | '10:30 AM' | '11:30 AM';
type MessageTopic = 'Attendance' | 'Homework' | 'Transport';

const PTM_SLOTS: readonly PtmSlot[] = ['09:30 AM', '10:30 AM', '11:30 AM'];
const MESSAGE_TOPICS: readonly MessageTopic[] = ['Attendance', 'Homework', 'Transport'];

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TOPIC_PLACEHOLDERS: Record<MessageTopic, string> = {
  Attendance: 'e.g., Ayesha will arrive 15 minutes late tomorrow due to a morning dental checkup...',
  Homework: 'e.g., Could you share guidance on the upcoming Physics numericals worksheet?',
  Transport: 'e.g., Please note Ayesha will be picked up by her uncle from Gate 1 today...',
};

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  const parentProfile = ROLE_PROFILES.parent;
  const studentProfile = ROLE_PROFILES.student;
  const currentChallan =
    INITIAL_CHALLANS.find((item) => item.status === 'due') ?? INITIAL_CHALLANS[0];

  // PTM Slot Booking state
  const [selectedSlot, setSelectedSlot] = useState<PtmSlot>('10:30 AM');
  const [confirmedSlot, setConfirmedSlot] = useState<PtmSlot | null>(null);

  // PSID copy state
  const [copiedPsid, setCopiedPsid] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  // Direct Teacher Message state
  const [topic, setTopic] = useState<MessageTopic>('Attendance');
  const [messageText, setMessageText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sentRecord, setSentRecord] = useState<{
    topic: MessageTopic;
    body: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyPsid = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(currentChallan.psid);
      }
    } catch {
      // Fallback for restricted clipboard contexts; confirmation state still provides feedback
    }
    setCopiedPsid(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedPsid(false);
    }, 2200);
  };

  const handleConfirmPtm = () => {
    setConfirmedSlot(selectedSlot);
  };

  const handleSendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = messageText.trim();
    if (trimmed.length < 6) {
      setFormError('Please enter a brief note (at least 6 characters) before sending.');
      return;
    }

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setFormError(null);
    setSentRecord({
      topic,
      body: trimmed,
      time: nowLabel,
    });
    setMessageText('');
  };

  const activePtmDisplaySlot = confirmedSlot ?? selectedSlot;
  const formattedTotal = `PKR ${currentChallan.totalAmount.toLocaleString('en-PK')}`;

  const kpiCards: {
    id: string;
    label: string;
    value: string;
    subtext: string;
    accentBg: string;
    accentText: string;
    icon: React.ReactNode;
    onClick?: () => void;
  }[] = [
    {
      id: 'attendance',
      label: 'Ward Attendance',
      value: '96.4%',
      subtext: 'Present today · Checked in 07:58 AM',
      accentBg: 'bg-[#00a98d]/12 dark:bg-[#00a98d]/15',
      accentText: 'text-[#008f77] dark:text-[#2dd4bf]',
      icon: <UserCheck className="h-5 w-5" />,
      onClick: () => onNavigate('attendance'),
    },
    {
      id: 'standing',
      label: 'Term Standing',
      value: 'A+ · 92.8%',
      subtext: 'Rank #2 · Grade 10 Emerald',
      accentBg: 'bg-[#0066b3]/12 dark:bg-[#0066b3]/20',
      accentText: 'text-[#0066b3] dark:text-[#60a5fa]',
      icon: <Award className="h-5 w-5" />,
      onClick: () => onNavigate('academics'),
    },
    {
      id: 'ptm',
      label: 'Upcoming PTM',
      value: `19 Dec · ${activePtmDisplaySlot}`,
      subtext: confirmedSlot
        ? 'Confirmed · Room 12 · Ms. Sadia'
        : 'Room 12 · Ms. Sadia Mehmood',
      accentBg: 'bg-[#fec907]/20 dark:bg-[#fec907]/15',
      accentText: 'text-[#a16207] dark:text-[#fec907]',
      icon: <CalendarCheck2 className="h-5 w-5" />,
    },
    {
      id: 'challan',
      label: 'Current Challan',
      value: formattedTotal,
      subtext: 'Due 15 Dec · 1Link PSID Ready',
      accentBg: 'bg-amber-500/12 dark:bg-amber-500/15',
      accentText: 'text-amber-700 dark:text-amber-300',
      icon: <CreditCard className="h-5 w-5" />,
      onClick: () => onNavigate('fees'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Guardian Welcome & Child Live Check-In Strip */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528] sm:p-7"
      >
        {/* Subtle decorative brand ambient wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-[#00a98d]/12 via-[#0066b3]/8 to-transparent blur-2xl dark:from-[#00a98d]/15 dark:via-[#0066b3]/10"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0066b3]/20 bg-[#0066b3]/8 px-3 py-1 text-xs font-semibold tracking-wide text-[#0066b3] dark:border-[#0066b3]/30 dark:bg-[#0066b3]/15 dark:text-sky-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Guardian Portal
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {CAMPUS_INFO.campusName} · {CAMPUS_INFO.city}
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Assalam-o-Alaikum, {parentProfile.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Guardian of{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {studentProfile.name}
                </span>{' '}
                · Grade 10 Emerald · Al Ghafoor Campus 101-C, Faisalabad
              </p>
            </div>

            {/* Reassuring Child Live Check-In Badge */}
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-emerald-200/90 bg-emerald-50/90 px-4 py-2.5 text-sm text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="font-semibold">
                Ayesha Tariq · Checked In 07:58 AM at 101-C People&apos;s Colony
              </span>
              <span className="hidden items-center gap-1 text-xs font-medium text-emerald-700/90 dark:text-emerald-300/80 sm:inline-flex">
                <MapPin className="h-3.5 w-3.5" />
                Girls Wing Gate
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Clock className="h-4 w-4 text-[#00a98d]" />
              Attendance Log
            </button>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="keep-white inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a98d] to-[#0066b3] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0066b3]/20 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
            >
              <Sparkles className="h-4 w-4" />
              Ask Campus AI
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2. 4 Crisp Guardian KPI Cards */}
      <section
        aria-label="Guardian Overview Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card, index) => {
          const isInteractive = Boolean(card.onClick);
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.05 * (index + 1),
                ease: EASE_OUT_EXPO,
              }}
              onClick={card.onClick}
              role={isInteractive ? 'button' : undefined}
              tabIndex={isInteractive ? 0 : undefined}
              onKeyDown={
                isInteractive
                  ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        card.onClick?.();
                      }
                    }
                  : undefined
              }
              className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 dark:border-slate-800 dark:bg-[#0b1528] ${
                isInteractive
                  ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#00a98d]/45 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#00a98d]/40'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.accentBg} ${card.accentText}`}
                >
                  {card.icon}
                </div>
              </div>

              <p className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {card.value}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {card.subtext}
                </p>
                {isInteractive && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#00a98d]" />
                )}
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* 3 & 4. Main 12-Column Guardian Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols) — Academic Progress Snapshot & Interactive PTM Slot Booking */}
        <div className="space-y-6 lg:col-span-7">
          {/* Academic Progress Snapshot */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Academic Progress Snapshot
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Winter Term subject mastery &amp; teacher remarks for Ayesha Tariq
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0066b3] transition-colors hover:bg-[#0066b3]/8 dark:text-sky-300 dark:hover:bg-[#0066b3]/15"
              >
                View Full Report Card
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/70">
              {SUBJECT_RESULTS.map((item, idx) => {
                const ratio = Math.min(1, Math.max(0, item.finalScore / item.maxScore));
                const isTopDistinction = item.finalScore >= 94;

                return (
                  <div
                    key={item.id}
                    className="py-3.5 first:pt-1 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {item.subject}
                          </h3>
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            · {item.teacher}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-code text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {item.finalScore} / {item.maxScore}
                        </span>
                        <span
                          className={`inline-flex min-w-[2.25rem] justify-center rounded-lg px-2 py-0.5 text-xs font-bold ${
                            item.grade === 'A+'
                              ? 'bg-[#00a98d]/12 text-[#008f77] dark:bg-[#00a98d]/20 dark:text-teal-300'
                              : 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300'
                          }`}
                        >
                          {item.grade}
                        </span>
                      </div>
                    </div>

                    {/* GPU-composited progress bar */}
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: ratio }}
                        transition={{
                          duration: 0.55,
                          delay: 0.08 + idx * 0.04,
                          ease: EASE_OUT_EXPO,
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className={`h-full w-full rounded-full ${
                          isTopDistinction
                            ? 'bg-gradient-to-r from-[#00a98d] to-emerald-400'
                            : 'bg-gradient-to-r from-[#0066b3] to-[#00a98d]'
                        }`}
                      />
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      &ldquo;{item.remarks}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.section>

          {/* Interactive Parent-Teacher Meeting (PTM) Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fec907]/20 text-[#a16207] dark:bg-[#fec907]/15 dark:text-[#fec907]">
                  <CalendarCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Parent-Teacher Meeting (PTM)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saturday, 19 Dec 2026 · Room 12 · Ms. Sadia Mehmood
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {confirmedSlot ? (
                  <motion.span
                    key={confirmedSlot}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.2 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirmed · {confirmedSlot}
                  </motion.span>
                ) : (
                  <motion.span
                    key="pending-slot"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
                  >
                    Select Preferred Slot
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Review Ayesha&apos;s Winter Term report card and BISE Faisalabad Pre-Board preparation plan with her class teacher.
            </p>

            {/* Time Slot Selector */}
            <div className="mt-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Available Time Slots
              </span>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {PTM_SLOTS.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  const isConfirmedThis = confirmedSlot === slot;

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={isSelected}
                      className={`relative flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                        isSelected
                          ? 'border-[#00a98d] bg-[#00a98d]/10 text-[#007a66] shadow-xs dark:border-[#00a98d] dark:bg-[#00a98d]/20 dark:text-teal-200'
                          : 'border-slate-200/90 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>{slot}</span>
                      {isConfirmedThis && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#00a98d]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Confirm Row */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {confirmedSlot === selectedSlot ? (
                  <span className="font-medium text-emerald-700 dark:text-emerald-300">
                    Your 15-minute slot at {confirmedSlot} is reserved in Room 12.
                  </span>
                ) : confirmedSlot ? (
                  <span>
                    Currently reserved: <strong>{confirmedSlot}</strong>. Confirm to switch to{' '}
                    <strong>{selectedSlot}</strong>.
                  </span>
                ) : (
                  <span>15-minute individual guardian session · 101-C Girls Wing</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleConfirmPtm}
                disabled={confirmedSlot === selectedSlot}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  confirmedSlot === selectedSlot
                    ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'keep-white bg-[#0066b3] text-white shadow-sm hover:bg-[#005596] active:scale-[0.99]'
                }`}
              >
                {confirmedSlot === selectedSlot ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    PTM Slot Confirmed
                  </>
                ) : confirmedSlot ? (
                  <>
                    <CalendarCheck2 className="h-4 w-4" />
                    Update to {selectedSlot}
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="h-4 w-4" />
                    Confirm PTM Slot
                  </>
                )}
              </button>
            </div>
          </motion.section>
        </div>

        {/* RIGHT (5 cols) — Fee Challan Summary & Direct Teacher Message */}
        <div className="space-y-6 lg:col-span-5">
          {/* December Challan Summary Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#008f77] dark:bg-[#00a98d]/20 dark:text-teal-300">
                  <ReceiptText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    December Challan
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentChallan.challanNo}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                Due 15 Dec
              </span>
            </div>

            {/* Amount Highlight */}
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#071021]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Payable Amount
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {currentChallan.month}
                </span>
              </div>
              <p className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {formattedTotal}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
                <div>
                  <span className="block text-slate-500 dark:text-slate-400">Tuition</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentChallan.tuitionFee.toLocaleString('en-PK')}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500 dark:text-slate-400">STEM Lab</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentChallan.computerLabFee.toLocaleString('en-PK')}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500 dark:text-slate-400">Activity</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentChallan.activityFee.toLocaleString('en-PK')}
                  </span>
                </div>
              </div>
            </div>

            {/* 1Link PSID Copy Box */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  1Link / KuickPay PSID
                </span>
                <span className="text-slate-400 dark:text-slate-500">
                  {currentChallan.bankChannel}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-900/60">
                <code className="font-mono-code truncate text-sm font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                  {currentChallan.psid}
                </code>

                <button
                  type="button"
                  onClick={handleCopyPsid}
                  aria-label="Copy 1Link PSID"
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    copiedPsid
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  {copiedPsid ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="keep-white mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0066b3] to-[#00a98d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              Open Fee Ledger
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.section>

          {/* Direct Message Class Teacher Mini-Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-300">
                <MessageSquareText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Message Class Teacher
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Direct note to Ms. Sadia Mehmood · Grade 10 Emerald
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {sentRecord ? (
                <motion.div
                  key="sent-confirmation"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                  className="mt-5 rounded-2xl border border-emerald-200/90 bg-emerald-50/80 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        Sent to Ms. Sadia Mehmood
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300/90">
                        Topic: {sentRecord.topic} · Delivered at {sentRecord.time}
                      </p>
                      <p className="mt-2.5 rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-[#0b1528]/70 dark:text-slate-200">
                        &ldquo;{sentRecord.body}&rdquo;
                      </p>

                      <button
                        type="button"
                        onClick={() => setSentRecord(null)}
                        className="mt-3 text-xs font-semibold text-[#0066b3] underline-offset-2 hover:underline dark:text-sky-300"
                      >
                        Send another note
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="message-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSendMessage}
                  noValidate
                  className="mt-4 space-y-4"
                >
                  {/* Topic Selector */}
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Select Topic
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {MESSAGE_TOPICS.map((item) => {
                        const isActive = topic === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setTopic(item);
                              if (formError) setFormError(null);
                            }}
                            aria-pressed={isActive}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              isActive
                                ? 'border-[#00a98d] bg-[#00a98d]/12 text-[#007a66] dark:border-[#00a98d] dark:bg-[#00a98d]/20 dark:text-teal-200'
                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Textarea */}
                  <div>
                    <label
                      htmlFor="guardian-teacher-message"
                      className="sr-only"
                    >
                      Message for Ms. Sadia Mehmood
                    </label>
                    <textarea
                      id="guardian-teacher-message"
                      rows={3}
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder={TOPIC_PLACEHOLDERS[topic]}
                      maxLength={320}
                      className="w-full resize-none rounded-2xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#071021]"
                    />
                    {formError ? (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {formError}
                      </p>
                    ) : (
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                        <span>Typical response within school hours</span>
                        <span>{messageText.length}/320</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="keep-white inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a98d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#009279] active:scale-[0.99]"
                  >
                    <Send className="h-4 w-4" />
                    Send to Ms. Sadia Mehmood
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
