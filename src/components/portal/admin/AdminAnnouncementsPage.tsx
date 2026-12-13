import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  Megaphone,
  Pin,
  PinOff,
  Search,
  Send,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { SINGLE_CAMPUS_META } from '../../../data/adminDirectoryData';

export type AnnouncementAudience = 'All' | 'Students' | 'Teachers' | 'Parents';
export type AnnouncementCategory = 'Academic' | 'Events' | 'PTM' | 'Holidays' | 'General';
export type AnnouncementPriority = 'High' | 'Normal';

export interface AdminAnnouncementRecord {
  id: string;
  title: string;
  audience: AnnouncementAudience;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  pinned: boolean;
  date: string;
  body: string;
  author: string;
}

const STORAGE_KEY = 'educators_admin_notices_v1';

const AUDIENCES: AnnouncementAudience[] = ['All', 'Students', 'Teachers', 'Parents'];
const CATEGORIES: AnnouncementCategory[] = ['Academic', 'Events', 'PTM', 'Holidays', 'General'];

const SEED_ANNOUNCEMENTS: AdminAnnouncementRecord[] = [
  {
    id: 'ann-ptm-2026',
    title: 'Parent-Teacher Meeting (PTM) — Winter Term Progress Review',
    audience: 'Parents',
    category: 'PTM',
    priority: 'High',
    pinned: true,
    date: '19 Dec 2026 · 09:00 AM – 01:30 PM',
    body:
      'Parents of Pre-School, Primary, Middle, and Matric wings are cordially invited to 101-C People’s Colony No. 1 to review winter term progress reports, attendance summaries, and BISE Faisalabad preparation plans with class teachers.',
    author: 'Principal Office · Al Ghafoor Campus',
  },
  {
    id: 'ann-stem-2026',
    title: 'Annual STEM & Robotics Exhibition — Faisalabad Cluster',
    audience: 'All',
    category: 'Events',
    priority: 'Normal',
    pinned: true,
    date: '22 Dec 2026 · Main Auditorium',
    body:
      'Grade 6–10 student teams will present Arduino automation, clean energy prototypes, and AI-assisted study projects before Beaconhouse Regional Evaluators. Project setups must be finalized by 08:30 AM.',
    author: 'STEM & Computer Science Department',
  },
  {
    id: 'ann-bise-2027',
    title: 'BISE Faisalabad Pre-Board Date Sheet Published',
    audience: 'Students',
    category: 'Academic',
    priority: 'High',
    pinned: false,
    date: 'Starts 11 Jan 2027 · Grade 9 & 10',
    body:
      'The complete subject-wise schedule and seating plan for Grade 9 and Grade 10 Pre-Board examinations is now active. Students must maintain at least 85% attendance and clear practical journals prior to roll number slip issuance.',
    author: 'Examination Controller',
  },
  {
    id: 'ann-winter-2026',
    title: 'Winter Vacations & Quaid-e-Azam Day Schedule',
    audience: 'All',
    category: 'Holidays',
    priority: 'Normal',
    pinned: false,
    date: '25 Dec 2026 – 04 Jan 2027',
    body:
      'Al Ghafoor Campus will remain closed from 25 December 2026 in observance of Quaid-e-Azam Day and scheduled Winter Vacations. Regular winter-timing classes will resume on Tuesday, 5 January 2027 at 08:15 AM.',
    author: 'Campus Administration',
  },
];

function loadAnnouncements(): AdminAnnouncementRecord[] {
  if (typeof window === 'undefined') return SEED_ANNOUNCEMENTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_ANNOUNCEMENTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_ANNOUNCEMENTS;
    const valid = parsed.filter(
      (item): item is AdminAnnouncementRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as AdminAnnouncementRecord).id === 'string' &&
        typeof (item as AdminAnnouncementRecord).title === 'string' &&
        typeof (item as AdminAnnouncementRecord).body === 'string'
    );
    return valid.length > 0 ? valid : [];
  } catch {
    return SEED_ANNOUNCEMENTS;
  }
}

function saveAnnouncements(items: AdminAnnouncementRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore restricted storage write errors
  }
}

