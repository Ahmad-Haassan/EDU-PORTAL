import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Megaphone,
  Pin,
  PinOff,
  Search,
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

type TargetAudienceOption =
  | 'All My Classes'
  | 'Grade 10-A'
  | 'Grade 10-B'
  | 'Grade 9-A'
  | 'Grade 9-B'
  | 'Parents & Guardians';

type FeedFilter = 'All' | 'Admin Notice' | 'My Classes' | 'Faculty';

interface AudienceOptionConfig {
  value: TargetAudienceOption;
  label: string;
  tone: TeacherAnnouncementItem['tagTone'];
}

const TARGET_AUDIENCE_OPTIONS: AudienceOptionConfig[] = [
  { value: 'All My Classes', label: 'All My Classes', tone: 'all' },
  { value: 'Grade 10-A', label: 'Grade 10-A', tone: 'class' },
  { value: 'Grade 10-B', label: 'Grade 10-B', tone: 'class' },
  { value: 'Grade 9-A', label: 'Grade 9-A', tone: 'class' },
  { value: 'Grade 9-B', label: 'Grade 9-B', tone: 'class' },
  { value: 'Parents & Guardians', label: 'Parents & Guardians', tone: 'all' },
];

const FEED_FILTERS: FeedFilter[] = ['All', 'Admin Notice', 'My Classes', 'Faculty'];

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
    // Ignore storage write restrictions in private browsing
  }
}

function getTagToneClasses(tone: TeacherAnnouncementItem['tagTone']): string {
  switch (tone) {
    case 'admin':
      return 'bg-[#0066b3]/10 text-[#0066b3] border-[#0066b3]/20 dark:bg-[#0066b3]/20 dark:text-sky-300 dark:border-[#0066b3]/40';
    case 'class':
      return 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'faculty':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'all':
      return 'bg-[#00a98d]/12 text-[#008c75] border-[#00a98d]/25 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf] dark:border-[#00a98d]/30';
  }
}

function matchesFeedFilter(item: TeacherAnnouncementItem, filter: FeedFilter): boolean {
  switch (filter) {
    case 'All':
      return true;
    case 'Admin Notice':
      return item.tagTone === 'admin';
    case 'My Classes':
      return item.tagTone === 'class' || item.tagTone === 'all' || Boolean(item.isTeacherAuthored);
    case 'Faculty':
      return item.tagTone === 'faculty';
  }
}

