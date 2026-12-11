import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  Megaphone,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { CAMPUS_INFO, CAMPUS_NOTICES, ROLE_PROFILES } from '../../../data/campusData';
import type { PortalTab } from '../../../types/portal';

export interface AdminDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

type WingFilter = 'all' | '101c' | '130c';
type AdmissionStatus = 'pending' | 'approved' | 'waitlisted';
type AudienceTarget = 'All' | 'Parents' | 'Faculty';

interface WingMetrics {
  id: WingFilter;
  shortLabel: string;
  fullLabel: string;
  enrollment: number;
  enrollmentSub: string;
  attendancePct: string;
  attendanceSub: string;
  facultyRatio: string;
  facultySub: string;
  feeSummary: string;
  feeSub: string;
}

interface WingHealthCard {
  id: Exclude<WingFilter, 'all'>;
  name: string;
  addressNote: string;
  phone: string;
  grades: string;
  students: number;
  facultyOnDuty: string;
  attendancePct: number;
  feePct: number;
  accent: 'teal' | 'blue';
}

interface AdmissionApplicant {
  id: string;
  refNo: string;
  studentName: string;
  guardianName: string;
  grade: string;
  wing: Exclude<WingFilter, 'all'>;
  wingLabel: string;
  assessment: string;
  submittedAt: string;
  status: AdmissionStatus;
}

interface BroadcastCircular {
  id: string;
  audience: AudienceTarget;
  title: string;
  summary: string;
  timestamp: string;
  isNew?: boolean;
}

const WING_TABS: { id: WingFilter; label: string; compactLabel: string }[] = [
  { id: 'all', label: 'All Wings', compactLabel: 'All Wings' },
  { id: '101c', label: '101-C Pre-School & Girls', compactLabel: '101-C Girls' },
  { id: '130c', label: '130-C Boys Campus', compactLabel: '130-C Boys' },
];

const WING_METRICS: Record<WingFilter, WingMetrics> = {
  all: {
    id: 'all',
    shortLabel: 'All Wings',
    fullLabel: 'Combined Campus · 101-C & 130-C',
    enrollment: 1240,
    enrollmentSub: '+68 new admissions · 2 wings',
    attendancePct: '95.8%',
    attendanceSub: '1,188 present · 52 on leave',
    facultyRatio: '84 / 86',
    facultySub: '97.7% on duty · 2 approved leave',
    feeSummary: '91.2% · PKR 16.4M',
    feeSub: '1,131 challans cleared · Dec cycle',
  },
  '101c': {
    id: '101c',
    shortLabel: '101-C Girls',
    fullLabel: '101-C Pre-School & Girls Campus',
    enrollment: 685,
    enrollmentSub: '+39 new · Playgroup – Grade 10',
    attendancePct: '96.4%',
    attendanceSub: '660 present · 25 on leave',
    facultyRatio: '48 / 49',
    facultySub: '98.0% on duty · 1 medical leave',
    feeSummary: '92.6% · PKR 9.1M',
    feeSub: '634 challans cleared · Dec cycle',
  },
  '130c': {
    id: '130c',
    shortLabel: '130-C Boys',
    fullLabel: '130-C Boys Campus',
    enrollment: 555,
    enrollmentSub: '+29 new · Grade 1 – Grade 10',
    attendancePct: '95.1%',
    attendanceSub: '528 present · 27 on leave',
    facultyRatio: '36 / 37',
    facultySub: '97.3% on duty · 1 casual leave',
    feeSummary: '89.5% · PKR 7.3M',
    feeSub: '497 challans cleared · Dec cycle',
  },
};

const WING_HEALTH_CARDS: WingHealthCard[] = [
  {
    id: '101c',
    name: '101-C Pre-School & Girls Campus',
    addressNote: "People's Colony No. 1 · Montessori & Girls",
    phone: CAMPUS_INFO.phones[0],
    grades: 'Playgroup – Grade 10',
    students: 685,
    facultyOnDuty: '48 / 49',
    attendancePct: 96.4,
    feePct: 92.6,
    accent: 'teal',
  },
  {
    id: '130c',
    name: '130-C Boys Campus',
    addressNote: "People's Colony No. 1 · Primary & Matric Boys",
    phone: CAMPUS_INFO.phones[1],
    grades: 'Grade 1 – Grade 10',
    students: 555,
    facultyOnDuty: '36 / 37',
    attendancePct: 95.1,
    feePct: 89.5,
    accent: 'blue',
  },
];

