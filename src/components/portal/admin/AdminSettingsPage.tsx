import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Hash,
  Mail,
  MapPin,
  Moon,
  Palette,
  Phone,
  RotateCcw,
  Save,
  Settings,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  INITIAL_CAMPUS_TIMINGS,
  SINGLE_CAMPUS_META,
  type CampusTimingsConfig,
} from '../../../data/adminDirectoryData';
import { useTheme } from '../../../context/ThemeContext';

interface CampusProfileConfig {
  campusName: string;
  campusCode: string;
  address: string;
  phone: string;
  email: string;
  session: string;
}

interface PortalPreferencesConfig {
  autoNotifyParentsOnFeeIssue: boolean;
  smsAlertOnStudentAbsence: boolean;
  enableCampusAiRagDrawer: boolean;
}

const PROFILE_STORAGE_KEY = 'educators_admin_campus_profile_v1';
const TIMINGS_STORAGE_KEY = 'educators_admin_timings_v1';
const PREFERENCES_STORAGE_KEY = 'educators_admin_preferences_v1';

const DEFAULT_CAMPUS_PROFILE: CampusProfileConfig = {
  campusName: SINGLE_CAMPUS_META.campusName,
  campusCode: SINGLE_CAMPUS_META.campusCode,
  address: SINGLE_CAMPUS_META.address,
  phone: SINGLE_CAMPUS_META.phone,
  email: SINGLE_CAMPUS_META.email,
  session: SINGLE_CAMPUS_META.session,
};

const DEFAULT_PREFERENCES: PortalPreferencesConfig = {
  autoNotifyParentsOnFeeIssue: true,
  smsAlertOnStudentAbsence: true,
  enableCampusAiRagDrawer: true,
};

const SEASON_PRESETS: Record<'Winter' | 'Summer', Pick<CampusTimingsConfig, 'monThuStart' | 'monThuEnd' | 'fridayStart' | 'fridayEnd'>> = {
  Winter: {
    monThuStart: '08:15',
    monThuEnd: '14:00',
    fridayStart: '08:15',
    fridayEnd: '12:30',
  },
  Summer: {
    monThuStart: '07:45',
    monThuEnd: '13:30',
    fridayStart: '07:45',
    fridayEnd: '12:15',
  },
};

function loadCampusProfile(): CampusProfileConfig {
  if (typeof window === 'undefined') return DEFAULT_CAMPUS_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_CAMPUS_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CampusProfileConfig>;
    return {
      campusName: typeof parsed.campusName === 'string' ? parsed.campusName : DEFAULT_CAMPUS_PROFILE.campusName,
      campusCode: typeof parsed.campusCode === 'string' ? parsed.campusCode : DEFAULT_CAMPUS_PROFILE.campusCode,
      address: typeof parsed.address === 'string' ? parsed.address : DEFAULT_CAMPUS_PROFILE.address,
      phone: typeof parsed.phone === 'string' ? parsed.phone : DEFAULT_CAMPUS_PROFILE.phone,
      email: typeof parsed.email === 'string' ? parsed.email : DEFAULT_CAMPUS_PROFILE.email,
      session: typeof parsed.session === 'string' ? parsed.session : DEFAULT_CAMPUS_PROFILE.session,
    };
  } catch {
    return DEFAULT_CAMPUS_PROFILE;
  }
}

function loadCampusTimings(): CampusTimingsConfig {
  if (typeof window === 'undefined') return INITIAL_CAMPUS_TIMINGS;
  try {
    const raw = window.localStorage.getItem(TIMINGS_STORAGE_KEY);
    if (!raw) return INITIAL_CAMPUS_TIMINGS;
    const parsed = JSON.parse(raw) as Partial<CampusTimingsConfig>;
    return {
      activeSeason: parsed.activeSeason === 'Summer' ? 'Summer' : 'Winter',
      monThuStart: typeof parsed.monThuStart === 'string' ? parsed.monThuStart : INITIAL_CAMPUS_TIMINGS.monThuStart,
      monThuEnd: typeof parsed.monThuEnd === 'string' ? parsed.monThuEnd : INITIAL_CAMPUS_TIMINGS.monThuEnd,
      fridayStart: typeof parsed.fridayStart === 'string' ? parsed.fridayStart : INITIAL_CAMPUS_TIMINGS.fridayStart,
      fridayEnd: typeof parsed.fridayEnd === 'string' ? parsed.fridayEnd : INITIAL_CAMPUS_TIMINGS.fridayEnd,
      assemblyMinutes:
        typeof parsed.assemblyMinutes === 'number' && !Number.isNaN(parsed.assemblyMinutes)
          ? parsed.assemblyMinutes
          : INITIAL_CAMPUS_TIMINGS.assemblyMinutes,
      gateOpensBeforeMin:
        typeof parsed.gateOpensBeforeMin === 'number' && !Number.isNaN(parsed.gateOpensBeforeMin)
          ? parsed.gateOpensBeforeMin
          : INITIAL_CAMPUS_TIMINGS.gateOpensBeforeMin,
    };
  } catch {
    return INITIAL_CAMPUS_TIMINGS;
  }
}

