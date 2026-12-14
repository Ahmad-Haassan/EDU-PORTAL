import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Megaphone,
  Pin,
  Plus,
  Send,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  INITIAL_TEACHER_ANNOUNCEMENTS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  type TeacherAnnouncementItem,
} from '../../../data/teacherWorkspaceData';

type FilterTab = 'All' | 'Admin' | 'Classes' | 'Faculty';

type TargetAudienceOption =
  | 'All My Classes'
  | 'Grade 10-A'
  | 'Grade 10-B'
  | 'Grade 9-A'
  | 'Faculty';

interface AudienceOptionConfig {
  value: TargetAudienceOption;
  label: string;
  tone: TeacherAnnouncementItem['tagTone'];
}

const FILTER_TABS: FilterTab[] = ['All', 'Admin', 'Classes', 'Faculty'];

const TARGET_AUDIENCE_OPTIONS: AudienceOptionConfig[] = [
  { value: 'All My Classes', label: 'All My Classes', tone: 'all' },
  { value: 'Grade 10-A', label: 'Grade 10-A', tone: 'class' },
  { value: 'Grade 10-B', label: 'Grade 10-B', tone: 'class' },
  { value: 'Grade 9-A', label: 'Grade 9-A', tone: 'class' },
  { value: 'Faculty', label: 'Faculty', tone: 'faculty' },
];

const VALID_TONES: ReadonlySet<TeacherAnnouncementItem['tagTone']> = new Set([
  'admin',
  'class',
  'faculty',
  'all',
]);

function isValidAnnouncement(item: unknown): item is TeacherAnnouncementItem {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.tag === 'string' &&
    typeof candidate.tagTone === 'string' &&
    VALID_TONES.has(candidate.tagTone as TeacherAnnouncementItem['tagTone']) &&
    typeof candidate.title === 'string' &&
    typeof candidate.message === 'string' &&
    typeof candidate.timestamp === 'string' &&
    typeof candidate.author === 'string'
  );
}

function loadTeacherAnnouncements(): TeacherAnnouncementItem[] {
  if (typeof window === 'undefined') return INITIAL_TEACHER_ANNOUNCEMENTS;
  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.announcements);
    if (!raw) return INITIAL_TEACHER_ANNOUNCEMENTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_TEACHER_ANNOUNCEMENTS;
    const valid = parsed.filter(isValidAnnouncement);
    return valid.length > 0 ? valid : INITIAL_TEACHER_ANNOUNCEMENTS;
  } catch {
    return INITIAL_TEACHER_ANNOUNCEMENTS;
  }
}

function saveTeacherAnnouncements(items: TeacherAnnouncementItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEACHER_STORAGE_KEYS.announcements, JSON.stringify(items));
  } catch {
    // Ignore storage write restrictions
  }
}

function getCategoryPillClasses(tone: TeacherAnnouncementItem['tagTone']): string {
  switch (tone) {
    case 'admin':
      return 'bg-[#4857a8]/10 text-[#4857a8] border-[#4857a8]/20 dark:bg-[#4857a8]/20 dark:text-indigo-300 dark:border-[#4857a8]/40';
    case 'class':
      return 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'faculty':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'all':
      return 'bg-[#00a98d]/12 text-[#008c75] border-[#00a98d]/25 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf] dark:border-[#00a98d]/30';
  }
}

function matchesFilter(item: TeacherAnnouncementItem, filter: FilterTab): boolean {
  switch (filter) {
    case 'All':
      return true;
    case 'Admin':
      return item.tagTone === 'admin';
    case 'Classes':
      return item.tagTone === 'class' || item.tagTone === 'all';
    case 'Faculty':
      return item.tagTone === 'faculty';
  }
}

