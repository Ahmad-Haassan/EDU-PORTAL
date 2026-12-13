import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Trash2, X } from 'lucide-react';

export type NoticeAudience =
  | 'Everyone (All Portals)'
  | 'Faculty & Staff Only'
  | 'Students Only'
  | 'Parents Only';

export interface NoticeRecord {
  id: string;
  audience: NoticeAudience;
  title: string;
  content: string;
  timestamp: string;
}

const STORAGE_KEY = 'educators_admin_notices_v2';

const AUDIENCE_OPTIONS: NoticeAudience[] = [
  'Everyone (All Portals)',
  'Faculty & Staff Only',
  'Students Only',
  'Parents Only',
];

const SEED_NOTICES: NoticeRecord[] = [
  {
    id: 'notice-midterm-guidelines',
    audience: 'Everyone (All Portals)',
    title: 'Mid-Term Examination Date Sheet & Guidelines',
    content:
      'All students must arrive 15 minutes prior to morning exam sessions with valid Admit Cards.',
    timestamp: '1 hour ago',
  },
  {
    id: 'notice-term2-papers',
    audience: 'Faculty & Staff Only',
    title: 'Deadline for Term 2 Question Paper Submission',
    content:
      'Department heads are requested to submit sealed question papers to the Examination Cell by Dec 16.',
    timestamp: 'Yesterday',
  },
  {
    id: 'notice-ptm-dec19',
    audience: 'Parents Only',
    title: 'Parent-Teacher Meeting (PTM) — 19 Dec',
    content:
      'Parents are cordially invited to meet class teachers between 09:00 AM and 01:30 PM to review winter term progress reports.',
    timestamp: '2 days ago',
  },
];

function isValidAudience(value: unknown): value is NoticeAudience {
  return typeof value === 'string' && (AUDIENCE_OPTIONS as string[]).includes(value);
}

function loadNotices(): NoticeRecord[] {
  if (typeof window === 'undefined') return SEED_NOTICES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_NOTICES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_NOTICES;
    const valid = parsed.filter(
      (item): item is NoticeRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as NoticeRecord).id === 'string' &&
        isValidAudience((item as NoticeRecord).audience) &&
        typeof (item as NoticeRecord).title === 'string' &&
        typeof (item as NoticeRecord).content === 'string' &&
        typeof (item as NoticeRecord).timestamp === 'string'
    );
    return valid;
  } catch {
    return SEED_NOTICES;
  }
}

function saveNotices(items: NoticeRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function AdminAnnouncementsPage() {
  const [notices, setNotices] = useState<NoticeRecord[]>(loadNotices);
  const [audience, setAudience] = useState<NoticeAudience>('Everyone (All Portals)');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveNotices(notices);
  }, [notices]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handlePublish = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError('Please enter a circular title.');
      return;
    }
    if (!trimmedContent) {
      setError('Please enter the notice content.');
      return;
    }

    const newNotice: NoticeRecord = {
      id: `notice-${Date.now()}`,
      audience,
      title: trimmedTitle,
      content: trimmedContent,
      timestamp: 'Just now',
    };

    setNotices((prev) => [newNotice, ...prev]);
    setTitle('');
    setContent('');
    setAudience('Everyone (All Portals)');
    setError(null);
    setToast(`Circular "${trimmedTitle}" published to ${audience}.`);
  };

  const handleDelete = (id: string) => {
    const target = notices.find((item) => item.id === id);
    setNotices((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      setToast(`Deleted circular "${target.title}".`);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Sleek Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed right-5 top-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-lg dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4857a8]/12 text-[#4857a8] dark:bg-indigo-500/20 dark:text-indigo-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <p className="font-medium text-slate-800 dark:text-slate-100">{toast}</p>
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

      {/* Clean Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          School-Wide Announcements
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Broadcast official circulars to Students, Teachers, and Parents.
        </p>
      </div>

      {/* Clean 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Create Circular / Notice Card */}
        <section className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
            <h2 className="mb-5 text-base font-bold text-slate-900 dark:text-white">
              Create Circular / Notice
            </h2>

            <form onSubmit={handlePublish} className="space-y-4">
              {/* Target Audience */}
              <div>
                <label
                  htmlFor="circular-audience"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Target Audience
                </label>
                <div className="relative">
                  <select
                    id="circular-audience"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as NoticeAudience)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-9 text-sm text-slate-800 transition focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                  >
                    {AUDIENCE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Circular Title */}
              <div>
                <label
                  htmlFor="circular-title"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Circular Title *
                </label>
                <input
                  id="circular-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Winter Break & Exam Schedule"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                />
              </div>

              {/* Notice Content */}
              <div>
                <label
                  htmlFor="circular-content"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Notice Content *
                </label>
                <textarea
                  id="circular-content"
                  rows={4}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter full announcement details..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-[#4857a8] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#0b1528]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-[#4857a8] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3d4b94] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/40"
              >
                Publish Circular
              </button>
            </form>
          </div>
        </section>

        {/* Right Column: Stacked Notice Cards */}
        <section className="space-y-4 lg:col-span-8">
          <AnimatePresence mode="popLayout">
            {notices.length === 0 ? (
              <motion.div
                key="empty-notices"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0b1528]"
              >
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  No circulars published yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Use the form on the left to publish a new school-wide announcement.
                </p>
              </motion.div>
            ) : (
              notices.map((notice) => (
                <motion.article
                  key={notice.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-slate-300/90 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300">
                      {notice.audience}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                        {notice.timestamp}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(notice.id)}
                        aria-label={`Delete ${notice.title}`}
                        title="Delete circular"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {notice.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {notice.content}
                  </p>
                </motion.article>
              ))
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}

export default AdminAnnouncementsPage;