function loadPreferences(): PortalPreferencesConfig {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<PortalPreferencesConfig>;
    return {
      autoNotifyParentsOnFeeIssue:
        typeof parsed.autoNotifyParentsOnFeeIssue === 'boolean'
          ? parsed.autoNotifyParentsOnFeeIssue
          : DEFAULT_PREFERENCES.autoNotifyParentsOnFeeIssue,
      smsAlertOnStudentAbsence:
        typeof parsed.smsAlertOnStudentAbsence === 'boolean'
          ? parsed.smsAlertOnStudentAbsence
          : DEFAULT_PREFERENCES.smsAlertOnStudentAbsence,
      enableCampusAiRagDrawer:
        typeof parsed.enableCampusAiRagDrawer === 'boolean'
          ? parsed.enableCampusAiRagDrawer
          : DEFAULT_PREFERENCES.enableCampusAiRagDrawer,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function formatTime12h(time24: string): string {
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  const hourNum = Number.parseInt(parts[0], 10);
  const minNum = Number.parseInt(parts[1], 10);
  if (Number.isNaN(hourNum) || Number.isNaN(minNum)) return time24;
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const hour12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
  return `${hour12}:${String(minNum).padStart(2, '0')} ${period}`;
}

function subtractMinutesFromTime(time24: string, minusMinutes: number): string {
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  const hourNum = Number.parseInt(parts[0], 10);
  const minNum = Number.parseInt(parts[1], 10);
  if (Number.isNaN(hourNum) || Number.isNaN(minNum)) return time24;
  let total = hourNum * 60 + minNum - minusMinutes;
  if (total < 0) total += 24 * 60;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return formatTime12h(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
}

export function AdminSettingsPage() {
  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState<CampusProfileConfig>(loadCampusProfile);
  const [timings, setTimings] = useState<CampusTimingsConfig>(loadCampusTimings);
  const [preferences, setPreferences] = useState<PortalPreferencesConfig>(loadPreferences);

  const [resetConfirmation, setResetConfirmation] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      showToast('Campus profile and contact details saved.', 'success');
    } catch {
      showToast('Unable to access browser storage right now.', 'info');
    }
  };

  const handleSeasonSwitch = (season: 'Winter' | 'Summer') => {
    const preset = SEASON_PRESETS[season];
    setTimings((prev) => ({
      ...prev,
      activeSeason: season,
      ...preset,
    }));
  };

  const handleSaveTimings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(TIMINGS_STORAGE_KEY, JSON.stringify(timings));
      showToast(`${timings.activeSeason} school timings saved and synced.`, 'success');
    } catch {
      showToast('Unable to persist timings in browser storage.', 'info');
    }
  };

  const handleTogglePreference = (key: keyof PortalPreferencesConfig, label: string) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore restricted storage
      }
      showToast(`${label} ${updated[key] ? 'enabled' : 'disabled'}.`, 'info');
      return updated;
    });
  };

  const handleResetDemoData = () => {
    let clearedCount = 0;
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('educators_admin_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => {
        window.localStorage.removeItem(key);
      });
      clearedCount = keysToRemove.length;
    } catch {
      // Ignore restricted storage errors
    }

    setProfile(DEFAULT_CAMPUS_PROFILE);
    setTimings(INITIAL_CAMPUS_TIMINGS);
    setPreferences(DEFAULT_PREFERENCES);

    const confirmationText =
      clearedCount > 0
        ? `Reset complete: cleared ${clearedCount} local admin storage ${clearedCount === 1 ? 'record' : 'records'} and restored official Al Ghafoor defaults.`
        : 'All campus settings are already at official Al Ghafoor default values.';
    setResetConfirmation(confirmationText);
    showToast('Local admin demo data reset to official defaults.', 'success');
  };

  const formattedTimingsPreview = useMemo(() => {
    const gateOpensAt = subtractMinutesFromTime(timings.monThuStart, timings.gateOpensBeforeMin);
    return {
      monThu: `${formatTime12h(timings.monThuStart)} – ${formatTime12h(timings.monThuEnd)}`,
      friday: `${formatTime12h(timings.fridayStart)} – ${formatTime12h(timings.fridayEnd)}`,
      gateOpensAt,
    };
  }, [timings]);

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
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0066b3]/25 bg-[#0066b3]/10 px-3 py-1 text-xs font-semibold text-[#0066b3] dark:text-sky-300">
            <Settings className="h-3.5 w-3.5" />
            Single-Campus Administration
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Campus Settings &amp; Preferences
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The Educators — Al Ghafoor Campus, Faisalabad · Manage campus identity, school timings, theme, and local data.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 sm:self-center">
          <Building2 className="h-4 w-4 text-[#00a98d]" />
          <span>{profile.campusCode}</span>
        </div>
      </div>

      {/* Section 1: Campus Profile & Contact Details */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-sky-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Campus Profile &amp; Contact Details
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official identity displayed across challans, notices, and parent portals
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#00a98d]/25 bg-[#00a98d]/10 px-2.5 py-1 text-[11px] font-semibold text-[#008c75] dark:text-[#2dd4bf]">
            Approved Beaconhouse Network Campus
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="campus-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                Campus Name
              </label>
              <input
                id="campus-name"
                type="text"
                value={profile.campusName}
                onChange={(e) => setProfile((prev) => ({ ...prev, campusName: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="campus-code"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Hash className="h-3.5 w-3.5 text-slate-400" />
                Campus Code
              </label>
              <input
                id="campus-code"
                type="text"
                value={profile.campusCode}
                onChange={(e) => setProfile((prev) => ({ ...prev, campusCode: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="campus-address"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                Street Address
              </label>
              <input
                id="campus-address"
                type="text"
                value={profile.address}
                onChange={(e) => setProfile((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="campus-phone"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Contact Phone
              </label>
              <input
                id="campus-phone"
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="campus-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                Official Email
              </label>
              <input
                id="campus-email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="campus-session"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Academic Session
              </label>
              <input
                id="campus-session"
                type="text"
                value={profile.session}
                onChange={(e) => setProfile((prev) => ({ ...prev, session: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0066b3] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#005596] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#0066b3]/40"
            >
              <Save className="h-4 w-4" />
              Save Campus Profile
            </button>
          </div>
        </form>
      </motion.section>

      {/* Section 2: School Timings Configuration */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.04 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00a98d]/12 text-[#00a98d]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                School Timings Configuration
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure active seasonal hours, morning assembly duration, and gate opening lead time
              </p>
            </div>
          </div>

          {/* Winter / Summer Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1 dark:border-slate-700/80 dark:bg-slate-900/70">
            <button
              type="button"
              onClick={() => handleSeasonSwitch('Winter')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                timings.activeSeason === 'Winter'
                  ? 'bg-[#0066b3] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              Winter Schedule
            </button>
            <button
              type="button"
              onClick={() => handleSeasonSwitch('Summer')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                timings.activeSeason === 'Summer'
                  ? 'bg-[#fec907] text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Summer Schedule
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveTimings} className="space-y-5">
          {/* Time Inputs Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="mon-thu-start"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Mon–Thu Start
              </label>
              <input
                id="mon-thu-start"
                type="time"
                value={timings.monThuStart}
                onChange={(e) => setTimings((prev) => ({ ...prev, monThuStart: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="mon-thu-end"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Mon–Thu End
              </label>
              <input
                id="mon-thu-end"
                type="time"
                value={timings.monThuEnd}
                onChange={(e) => setTimings((prev) => ({ ...prev, monThuEnd: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="friday-start"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Friday Start
              </label>
              <input
                id="friday-start"
                type="time"
                value={timings.fridayStart}
                onChange={(e) => setTimings((prev) => ({ ...prev, fridayStart: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="friday-end"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Friday End
              </label>
              <input
                id="friday-end"
                type="time"
                value={timings.fridayEnd}
                onChange={(e) => setTimings((prev) => ({ ...prev, fridayEnd: e.target.value }))}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>
          </div>

          {/* Assembly & Gate Lead Controls */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assembly-minutes"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Assembly Duration (minutes)
              </label>
              <input
                id="assembly-minutes"
                type="number"
                min={5}
                max={45}
                value={timings.assemblyMinutes}
                onChange={(e) =>
                  setTimings((prev) => ({
                    ...prev,
                    assemblyMinutes: Math.max(0, Number.parseInt(e.target.value || '0', 10)),
                  }))
                }
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>

            <div>
              <label
                htmlFor="gate-opens-before"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Gate Opens Before Assembly (minutes)
              </label>
              <input
                id="gate-opens-before"
                type="number"
                min={5}
                max={60}
                value={timings.gateOpensBeforeMin}
                onChange={(e) =>
                  setTimings((prev) => ({
                    ...prev,
                    gateOpensBeforeMin: Math.max(0, Number.parseInt(e.target.value || '0', 10)),
                  }))
                }
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:bg-[#0b1528]"
              />
            </div>
          </div>

          {/* Live Formatted Preview */}
          <div className="rounded-xl border border-[#00a98d]/25 bg-[#00a98d]/[0.06] p-4 dark:border-[#00a98d]/30 dark:bg-[#00a98d]/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#008c75] dark:text-[#2dd4bf]">
                <Sparkles className="h-3.5 w-3.5" />
                Live Formatted Schedule Preview · {timings.activeSeason} Timings
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Gates open at <strong className="text-slate-900 dark:text-white">{formattedTimingsPreview.gateOpensAt}</strong>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200/70 bg-white/90 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]/90">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Monday – Thursday</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {formattedTimingsPreview.monThu}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-white/90 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]/90">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Friday</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {formattedTimingsPreview.friday}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-white/90 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0b1528]/90">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Assembly &amp; Entry</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {timings.assemblyMinutes} min · Gate -{timings.gateOpensBeforeMin} min
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00a98d] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#00927a] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#00a98d]/40"
            >
              <Save className="h-4 w-4" />
              Save Timings
            </button>
          </div>
        </form>
      </motion.section>

      {/* Section 3: Appearance & Portal Preferences */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.08 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fec907]/20 text-amber-700 dark:bg-[#fec907]/15 dark:text-[#fec907]">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Appearance &amp; Portal Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch interface theme and configure automated parent notifications &amp; AI tools
            </p>
          </div>
        </div>

        {/* Light / Dark Visual Selector Cards */}
        <div className="mb-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Interface Theme
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Light Mode Card */}
            <button
              type="button"
              onClick={() => {
                setTheme('light');
                showToast('Switched portal appearance to Light Mode.', 'info');
              }}
              className={`group flex flex-col rounded-2xl border p-4 text-left transition ${
                theme === 'light'
                  ? 'border-[#00a98d] bg-[#00a98d]/[0.05] ring-2 ring-[#00a98d]/25'
                  : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
              }`}
            >
              {/* Mini Preview */}
              <div className="mb-3 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00a98d]" />
                    <span className="h-2 w-16 rounded-full bg-slate-300" />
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
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Light Mode</span>
                </div>
                {theme === 'light' && (
                  <span className="rounded-full bg-[#00a98d] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Crisp daylight surface designed for bright administrative offices.
              </p>
            </button>

            {/* Dark Mode Card */}
            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                showToast('Switched portal appearance to Dark Mode.', 'info');
              }}
              className={`group flex flex-col rounded-2xl border p-4 text-left transition ${
                theme === 'dark'
                  ? 'border-[#00a98d] bg-[#00a98d]/10 ring-2 ring-[#00a98d]/25'
                  : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
              }`}
            >
              {/* Mini Preview */}
              <div className="mb-3 w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1b] p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00a98d]" />
                    <span className="h-2 w-16 rounded-full bg-slate-700" />
                  </div>
                  <span className="h-2 w-8 rounded-full bg-[#fec907]/80" />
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
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Dark Mode</span>
                </div>
                {theme === 'dark' && (
                  <span className="rounded-full bg-[#00a98d] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Low-glare deep navy workspace for extended evening review.
              </p>
            </button>
          </div>
        </div>

        {/* Toggle Switches */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Automation &amp; Assistant Controls
          </p>

          {[
            {
              key: 'autoNotifyParentsOnFeeIssue' as const,
              label: 'Auto-notify parents on fee issue',
              description:
                'Automatically send guardian portal notifications whenever a monthly fee voucher is issued.',
            },
            {
              key: 'smsAlertOnStudentAbsence' as const,
              label: 'SMS alert on student absence',
              description:
                'Dispatch an automated attendance SMS to registered guardians if a student is marked absent after 08:45 AM.',
            },
            {
              key: 'enableCampusAiRagDrawer' as const,
              label: 'Enable Campus AI RAG drawer',
              description:
                'Allow quick access to the grounded Al Ghafoor Campus knowledge assistant across admin views.',
            },
          ].map((item) => {
            const enabled = preferences[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.label}
                  onClick={() => handleTogglePreference(item.key, item.label)}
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

      {/* Section 4: Data & Demo Controls */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.12 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0b1528] sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Data &amp; Demo Controls
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Clear all locally saved <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">educators_admin_*</code> data (announcements, campus profile, timings, vouchers, and edits) to restore the official Al Ghafoor Campus baseline.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDemoData}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-[0.99] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
          >
            <RotateCcw className="h-4 w-4" />
            Reset All Local Demo Data
          </button>
        </div>

        <AnimatePresence>
          {resetConfirmation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00a98d]/30 bg-[#00a98d]/10 px-4 py-3 text-xs font-medium text-[#007a66] dark:text-[#2dd4bf]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{resetConfirmation}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setResetConfirmation(null)}
                  aria-label="Close confirmation"
                  className="rounded p-1 hover:bg-[#00a98d]/15"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
}

export default AdminSettingsPage;
