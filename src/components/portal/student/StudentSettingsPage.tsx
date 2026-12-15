import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  Eye,
  Lock,
  Mail,
  Phone,
  Save,
  Shield,
  Users,
} from 'lucide-react';
import {
  INITIAL_STUDENT_SETTINGS,
  STUDENT_IDENTITY,
  STUDENT_STORAGE_KEYS,
  StudentProfileSettings,
  readStudentStorage,
  writeStudentStorage,
} from '../../../data/studentWorkspaceData';

export const StudentSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<StudentProfileSettings>(() =>
    readStudentStorage(STUDENT_STORAGE_KEYS.settings, INITIAL_STUDENT_SETTINGS)
  );
  const [newPassword, setNewPassword] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    writeStudentStorage(STUDENT_STORAGE_KEYS.settings, settings);
    if (newPassword.trim().length > 0) {
      setNewPassword('');
      showToast('Profile details and account password updated successfully.');
    } else {
      showToast('Student profile settings saved successfully.');
    }
  };

  const handleTogglePreference = (
    key: 'homeworkReminders' | 'examAlerts' | 'highContrastMode',
    label: string
  ) => {
    const nextValue = !settings[key];
    const nextSettings: StudentProfileSettings = {
      ...settings,
      [key]: nextValue,
    };
    setSettings(nextSettings);
    writeStudentStorage(STUDENT_STORAGE_KEYS.settings, nextSettings);
    showToast(`${label} ${nextValue ? 'enabled' : 'disabled'}.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`space-y-6 transition-all ${
        settings.highContrastMode ? 'contrast-125' : ''
      }`}
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Student Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal information, portal alerts, and account security.
        </p>
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left (2 cols): Profile & Security Card */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528] lg:col-span-2"
        >
          {/* Identity Banner */}
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 dark:border-slate-800 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#3F5AA6] text-xl font-bold text-white shadow-sm">
              {STUDENT_IDENTITY.initials}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {STUDENT_IDENTITY.name}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Student ID: {STUDENT_IDENTITY.studentId} • {STUDENT_IDENTITY.gradeSection} •{' '}
                {STUDENT_IDENTITY.rollNo}
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Editable Student Email */}
            <div className="sm:col-span-2">
              <label
                htmlFor="student-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Mail className="h-3.5 w-3.5 text-[#3F5AA6] dark:text-blue-400" />
                Student Email
              </label>
              <input
                id="student-email"
                type="email"
                required
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#3F5AA6] focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white"
              />
            </div>

            {/* Readonly Guardian Contact */}
            <div>
              <label
                htmlFor="guardian-contact"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Guardian Contact
              </label>
              <input
                id="guardian-contact"
                type="text"
                readOnly
                value={settings.guardianContact}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400"
              />
            </div>

            {/* Readonly House / Club */}
            <div>
              <label
                htmlFor="house-club"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Users className="h-3.5 w-3.5 text-slate-400" />
                House / Club
              </label>
              <input
                id="house-club"
                type="text"
                readOnly
                value={settings.houseClub}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400"
              />
            </div>

            {/* New Password */}
            <div className="sm:col-span-2">
              <label
                htmlFor="new-password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Lock className="h-3.5 w-3.5 text-[#3F5AA6] dark:text-blue-400" />
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#3F5AA6] focus:ring-2 focus:ring-[#3F5AA6]/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3F5AA6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#344c8e] active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>

        {/* Right (1 col): Portal Preferences */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3F5AA6]/10 text-[#3F5AA6] dark:bg-[#3F5AA6]/20 dark:text-blue-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Portal Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize notifications & accessibility
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-900/50">
              <div className="flex items-start gap-2.5">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#3F5AA6] dark:text-blue-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Homework Deadline Reminders
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Get alerted 24 hours before assignment due dates.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.homeworkReminders}
                onChange={() =>
                  handleTogglePreference('homeworkReminders', 'Homework Deadline Reminders')
                }
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#3F5AA6]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-900/50">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Exam Result & Grade Alerts
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Instant notice when teachers publish scores or remarks.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.examAlerts}
                onChange={() => handleTogglePreference('examAlerts', 'Exam Result & Grade Alerts')}
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#3F5AA6]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-900/50">
              <div className="flex items-start gap-2.5">
                <Eye className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    High-Contrast Reading Mode
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Increases text and border contrast for focused study.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.highContrastMode}
                onChange={() =>
                  handleTogglePreference('highContrastMode', 'High-Contrast Reading Mode')
                }
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#3F5AA6]"
              />
            </label>
          </div>
        </div>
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