const INITIAL_ADMISSIONS: AdmissionApplicant[] = [
  {
    id: 'adm-1',
    refNo: 'ADM-26-401',
    studentName: 'Hoorain Fatima',
    guardianName: 'Mr. Bilal Akram',
    grade: 'Playgroup',
    wing: '101c',
    wingLabel: '101-C Pre-School',
    assessment: 'Montessori Readiness Passed',
    submittedAt: 'Today · 09:15 AM',
    status: 'pending',
  },
  {
    id: 'adm-2',
    refNo: 'ADM-26-402',
    studentName: 'Zainab Ali',
    guardianName: 'Dr. Ali Hassan',
    grade: 'Grade 4',
    wing: '101c',
    wingLabel: '101-C Girls',
    assessment: 'Entry Test · 91%',
    submittedAt: 'Yesterday',
    status: 'pending',
  },
  {
    id: 'adm-3',
    refNo: 'ADM-26-403',
    studentName: 'Hamza Tariq',
    guardianName: 'Mr. Tariq Mehmood',
    grade: 'Grade 8',
    wing: '130c',
    wingLabel: '130-C Boys',
    assessment: 'Entry Test · 86%',
    submittedAt: '09 Dec 2026',
    status: 'pending',
  },
  {
    id: 'adm-4',
    refNo: 'ADM-26-404',
    studentName: 'Saadullah Khan',
    guardianName: 'Mr. Farooq Ahmed Khan',
    grade: 'Grade 9 (Science)',
    wing: '130c',
    wingLabel: '130-C Boys',
    assessment: 'BISE Diagnostic · 94%',
    submittedAt: '08 Dec 2026',
    status: 'approved',
  },
];

const INITIAL_CIRCULARS: BroadcastCircular[] = [
  {
    id: 'circ-1',
    audience: 'Parents',
    title: CAMPUS_NOTICES[0]?.title ?? 'Winter Term Parent-Teacher Meeting (PTM)',
    summary:
      'Parents across 101-C & 130-C wings are invited on 19 Dec (9:00 AM – 1:30 PM) for mid-term progress reviews.',
    timestamp: '2 hrs ago',
  },
  {
    id: 'circ-2',
    audience: 'Faculty',
    title: 'BISE Pre-Board Moderation & Paper Submission',
    summary:
      'Grade 9 & 10 subject coordinators to submit vetted question banks to the Examination Cell by Thursday 1:00 PM.',
    timestamp: 'Yesterday',
  },
];

const AUDIENCE_OPTIONS: AudienceTarget[] = ['All', 'Parents', 'Faculty'];

