import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Calendar, CheckCircle2, Megaphone } from 'lucide-react';
import {
  INITIAL_STUDENT_ANNOUNCEMENTS,
  STUDENT_STORAGE_KEYS,
  StudentAnnouncementCategory,
  StudentAnnouncementItem,
  readStudentStorage,
  writeStudentStorage,
} from '../../../data/studentWorkspaceData';

type FilterTab = 'All' | StudentAnnouncementCategory;

const FILTER_TABS: FilterTab[] = ['All', 'Exams', 'Events', 'Academic', 'Holidays'];

const CATEGORY_STYLES: Record<StudentAnnouncementCategory, string> = {
  Exams:
    'bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  Events:
    'bg-purple-50 text-purple-700 border-purple-200/70 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  Academic:
    'bg-blue-50 text-[#3F5AA6] border-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  Holidays:
    'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
};

export const StudentAnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<StudentAnnouncementItem[]>(() =>
    readStudentStorage(STUDENT_STORAGE_KEYS.announcements, INITIAL_STUDENT_ANNOUNCEMENTS)
  );
  const [activeCategory, setActiveCategory] = useState<FilterTab>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const unreadCount = useMemo(
    () => announcements.filter((item) => item.unread).length,
    [announcements]
  );

  const filteredAnnouncements = useMemo(() => {
    if (activeCategory === 'All') return announcements;
    return announcements.filter((item) => item.category === activeCategory);
  }, [announcements, activeCategory]);

  const handleMarkAsRead = (id: number) => {
    const target = announcements.find((item) => item.id === id);
    if (!target || !target.unread) return;

    const next = announcements.map((item) =>
      item.id === id ? { ...item, unread: false } : item
    );
    setAnnouncements(next);
    writeStudentStorage(STUDENT_STORAGE_KEYS.announcements, next);
    showToast(`Marked "${target.title}" as read.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Announcements & Notice Board
            </h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                <Bell className="h-3 w-3" />
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Stay updated with exam circulars, school events, and academic notices.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          {FILTER_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategory(tab)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#3F5AA6] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Announcements Grid */}
      {filteredAnnouncements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0b1528]">
          <Megaphone className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            No notices in {activeCategory}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Switch categories above to view other school announcements.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredAnnouncements.map((notice) => (
            <motion.button
              key={notice.id}
              type="button"
              layout
              onClick={() => handleMarkAsRead(notice.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 text-left shadow-sm transition ${
                notice.unread
                  ? 'border-[#3F5AA6]/40 bg-white hover:border-[#3F5AA6] hover:shadow-md dark:border-blue-500/40 dark:bg-[#0b1528] dark:hover:border-blue-400'
                  : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CATEGORY_STYLES[notice.category]}`}
                    >
                      {notice.category}
                    </span>
                    {notice.unread && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        New
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {notice.date}
                  </span>
                </div>

                <h2 className="mt-3.5 text-base font-semibold text-slate-900 transition-colors group-hover:text-[#3F5AA6] dark:text-white dark:group-hover:text-blue-300">
                  {notice.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {notice.body}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-400 dark:text-slate-500">
                  {notice.unread ? 'Click card to mark as read' : 'Read'}
                </span>
                {!notice.unread && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Floating Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
