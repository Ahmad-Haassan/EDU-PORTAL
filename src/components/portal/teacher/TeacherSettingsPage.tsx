import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BadgeCheck,
  Bell,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Mail,
  MessageSquare,
  Moon,
  Palette,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  Settings,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import {
  DEFAULT_TEACHER_SETTINGS,
  TEACHER_IDENTITY,
  TEACHER_STORAGE_KEYS,
  type TeacherProfileSettings,
} from '../../../data/teacherWorkspaceData';
import { useTheme } from '../../../context/ThemeContext';

type ProfileFieldKey = 'name' | 'email' | 'officeHours' | 'phone' | 'primaryRoom';
type NotificationKey = keyof TeacherProfileSettings['notifications'];

interface ProfileFormDraft {
  name: string;
  email: string;
  officeHours: string;
  phone: string;
  primaryRoom: string;
}

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const WORKSPACE_RESET_DOMAINS = [
  'Classes & Lesson Plans',
  'Student Directory Notes',
  'Daily Attendance Logs',
  'Assignments & Briefs',
  'Submission Grades',
  'Exam Marks Ledger',
  'Campus Announcements',
  'Profile & Alerts',
] as const;

function cloneDefaultSettings(): TeacherProfileSettings {
  return {
    ...DEFAULT_TEACHER_SETTINGS,
    notifications: {
      ...DEFAULT_TEACHER_SETTINGS.notifications,
    },
  };
}

function loadTeacherSettings(): TeacherProfileSettings {
  const fallback = cloneDefaultSettings();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.settings);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<TeacherProfileSettings>;
    const parsedNotifs = parsed.notifications;

    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : fallback.name,
      facultyId:
        typeof parsed.facultyId === 'string' && parsed.facultyId.trim()
          ? parsed.facultyId
          : fallback.facultyId,
      designation:
        typeof parsed.designation === 'string' && parsed.designation.trim()
          ? parsed.designation
          : fallback.designation,
      department:
        typeof parsed.department === 'string' && parsed.department.trim()
          ? parsed.department
          : fallback.department,
      email: typeof parsed.email === 'string' && parsed.email.trim() ? parsed.email : fallback.email,
      officeHours:
        typeof parsed.officeHours === 'string' && parsed.officeHours.trim()
          ? parsed.officeHours
          : fallback.officeHours,
      phone: typeof parsed.phone === 'string' && parsed.phone.trim() ? parsed.phone : fallback.phone,
      primaryRoom:
        typeof parsed.primaryRoom === 'string' && parsed.primaryRoom.trim()
          ? parsed.primaryRoom
          : fallback.primaryRoom,
      notifications: {
        submissionAlerts:
          typeof parsedNotifs?.submissionAlerts === 'boolean'
            ? parsedNotifs.submissionAlerts
            : fallback.notifications.submissionAlerts,
        absenceParentSms:
          typeof parsedNotifs?.absenceParentSms === 'boolean'
            ? parsedNotifs.absenceParentSms
            : fallback.notifications.absenceParentSms,
        examDeadlineReminders:
          typeof parsedNotifs?.examDeadlineReminders === 'boolean'
            ? parsedNotifs.examDeadlineReminders
            : fallback.notifications.examDeadlineReminders,
        dailyTimetableDigest:
          typeof parsedNotifs?.dailyTimetableDigest === 'boolean'
            ? parsedNotifs.dailyTimetableDigest
            : fallback.notifications.dailyTimetableDigest,
      },
    };
  } catch {
    return fallback;
  }
}

function persistTeacherSettings(next: TeacherProfileSettings): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(TEACHER_STORAGE_KEYS.settings, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

function getFacultyInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/^(ms|mrs|mr|dr|prof|engr)\.?\s+/i, '')
    .trim();
  if (!cleaned) return TEACHER_IDENTITY.initials;

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase() || TEACHER_IDENTITY.initials;
}