export function TeacherAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<TeacherAnnouncementItem[]>(
    loadTeacherAnnouncements
  );
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');

  // New Broadcast Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetAudience, setTargetAudience] = useState<TargetAudienceOption>('All My Classes');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [pinNotice, setPinNotice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] = useState<TeacherAnnouncementItem | null>(null);

  // Toast feedback state
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'info' } | null>(null);

  useEffect(() => {
    saveTeacherAnnouncements(announcements);
  }, [announcements]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!isModalOpen && !pendingDelete) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (pendingDelete) {
          setPendingDelete(null);
        } else if (isModalOpen) {
          setIsModalOpen(false);
          setFormError(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, pendingDelete]);

  const showToast = (text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ text, tone });
  };

  const resetModalForm = () => {
    setTargetAudience('All My Classes');
    setTitle('');
    setMessage('');
    setPinNotice(false);
    setFormError(null);
  };

  const openModal = () => {
    resetModalForm();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormError(null);
  };

  const filterCounts = useMemo<Record<FilterTab, number>>(() => {
    return {
      All: announcements.length,
      Admin: announcements.filter((item) => matchesFilter(item, 'Admin')).length,
      Classes: announcements.filter((item) => matchesFilter(item, 'Classes')).length,
      Faculty: announcements.filter((item) => matchesFilter(item, 'Faculty')).length,
    };
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    return [...announcements]
      .filter((item) => matchesFilter(item, activeFilter))
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [announcements, activeFilter]);

  const handlePublishBroadcast = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();

    if (trimmedTitle.length < 3) {
      setFormError('Please enter a broadcast title (at least 3 characters).');
      return;
    }

    if (trimmedMessage.length < 8) {
      setFormError('Please enter a clear message (at least 8 characters).');
      return;
    }

    const audienceConfig = TARGET_AUDIENCE_OPTIONS.find((opt) => opt.value === targetAudience);
    const todayLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newAnnouncement: TeacherAnnouncementItem = {
      id: `ta-${Date.now()}`,
      tag: targetAudience,
      tagTone: audienceConfig ? audienceConfig.tone : 'all',
      title: trimmedTitle,
      message: trimmedMessage,
      timestamp: `Just now · ${todayLabel}`,
      author: TEACHER_IDENTITY.name,
      pinned: pinNotice,
      isTeacherAuthored: true,
    };

    const updated = [newAnnouncement, ...announcements];
    setAnnouncements(updated);
    saveTeacherAnnouncements(updated);
    setIsModalOpen(false);
    resetModalForm();
    showToast(`Broadcast "${trimmedTitle}" published to ${targetAudience}.`, 'success');
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const deletedTitle = pendingDelete.title;
    const updated = announcements.filter((item) => item.id !== pendingDelete.id);
    setAnnouncements(updated);
    saveTeacherAnnouncements(updated);
    setPendingDelete(null);
    showToast(`Deleted broadcast "${deletedTitle}".`, 'info');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed right-5 top-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-xl dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                toast.tone === 'success'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[#4857a8]/15 text-[#4857a8] dark:text-indigo-300'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <p className="font-medium text-slate-800 dark:text-slate-100">{toast.text}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Row */}
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            School Announcements &amp; Events
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Official circulars, holiday calendars, examination notices, and class broadcasts.
          </p>
        </div>

        {/* Right Controls: Segmented Filter Pills + New Broadcast Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter announcements by category"
            className="inline-flex items-center rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-[#4857a8] shadow-xs dark:bg-[#4857a8] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] leading-none font-semibold ${
                      isActive
                        ? 'bg-[#4857a8]/10 text-[#4857a8] dark:bg-white/20 dark:text-white'
                        : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {filterCounts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openModal}
            className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#3d4b96] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40"
          >
            <Plus className="h-4 w-4" />
            New Broadcast
          </button>
        </div>
      </motion.header>

      {/* 2-Column Announcement Cards Grid */}
      {filteredAnnouncements.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-700 dark:bg-[#0b1528]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-[#4857a8]/20 dark:text-indigo-300">
            <Megaphone className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
            No announcements in this category
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Switch to another filter tab or publish a new class broadcast for your students.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {activeFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className="cursor-pointer rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                View All Notices
              </button>
            )}
            <button
              type="button"
              onClick={openModal}
              className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4857a8] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#3d4b96]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Broadcast
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredAnnouncements.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-[0_1px_2px_rgba(14,44,98,0.04)] transition-colors dark:bg-[#0b1528] ${
                  item.pinned
                    ? 'border-[#4857a8]/35 ring-1 ring-[#4857a8]/10 dark:border-[#4857a8]/50'
                    : 'border-slate-200/80 hover:border-slate-300/90 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Card Top Row: Category Pill + Timestamp */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryPillClasses(
                          item.tagTone
                        )}`}
                      >
                        {item.tag}
                      </span>
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.timestamp}
                    </span>
                  </div>

                  {/* Bold Announcement Title */}
                  <h2 className="mt-3.5 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </h2>

                  {/* Clean Body Text */}
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>

                {/* Subtle Footer: Author Name + Delete Action (if teacher-authored) */}
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                    <User className="h-3.5 w-3.5 shrink-0 text-[#00a98d]" />
                    <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                      {item.author}
                    </span>
                  </span>

                  {item.isTeacherAuthored && (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Delete broadcast ${item.title}`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* + New Broadcast Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-broadcast-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4857a8]/10 text-[#4857a8] dark:bg-[#4857a8]/20 dark:text-indigo-300">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="new-broadcast-modal-title"
                      className="font-display text-base font-bold text-slate-900 dark:text-white"
                    >
                      New Campus Broadcast
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Publish a circular or update as {TEACHER_IDENTITY.name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handlePublishBroadcast} noValidate className="mt-5 space-y-4">
                {/* Target Audience */}
                <div>
                  <label
                    htmlFor="broadcast-audience"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Target Audience
                  </label>
                  <select
                    id="broadcast-audience"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value as TargetAudienceOption)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                  >
                    {TARGET_AUDIENCE_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                        className="bg-white text-slate-900 dark:bg-[#0b1528] dark:text-slate-100"
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Title */}
                <div>
                  <label
                    htmlFor="broadcast-title"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="broadcast-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. Pre-Board Computer Lab Viva Schedule"
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="broadcast-message"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="broadcast-message"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Write clear instructions, timings, or event details..."
                    className="w-full resize-none rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                  />
                </div>

                {/* Pin Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <div className="flex items-center gap-2.5">
                    <Pin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Pin to top of announcements
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Keep this circular highlighted above regular posts
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={pinNotice}
                    aria-label="Pin broadcast to top"
                    onClick={() => setPinNotice((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40 ${
                      pinNotice ? 'bg-[#4857a8]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        pinNotice ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Validation Error */}
                <AnimatePresence>
                  {formError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="cursor-pointer rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="keep-white inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4857a8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#3d4b96] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Publish Broadcast
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setPendingDelete(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-broadcast-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3
                      id="delete-broadcast-title"
                      className="font-display text-base font-bold text-slate-900 dark:text-white"
                    >
                      Delete Broadcast?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This will permanently remove your class notice.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  aria-label="Close delete confirmation"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryPillClasses(
                    pendingDelete.tagTone
                  )}`}
                >
                  {pendingDelete.tag}
                </span>
                <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {pendingDelete.title}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="cursor-pointer rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="keep-white cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                >
                  Delete Broadcast
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherAnnouncementsPage;
