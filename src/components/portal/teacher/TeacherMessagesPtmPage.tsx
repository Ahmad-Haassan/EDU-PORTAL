import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  INITIAL_TEACHER_MESSAGE_THREADS,
  INITIAL_TEACHER_PTM_SLOTS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  type TeacherMessageThread,
  type TeacherPtmSlot,
} from '../../../data/teacherWorkspaceData';

interface ToastState {
  id: number;
  message: string;
  tone: 'indigo' | 'emerald';
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function TeacherMessagesPtmPage() {
  const [threads, setThreads] = useState<TeacherMessageThread[]>(() =>
    loadFromStorage<TeacherMessageThread[]>(
      TEACHER_STORAGE_KEYS.messages,
      INITIAL_TEACHER_MESSAGE_THREADS
    )
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(
    () => threads[0]?.id ?? INITIAL_TEACHER_MESSAGE_THREADS[0].id
  );
  const [draftMessage, setDraftMessage] = useState<string>('');

  const [ptmSlots, setPtmSlots] = useState<TeacherPtmSlot[]>(() =>
    loadFromStorage<TeacherPtmSlot[]>(
      TEACHER_STORAGE_KEYS.ptmSlots,
      INITIAL_TEACHER_PTM_SLOTS
    )
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>(() => {
    const firstAvailable = INITIAL_TEACHER_PTM_SLOTS.find(
      (s) => s.status === 'Available'
    );
    return firstAvailable?.id ?? INITIAL_TEACHER_PTM_SLOTS[0].id;
  });
  const [selectedParentThreadId, setSelectedParentThreadId] = useState<string>(
    () => INITIAL_TEACHER_MESSAGE_THREADS[1]?.id ?? INITIAL_TEACHER_MESSAGE_THREADS[0].id
  );
  const [ptmTopic, setPtmTopic] = useState<string>('');
  const [toast, setToast] = useState<ToastState | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? threads[0],
    [threads, activeThreadId]
  );

  const selectedSlot = useMemo(
    () => ptmSlots.find((s) => s.id === selectedSlotId) ?? ptmSlots[0],
    [ptmSlots, selectedSlotId]
  );

  const totalUnread = useMemo(
    () => threads.reduce((acc, t) => acc + t.unreadCount, 0),
    [threads]
  );

  const bookedCount = useMemo(
    () => ptmSlots.filter((s) => s.status === 'Booked').length,
    [ptmSlots]
  );

  const availableCount = useMemo(
    () => ptmSlots.filter((s) => s.status === 'Available').length,
    [ptmSlots]
  );

  // Persist message threads
  useEffect(() => {
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.messages,
        JSON.stringify(threads)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [threads]);

  // Persist PTM slots
  useEffect(() => {
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.ptmSlots,
        JSON.stringify(ptmSlots)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [ptmSlots]);

  // Auto-scroll message list when active thread or message count changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages.length]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: ToastState['tone'] = 'indigo') => {
    setToast({ id: Date.now(), message, tone });
  };

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId && thread.unreadCount > 0
          ? { ...thread, unreadCount: 0 }
          : thread
      )
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftMessage.trim();
    if (!trimmed || !activeThread) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'teacher' as const,
      senderName: TEACHER_IDENTITY.name,
      text: trimmed,
      timestamp: formatCurrentTime(),
    };

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              unreadCount: 0,
              messages: [...thread.messages, newMsg],
            }
          : thread
      )
    );
    setDraftMessage('');
  };

  const handleConfirmPtmSlot = () => {
    if (!selectedSlot) return;

    if (selectedSlot.status === 'Available') {
      const assignedThread =
        threads.find((t) => t.id === selectedParentThreadId) ?? threads[0];
      if (!assignedThread) return;

      const resolvedTopic =
        ptmTopic.trim() || 'Term 1 Academic Progress & Lab Assessment Review';

      setPtmSlots((prev) =>
        prev.map((slot) =>
          slot.id === selectedSlot.id
            ? {
                ...slot,
                status: 'Booked',
                parentName: assignedThread.parentName,
                studentName: assignedThread.studentName,
                classSection: assignedThread.classSection,
                topic: resolvedTopic,
              }
            : slot
        )
      );
      setPtmTopic('');
      showToast(
        `PTM slot (${selectedSlot.timeRange}) confirmed for ${assignedThread.parentName}.`,
        'indigo'
      );
      return;
    }

    if (selectedSlot.status === 'Booked') {
      setPtmSlots((prev) =>
        prev.map((slot) =>
          slot.id === selectedSlot.id
            ? { ...slot, status: 'Completed' }
            : slot
        )
      );
      showToast(
        `PTM slot (${selectedSlot.timeRange}) marked as completed.`,
        'emerald'
      );
    }
  };

  const handleReleaseSlot = () => {
    if (!selectedSlot || selectedSlot.status !== 'Booked') return;
    setPtmSlots((prev) =>
      prev.map((slot) =>
        slot.id === selectedSlot.id
          ? {
              id: slot.id,
              timeRange: slot.timeRange,
              date: slot.date,
              venue: slot.venue,
              status: 'Available',
            }
          : slot
      )
    );
    showToast(
      `PTM slot (${selectedSlot.timeRange}) is now available again.`,
      'indigo'
    );
  };

  const getSlotStatusClasses = (status: TeacherPtmSlot['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
      case 'Booked':
        return 'bg-[#4857a8]/10 text-[#4857a8] border-[#4857a8]/20 dark:bg-[#4857a8]/25 dark:text-indigo-200 dark:border-indigo-400/30';
      case 'Completed':
        return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Parent Messages &amp; PTM
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Direct communication with parents and Parent-Teacher Meeting slot
            management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300">
            <MessageSquare className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
            <span>
              {totalUnread > 0 ? `${totalUnread} Unread` : 'All Caught Up'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-[#00a98d]" />
            <span>
              {bookedCount} Booked · {availableCount} Open
            </span>
          </span>
        </div>
      </div>

      {/* 2-Column Split Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left Column: Parent Messaging Card */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] lg:col-span-2">
          {/* Compact Horizontal Thread Switcher Bar */}
          <div className="border-b border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Parent Conversations ({threads.length})
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Click a parent thread to switch
              </span>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {threads.map((thread) => {
                const isSelected = thread.id === activeThread?.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => handleSelectThread(thread.id)}
                    className={`group relative flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                      isSelected
                        ? 'border-[#4857a8]/40 bg-[#4857a8]/8 shadow-xs dark:border-indigo-400/40 dark:bg-[#4857a8]/20'
                        : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="relative">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold ${
                          isSelected
                            ? 'bg-[#4857a8] text-white'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {thread.parentInitials}
                      </div>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#0b1528] ${
                          thread.online ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`truncate text-xs font-semibold ${
                            isSelected
                              ? 'text-[#4857a8] dark:text-indigo-200'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {thread.parentName}
                        </span>
                        {thread.unreadCount > 0 && (
                          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4857a8] px-1 text-[10px] font-bold text-white">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {thread.studentName} · {thread.classSection}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Thread Header */}
          {activeThread && (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4857a8] text-sm font-bold text-white shadow-xs">
                    {activeThread.parentInitials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                      {activeThread.parentName}
                    </h2>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      Parent of {activeThread.studentName} &bull;{' '}
                      {activeThread.classSection}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    activeThread.online
                      ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      activeThread.online ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {activeThread.online ? 'Online' : 'Offline'}
                </span>
              </div>

              {/* Scrollable Message Area */}
              <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/40 px-5 py-5 dark:bg-[#081020]/50 min-h-[340px] max-h-[440px]">
                {activeThread.messages.map((msg) => {
                  const isTeacher = msg.sender === 'teacher';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex flex-col ${
                        isTeacher ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                          isTeacher
                            ? 'rounded-br-md bg-[#4857a8] text-white shadow-xs'
                            : 'rounded-bl-md border border-slate-200/80 bg-white text-slate-700 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-100'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1.5 px-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        {isTeacher ? 'You' : msg.senderName} &bull;{' '}
                        {msg.timestamp}
                      </span>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Composer Bar */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2.5 border-t border-slate-200/80 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-[#0b1528]"
              >
                <input
                  type="text"
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Write a message to the parent..."
                  aria-label="Write a message to the parent"
                  className="flex-1 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={!draftMessage.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#3c4a94] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#4857a8] dark:hover:bg-[#5767be]"
                >
                  <span>Send</span>
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>

        {/* Right Column: UPCOMING PTM Card */}
        <aside className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] lg:col-span-1">
          {/* Eyebrow + Title */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4857a8]/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
              <Sparkles className="h-3 w-3" />
              UPCOMING PTM
            </span>
            <h2 className="mt-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Term 1 Parent-Teacher Meeting
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
                Saturday, Dec 19, 2026
              </span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#00a98d]" />
                {TEACHER_IDENTITY.primaryRoom}
              </span>
            </div>
          </div>

          {/* Slot Selector Form */}
          <div className="mt-5 space-y-3.5 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <div>
              <label
                htmlFor="ptm-slot-select"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Select Preferred Time Slot:
              </label>
              <select
                id="ptm-slot-select"
                value={selectedSlot?.id ?? ''}
                onChange={(e) => setSelectedSlotId(e.target.value)}
                className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:border-indigo-400"
              >
                {ptmSlots.map((slot) => {
                  const statusLabel =
                    slot.status === 'Available'
                      ? '(Available)'
                      : slot.status === 'Booked'
                        ? `(Booked — ${slot.parentName ?? 'Parent'})`
                        : `(Completed — ${slot.parentName ?? 'Parent'})`;
                  return (
                    <option key={slot.id} value={slot.id}>
                      {slot.timeRange} {statusLabel}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Conditional Assignment Controls for Available Slot */}
            {selectedSlot?.status === 'Available' && (
              <div className="space-y-3 rounded-xl border border-slate-200/70 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                <div>
                  <label
                    htmlFor="ptm-parent-assign"
                    className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Users className="h-3.5 w-3.5 text-[#4857a8] dark:text-indigo-400" />
                    Assign Parent / Student
                  </label>
                  <select
                    id="ptm-parent-assign"
                    value={selectedParentThreadId}
                    onChange={(e) => setSelectedParentThreadId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100"
                  >
                    {threads.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.parentName} — {t.studentName} ({t.classSection})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ptm-topic-input"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Discussion Focus (Optional)
                  </label>
                  <input
                    id="ptm-topic-input"
                    type="text"
                    value={ptmTopic}
                    onChange={(e) => setPtmTopic(e.target.value)}
                    placeholder="e.g. Logic Gates rubric & Mid-Term prep"
                    className="w-full rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}

            {/* Details Preview for Booked / Completed Slot */}
            {selectedSlot && selectedSlot.status !== 'Available' && (
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {selectedSlot.parentName}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getSlotStatusClasses(
                      selectedSlot.status
                    )}`}
                  >
                    {selectedSlot.status}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                  Student: {selectedSlot.studentName} &bull;{' '}
                  {selectedSlot.classSection}
                </p>
                {selectedSlot.topic && (
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                    Topic: {selectedSlot.topic}
                  </p>
                )}
              </div>
            )}

            {/* Primary Action Button */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleConfirmPtmSlot}
                disabled={selectedSlot?.status === 'Completed'}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                  selectedSlot?.status === 'Booked'
                    ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    : 'bg-[#4857a8] hover:bg-[#3c4a94] dark:bg-[#4857a8] dark:hover:bg-[#5767be]'
                }`}
              >
                {selectedSlot?.status === 'Available' && (
                  <>
                    <UserCheck className="h-4 w-4" />
                    <span>Confirm PTM Appointment</span>
                  </>
                )}
                {selectedSlot?.status === 'Booked' && (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Mark Slot Completed</span>
                  </>
                )}
                {selectedSlot?.status === 'Completed' && (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Slot Completed</span>
                  </>
                )}
              </button>

              {selectedSlot?.status === 'Booked' && (
                <button
                  type="button"
                  onClick={handleReleaseSlot}
                  className="w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800/70"
                >
                  Release Slot Back to Available
                </button>
              )}
            </div>
          </div>

          {/* Compact Slot Schedule List */}
          <div className="mt-5 flex-1 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Saturday Slot Schedule
              </h3>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {ptmSlots.length} Slots
              </span>
            </div>

            <div className="space-y-2">
              {ptmSlots.map((slot) => {
                const isSelected = slot.id === selectedSlot?.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#4857a8]/40 bg-[#4857a8]/6 dark:border-indigo-400/40 dark:bg-[#4857a8]/15'
                        : 'border-slate-200/70 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/30 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#4857a8] dark:text-indigo-400" />
                        <span className="truncate">{slot.timeRange}</span>
                      </div>
                      <p className="mt-0.5 truncate pl-5 text-[11px] text-slate-500 dark:text-slate-400">
                        {slot.parentName
                          ? `${slot.parentName} · ${slot.classSection ?? ''}`
                          : 'Open for booking'}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getSlotStatusClasses(
                        slot.status
                      )}`}
                    >
                      {slot.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-[#0f1d36] dark:text-slate-100"
          >
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                toast.tone === 'emerald'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[#4857a8] dark:text-indigo-400'
              }`}
            />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