function validateProfileDraft(draft: ProfileFormDraft): Partial<Record<ProfileFieldKey, string>> {
  const errors: Partial<Record<ProfileFieldKey, string>> = {};

  if (draft.name.trim().length < 2) {
    errors.name = 'Please enter your full faculty display name.';
  }

  const trimmedEmail = draft.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Institutional email address is required.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email format (e.g. sadia.mehmood@educators.edu.pk).';
  }

  if (!draft.officeHours.trim()) {
    errors.officeHours = 'Please specify your faculty office hours.';
  }

  const trimmedPhone = draft.phone.trim();
  if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Enter a valid campus or mobile contact number.';
  }

  if (!draft.primaryRoom.trim()) {
    errors.primaryRoom = 'Please enter your primary classroom or lab allocation.';
  }

  return errors;
}

function formatCurrentTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Just now';
  }
}

export function TeacherSettingsPage() {
  const { theme, setTheme } = useTheme();

  const [savedSettings, setSavedSettings] = useState<TeacherProfileSettings>(loadTeacherSettings);
  const [formState, setFormState] = useState<ProfileFormDraft>(() => ({
    name: savedSettings.name,
    email: savedSettings.email,
    officeHours: savedSettings.officeHours,
    phone: savedSettings.phone,
    primaryRoom: savedSettings.primaryRoom,
  }));

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileFieldKey, string>>>({});
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameSnapshot, setNameSnapshot] = useState(savedSettings.name);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmation, setResetConfirmation] = useState<string | null>(null);

  const showToast = useCallback(
    (message: string, tone: ToastState['tone'] = 'success') => {
      setToast({ id: Date.now(), message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!isResetModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsResetModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isResetModalOpen]);

  const avatarInitials = useMemo(
    () => getFacultyInitials(formState.name),
    [formState.name]
  );

  const hasUnsavedChanges = useMemo(() => {
    return (
      formState.name.trim() !== savedSettings.name.trim() ||
      formState.email.trim() !== savedSettings.email.trim() ||
      formState.officeHours.trim() !== savedSettings.officeHours.trim() ||
      formState.phone.trim() !== savedSettings.phone.trim() ||
      formState.primaryRoom.trim() !== savedSettings.primaryRoom.trim()
    );
  }, [formState, savedSettings]);

  const activeNotificationCount = useMemo(() => {
    return Object.values(savedSettings.notifications).filter(Boolean).length;
  }, [savedSettings.notifications]);

  const handleFieldChange = (field: ProfileFieldKey, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleStartEditingName = () => {
    setNameSnapshot(formState.name);
    setIsEditingName(true);
  };

  const handleCommitInlineName = () => {
    const trimmed = formState.name.trim();
    if (trimmed.length < 2) {
      setFieldErrors((prev) => ({
        ...prev,
        name: 'Please enter your full faculty display name.',
      }));
      return;
    }
    setFormState((prev) => ({ ...prev, name: trimmed }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.name;
      return next;
    });
    setIsEditingName(false);
  };

  const handleCancelInlineName = () => {
    setFormState((prev) => ({ ...prev, name: nameSnapshot }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.name;
      return next;
    });
    setIsEditingName(false);
  };

  const handleDiscardProfileChanges = () => {
    setFormState({
      name: savedSettings.name,
      email: savedSettings.email,
      officeHours: savedSettings.officeHours,
      phone: savedSettings.phone,
      primaryRoom: savedSettings.primaryRoom,
    });
    setFieldErrors({});
    setIsEditingName(false);
    showToast('Unsaved profile edits discarded.', 'info');
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateProfileDraft(formState);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showToast('Please correct the highlighted profile fields before saving.', 'error');
      return;
    }

    const updatedSettings: TeacherProfileSettings = {
      ...savedSettings,
      name: formState.name.trim(),
      email: formState.email.trim(),
      officeHours: formState.officeHours.trim(),
      phone: formState.phone.trim(),
      primaryRoom: formState.primaryRoom.trim(),
    };

    const persisted = persistTeacherSettings(updatedSettings);
    setSavedSettings(updatedSettings);
    setFormState({
      name: updatedSettings.name,
      email: updatedSettings.email,
      officeHours: updatedSettings.officeHours,
      phone: updatedSettings.phone,
      primaryRoom: updatedSettings.primaryRoom,
    });
    setFieldErrors({});
    setIsEditingName(false);
    setResetConfirmation(null);
    setLastSavedAt(formatCurrentTimeLabel());

    if (persisted) {
      showToast('Faculty profile changes saved and synced.', 'success');
    } else {
      showToast('Profile updated in session (browser storage unavailable).', 'info');
    }
  };

  const handleToggleNotification = (key: NotificationKey, label: string) => {
    const nextEnabled = !savedSettings.notifications[key];
    const updated: TeacherProfileSettings = {
      ...savedSettings,
      notifications: {
        ...savedSettings.notifications,
        [key]: nextEnabled,
      },
    };
    setSavedSettings(updated);
    setResetConfirmation(null);
    persistTeacherSettings(updated);
    showToast(`${label} ${nextEnabled ? 'enabled' : 'disabled'}.`, 'info');
  };

  const handleThemeSelect = (mode: 'light' | 'dark') => {
    if (theme === mode) return;
    setTheme(mode);
    showToast(
      `Switched portal appearance to ${mode === 'light' ? 'Light Mode' : 'Dark Mode'}.`,
      'info'
    );
  };

  const handleConfirmResetWorkspace = () => {
    let removedCount = 0;

    try {
      const storageKeys = Object.values(TEACHER_STORAGE_KEYS);
      storageKeys.forEach((key) => {
        if (window.localStorage.getItem(key) !== null) {
          removedCount += 1;
        }
        window.localStorage.removeItem(key);
      });
    } catch {
      // Ignore restricted browser storage environments
    }

    const defaults = cloneDefaultSettings();
    setSavedSettings(defaults);
    setFormState({
      name: defaults.name,
      email: defaults.email,
      officeHours: defaults.officeHours,
      phone: defaults.phone,
      primaryRoom: defaults.primaryRoom,
    });
    setFieldErrors({});
    setIsEditingName(false);
    setLastSavedAt(null);
    setIsResetModalOpen(false);

    const summaryMessage =
      removedCount > 0
        ? `Cleared ${removedCount} teacher workspace storage ${
            removedCount === 1 ? 'record' : 'records'
          } and restored official Al Ghafoor faculty defaults.`
        : 'Teacher workspace is already clean — official Al Ghafoor faculty defaults restored.';

    setResetConfirmation(summaryMessage);
    showToast('Teacher workspace demo data reset to official defaults.', 'success');
  };

  const notificationItems: {
    key: NotificationKey;
    label: string;
    description: string;
    icon: typeof ClipboardCheck;
    iconClasses: string;
  }[] = [
    {
      key: 'submissionAlerts',
      label: 'Assignment Submission Alerts',
      description: 'Notify me immediately when students upload homework or lab reports.',
      icon: ClipboardCheck,
      iconClasses:
        'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-400',
    },
    {
      key: 'absenceParentSms',
      label: 'Parent Absence SMS Sync',
      description: 'Automatically dispatch guardian SMS alerts when a student is marked absent.',
      icon: MessageSquare,
      iconClasses:
        'bg-[#00a98d]/12 text-[#00a98d] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]',
    },
    {
      key: 'examDeadlineReminders',
      label: 'Exam & Grading Deadline Reminders',
      description: 'Show upcoming Mid-Term and Pre-Board result submission reminders.',
      icon: CalendarClock,
      iconClasses:
        'bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]',
    },
    {
      key: 'dailyTimetableDigest',
      label: 'Daily Morning Timetable Digest',
      description: 'Summary of assigned periods and room allocations before 08:00 AM.',
      icon: Clock,
      iconClasses:
        'bg-[#0e2c62]/10 text-[#0e2c62] dark:bg-sky-500/15 dark:text-sky-300',
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Live Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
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
                  : toast.tone === 'error'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-[#0066b3]/15 text-[#0066b3] dark:text-sky-400'
              }`}
            >
              {toast.tone === 'error' ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
            </div>
            <p className="font-medium text-slate-800 dark:text-slate-100">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Page Header */}
      <motion.header
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0066b3]/20 bg-[#0066b3]/10 px-3 py-1 text-xs font-semibold text-[#0066b3] dark:border-[#0066b3]/30 dark:bg-[#0066b3]/15 dark:text-sky-300">
            <Settings className="h-3.5 w-3.5" />
            <span>Faculty Portal Preferences</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[28px]">
            Account &amp; Portal Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your faculty profile and notification preferences.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] dark:text-slate-300 sm:self-end">
          <span className="h-2 w-2 rounded-full bg-[#00a98d]" />
          <span className="font-mono-code font-semibold text-slate-800 dark:text-slate-100">
            {TEACHER_IDENTITY.termLabel}
          </span>
        </div>
      </motion.header>

      {/* Section 1: Faculty Profile Card */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.03 }}
        className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]"
      >
        {/* Profile Identity Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {/* Styled Faculty Avatar with Online Verified Dot */}
            <div className="relative shrink-0">
              <div className="flex h-16 w-16 select-none items-center justify-center rounded-2xl bg-gradient-to-br from-[#0e2c62] via-[#0066b3] to-[#00a98d] font-display text-xl font-bold shadow-sm keep-white text-white">
                {avatarInitials}
              </div>
              <span
                title="Verified Faculty Online"
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#00a98d] ring-2 ring-white dark:ring-[#0b1528]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              {isEditingName ? (
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCommitInlineName();
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          handleCancelInlineName();
                        }
                      }}
                      autoFocus
                      aria-label="Faculty Display Name"
                      className={`w-full max-w-xs rounded-lg border px-2.5 py-1 font-display text-base font-bold text-slate-900 focus:outline-none focus:ring-2 dark:text-slate-100 ${
                        fieldErrors.name
                          ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70 dark:bg-rose-950/20'
                          : 'border-[#00a98d] bg-slate-50/70 focus:bg-white focus:ring-[#00a98d]/25 dark:bg-slate-900/70 dark:focus:bg-[#0b1528]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleCommitInlineName}
                      aria-label="Confirm display name"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00a98d] keep-white text-white transition hover:bg-[#00927a] cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelInlineName}
                      aria-label="Cancel display name edit"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {fieldErrors.name && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
                    {formState.name}
                  </h2>
                  <button
                    type="button"
                    onClick={handleStartEditingName}
                    aria-label="Edit faculty name"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#0066b3]/40 hover:bg-blue-50/70 hover:text-[#0066b3] dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:text-sky-300 cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                </div>
              )}

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-[13px]">
                Faculty ID:{' '}
                <span className="font-mono-code font-semibold text-slate-700 dark:text-slate-200">
                  {savedSettings.facultyId}
                </span>{' '}
                <span className="mx-1 text-slate-300 dark:text-slate-600">•</span>
                <span>{savedSettings.department}</span>
              </p>

              <p className="mt-0.5 text-xs font-medium text-[#0066b3] dark:text-sky-400">
                {savedSettings.designation}
              </p>
            </div>
          </div>

          {/* Campus Verification Pill */}
          <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#00a98d]/30 bg-[#00a98d]/10 px-3 py-1.5 text-xs font-semibold text-[#007a66] dark:border-[#00a98d]/35 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf] sm:self-center">
            <BadgeCheck className="h-4 w-4 shrink-0 text-[#00a98d]" />
            <span>The Educators — Al Ghafoor Campus</span>
          </div>
        </div>

        {/* Editable Profile Form */}
        <form onSubmit={handleSaveProfile} noValidate>
          <div className="grid grid-cols-1 gap-4 pt-5 md:grid-cols-2">
            {/* Email Address */}
            <div>
              <label
                htmlFor="teacher-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Mail className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                <span>Email Address</span>
              </label>
              <input
                id="teacher-email"
                type="email"
                autoComplete="email"
                value={formState.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                placeholder="faculty@educators.edu.pk"
                className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#0b1528] ${
                  fieldErrors.email
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
                    : 'border-slate-200/80 focus:border-[#00a98d] focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:focus:border-[#00a98d]'
                }`}
              />
              {fieldErrors.email && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            {/* Office Hours */}
            <div>
              <label
                htmlFor="teacher-office-hours"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Clock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                <span>Office Hours</span>
              </label>
              <input
                id="teacher-office-hours"
                type="text"
                value={formState.officeHours}
                onChange={(e) => handleFieldChange('officeHours', e.target.value)}
                aria-invalid={Boolean(fieldErrors.officeHours)}
                placeholder="Mon–Thu, 03:00 PM – 04:30 PM"
                className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#0b1528] ${
                  fieldErrors.officeHours
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
                    : 'border-slate-200/80 focus:border-[#00a98d] focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:focus:border-[#00a98d]'
                }`}
              />
              {fieldErrors.officeHours && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.officeHours}</span>
                </p>
              )}
            </div>

            {/* Contact Phone */}
            <div>
              <label
                htmlFor="teacher-phone"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                <span>Contact Phone</span>
              </label>
              <input
                id="teacher-phone"
                type="tel"
                autoComplete="tel"
                value={formState.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                aria-invalid={Boolean(fieldErrors.phone)}
                placeholder="+92 300 7412890"
                className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 font-mono-code text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#0b1528] ${
                  fieldErrors.phone
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
                    : 'border-slate-200/80 focus:border-[#00a98d] focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:focus:border-[#00a98d]'
                }`}
              />
              {fieldErrors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.phone}</span>
                </p>
              )}
            </div>

            {/* Primary Classroom / Lab */}
            <div>
              <label
                htmlFor="teacher-primary-room"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                <span>Primary Classroom / Lab</span>
              </label>
              <input
                id="teacher-primary-room"
                type="text"
                value={formState.primaryRoom}
                onChange={(e) => handleFieldChange('primaryRoom', e.target.value)}
                aria-invalid={Boolean(fieldErrors.primaryRoom)}
                placeholder="STEM Lab B · 101-C Block"
                className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#0b1528] ${
                  fieldErrors.primaryRoom
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
                    : 'border-slate-200/80 focus:border-[#00a98d] focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:focus:border-[#00a98d]'
                }`}
              />
              {fieldErrors.primaryRoom && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.primaryRoom}</span>
                </p>
              )}
            </div>
          </div>

          {/* Form Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {hasUnsavedChanges ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 dark:border-[#fec907]/30 dark:bg-[#fec907]/10 dark:text-[#fec907]">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#fec907]" />
                    Unsaved changes
                  </span>
                  <button
                    type="button"
                    onClick={handleDiscardProfileChanges}
                    className="rounded-lg px-2 py-1 font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Discard
                  </button>
                </>
              ) : lastSavedAt ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#007a66] dark:text-[#2dd4bf]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00a98d]" />
                  <span>Saved locally at</span>
                  <span className="font-mono-code font-semibold">{lastSavedAt}</span>
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Displayed on student assignment briefs and parent consultation notices.
                </span>
              )}
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e2c62] px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:bg-[#13387a] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/40 dark:bg-[#0066b3] dark:hover:bg-[#005596] keep-white text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </motion.button>
          </div>
        </form>
      </motion.section>

      {/* Section 2: Notification & Classroom Preferences Card */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.07 }}
        className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#00a98d] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                Notification &amp; Classroom Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Changes save automatically and control classroom alerts across your workspace.
              </p>
            </div>
          </div>

          <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 font-mono-code text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300">
            {activeNotificationCount}/4 Active
          </span>
        </div>

        <div className="space-y-3">
          {notificationItems.map((item) => {
            const Icon = item.icon;
            const enabled = savedSettings.notifications[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 transition-colors hover:border-slate-300/90 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700/90"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconClasses}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.label}
                      </p>
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono-code text-[10px] font-semibold uppercase tracking-wide ${
                          enabled
                            ? 'bg-[#00a98d]/12 text-[#007a66] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                            : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {enabled ? 'On' : 'Off'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.label}
                  onClick={() => handleToggleNotification(item.key, item.label)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#00a98d]/40 ${
                    enabled ? 'bg-[#00a98d]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Section 3: Interface Appearance & Workspace Reset Card */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.11 }}
        className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#0b1528]"
      >
        <div className="mb-5 flex items-center gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
              Interface Appearance &amp; Workspace Reset
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred visual theme or restore faculty workspace demo records.
            </p>
          </div>
        </div>

        {/* Light / Dark Mode Selector Cards */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Interface Theme
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Light Mode Card */}
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => handleThemeSelect('light')}
              className={`group flex flex-col rounded-2xl border p-4 text-left transition cursor-pointer ${
                theme === 'light'
                  ? 'border-[#00a98d] bg-[#00a98d]/[0.05] ring-2 ring-[#00a98d]/25'
                  : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
              }`}
            >
              {/* Mini UI Preview */}
              <div className="mb-3 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00a98d]" />
                    <span className="h-2 w-16 rounded-full bg-[#0e2c62]/30" />
                  </div>
                  <span className="h-2 w-8 rounded-full bg-[#0066b3]/70" />
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div className="h-8 rounded-lg border border-slate-200 bg-white" />
                  <div className="h-8 rounded-lg border border-slate-200 bg-white" />
                  <div className="h-8 rounded-lg border border-slate-200 bg-white" />
                </div>
              </div>

              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Light Mode
                  </span>
                </div>
                {theme === 'light' && (
                  <span className="rounded-full bg-[#00a98d] px-2.5 py-0.5 text-[11px] font-bold keep-white text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Crisp daylight surface designed for bright classrooms and campus labs.
              </p>
            </button>

            {/* Dark Mode Card */}
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => handleThemeSelect('dark')}
              className={`group flex flex-col rounded-2xl border p-4 text-left transition cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#00a98d] bg-[#00a98d]/10 ring-2 ring-[#00a98d]/25'
                  : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
              }`}
            >
              {/* Mini UI Preview */}
              <div className="mb-3 w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1b] p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00a98d]" />
                    <span className="h-2 w-16 rounded-full bg-slate-700" />
                  </div>
                  <span className="h-2 w-8 rounded-full bg-[#fec907]/85" />
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div className="h-8 rounded-lg border border-slate-800 bg-[#0b1528]" />
                  <div className="h-8 rounded-lg border border-slate-800 bg-[#0b1528]" />
                  <div className="h-8 rounded-lg border border-slate-800 bg-[#0b1528]" />
                </div>
              </div>

              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <Moon className="h-4 w-4 text-sky-400" />
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Dark Mode
                  </span>
                </div>
                {theme === 'dark' && (
                  <span className="rounded-full bg-[#00a98d] px-2.5 py-0.5 text-[11px] font-bold keep-white text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Low-glare deep navy workspace for extended evening grading and lesson prep.
              </p>
            </button>
          </div>
        </div>

        {/* Subtle Workspace Reset Controls */}
        <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Workspace Demo Data
                </h3>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Clears all locally saved teacher portal records (classes, attendance, assignments,
                  submissions, exam marks, announcements, and profile edits) and restores official
                  defaults.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 shadow-2xs transition hover:border-rose-300 hover:bg-rose-50 active:scale-[0.99] dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Teacher Workspace Demo Data</span>
            </button>
          </div>

          <AnimatePresence>
            {resetConfirmation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00a98d]/30 bg-[#00a98d]/10 px-4 py-3 text-xs font-medium text-[#007a66] dark:text-[#2dd4bf]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00a98d]" />
                    <span>{resetConfirmation}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetConfirmation(null)}
                    aria-label="Dismiss reset summary"
                    className="rounded-md p-1 transition hover:bg-[#00a98d]/15 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* Workspace Reset Confirmation Modal */}
      <AnimatePresence>
        {isResetModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsResetModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-teacher-workspace-title"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0b1528]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <div>
                    <h3
                      id="reset-teacher-workspace-title"
                      className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                    >
                      Reset Teacher Workspace?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Restores official Al Ghafoor Campus demo datasets.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  aria-label="Close confirmation dialog"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                This will clear all{' '}
                <span className="font-mono-code font-semibold text-slate-800 dark:text-slate-100">
                  {Object.keys(TEACHER_STORAGE_KEYS).length}
                </span>{' '}
                locally saved teacher storage records and restore{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {TEACHER_IDENTITY.name}
                </strong>
                &apos;s default profile and notification settings:
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {WORKSPACE_RESET_DOMAINS.map((domain) => (
                  <span
                    key={domain}
                    className="rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300"
                  >
                    {domain}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmResetWorkspace}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold shadow-xs transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40 keep-white text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Confirm Reset</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherSettingsPage;
