import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  FileText,
  PlayCircle,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  INITIAL_STUDENT_ISSUED_BOOKS,
  STUDENT_DIGITAL_RESOURCES,
  STUDENT_STORAGE_KEYS,
  StudentDigitalResource,
  StudentIssuedBook,
  readStudentStorage,
  writeStudentStorage,
} from '../../../data/studentWorkspaceData';

const RESOURCE_TYPE_BADGE: Record<StudentDigitalResource['type'], string> = {
  'Past Paper':
    'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  'E-Book':
    'bg-blue-50 text-[#3F5AA6] border-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  'Video Lecture':
    'bg-purple-50 text-purple-700 border-purple-200/70 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  'Study Guide':
    'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
};

export const StudentLibraryPage: React.FC = () => {
  const [issuedBooks, setIssuedBooks] = useState<StudentIssuedBook[]>(() =>
    readStudentStorage(STUDENT_STORAGE_KEYS.issuedBooks, INITIAL_STUDENT_ISSUED_BOOKS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleRenewBook = (bookId: string) => {
    const target = issuedBooks.find((b) => b.id === bookId);
    if (!target || target.renewed) return;

    const updated = issuedBooks.map((book) =>
      book.id === bookId ? { ...book, renewed: true, due: 'Jan 05, 2027' } : book
    );
    setIssuedBooks(updated);
    writeStudentStorage(STUDENT_STORAGE_KEYS.issuedBooks, updated);
    showToast(`Renewed "${target.title}" — new due date: Jan 05, 2027.`);
  };

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STUDENT_DIGITAL_RESOURCES;
    return STUDENT_DIGITAL_RESOURCES.filter(
      (res) =>
        res.title.toLowerCase().includes(q) ||
        res.subject.toLowerCase().includes(q) ||
        res.type.toLowerCase().includes(q) ||
        res.meta.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const renderResourceIcon = (type: StudentDigitalResource['type']) => {
    switch (type) {
      case 'Video Lecture':
        return <PlayCircle className="h-4 w-4" />;
      case 'E-Book':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Library & Digital Resources
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage issued physical library books and access e-books, past papers & video lectures.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search e-books, past papers, subjects..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#3F5AA6] focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-700 dark:bg-[#0b1528] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* My Issued Physical Books */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-300">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                My Issued Physical Books ({issuedBooks.length} Active)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Renew borrowed library copies online before the due date
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {issuedBooks.map((book) => (
            <div
              key={book.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition dark:border-slate-800 dark:bg-slate-900/40 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <span className="inline-block rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {book.id}
                </span>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {book.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  By {book.author} • Due:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {book.due}
                  </span>
                </p>
              </div>

              <div className="shrink-0">
                {book.renewed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Renewed ✓
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRenewBook(book.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F5AA6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#344c8e] active:scale-[0.98]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Renew</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Digital E-Books, Past Papers & Video Lectures */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Digital E-Books, Past Papers & Video Lectures
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredResources.length} of {STUDENT_DIGITAL_RESOURCES.length} curated
              resources
            </p>
          </div>
        </div>

        {filteredResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0b1528]">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No digital resources matched "{searchQuery}"
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try searching by subject (Physics, Mathematics, Chemistry) or type (E-Book, Past
              Paper).
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => (
              <div
                key={resource.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-[#3F5AA6]/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0b1528] dark:hover:border-blue-500/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${RESOURCE_TYPE_BADGE[resource.type]}`}
                    >
                      {renderResourceIcon(resource.type)}
                      {resource.type}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {resource.subject}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                    {resource.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {resource.meta}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      showToast(`Opening "${resource.title}" (${resource.type})...`)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F5AA6] transition hover:text-[#2f4584] dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    <span>Access Resource</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
