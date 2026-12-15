import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Clock,
  Moon,
  RotateCcw,
  Save,
  Snowflake,
  Sun,
  X,
} from 'lucide-react';
import {
  INITIAL_CAMPUS_TIMINGS,
  SINGLE_CAMPUS_META,
  type CampusTimingsConfig,
} from '../../../data/adminDirectoryData';
import { COLOR_MODES, useTheme } from '../../../context/ThemeContext';

type SettingsTab = 'profile' | 'grading' | 'roles';

interface InstitutionProfileConfig {
  campusName: string;
  address: string;
  phone: string;
  email: string;
  session: string;
}

interface GradingThresholdsConfig {
  aPlusMin: number;
  aMin: number;
  bMin: number;
  passMin: number;
}

interface RolesPermissionsConfig {
  allowTeachersPublishDirectly: boolean;
  automatedFeeReminders: boolean;
}

const PROFILE_STORAGE_KEY = 'educators_admin_campus_profile_v1';
const TIMINGS_STORAGE_KEY = 'educators_admin_timings_v1';
const GRADING_STORAGE_KEY = 'educators_admin_grading_rules_v1';
const ROLES_STORAGE_KEY = 'educators_admin_roles_permissions_v1';

const DEFAULT_INSTITUTION_PROFILE: InstitutionProfileConfig = {
  campusName: 'The Educators — Al Ghafoor Campus',
  address: SINGLE_CAMPUS_META.address,
  phone: SINGLE_CAMPUS_META.phone,
  email: SINGLE_CAMPUS_META.email,
  session: SINGLE_CAMPUS_META.session,
};

const DEFAULT_GRADING_THRESHOLDS: GradingThresholdsConfig = {
  aPlusMin: 90,
  aMin: 80,
  bMin: 70,
  passMin: 50,
};

const DEFAULT_ROLES_PERMISSIONS: RolesPermissionsConfig = {
  allowTeachersPublishDirectly: false,
  automatedFeeReminders: true,
};

const SEASON_PRESETS: Record<
  'Winter' | 'Summer',
  Pick<CampusTimingsConfig, 'monThuStart' | 'monThuEnd' | 'fridayStart' | 'fridayEnd'>
