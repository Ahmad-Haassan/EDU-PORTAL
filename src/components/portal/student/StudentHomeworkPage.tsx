import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  Paperclip,
  Search,
  Send,
  Upload,
  X,
} from 'lucide-react';
import {
  INITIAL_STUDENT_HOMEWORK,
  STUDENT_STORAGE_KEYS,
  readStudentStorage,
  writeStudentStorage,
  type StudentHomeworkItem,
  type StudentHomeworkStatus,
} from '../../../data/studentWorkspaceData';

type HomeworkFilter = 'All' | StudentHomeworkStatus;

interface ToastState {
  id: number;
  message: string;
}

const FILTER_TABS: HomeworkFilter[] = ['All', 'Pending', 'Submitted', 'Graded'];

export const StudentHomeworkPage: React.FC = () => {
  const [homeworkList, setHomeworkList] = useState<StudentHomeworkItem[]>(() =>
    readStudentStorage<StudentHomeworkItem[]>(
      STUDENT_STORAGE_KEYS.homework,
      INITIAL_STUDENT_HOMEWORK,
    ),
  );
  const [activeFilter, setActiveFilter] = useState<HomeworkFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [submittingItem, setSubmittingItem] = useState<StudentHomeworkItem | null>(null);
  const [attachedFileName, setAttachedFileName] = useState('');
  const [submissionNote, setSubmissionNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncFromStorage = () => {
      setHomeworkList(
        readStudentStorage<StudentHomeworkItem[]>(
          STUDENT_STORAGE_KEYS.homework,
          INITIAL_STUDENT_HOMEWORK,
        ),
      );
    };

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<{ key?: string }>;
      if (!customEvent.detail?.key || customEvent.detail.key === STUDENT_STORAGE_KEYS.homework) {
        syncFromStorage();
      }
    };

    window.addEventListener('student-workspace-sync', handleSync);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('student-workspace-sync', handleSync);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!submittingItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSubmitModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submittingItem]);

  const statusCounts = useMemo(() => {
    return homeworkList.reduce<Record<HomeworkFilter, number>>(
      (acc, item) => {
        acc.All += 1;
        acc[item.status] += 1;
        return acc;
      },
      { All: 0, Pending: 0, Submitted: 0, Graded: 0 },
    );
  }, [homeworkList]);

  const filteredHomework = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return homeworkList.filter((item) => {
      const matchesFilter = activeFilter === 'All' || item.status === activeFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        item.subject.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.instructions.toLowerCase().includes(q) ||
        item.due.toLowerCase().includes(q)
      );
    });
  }, [homeworkList, activeFilter, searchQuery]);

  const openSubmitModal = (item: StudentHomeworkItem) => {
    setSubmittingItem(item);
    setAttachedFileName(item.attachmentName ?? '');
    setSubmissionNote(item.studentNote ?? '');
    setIsDragging(false);
  };

  const closeSubmitModal = () => {
    setSubmittingItem(null);
    setAttachedFileName('');
    setSubmissionNote('');
    setIsDragging(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFileName(file.name);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setAttachedFileName(file.name);
    }
  };

  const handleTurnIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingItem) return;

    const trimmedNote = submissionNote.trim();
    const next: StudentHomeworkItem[] = homeworkList.map((item) =>
      item.id === submittingItem.id
        ? {
            ...item,
            status: 'Submitted',
            gradeInfo: 'Submitted just now • Awaiting grade',
            attachmentName: attachedFileName || undefined,
            studentNote: trimmedNote || undefined,
          }
        : item,
    );

    setHomeworkList(next);
    writeStudentStorage(STUDENT_STORAGE_KEYS.homework, next);
    setToast({
      id: Date.now(),
      message: `"${submittingItem.title}" turned in successfully.`,
    });
    closeSubmitModal();
  };

  const renderStatusBadge = (status: StudentHomeworkStatus) => {
    if (status === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
          <Clock className="h-3 w-3" />
          Pending
        </span>
      );
    }
    if (status === 'Submitted') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3F5AA6]/25 bg-[#3F5AA6]/10 px-2.5 py-1 text-xs font-semibold text-[#3F5AA6] dark:border-[#3F5AA6]/40 dark:bg-[#3F5AA6]/20 dark:text-blue-200">
          <Send className="h-3 w-3" />
          Submitted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        Graded
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Homework &amp; Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View instructions, upload your completed work, and check teacher grades.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subject or assignment..."
            className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#3F5AA6] focus:outline-none focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveFilter(tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-[#3F5AA6] text-white shadow-sm'
                  : 'border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300 dark:hover:bg-slate-900'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {statusCounts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Homework Table Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]"
      >
        {filteredHomework.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
              No assignments match your filter
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Switch tabs or clear your search query to see all homework items.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Assignment &amp; Instructions</th>
                  <th className="px-5 py-3.5">Due Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Submission / Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-sm dark:divide-slate-800/80">
                {filteredHomework.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {item.subject}
                      </span>
                    </td>
                    <td className="max-w-md px-5 py-4 align-top">
                      <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {item.instructions}
                      </p>
                      {item.attachmentName && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#3F5AA6]/10 px-2 py-0.5 text-[11px] font-medium text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                          <Paperclip className="h-3 w-3" />
                          <span>{item.attachmentName}</span>
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 align-top text-xs font-medium text-slate-600 dark:text-slate-300">
                      {item.due}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      {renderStatusBadge(item.status)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 align-top text-right">
                      {item.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => openSubmitModal(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F5AA6] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#344b8c]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Submit Assignment
                        </button>
                      ) : (
                        <span
                          className={`inline-block max-w-[230px] whitespace-normal text-right text-xs font-semibold ${
                            item.status === 'Graded'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.gradeInfo}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Submit Homework Modal */}
      <AnimatePresence>
        {submittingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSubmitModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div>
                  <span className="inline-flex items-center rounded-md bg-[#3F5AA6]/10 px-2 py-0.5 text-xs font-bold text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                    {submittingItem.subject}
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                    Submit Homework
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {submittingItem.title} • Due {submittingItem.due}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeSubmitModal}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleTurnIn}>
                <div className="space-y-5 px-6 py-5">
                  {/* File Upload Dropzone */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Attach Completed Work (PDF, DOCX, ZIP, or Image)
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${
                        isDragging
                          ? 'border-[#3F5AA6] bg-[#3F5AA6]/10 dark:bg-[#3F5AA6]/20'
                          : 'border-slate-300 bg-slate-50/70 hover:border-[#3F5AA6]/60 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-[#3F5AA6]/70'
                      }`}
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-200">
                        <FileUp className="h-5 w-5" />
                      </div>
                      {attachedFileName ? (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs font-bold text-[#3F5AA6] dark:text-blue-200">
                            {attachedFileName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Click or drop another file to replace
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Click to browse or drag and drop your file here
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Maximum file size 25 MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submission Note */}
                  <div>
                    <label
                      htmlFor="student-submission-note"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Submission Note to Teacher
                    </label>
                    <textarea
                      id="student-submission-note"
                      rows={3}
                      value={submissionNote}
                      onChange={(e) => setSubmissionNote(e.target.value)}
                      placeholder="Add any comments, questions, or notes about your solution..."
                      className="mt-2 w-full rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#3F5AA6] focus:outline-none focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50/60 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                  <button
                    type="button"
                    onClick={closeSubmitModal}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F5AA6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#344b8c]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Turn In Assignment
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-800/10 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl dark:border-slate-700 dark:bg-[#13223d]"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