export function TeacherAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<TeacherAnnouncementItem[]>(
    loadTeacherAnnouncements
  );

  // Composer form state
  const [targetAudience, setTargetAudience] = useState<TargetAudienceOption>('All My Classes');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Feed filters & search
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] = useState<TeacherAnnouncementItem | null>(null);

  // Toast feedback state
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'info' } | null>(null);

  useEffect(() => {
    saveTeacherAnnouncements(announcements);
  }, [announcements]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!pendingDelete) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingDelete]);

  const showToast = (text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ text, tone });
  };

  const filterCounts = useMemo(() => {
    return {
      All: announcements.length,
      'Admin Notice': announcements.filter((item) => matchesFeedFilter(item, 'Admin Notice'))
        .length,
      'My Classes': announcements.filter((item) => matchesFeedFilter(item, 'My Classes')).length,
      Faculty: announcements.filter((item) => matchesFeedFilter(item, 'Faculty')).length,
    };
  }, [announcements]);

  const summaryCounts = useMemo(() => {
    const pinnedCount = announcements.filter((item) => item.pinned).length;
    const authoredCount = announcements.filter((item) => item.isTeacherAuthored).length;
    return { total: announcements.length, pinned: pinnedCount, authored: authoredCount };
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return [...announcements]
      .filter((item) => {
        if (!matchesFeedFilter(item, activeFilter)) return false;
        if (!normalizedQuery) return true;
        return (
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.message.toLowerCase().includes(normalizedQuery) ||
          item.tag.toLowerCase().includes(normalizedQuery) ||
          item.author.toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [announcements, activeFilter, searchQuery]);

  const handleBroadcast = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();

    if (trimmedTitle.length < 3) {
      setFormError('Please enter a notice title with at least 3 characters.');
      return;
    }

    if (trimmedMessage.length < 8) {
      setFormError('Please write a clear message with at least 8 characters.');
      return;
    }

    const selectedAudienceConfig = TARGET_AUDIENCE_OPTIONS.find(
      (opt) => opt.value === targetAudience
    );

    const newAnnouncement: TeacherAnnouncementItem = {
      id: `ta-${Date.now()}`,
      tag: targetAudience,
      tagTone: selectedAudienceConfig ? selectedAudienceConfig.tone : 'all',
      title: trimmedTitle,
      message: trimmedMessage,
      timestamp: 'Just now',
      author: TEACHER_IDENTITY.name,
      pinned: false,
      isTeacherAuthored: true,
    };

    setAnnouncements((prev) => [newAnnouncement, ...prev]);
    setTargetAudience('All My Classes');
    setTitle('');
    setMessage('');
    setFormError(null);
    showToast(`Notice "${trimmedTitle}" broadcasted to ${targetAudience}.`, 'success');
  };

  const handleTogglePin = (id: string) => {
    const target = announcements.find((item) => item.id === id);
    if (!target || !target.isTeacherAuthored) return;

    setAnnouncements((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
    showToast(
      target.pinned ? 'Notice unpinned from top of feed.' : 'Notice pinned to top of feed.',
      'info'
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const deletedTitle = pendingDelete.title;
    setAnnouncements((prev) => prev.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
    showToast(`Removed notice "${deletedTitle}".`, 'info');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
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
                  ? 'bg-[#00a98d]/15 text-[#00a98d]'
                  : 'bg-[#0066b3]/15 text-[#0066b3] dark:text-sky-400'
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

      {/* Top Page Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00a98d]/25 bg-[#00a98d]/10 px-3 py-1 text-xs font-semibold text-[#008c75] dark:text-[#2dd4bf]">
            <Megaphone className="h-3.5 w-3.5" />
            Faculty Broadcast &amp; Notice Board
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Announcements
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            View administrative notices or broadcast updates to your classes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Active</span>
            <span className="font-mono-code text-sm font-bold text-[#0e2c62] dark:text-sky-300">
              {summaryCounts.total}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#fec907]/40 bg-[#fec907]/10 px-3.5 py-2 dark:border-[#fec907]/30 dark:bg-[#fec907]/10">
            <Pin className="h-3.5 w-3.5 text-amber-700 dark:text-[#fec907]" />
            <span className="text-xs font-medium text-amber-800 dark:text-amber-200">Pinned</span>
            <span className="font-mono-code text-sm font-bold text-amber-900 dark:text-[#fec907]">
              {summaryCounts.pinned}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#00a98d]/25 bg-[#00a98d]/10 px-3.5 py-2 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/15">
            <span className="text-xs font-medium text-[#008c75] dark:text-[#2dd4bf]">
              Your Posts
            </span>
            <span className="font-mono-code text-sm font-bold text-[#008c75] dark:text-[#2dd4bf]">
              {summaryCounts.authored}
            </span>
          </div>
        </div>
      </header>

      {/* Main 12-Column Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Post Class Announcement Card */}
        <section className="self-start lg:sticky lg:top-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-[#0066b3]/20 dark:text-sky-300">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Post Class Announcement
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Deliver instant updates to your sections
                </p>
              </div>
            </div>

            <form onSubmit={handleBroadcast} noValidate className="space-y-4">
              {/* Target Audience */}
              <div>
                <label
                  htmlFor="teacher-notice-audience"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Target Audience
                </label>
                <select
                  id="teacher-notice-audience"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as TargetAudienceOption)}
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528] dark:focus:ring-[#00a98d]/20"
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

              {/* Notice Title */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="teacher-notice-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Notice Title <span className="text-rose-500">*</span>
                  </label>
                  <span className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                    {title.trim().length} chars
                  </span>
                </div>
                <input
                  id="teacher-notice-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Lab Viva Schedule for Next Week"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528] dark:focus:ring-[#00a98d]/20"
                />
              </div>

              {/* Message */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="teacher-notice-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <span className="font-mono-code text-[11px] text-slate-400 dark:text-slate-500">
                    {message.trim().length} chars
                  </span>
                </div>
                <textarea
                  id="teacher-notice-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Write your instructions for students..."
                  className="w-full resize-none rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528] dark:focus:ring-[#00a98d]/20"
                />
              </div>

              {/* Validation Error Banner */}
              <AnimatePresence>
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Primary Broadcast Button */}
              <button
                type="submit"
                className="keep-white inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0e2c62] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#13387a] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/40 dark:bg-[#0066b3] dark:hover:bg-[#0077cc]"
              >
                <Send className="h-4 w-4" />
                Broadcast Notice
              </button>

              <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-400 dark:text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00a98d]" />
                Posting as <span className="font-semibold text-slate-600 dark:text-slate-300">{TEACHER_IDENTITY.name}</span>
              </p>
            </form>
          </div>
        </section>

        {/* Right: Announcements Feed */}
        <section className="space-y-4 lg:col-span-8">
          {/* Compact Filter & Search Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter announcements">
                {FEED_FILTERS.map((filter) => {
                  const isActive = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(filter)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'keep-white bg-[#0e2c62] text-white shadow-xs dark:bg-[#0066b3]'
                          : 'border border-slate-200/80 bg-slate-50/70 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`}
                    >
                      <span>{filter}</span>
                      <span
                        className={`font-mono-code rounded-md px-1.5 py-0.5 text-[10px] leading-none ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {filterCounts[filter]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-64 lg:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notices..."
                  aria-label="Search announcements"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stacked Announcement Cards */}
          <div className="space-y-3.5">
            <AnimatePresence mode="popLayout">
              {filteredAnnouncements.length === 0 ? (
                <motion.div
                  key="empty-announcements"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#0b1528]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    <Megaphone className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                    No matching announcements found
                  </h3>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Adjust your filter or search terms, or broadcast a new class update using the
                    form on the left.
                  </p>
                  {(activeFilter !== 'All' || searchQuery.trim().length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter('All');
                        setSearchQuery('');
                      }}
                      className="mt-4 cursor-pointer rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Reset Filters
                    </button>
                  )}
                </motion.div>
              ) : (
                filteredAnnouncements.map((item) => (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.22 }}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition-colors dark:bg-[#0b1528] ${
                      item.pinned
                        ? 'border-[#fec907]/60 ring-1 ring-[#fec907]/20 dark:border-[#fec907]/40'
                        : 'border-slate-200/80 hover:border-slate-300/90 dark:border-slate-800 dark:hover:border-slate-700'
                    }`}
                  >
                    {/* Top Row: Badges + Timestamp & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getTagToneClasses(
                            item.tagTone
                          )}`}
                        >
                          {item.tag}
                        </span>

                        {item.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#fec907]/50 bg-[#fec907]/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-[#fec907]/35 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                            <Pin className="h-3 w-3" />
                            Pinned
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono-code inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {item.timestamp}
                        </span>

                        {item.isTeacherAuthored && (
                          <div className="ml-1 flex items-center gap-1 border-l border-slate-200/80 pl-2 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => handleTogglePin(item.id)}
                              title={item.pinned ? 'Unpin notice' : 'Pin notice to top'}
                              aria-label={item.pinned ? 'Unpin notice' : 'Pin notice to top'}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition ${
                                item.pinned
                                  ? 'border-[#fec907]/50 bg-[#fec907]/15 text-amber-800 hover:bg-[#fec907]/25 dark:border-[#fec907]/35 dark:text-[#fec907]'
                                  : 'border-slate-200/80 bg-slate-50/70 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              {item.pinned ? (
                                <PinOff className="h-3.5 w-3.5" />
                              ) : (
                                <Pin className="h-3.5 w-3.5" />
                              )}
                              <span className="hidden sm:inline">
                                {item.pinned ? 'Unpin' : 'Pin'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              title="Delete notice"
                              aria-label={`Delete notice ${item.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1 text-xs font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    {/* Body */}
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.message}
                    </p>

                    {/* Subtle Footer Author Line */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#00a98d]" />
                        Posted by <strong className="font-semibold text-slate-700 dark:text-slate-200">{item.author}</strong>
                      </span>

                      {item.isTeacherAuthored && (
                        <span className="rounded-full bg-[#00a98d]/10 px-2 py-0.5 text-[11px] font-semibold text-[#008c75] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                          Your Broadcast
                        </span>
                      )}
                    </div>
                  </motion.article>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Delete Confirmation Modal (Escape key + backdrop dismiss) */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setPendingDelete(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-notice-modal-title"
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
                      id="delete-notice-modal-title"
                      className="font-display text-base font-bold text-slate-900 dark:text-white"
                    >
                      Delete Class Notice?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This will remove the notice from your feed.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getTagToneClasses(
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
                  Delete Notice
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