> = {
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

const SETTINGS_TABS: { id: SettingsTab; label: string }[] = [
  { id: 'profile', label: 'Institution Profile' },
  { id: 'grading', label: 'Academic & Grading' },
  { id: 'roles', label: 'Roles & Permissions' },
];

function loadInstitutionProfile(): InstitutionProfileConfig {
  if (typeof window === 'undefined') return DEFAULT_INSTITUTION_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_INSTITUTION_PROFILE;
    const parsed = JSON.parse(raw) as Partial<InstitutionProfileConfig>;
    return {
      campusName:
        typeof parsed.campusName === 'string' && parsed.campusName.trim()
          ? parsed.campusName
          : DEFAULT_INSTITUTION_PROFILE.campusName,
      address:
        typeof parsed.address === 'string' && parsed.address.trim()
          ? parsed.address
          : DEFAULT_INSTITUTION_PROFILE.address,
      phone:
        typeof parsed.phone === 'string' && parsed.phone.trim()
          ? parsed.phone
          : DEFAULT_INSTITUTION_PROFILE.phone,
      email:
        typeof parsed.email === 'string' && parsed.email.trim()
          ? parsed.email
          : DEFAULT_INSTITUTION_PROFILE.email,
      session:
        typeof parsed.session === 'string' && parsed.session.trim()
          ? parsed.session
          : DEFAULT_INSTITUTION_PROFILE.session,
    };
  } catch {
    return DEFAULT_INSTITUTION_PROFILE;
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
      monThuStart:
        typeof parsed.monThuStart === 'string'
          ? parsed.monThuStart
          : INITIAL_CAMPUS_TIMINGS.monThuStart,
      monThuEnd:
        typeof parsed.monThuEnd === 'string'
          ? parsed.monThuEnd
          : INITIAL_CAMPUS_TIMINGS.monThuEnd,
      fridayStart:
        typeof parsed.fridayStart === 'string'
          ? parsed.fridayStart
          : INITIAL_CAMPUS_TIMINGS.fridayStart,
      fridayEnd:
        typeof parsed.fridayEnd === 'string'
          ? parsed.fridayEnd
          : INITIAL_CAMPUS_TIMINGS.fridayEnd,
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

function loadGradingThresholds(): GradingThresholdsConfig {
  if (typeof window === 'undefined') return DEFAULT_GRADING_THRESHOLDS;
  try {
    const raw = window.localStorage.getItem(GRADING_STORAGE_KEY);
    if (!raw) return DEFAULT_GRADING_THRESHOLDS;
    const parsed = JSON.parse(raw) as Partial<GradingThresholdsConfig>;
    return {
      aPlusMin:
        typeof parsed.aPlusMin === 'number' && !Number.isNaN(parsed.aPlusMin)
          ? parsed.aPlusMin
          : DEFAULT_GRADING_THRESHOLDS.aPlusMin,
      aMin:
        typeof parsed.aMin === 'number' && !Number.isNaN(parsed.aMin)
          ? parsed.aMin
          : DEFAULT_GRADING_THRESHOLDS.aMin,
      bMin:
        typeof parsed.bMin === 'number' && !Number.isNaN(parsed.bMin)
          ? parsed.bMin
          : DEFAULT_GRADING_THRESHOLDS.bMin,
      passMin:
        typeof parsed.passMin === 'number' && !Number.isNaN(parsed.passMin)
          ? parsed.passMin
          : DEFAULT_GRADING_THRESHOLDS.passMin,
    };
  } catch {
    return DEFAULT_GRADING_THRESHOLDS;
  }
}

function loadRolesPermissions(): RolesPermissionsConfig {
  if (typeof window === 'undefined') return DEFAULT_ROLES_PERMISSIONS;
  try {
    const raw = window.localStorage.getItem(ROLES_STORAGE_KEY);
    if (!raw) return DEFAULT_ROLES_PERMISSIONS;
    const parsed = JSON.parse(raw) as Partial<RolesPermissionsConfig>;
    return {
      allowTeachersPublishDirectly:
        typeof parsed.allowTeachersPublishDirectly === 'boolean'
          ? parsed.allowTeachersPublishDirectly
          : DEFAULT_ROLES_PERMISSIONS.allowTeachersPublishDirectly,
      automatedFeeReminders:
        typeof parsed.automatedFeeReminders === 'boolean'
          ? parsed.automatedFeeReminders
          : DEFAULT_ROLES_PERMISSIONS.automatedFeeReminders,
    };
  } catch {
    return DEFAULT_ROLES_PERMISSIONS;
  }
}

export function AdminSettingsPage() {
  const { theme, setTheme, colorMode, setColorMode } = useTheme();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [profile, setProfile] = useState<InstitutionProfileConfig>(loadInstitutionProfile);
  const [timings, setTimings] = useState<CampusTimingsConfig>(loadCampusTimings);
  const [grading, setGrading] = useState<GradingThresholdsConfig>(loadGradingThresholds);
  const [draftGrading, setDraftGrading] = useState<GradingThresholdsConfig>(loadGradingThresholds);
  const [isEditingGrading, setIsEditingGrading] = useState(false);
  const [roles, setRoles] = useState<RolesPermissionsConfig>(loadRolesPermissions);

  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
  };

  const handleSeasonSwitch = (season: 'Winter' | 'Summer') => {
    const preset = SEASON_PRESETS[season];
    setTimings((prev) => ({
      ...prev,
      activeSeason: season,
      ...preset,
    }));
  };

  const handleSaveInstitutionProfile = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      window.localStorage.setItem(TIMINGS_STORAGE_KEY, JSON.stringify(timings));
      showToast('Institution profile and school timings saved.', 'success');
    } catch {
      showToast('Unable to access browser storage right now.', 'info');
    }
  };

  const handleOpenGradingEditor = () => {
    setDraftGrading(grading);
    setIsEditingGrading(true);
  };

  const handleSaveGradingRules = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedAPlus = Math.min(99, Math.max(70, draftGrading.aPlusMin));
    const clampedA = Math.min(clampedAPlus - 1, Math.max(60, draftGrading.aMin));
    const clampedB = Math.min(clampedA - 1, Math.max(50, draftGrading.bMin));
    const clampedPass = Math.min(clampedB - 1, Math.max(30, draftGrading.passMin));

    const normalized: GradingThresholdsConfig = {
      aPlusMin: clampedAPlus,
      aMin: clampedA,
      bMin: clampedB,
      passMin: clampedPass,
    };

    setGrading(normalized);
    setDraftGrading(normalized);
    setIsEditingGrading(false);
    try {
      window.localStorage.setItem(GRADING_STORAGE_KEY, JSON.stringify(normalized));
      showToast('Standard grading thresholds updated across Examination modules.', 'success');
    } catch {
      showToast('Grading thresholds updated for this session.', 'info');
    }
  };

  const handleToggleRoleSetting = (
    key: keyof RolesPermissionsConfig,
    label: string
  ) => {
    setRoles((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore restricted storage
      }
      showToast(`${label} ${updated[key] ? 'enabled' : 'disabled'}.`, 'info');
      return updated;
    });
  };

  const handleResetDemoData = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('educators_admin_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore restricted storage
    }

    setProfile(DEFAULT_INSTITUTION_PROFILE);
    setTimings(INITIAL_CAMPUS_TIMINGS);
    setGrading(DEFAULT_GRADING_THRESHOLDS);
    setDraftGrading(DEFAULT_GRADING_THRESHOLDS);
    setIsEditingGrading(false);
    setRoles(DEFAULT_ROLES_PERMISSIONS);
    showToast('Local demo data reset to official Al Ghafoor defaults.', 'success');
  };

  const inputClassName =
    'w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4857a8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4857a8]/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-white dark:focus:border-[#818cf8] dark:focus:bg-[#0b1528] dark:focus:ring-[#818cf8]/20';

  return (
    <div className="space-y-6 pb-10">
      {/* Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed right-5 top-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-lg dark:border-slate-700 dark:bg-[#0b1528]"
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                toast.tone === 'success'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[#4857a8]/15 text-[#4857a8] dark:text-[#818cf8]'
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

      {/* Clean Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Portal &amp; Institution Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure academic sessions, grading scales, fee rules, and access roles.
        </p>
      </div>

      {/* Single Clean Tabbed Settings Card */}
      <div className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1528]">
        {/* Underlined Tab Navigation */}
        <div
          role="tablist"
          aria-label="Portal and Institution Settings Tabs"
          className="flex items-center gap-6 overflow-x-auto border-b border-slate-200/80 px-6 pt-5 dark:border-slate-800"
        >
          {SETTINGS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 pb-3.5 text-sm transition-colors focus:outline-none ${
                  isActive
                    ? 'font-semibold text-[#4857a8] dark:text-[#818cf8]'
                    : 'font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="admin-settings-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#4857a8] dark:bg-[#818cf8]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* TAB 1: Institution Profile */}
            {activeTab === 'profile' && (
              <motion.form
                key="tab-profile"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                onSubmit={handleSaveInstitutionProfile}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="institution-campus-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Campus Name
                    </label>
                    <input
                      id="institution-campus-name"
                      type="text"
                      value={profile.campusName}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, campusName: e.target.value }))
                      }
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="institution-session"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Academic Session
                    </label>
                    <input
                      id="institution-session"
                      type="text"
                      value={profile.session}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, session: e.target.value }))
                      }
                      className={inputClassName}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="institution-address"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Address
                    </label>
                    <input
                      id="institution-address"
                      type="text"
                      value={profile.address}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, address: e.target.value }))
                      }
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="institution-phone"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Phone
                    </label>
                    <input
                      id="institution-phone"
                      type="text"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="institution-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Official Email
                    </label>
                    <input
                      id="institution-email"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className={inputClassName}
                    />
                  </div>
                </div>

                {/* Clean School Timings Row */}
                <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800">
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#4857a8] dark:text-[#818cf8]" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        School Timings
                      </h2>
                    </div>

                    <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/80 p-0.5 dark:border-slate-700/80 dark:bg-slate-900/70">
                      <button
                        type="button"
                        onClick={() => handleSeasonSwitch('Winter')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          timings.activeSeason === 'Winter'
                            ? 'bg-[#4857a8] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Snowflake className="h-3.5 w-3.5" />
                        Winter
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSwitch('Summer')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          timings.activeSeason === 'Summer'
                            ? 'bg-[#4857a8] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" />
                        Summer
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor="timings-mon-thu-start"
                        className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Mon–Thu Start
                      </label>
                      <input
                        id="timings-mon-thu-start"
                        type="time"
                        value={timings.monThuStart}
                        onChange={(e) =>
                          setTimings((prev) => ({ ...prev, monThuStart: e.target.value }))
                        }
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="timings-mon-thu-end"
                        className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Mon–Thu End
                      </label>
                      <input
                        id="timings-mon-thu-end"
                        type="time"
                        value={timings.monThuEnd}
                        onChange={(e) =>
                          setTimings((prev) => ({ ...prev, monThuEnd: e.target.value }))
                        }
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="timings-friday-start"
                        className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Friday Start
                      </label>
                      <input
                        id="timings-friday-start"
                        type="time"
                        value={timings.fridayStart}
                        onChange={(e) =>
                          setTimings((prev) => ({ ...prev, fridayStart: e.target.value }))
                        }
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="timings-friday-end"
                        className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Friday End
                      </label>
                      <input
                        id="timings-friday-end"
                        type="time"
                        value={timings.fridayEnd}
                        onChange={(e) =>
                          setTimings((prev) => ({ ...prev, fridayEnd: e.target.value }))
                        }
                        className={inputClassName}
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Save CTA */}
                <div className="pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3c4992] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/35"
                  >
                    <Save className="h-4 w-4" />
                    Save Institution Profile
                  </button>
                </div>
              </motion.form>
            )}

            {/* TAB 2: Academic & Grading */}
            {activeTab === 'grading' && (
              <motion.div
                key="tab-grading"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-5"
              >
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Standard Grading Thresholds applied across all Examination modules:
                </p>

                {/* 4 Crisp Pastel Threshold Pills */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={handleOpenGradingEditor}
                    className="rounded-xl border border-emerald-200/70 bg-emerald-50/90 px-4 py-3 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/15"
                  >
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      A+ Grade:
                    </span>{' '}
                    <span className="font-medium text-emerald-800 dark:text-emerald-200">
                      {grading.aPlusMin}% – 100%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenGradingEditor}
                    className="rounded-xl border border-indigo-200/70 bg-indigo-50/80 px-4 py-3 text-left text-xs transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/15"
                  >
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                      A Grade:
                    </span>{' '}
                    <span className="font-medium text-indigo-900 dark:text-indigo-200">
                      {grading.aMin}% – {grading.aPlusMin - 1}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenGradingEditor}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/90 px-4 py-3 text-left text-xs transition hover:border-amber-300 hover:bg-amber-50 dark:border-amber-500/25 dark:bg-amber-500/10 dark:hover:bg-amber-500/15"
                  >
                    <span className="font-semibold text-amber-800 dark:text-amber-300">
                      B Grade:
                    </span>{' '}
                    <span className="font-medium text-amber-900 dark:text-amber-200">
                      {grading.bMin}% – {grading.aMin - 1}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenGradingEditor}
                    className="rounded-xl border border-slate-200/80 bg-slate-100/80 px-4 py-3 text-left text-xs transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:hover:bg-slate-800"
                  >
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Pass Min:
                    </span>{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-300">
                      {grading.passMin}%
                    </span>
                  </button>
                </div>

                {/* Inline Threshold Editor when clicked */}
                <AnimatePresence initial={false}>
                  {isEditingGrading ? (
                    <motion.form
                      key="grading-editor"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      onSubmit={handleSaveGradingRules}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Edit Minimum Percentage Thresholds
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsEditingGrading(false)}
                            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div>
                            <label
                              htmlFor="grade-a-plus-min"
                              className="mb-1 block text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                              A+ Min (%)
                            </label>
                            <input
                              id="grade-a-plus-min"
                              type="number"
                              min={70}
                              max={99}
                              value={draftGrading.aPlusMin}
                              onChange={(e) =>
                                setDraftGrading((prev) => ({
                                  ...prev,
                                  aPlusMin: Number.parseInt(e.target.value || '0', 10),
                                }))
                              }
                              className={inputClassName}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="grade-a-min"
                              className="mb-1 block text-[11px] font-semibold text-indigo-700 dark:text-indigo-300"
                            >
                              A Min (%)
                            </label>
                            <input
                              id="grade-a-min"
                              type="number"
                              min={60}
                              max={95}
                              value={draftGrading.aMin}
                              onChange={(e) =>
                                setDraftGrading((prev) => ({
                                  ...prev,
                                  aMin: Number.parseInt(e.target.value || '0', 10),
                                }))
                              }
                              className={inputClassName}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="grade-b-min"
                              className="mb-1 block text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                            >
                              B Min (%)
                            </label>
                            <input
                              id="grade-b-min"
                              type="number"
                              min={50}
                              max={90}
                              value={draftGrading.bMin}
                              onChange={(e) =>
                                setDraftGrading((prev) => ({
                                  ...prev,
                                  bMin: Number.parseInt(e.target.value || '0', 10),
                                }))
                              }
                              className={inputClassName}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="grade-pass-min"
                              className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                            >
                              Pass Min (%)
                            </label>
                            <input
                              id="grade-pass-min"
                              type="number"
                              min={30}
                              max={75}
                              value={draftGrading.passMin}
                              onChange={(e) =>
                                setDraftGrading((prev) => ({
                                  ...prev,
                                  passMin: Number.parseInt(e.target.value || '0', 10),
                                }))
                              }
                              className={inputClassName}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2.5">
                          <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3c4992] active:scale-[0.99]"
                          >
                            <Save className="h-3.5 w-3.5" />
                            Save Grading Rules
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingGrading(false)}
                            className="rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  ) : (
                    <div key="grading-action">
                      <button
                        type="button"
                        onClick={handleOpenGradingEditor}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#4857a8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3c4992] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#4857a8]/35"
                      >
                        Update Grading Rules
                      </button>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* TAB 3: Roles & Permissions */}
            {activeTab === 'roles' && (
              <motion.div
                key="tab-roles"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-3.5"
              >
                {/* Row 1: Allow Teachers to Publish Results Directly */}
                <div
                  onClick={() =>
                    handleToggleRoleSetting(
                      'allowTeachersPublishDirectly',
                      'Direct teacher result publishing'
                    )
                  }
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3.5 transition hover:border-slate-300/90 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Allow Teachers to Publish Results Directly
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      When disabled, Admin approval is required before students see marks.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={roles.allowTeachersPublishDirectly}
                    aria-label="Allow Teachers to Publish Results Directly"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleRoleSetting(
                        'allowTeachersPublishDirectly',
                        'Direct teacher result publishing'
                      );
                    }}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition ${
                      roles.allowTeachersPublishDirectly
                        ? 'border-[#4857a8] bg-[#4857a8] text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-slate-400 dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </button>
                </div>

                {/* Row 2: Automated SMS/Email Fee Reminders */}
                <div
                  onClick={() =>
                    handleToggleRoleSetting(
                      'automatedFeeReminders',
                      'Automated SMS/Email fee reminders'
                    )
                  }
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3.5 transition hover:border-slate-300/90 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Automated SMS/Email Fee Reminders
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Send reminders 5 days prior to invoice due dates.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={roles.automatedFeeReminders}
                    aria-label="Automated SMS/Email Fee Reminders"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleRoleSetting(
                        'automatedFeeReminders',
                        'Automated SMS/Email fee reminders'
                      );
                    }}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition ${
                      roles.automatedFeeReminders
                        ? 'border-[#4857a8] bg-[#4857a8] text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-slate-400 dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </button>
                </div>

                {/* Row 3: Portal Appearance (Light / Dark Mode + Logo Color Modes) */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Portal Appearance (Light / Dark Mode)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Switch interface brightness and official Educators crest color palette.
                      </p>
                    </div>

                    <div className="inline-flex rounded-xl border border-slate-200/80 bg-white p-0.5 dark:border-slate-700/80 dark:bg-[#0b1528]">
                      <button
                        type="button"
                        onClick={() => {
                          setTheme('light');
                          showToast('Switched portal appearance to Light Mode.', 'info');
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          theme === 'light'
                            ? 'bg-[#4857a8] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" />
                        Light
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTheme('dark');
                          showToast('Switched portal appearance to Dark Mode.', 'info');
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          theme === 'dark'
                            ? 'bg-[#4857a8] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" />
                        Dark
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-3 sm:grid-cols-4 dark:border-slate-800">
                    {COLOR_MODES.map((option) => {
                      const active = colorMode === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setColorMode(option.id);
                            showToast(`Applied ${option.label} crest color mode.`, 'info');
                          }}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                            active
                              ? 'border-slate-900/30 bg-white shadow-xs dark:border-white/30 dark:bg-[#0b1528]'
                              : 'border-slate-200/80 bg-white/60 hover:bg-white dark:border-slate-800 dark:bg-[#0b1528]/50 dark:hover:bg-[#0b1528]'
                          }`}
                        >
                          <span
                            className="h-5 w-5 shrink-0 rounded-full shadow-xs ring-2 ring-white dark:ring-slate-900"
                            style={{
                              background: `linear-gradient(135deg, ${option.primary}, ${option.secondary})`,
                            }}
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-slate-900 dark:text-white">
                              {option.label}
                            </span>
                            <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">
                              {option.crestPart}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subtle Bottom Reset Local Demo Data Action */}
                <div className="flex items-center justify-between border-t border-slate-200/70 pt-4 dark:border-slate-800">
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Restore campus profile, timings, grading rules, and permissions to defaults.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetDemoData}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Local Demo Data
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default AdminSettingsPage;
