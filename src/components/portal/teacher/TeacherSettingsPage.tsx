import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import {
  DEFAULT_TEACHER_SETTINGS,
  TEACHER_STORAGE_KEYS,
  type TeacherProfileSettings,
} from '../../../data/teacherWorkspaceData';

type EditableFieldKey =
  | 'name'
  | 'phone'
  | 'email'
  | 'officeHours'
  | 'designation'
  | 'primaryRoom';

type NotificationKey = keyof TeacherProfileSettings['notifications'];

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const NOTIFICATION_ROWS: {
  key: NotificationKey;
  label: string;
}[] = [
  {
    key: 'submissionAlerts',
    label: 'Assignment Submission & Grading Alerts',
  },
  {
    key: 'absenceParentSms',
    label: 'Student Absence & Leave Request SMS Alerts',
  },
  {
    key: 'examDeadlineReminders',
    label: 'Exam Marks Deadline & Report Card Reminders',
  },
  {
    key: 'dailyTimetableDigest',
    label: 'Daily Timetable & PTM Slot Digest',
  },
];

function cloneDefaultSettings(): TeacherProfileSettings {
  return {
    ...DEFAULT_TEACHER_SETTINGS,
    notifications: {
      ...DEFAULT_TEACHER_SETTINGS.notifications,
    },
  };
}