function formatCurrentDateLabel(): string {
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${formattedDate} · ${formattedTime}`;
}

function getCategoryClasses(category: AnnouncementCategory): string {
  switch (category) {
    case 'PTM':
      return 'bg-[#0066b3]/10 text-[#0066b3] border-[#0066b3]/20 dark:bg-[#0066b3]/20 dark:text-sky-300 dark:border-[#0066b3]/40';
    case 'Events':
      return 'bg-[#00a98d]/10 text-[#008c75] border-[#00a98d]/25 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf] dark:border-[#00a98d]/30';
    case 'Academic':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
    case 'Holidays':
      return 'bg-[#fec907]/15 text-amber-800 border-[#fec907]/40 dark:bg-[#fec907]/15 dark:text-[#fec907] dark:border-[#fec907]/30';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

function getAudienceClasses(audience: AnnouncementAudience): string {
  switch (audience) {
    case 'Students':
      return 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
    case 'Teachers':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'Parents':
      return 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/90 dark:text-slate-200 dark:border-slate-700';
  }
}

export function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AdminAnnouncementRecord[]>(loadAnnouncements);

  // Composer form state
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState<AnnouncementAudience>('All');
  const [category, setCategory] = useState<AnnouncementCategory>('Academic');
  const [priority, setPriority] = useState<AnnouncementPriority>('Normal');
  const [pinned, setPinned] = useState(false);
  const [body, setBody] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Feed filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<AnnouncementAudience>('All');

  // Toast state
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);

  useEffect(() => {
    saveAnnouncements(announcements);
  }, [announcements]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
  };

  const stats = useMemo(() => {
    const pinnedCount = announcements.filter((item) => item.pinned).length;
    const highPriorityCount = announcements.filter((item) => item.priority === 'High').length;
    return {
      total: announcements.length,
      pinned: pinnedCount,
      highPriority: highPriorityCount,
    };
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...announcements]
      .filter((item) => {
        const matchesAudience = audienceFilter === 'All' || item.audience === audienceFilter;
        if (!matchesAudience) return false;
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          item.body.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.author.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [announcements, searchQuery, audienceFilter]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (trimmedTitle.length < 4) {
      setFormError('Please enter a clear announcement title (at least 4 characters).');
      return;
    }
    if (trimmedBody.length < 10) {
      setFormError('Please enter an announcement message (at least 10 characters).');
      return;
    }

    const newAnnouncement: AdminAnnouncementRecord = {
      id: `ann-${Date.now()}`,
      title: trimmedTitle,
      audience,
      category,
      priority,
      pinned,
      date: formatCurrentDateLabel(),
      body: trimmedBody,
      author: 'Principal Office · Al Ghafoor Campus',
    };

    setAnnouncements((prev) => [newAnnouncement, ...prev]);
    setTitle('');
    setBody('');
    setAudience('All');
    setCategory('Academic');
    setPriority('Normal');
    setPinned(false);
    setFormError(null);
    showToast(`Announcement "${trimmedTitle}" published to ${audience === 'All' ? 'All Campus' : audience}.`, 'success');
  };

  const handleTogglePin = (id: string) => {
    const target = announcements.find((item) => item.id === id);
    if (!target) return;
    setAnnouncements((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
    showToast(
      target.pinned ? 'Announcement unpinned from top.' : 'Announcement pinned to top of campus feed.',
      'info'
    );
  };

  const handleDelete = (id: string) => {
    const target = announcements.find((item) => item.id === id);
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      showToast(`Removed circular "${target.title}".`, 'info');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Live Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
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
            <p className="font-medium text-slate-800 dark:text-slate-100">{toast.message}</p>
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

      {/* Page Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00a98d]/25 bg-[#00a98d]/10 px-3 py-1 text-xs font-semibold text-[#008c75] dark:text-[#2dd4bf]">
            <Megaphone className="h-3.5 w-3.5" />
            Official Broadcast Desk
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Campus Announcements &amp; Circulars
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {SINGLE_CAMPUS_META.brand} — {SINGLE_CAMPUS_META.campusName} · Publish notices to students, teachers, and parents.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 sm:self-center">
          <Bell className="h-4 w-4 text-[#0066b3] dark:text-sky-400" />
          <span>{SINGLE_CAMPUS_META.session}</span>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Announcements
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-400">
              <Megaphone className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Active campus circulars</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pinned Circulars
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
              <Pin className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{stats.pinned}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Featured at top of feed</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              High Priority Alerts
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{stats.highPriority}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Urgent exam &amp; PTM alerts</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Audience Reach
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#00a98d]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">All Campus</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Students · Faculty · Guardians</p>
        </div>
      </div>

      {/* Main Split Layout: Composer + Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Announcement Composer Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00a98d]/15 text-[#00a98d]">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Compose Official Circular
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instantly saved and displayed in the Al Ghafoor feed
                </p>
              </div>
            </div>

            <form onSubmit={handlePublish} className="space-y-4">
              {/* Title */}
              <div>
                <label
                  htmlFor="announcement-title"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Announcement Title
                </label>
                <input
                  id="announcement-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g., Grade 10 Practical Lab Schedule Update"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                />
              </div>

              {/* Audience & Category Row */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="announcement-audience"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Target Audience
                  </label>
                  <select
                    id="announcement-audience"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as AnnouncementAudience)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
                  >
                    {AUDIENCES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="announcement-category"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Category
                  </label>
                  <select
                    id="announcement-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority & Pin to Top */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Priority Level
                  </span>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-1 dark:border-slate-700/80 dark:bg-slate-900/60">
                    {(['Normal', 'High'] as AnnouncementPriority[]).map((level) => {
                      const active = priority === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setPriority(level)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? level === 'High'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'bg-[#0066b3] text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-end">
                  <label
                    htmlFor="announcement-pin"
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#fec907]/60 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <input
                      id="announcement-pin"
                      type="checkbox"
                      checked={pinned}
                      onChange={(e) => setPinned(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#00a98d]"
                    />
                    <Pin className="h-3.5 w-3.5 text-amber-500" />
                    <span>Pin to Top</span>
                  </label>
                </div>
              </div>

              {/* Message Textarea */}
              <div>
                <label
                  htmlFor="announcement-body"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Circular Message
                </label>
                <textarea
                  id="announcement-body"
                  rows={5}
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Write the official notice details, dates, timings, and any required actions..."
                  className="w-full resize-none rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-[#0b1528]"
                />
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a98d] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#00927a] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#00a98d]/40"
              >
                <Send className="h-4 w-4" />
                Publish Announcement
              </button>
            </form>
          </div>
        </section>

        {/* Announcements Feed */}
        <section className="space-y-4 lg:col-span-7">
          {/* Search & Audience Filter Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search circulars by title, keyword, or category..."
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066b3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066b3]/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#0b1528]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {AUDIENCES.map((aud) => {
                  const active = audienceFilter === aud;
                  return (
                    <button
                      key={aud}
                      type="button"
                      onClick={() => setAudienceFilter(aud)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#0066b3] text-white shadow-xs'
                          : 'border border-slate-200/80 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {aud}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Feed Cards */}
          <div className="space-y-3.5">
            <AnimatePresence mode="popLayout">
              {filteredAnnouncements.length === 0 ? (
                <motion.div
                  key="empty-feed"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-[#0b1528]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <Megaphone className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    No matching announcements
                  </h3>
                  <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                    Try adjusting your search query or audience filter, or publish a new campus circular from the composer.
                  </p>
                  {(searchQuery || audienceFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setAudienceFilter('All');
                      }}
                      className="mt-4 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Clear Filters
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
                    transition={{ duration: 0.2 }}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-[#0b1528] ${
                      item.pinned
                        ? 'border-[#fec907]/60 ring-1 ring-[#fec907]/20 dark:border-[#fec907]/40'
                        : 'border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    {/* Top Badges & Action Controls */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#fec907]/50 bg-[#fec907]/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-[#fec907]">
                            <Pin className="h-3 w-3" />
                            Pinned
                          </span>
                        )}

                        {item.priority === 'High' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                            <AlertTriangle className="h-3 w-3" />
                            High Priority
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                            Normal
                          </span>
                        )}

                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryClasses(
                            item.category
                          )}`}
                        >
                          <Tag className="h-3 w-3" />
                          {item.category}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getAudienceClasses(
                            item.audience
                          )}`}
                        >
                          <Users className="h-3 w-3" />
                          {item.audience === 'All' ? 'All Campus' : item.audience}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(item.id)}
                          title={item.pinned ? 'Unpin circular' : 'Pin circular to top'}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                            item.pinned
                              ? 'border-[#fec907]/50 bg-[#fec907]/15 text-amber-800 hover:bg-[#fec907]/25 dark:text-[#fec907]'
                              : 'border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                          }`}
                        >
                          {item.pinned ? (
                            <>
                              <PinOff className="h-3.5 w-3.5" />
                              Unpin
                            </>
                          ) : (
                            <>
                              <Pin className="h-3.5 w-3.5" />
                              Pin
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          title="Delete announcement"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Title & Body */}
                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.body}
                    </p>

                    {/* Footer Meta */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="h-3.5 w-3.5 text-[#00a98d]" />
                        {item.date}
                      </span>
                      <span>{item.author}</span>
                    </div>
                  </motion.article>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminAnnouncementsPage;