const CARD_BASE =
  'rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(14,44,98,0.04)] dark:shadow-none transition-colors';

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  const principal = ROLE_PROFILES.admin;

  const [selectedWing, setSelectedWing] = useState<WingFilter>('all');
  const [applicants, setApplicants] = useState<AdmissionApplicant[]>(INITIAL_ADMISSIONS);

  // Circular broadcaster state
  const [audience, setAudience] = useState<AudienceTarget>('All');
  const [circularTitle, setCircularTitle] = useState('');
  const [circularSummary, setCircularSummary] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [broadcastConfirmation, setBroadcastConfirmation] = useState(false);
  const [circulars, setCirculars] = useState<BroadcastCircular[]>(INITIAL_CIRCULARS);

  const activeMetrics = WING_METRICS[selectedWing];

  const visibleApplicants = useMemo(() => {
    if (selectedWing === 'all') return applicants;
    return applicants.filter((item) => item.wing === selectedWing);
  }, [applicants, selectedWing]);

  const admissionCounts = useMemo(() => {
    return visibleApplicants.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { pending: 0, approved: 0, waitlisted: 0 } as Record<AdmissionStatus, number>
    );
  }, [visibleApplicants]);

  const handleAdmissionDecision = (id: string, decision: 'approved' | 'waitlisted') => {
    setApplicants((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: AdmissionStatus = item.status === decision ? 'pending' : decision;
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleBroadcastSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = circularTitle.trim();
    const trimmedSummary = circularSummary.trim();

    if (trimmedTitle.length < 4) {
      setFormError('Please enter a circular title (at least 4 characters).');
      return;
    }

    if (trimmedSummary.length < 10) {
      setFormError('Please include a brief summary (at least 10 characters).');
      return;
    }

    const newCircular: BroadcastCircular = {
      id: `circ-${Date.now()}`,
      audience,
      title: trimmedTitle,
      summary: trimmedSummary,
      timestamp: 'Just now',
      isNew: true,
    };

    setCirculars((prev) => [newCircular, ...prev].slice(0, 5));
    setCircularTitle('');
    setCircularSummary('');
    setFormError(null);
    setBroadcastConfirmation(true);

    window.setTimeout(() => {
      setBroadcastConfirmation(false);
    }, 3200);
  };

  const kpiCards = [
    {
      id: 'enrollment',
      label: 'Total Enrollment',
      value: activeMetrics.enrollment.toLocaleString('en-US'),
      sub: activeMetrics.enrollmentSub,
      icon: Users,
      accentBg: 'bg-[#0066b3]/10 dark:bg-[#0066b3]/20',
      accentText: 'text-[#0066b3] dark:text-[#60b0f4]',
      barColor: 'bg-[#0066b3]',
    },
    {
      id: 'attendance',
      label: "Today's Attendance",
      value: activeMetrics.attendancePct,
      sub: activeMetrics.attendanceSub,
      icon: UserCheck,
      accentBg: 'bg-[#00a98d]/10 dark:bg-[#00a98d]/20',
      accentText: 'text-[#00a98d] dark:text-[#2dd4bf]',
      barColor: 'bg-[#00a98d]',
    },
    {
      id: 'faculty',
      label: 'Faculty On Duty',
      value: activeMetrics.facultyRatio,
      sub: activeMetrics.facultySub,
      icon: Briefcase,
      accentBg: 'bg-[#fec907]/15 dark:bg-[#fec907]/15',
      accentText: 'text-amber-700 dark:text-[#fec907]',
      barColor: 'bg-[#fec907]',
    },
    {
      id: 'fees',
      label: 'Dec Fee Collection',
      value: activeMetrics.feeSummary,
      sub: activeMetrics.feeSub,
      icon: Wallet,
      accentBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      accentText: 'text-emerald-700 dark:text-emerald-400',
      barColor: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Executive Header + Official Dual-Wing Toggle */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: MOTION_EASE }}
        className={`${CARD_BASE} p-5 sm:p-6`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0e2c62] to-[#0066b3] text-sm font-bold tracking-wide text-white shadow-sm keep-white">
              {principal.initials}
              <span
                className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#00a98d] dark:border-[#0b1528]"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a98d]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#008972] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Principal Command
                </span>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  {CAMPUS_INFO.academicSession}
                </span>
              </div>

              <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
                {principal.name}
                <span className="ml-2 font-normal text-slate-400 dark:text-slate-500">·</span>
                <span className="ml-2 text-base font-medium text-slate-600 sm:text-lg dark:text-slate-300">
                  Campus Principal
                </span>
              </h1>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                {CAMPUS_INFO.fullTitle} · <span className="font-medium text-slate-700 dark:text-slate-300">{activeMetrics.fullLabel}</span>
              </p>
            </div>
          </div>

          {/* Official Dual-Wing Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Filter campus metrics by wing"
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 lg:self-center dark:border-slate-800 dark:bg-slate-900/70"
          >
            {WING_TABS.map((tab) => {
              const isActive = selectedWing === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedWing(tab.id)}
                  className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                    isActive
                      ? 'text-white keep-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-wing-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-[#0066b3] shadow-sm dark:bg-[#00a98d]"
                    />
                  )}
                  <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                  <span className="relative z-10 sm:hidden">{tab.compactLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 2. 4 Crisp Executive KPI Cards */}
      <section aria-label="Executive key performance indicators">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={`${kpi.id}-${selectedWing}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.04, ease: MOTION_EASE }}
                className={`${CARD_BASE} relative overflow-hidden p-5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="mt-2 truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.accentBg} ${kpi.accentText}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>

                <div
                  className={`absolute bottom-0 left-0 h-0.5 w-full opacity-75 ${kpi.barColor}`}
                  aria-hidden="true"
                />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Main 12-Column Responsive Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3. Left Column (7 cols): Dual-Campus Health + Interactive Admissions Queue */}
        <div className="space-y-6 lg:col-span-7">
          {/* Dual-Campus Health Comparison */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: MOTION_EASE }}
            className={`${CARD_BASE} p-5 sm:p-6`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Dual-Campus Operational Health
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Live attendance &amp; December fee collection across both Faisalabad wings
                </p>
              </div>
              {selectedWing !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedWing('all')}
                  className="text-xs font-semibold text-[#0066b3] hover:underline dark:text-[#2dd4bf]"
                >
                  Show All Wings
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {WING_HEALTH_CARDS.map((wing) => {
                const isSelected = selectedWing === wing.id;
                const isDimmed = selectedWing !== 'all' && !isSelected;
                const accentBar =
                  wing.accent === 'teal'
                    ? 'bg-[#00a98d]'
                    : 'bg-[#0066b3]';
                const badgeStyle =
                  wing.accent === 'teal'
                    ? 'bg-[#00a98d]/10 text-[#008972] dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]'
                    : 'bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]';

                return (
                  <div
                    key={wing.id}
                    onClick={() => setSelectedWing(isSelected ? 'all' : wing.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWing(isSelected ? 'all' : wing.id);
                      }
                    }}
                    className={`cursor-pointer rounded-xl border p-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                      isSelected
                        ? 'border-[#00a98d] bg-[#00a98d]/[0.03] ring-1 ring-[#00a98d]/30 dark:border-[#00a98d] dark:bg-[#00a98d]/[0.06]'
                        : 'border-slate-200/80 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
                    } ${isDimmed ? 'opacity-60 hover:opacity-100' : 'opacity-100'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                          <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                            {wing.name}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {wing.grades}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
                        {wing.students} std
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px]">
                        <Phone className="h-3 w-3 text-[#00a98d]" />
                        {wing.phone}
                      </span>
                      <span>Faculty: <strong className="font-semibold text-slate-700 dark:text-slate-200">{wing.facultyOnDuty}</strong></span>
                    </div>

                    {/* Clean Horizontal Progress Bars */}
                    <div className="mt-4 space-y-3">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            Today&apos;s Attendance
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {wing.attendancePct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: wing.attendancePct / 100 }}
                            transition={{ duration: 0.6, ease: MOTION_EASE }}
                            className={`h-full origin-left rounded-full ${accentBar}`}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            Dec Fee Collection
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {wing.feePct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: wing.feePct / 100 }}
                            transition={{ duration: 0.65, delay: 0.08, ease: MOTION_EASE }}
                            className="h-full origin-left rounded-full bg-[#fec907]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>

          {/* Interactive Admissions 2026–27 Queue */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: MOTION_EASE }}
            className={`${CARD_BASE} p-5 sm:p-6`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Admissions 2026–27 Queue
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Review evaluated candidates and issue instant Principal authorization
                </p>
              </div>

              {/* Live Summary Count Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Clock className="h-3 w-3 text-slate-400" />
                  {admissionCounts.pending} Pending
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/12 px-2.5 py-1 text-[11px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                  <CheckCircle2 className="h-3 w-3" />
                  {admissionCounts.approved} Approved
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fec907]/20 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]">
                  {admissionCounts.waitlisted} Waitlisted
                </span>
              </div>
            </div>

            <div className="mt-5 divide-y divide-slate-200/80 dark:divide-slate-800">
              {visibleApplicants.map((applicant) => {
                const isApproved = applicant.status === 'approved';
                const isWaitlisted = applicant.status === 'waitlisted';

                return (
                  <div
                    key={applicant.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {applicant.studentName}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {applicant.grade}
                        </span>
                        <span className="text-[11px] font-medium text-[#0066b3] dark:text-[#60b0f4]">
                          {applicant.wingLabel}
                        </span>

                        {/* Live Status Pill */}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#00a98d]/15 px-2 py-0.5 text-[11px] font-semibold text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                            <Check className="h-3 w-3" />
                            Approved
                          </span>
                        )}
                        {isWaitlisted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#fec907]/25 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-[#fec907]/20 dark:text-[#fec907]">
                            <Clock className="h-3 w-3" />
                            Waitlisted
                          </span>
                        )}
                        {applicant.status === 'pending' && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                            Awaiting Review
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Guardian: {applicant.guardianName} ·{' '}
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {applicant.assessment}
                        </span>{' '}
                        · <span className="font-mono-code text-[11px]">{applicant.refNo}</span>
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdmissionDecision(applicant.id, 'approved')}
                        aria-pressed={isApproved}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                          isApproved
                            ? 'bg-[#00a98d] text-white shadow-sm keep-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-[#00a98d] hover:text-[#008972] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#00a98d] dark:hover:text-[#2dd4bf]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAdmissionDecision(applicant.id, 'waitlisted')}
                        aria-pressed={isWaitlisted}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fec907] ${
                          isWaitlisted
                            ? 'bg-[#fec907] text-slate-950 shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-[#fec907]/70 dark:hover:text-[#fec907]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Waitlist
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* 4. Right Column (5 cols): Quick Circular Broadcaster + Operations Shortcuts */}
        <div className="space-y-6 lg:col-span-5">
          {/* Quick Campus Circular Broadcaster */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12, ease: MOTION_EASE }}
            className={`${CARD_BASE} p-5 sm:p-6`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                  <Megaphone className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    Broadcast Official Circular
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Dispatch instant notices to campus stakeholders
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleBroadcastSubmit} noValidate className="mt-5 space-y-4">
              {/* Target Audience Selector */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Audience
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {AUDIENCE_OPTIONS.map((option) => {
                    const selected = audience === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setAudience(option)}
                        aria-pressed={selected}
                        className={`rounded-lg border py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] ${
                          selected
                            ? 'border-[#0066b3] bg-[#0066b3] text-white shadow-sm keep-white dark:border-[#00a98d] dark:bg-[#00a98d]'
                            : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-slate-100'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Circular Title */}
              <div>
                <label
                  htmlFor="admin-circular-title"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Circular Title
                </label>
                <input
                  id="admin-circular-title"
                  type="text"
                  value={circularTitle}
                  onChange={(e) => {
                    setCircularTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g., Fog Advisory — Revised Gate Timings"
                  maxLength={90}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-slate-900"
                />
              </div>

              {/* Brief Summary */}
              <div>
                <label
                  htmlFor="admin-circular-summary"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Summary
                </label>
                <textarea
                  id="admin-circular-summary"
                  rows={3}
                  value={circularSummary}
                  onChange={(e) => {
                    setCircularSummary(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Write a concise directive for parents or faculty..."
                  maxLength={240}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#00a98d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a98d]/20 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00a98d] dark:focus:bg-slate-900"
                />
              </div>

              {/* Validation Error / Success Feedback */}
              <AnimatePresence mode="wait">
                {formError && (
                  <motion.div
                    key="circular-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{formError}</span>
                  </motion.div>
                )}

                {broadcastConfirmation && !formError && (
                  <motion.div
                    key="circular-success"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2 rounded-lg border border-[#00a98d]/30 bg-[#00a98d]/10 px-3 py-2 text-xs font-medium text-[#008972] dark:border-[#00a98d]/40 dark:bg-[#00a98d]/15 dark:text-[#2dd4bf]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Official circular broadcast live to {audience}.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0066b3] to-[#00a98d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a98d] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1528] keep-white"
              >
                <Send className="h-4 w-4" />
                Broadcast Circular
              </button>
            </form>

            {/* Recently Broadcast Live List */}
            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recently Broadcast
                </h3>
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {circulars.length} recent
                </span>
              </div>

              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {circulars.map((item) => {
                    const audiencePill =
                      item.audience === 'All'
                        ? 'bg-[#00a98d]/12 text-[#008972] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]'
                        : item.audience === 'Parents'
                          ? 'bg-[#0066b3]/12 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]'
                          : 'bg-[#fec907]/20 text-amber-800 dark:bg-[#fec907]/15 dark:text-[#fec907]';

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: MOTION_EASE }}
                        className="rounded-xl border border-slate-200/75 bg-slate-50/70 p-3.5 dark:border-slate-800/90 dark:bg-slate-900/45"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${audiencePill}`}
                          >
                            {item.audience}
                          </span>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {item.summary}
                        </p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </motion.section>

          {/* Operations Shortcuts */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.18, ease: MOTION_EASE }}
            className={`${CARD_BASE} p-5`}
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Operations Shortcuts
            </h2>

            <div className="mt-3.5 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('campus')}
                className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-left transition-all hover:border-[#0066b3]/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-[#0066b3]/60 dark:hover:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0066b3]/10 text-[#0066b3] dark:bg-[#0066b3]/20 dark:text-[#60b0f4]">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Campus Directory &amp; Notices
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Faculty roster, wings &amp; calendar
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0066b3] dark:group-hover:text-[#60b0f4]" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('fees')}
                className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-left transition-all hover:border-[#00a98d]/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-[#00a98d]/60 dark:hover:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00a98d]/10 text-[#00a98d] dark:bg-[#00a98d]/20 dark:text-[#2dd4bf]">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Finance &amp; Fee Collection
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      1Link challans &amp; December receivables
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#00a98d] dark:group-hover:text-[#2dd4bf]" />
              </button>

              <button
                type="button"
                onClick={onOpenAssistant}
                className="group flex w-full items-center justify-between rounded-xl border border-[#00a98d]/30 bg-gradient-to-r from-[#00a98d]/[0.07] to-[#0066b3]/[0.07] px-4 py-3 text-left transition-all hover:border-[#00a98d]/60 dark:border-[#00a98d]/30 dark:from-[#00a98d]/12 dark:to-[#0066b3]/12"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00a98d] text-white keep-white">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Ask Campus AI Assistant
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Query policies, BISE dates &amp; campus SOPs
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#00a98d] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