function loadSavedSettings(): TeacherProfileSettings {
  const fallback = cloneDefaultSettings();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(TEACHER_STORAGE_KEYS.settings);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<TeacherProfileSettings>;
    const parsedNotifs = parsed.notifications;

    return {
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name
          : fallback.name,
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
      email:
        typeof parsed.email === 'string' && parsed.email.trim()
          ? parsed.email
          : fallback.email,
      officeHours:
        typeof parsed.officeHours === 'string' && parsed.officeHours.trim()
          ? parsed.officeHours
          : fallback.officeHours,
      phone:
        typeof parsed.phone === 'string' && parsed.phone.trim()
          ? parsed.phone
          : fallback.phone,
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

function validateSettings(
  settings: TeacherProfileSettings
): Partial<Record<EditableFieldKey, string>> {
  const errors: Partial<Record<EditableFieldKey, string>> = {};

  if (settings.name.trim().length < 2) {
    errors.name = 'Please enter your faculty name.';
  }
  if (settings.phone.trim().replace(/\D/g, '').length < 7) {
    errors.phone = 'Enter a valid mobile number for SMS alerts.';
  }
  if (!EMAIL_PATTERN.test(settings.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!settings.officeHours.trim()) {
    errors.officeHours = 'Please specify your office hours.';
  }
  if (!settings.designation.trim()) {
    errors.designation = 'Please enter your designation.';
  }
  if (!settings.primaryRoom.trim()) {
    errors.primaryRoom = 'Please enter your primary lab or room.';
  }

  return errors;
}

export function TeacherSettingsPage() {
  const [settings, setSettings] = useState<TeacherProfileSettings>(loadSavedSettings);
  const [errors, setErrors] = useState<Partial<Record<EditableFieldKey, string>>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleFieldChange = (field: EditableFieldKey, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleToggleNotification = (key: NotificationKey) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateSettings(settings);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    const sanitized: TeacherProfileSettings = {
      ...settings,
      name: settings.name.trim(),
      phone: settings.phone.trim(),
      email: settings.email.trim(),
      officeHours: settings.officeHours.trim(),
      designation: settings.designation.trim(),
      primaryRoom: settings.primaryRoom.trim(),
    };

    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.settings,
        JSON.stringify(sanitized)
      );
    } catch {
      // Ignore restricted storage environments
    }

    setSettings(sanitized);
    setErrors({});
    showToast('Preferences saved and synced to your faculty profile.', 'success');
  };

  const handleResetDefaults = () => {
    const defaults = cloneDefaultSettings();
    try {
      window.localStorage.setItem(
        TEACHER_STORAGE_KEYS.settings,
        JSON.stringify(defaults)
      );
    } catch {
      // Ignore restricted storage environments
    }
    setSettings(defaults);
    setErrors({});
    showToast('Default faculty account & alert settings restored.', 'success');
  };

  const inputBaseClass =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500';

  const getInputClass = (field: EditableFieldKey) =>
    `${inputBaseClass} ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
        : 'border-slate-200/90 focus:border-[#4857a8] focus:ring-[#4857a8]/20 dark:border-slate-700/80 dark:focus:border-[#6878d0]'
    }`;

  return (
    <div className="space-y-6 pb-10">
      {/* Crisp Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className={`fixed right-5 top-5 z-50 flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
              toast.tone === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/90 dark:text-emerald-100'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/90 dark:text-rose-100'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span className="font-medium">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-md p-1 opacity-70 transition hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <motion.header
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-3xl space-y-1"
      >
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[26px]">
          Teacher Account &amp; Alert Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Update faculty contact details, office hours, and customize SMS/Email notifications for your classes.
        </p>
      </motion.header>

      {/* Main Rounded-2xl Form Card */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.04 }}
        className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:border-slate-800 dark:bg-[#0b1528] sm:p-7"
      >
        <form onSubmit={handleSave} noValidate className="space-y-7">
          {/* 2-Column Faculty Profile Fields */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Faculty / Teacher Name */}
            <div>
              <label
                htmlFor="teacher-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Faculty / Teacher Name
              </label>
              <input
                id="teacher-name"
                type="text"
                autoComplete="name"
                value={settings.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="Ms. Sadia Mehmood"
                className={getInputClass('name')}
              />
              {errors.name && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Primary Mobile (SMS Alerts) */}
            <div>
              <label
                htmlFor="teacher-phone"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Primary Mobile (SMS Alerts)
              </label>
              <input
                id="teacher-phone"
                type="tel"
                autoComplete="tel"
                value={settings.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                placeholder="+92 300 7412890"
                className={getInputClass('phone')}
              />
              {errors.phone && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="teacher-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <input
                id="teacher-email"
                type="email"
                autoComplete="email"
                value={settings.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                placeholder="sadia.mehmood@educators.edu.pk"
                className={getInputClass('email')}
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Office Hours */}
            <div>
              <label
                htmlFor="teacher-office-hours"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Office Hours
              </label>
              <input
                id="teacher-office-hours"
                type="text"
                value={settings.officeHours}
                onChange={(e) => handleFieldChange('officeHours', e.target.value)}
                aria-invalid={Boolean(errors.officeHours)}
                placeholder="Mon–Thu, 03:00 PM – 04:30 PM"
                className={getInputClass('officeHours')}
              />
              {errors.officeHours && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.officeHours}
                </p>
              )}
            </div>

            {/* Designation */}
            <div>
              <label
                htmlFor="teacher-designation"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Designation
              </label>
              <input
                id="teacher-designation"
                type="text"
                value={settings.designation}
                onChange={(e) => handleFieldChange('designation', e.target.value)}
                aria-invalid={Boolean(errors.designation)}
                placeholder="Senior Computer Science & STEM Lead"
                className={getInputClass('designation')}
              />
              {errors.designation && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.designation}
                </p>
              )}
            </div>

            {/* Primary Lab / Room */}
            <div>
              <label
                htmlFor="teacher-primary-room"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Primary Lab / Room
              </label>
              <input
                id="teacher-primary-room"
                type="text"
                value={settings.primaryRoom}
                onChange={(e) => handleFieldChange('primaryRoom', e.target.value)}
                aria-invalid={Boolean(errors.primaryRoom)}
                placeholder="STEM Lab B · 101-C Block"
                className={getInputClass('primaryRoom')}
              />
              {errors.primaryRoom && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.primaryRoom}
                </p>
              )}
            </div>
          </div>

          {/* Notification Preferences Section */}
          <div className="space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800/80">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
              NOTIFICATION PREFERENCES
            </h2>

            <div className="space-y-2.5">
              {NOTIFICATION_ROWS.map((item) => {
                const checked = settings.notifications[item.key];
                return (
                  <label
                    key={item.key}
                    htmlFor={`notif-${item.key}`}
                    className="flex items-center justify-between gap-4 rounded-xl bg-slate-50/80 px-4 py-3.5 transition hover:bg-slate-100/80 dark:bg-slate-800/40 dark:hover:bg-slate-800/70 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {item.label}
                    </span>

                    <span className="relative inline-flex shrink-0 items-center">
                      <input
                        id={`notif-${item.key}`}
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleNotification(item.key)}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-[#4857a8]/40 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-[#0b1528] ${
                          checked
                            ? 'border-[#4857a8] bg-[#4857a8] text-white'
                            : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Bottom Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3c4992] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/35 focus:ring-offset-2 dark:focus:ring-offset-[#0b1528] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Preferences</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </form>
      </motion.section>
    </div>
  );
}
