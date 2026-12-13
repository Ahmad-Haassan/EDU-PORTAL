import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Clock,
  CreditCard,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { INITIAL_EDITABLE_VOUCHERS } from '../../../data/adminDirectoryData';
import type { PortalTab } from '../../../types/portal';

export interface AdminDashboardProps {
  onNavigate: (tab: PortalTab) => void;
  onOpenAssistant: () => void;
}

interface MonthlyFinancePoint {
  month: string;
  collection: number; // in PKR Millions
  expenses: number; // in PKR Millions
}

interface WingSegment {
  id: 'high' | 'middle' | 'primary';
  label: string;
  count: number;
  color: string;
  pct: number;
}

interface RecentTransactionRow {
  id: string;
  studentName: string;
  grade: string;
  rollNo: string;
  category: string;
  channel: string;
  date: string;
  amountPkr: number;
  status: 'Paid' | 'Pending';
}

interface ScheduleItem {
  id: string;
  dateBadge: string;
  title: string;
  subtitle: string;
  accent: string;
}

const CARD_SURFACE =
  'rounded-2xl bg-white dark:bg-[#0b1528] border border-slate-200/70 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors';

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

// Exact 6-month totals: Collection = 16.40M, Expenses = 12.20M => Net Surplus = +PKR 4.2M
const MONTHLY_FINANCE_DATA: MonthlyFinancePoint[] = [
  { month: 'Jul', collection: 2.45, expenses: 1.85 },
  { month: 'Aug', collection: 2.72, expenses: 1.98 },
  { month: 'Sep', collection: 2.58, expenses: 1.92 },
  { month: 'Oct', collection: 2.86, expenses: 2.08 },
  { month: 'Nov', collection: 2.74, expenses: 2.12 },
  { month: 'Dec', collection: 3.05, expenses: 2.25 },
];

const Y_AXIS_MAX = 3.5;
const Y_AXIS_TICKS = [3.5, 3.0, 2.5, 2.0, 1.5, 1.0, 0.5, 0];

const WING_SEGMENTS: WingSegment[] = [
  { id: 'high', label: 'High School', count: 370, color: '#4857a8', pct: (370 / 1284) * 100 },
  { id: 'middle', label: 'Middle', count: 494, color: '#4ade80', pct: (494 / 1284) * 100 },
  { id: 'primary', label: 'Primary', count: 420, color: '#f59e0b', pct: (420 / 1284) * 100 },
];

const WING_DISPLAY_ORDER: WingSegment[] = [
  WING_SEGMENTS[2], // Primary (420)
  WING_SEGMENTS[1], // Middle (494)
  WING_SEGMENTS[0], // High School (370)
];

const UPCOMING_SCHEDULE: ScheduleItem[] = [
  {
    id: 'sch-1',
    dateBadge: 'DEC 18, 2026',
    title: 'Mid-Term Examinations',
    subtitle: 'Grades 6–10 · Main Exam Hall · 08:30 AM',
    accent: 'text-[#4857a8] dark:text-indigo-400',
  },
  {
    id: 'sch-2',
    dateBadge: 'DEC 19, 2026',
    title: 'Winter PTM',
    subtitle: 'Al Ghafoor Campus · 09:00 AM – 01:30 PM',
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'sch-3',
    dateBadge: 'DEC 22, 2026',
    title: 'STEM Exhibition',
    subtitle: 'Science & Robotics Showcase · Auditorium',
    accent: 'text-amber-600 dark:text-amber-400',
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onOpenAssistant,
}) => {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [hoveredWingId, setHoveredWingId] = useState<WingSegment['id'] | null>(null);

  const recentTransactions = useMemo<RecentTransactionRow[]>(() => {
    const channelList = ['1Link PSID', 'HBL Konnect', 'Meezan Bank', 'JazzCash'];
    const dateList = ['13 Dec 2026', '12 Dec 2026', '11 Dec 2026', '10 Dec 2026'];

    return INITIAL_EDITABLE_VOUCHERS.slice(0, 4).map((v, idx) => {
      const total = v.tuitionFee + v.labFee + v.activityFee - v.discount;
      return {
        id: v.id,
        studentName: v.studentName,
        grade: v.grade,
        rollNo: v.rollNo,
        category: 'Tuition & Lab Fee',
        channel: channelList[idx % channelList.length],
        date: dateList[idx % dateList.length],
        amountPkr: total,
        status: v.status === 'Paid' || idx === 0 || idx === 2 ? 'Paid' : 'Pending',
      };
    });
  }, []);

  const kpiCards = [
    {
      id: 'total-students',
      label: 'Total Students',
      value: '1,284',
      pillText: '+4.6% this term',
      pillClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
      subtext: 'Across 36 active sections',
      icon: Users,
      iconBoxClass:
        'bg-[#eef1fa] text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300',
      targetTab: 'admin-students' as PortalTab,
    },
    {
      id: 'faculty-staff',
      label: 'Faculty & Staff',
      value: '86',
      pillText: '82 Present Today',
      pillClass:
        'bg-[#eef1fa] text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300',
      subtext: '95.3% staff attendance rate',
      icon: UserCheck,
      iconBoxClass:
        'bg-[#eef1fa] text-[#4857a8] dark:bg-indigo-500/15 dark:text-indigo-300',
      targetTab: 'admin-teachers' as PortalTab,
    },
    {
      id: 'term-fee-collection',
      label: 'Term Fee Collection',
      value: 'PKR 16.4M',
      pillText: '91.4% Collected',
      pillClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
      subtext: 'PKR 1.4M pending in 12 invoices',
      icon: CreditCard,
      iconBoxClass:
        'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
      targetTab: 'fees' as PortalTab,
    },
    {
      id: 'todays-attendance',
      label: "Today's Attendance",
      value: '94.8%',
      pillText: '+1.2% vs yesterday',
      pillClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
      subtext: '1,217 Present · 67 Absent',
      icon: Clock,
      iconBoxClass:
        'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
      targetTab: 'attendance' as PortalTab,
    },
  ];

  // Donut Chart Geometry
  const donutRadius = 70;
  const donutStroke = 26;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const donutArcs = useMemo(() => {
    let accumulated = 0;
    return WING_SEGMENTS.map((seg) => {
      const length = (seg.pct / 100) * donutCircumference;
      const offset = -accumulated;
      accumulated += length;
      return {
        ...seg,
        length,
        offset,
      };
    });
  }, [donutCircumference]);

  const activeWing = hoveredWingId
    ? WING_SEGMENTS.find((w) => w.id === hoveredWingId) ?? null
    : null;

  return (
    <div className="space-y-5 pb-6 relative">
      {/* 1. Four Crisp Executive KPI Cards */}
      <section
        aria-label="Campus Executive Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.04, ease: MOTION_EASE }}
              whileHover={{ y: -2 }}
              onClick={() => onNavigate(card.targetTab)}
              className={`group ${CARD_SURFACE} hover:border-[#4857a8]/35 dark:hover:border-indigo-400/40 p-5 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4857a8]/25`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${card.iconBoxClass}`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-2">
                <span className="text-[26px] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none">
                  {card.value}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold leading-tight ${card.pillClass}`}
                >
                  {card.pillText}
                </span>
              </div>

              <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400 truncate">
                {card.subtext}
              </p>
            </motion.button>
          );
        })}
      </section>

      {/* 2. Main 2-Column Analytics Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left (lg:col-span-8): Monthly Fee Collection vs. Operational Expenses */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08, ease: MOTION_EASE }}
          className={`${CARD_SURFACE} lg:col-span-8 p-5 sm:p-6 flex flex-col`}
        >
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Monthly Fee Collection vs. Operational Expenses
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                Financial overview for Academic Year 2026–27 (Al Ghafoor Campus)
              </p>
            </div>

            <span className="inline-flex items-center self-start rounded-lg bg-[#eef1fa] dark:bg-indigo-500/15 px-3 py-1 text-[12px] font-semibold text-[#4857a8] dark:text-indigo-300 border border-[#dfe5f7] dark:border-indigo-500/25 shrink-0">
              Net Surplus: +PKR 4.2M
            </span>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-end gap-5 text-[12px] text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#4857a8]" />
              <span className="font-medium">Fee Collection</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#cbd5e1] dark:bg-slate-600" />
              <span className="font-medium">Operational Expenses</span>
            </div>
          </div>

          {/* Grouped Vertical Bar Chart */}
          <div className="mt-4 relative flex-1 min-h-[260px] flex flex-col justify-end">
            <div className="relative h-[230px] w-full flex">
              {/* Y-Axis Labels */}
              <div className="w-12 sm:w-14 pr-2.5 flex flex-col justify-between text-right text-[11px] font-medium text-slate-400 dark:text-slate-500 select-none pb-0.5">
                {Y_AXIS_TICKS.map((tick) => (
                  <span key={tick} className="leading-none">
                    {tick === 0 ? '0' : `${tick.toFixed(1)}M`}
                  </span>
                ))}
              </div>

              {/* Plot Area */}
              <div className="relative flex-1 flex flex-col justify-between border-l border-slate-200/80 dark:border-slate-800">
                {/* Horizontal Gridlines */}
                {Y_AXIS_TICKS.map((tick, idx) => (
                  <div
                    key={tick}
                    className={`w-full border-t ${
                      idx === Y_AXIS_TICKS.length - 1
                        ? 'border-slate-200 dark:border-slate-700/80'
                        : 'border-slate-100 dark:border-slate-800/80'
                    }`}
                  />
                ))}

                {/* Bars Layer */}
                <div className="absolute inset-0 grid grid-cols-6 items-end px-2 sm:px-5">
                  {MONTHLY_FINANCE_DATA.map((pt, idx) => {
                    const colPct = Math.min(100, (pt.collection / Y_AXIS_MAX) * 100);
                    const expPct = Math.min(100, (pt.expenses / Y_AXIS_MAX) * 100);
                    const isHovered = hoveredMonthIdx === idx;
                    const surplus = (pt.collection - pt.expenses).toFixed(2);

                    return (
                      <div
                        key={pt.month}
                        onMouseEnter={() => setHoveredMonthIdx(idx)}
                        onMouseLeave={() => setHoveredMonthIdx(null)}
                        className="relative h-full flex items-end justify-center gap-2 sm:gap-2.5 cursor-pointer group"
                      >
                        {/* Interactive Hover Tooltip */}
                        <AnimatePresence>
                          {isHovered && (
                            <motion.div
                              initial={{ opacity: 0, y: 6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.96 }}
                              transition={{ duration: 0.14 }}
                              className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 w-44 rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3 py-2.5 shadow-xl border border-white/10"
                            >
                              <p className="text-[11px] font-bold text-slate-200 mb-1.5">
                                {pt.month} 2026 Summary
                              </p>
                              <div className="space-y-1 text-[11px]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5 text-slate-300">
                                    <span className="w-2 h-2 rounded-full bg-[#6d7de0]" />
                                    Collection
                                  </span>
                                  <span className="font-mono-code font-semibold text-white">
                                    PKR {pt.collection.toFixed(2)}M
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5 text-slate-300">
                                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                                    Expenses
                                  </span>
                                  <span className="font-mono-code font-semibold text-slate-200">
                                    PKR {pt.expenses.toFixed(2)}M
                                  </span>
                                </div>
                                <div className="pt-1 mt-1 border-t border-white/10 flex items-center justify-between">
                                  <span className="text-emerald-300 font-medium">Surplus</span>
                                  <span className="font-mono-code font-semibold text-emerald-300">
                                    +PKR {surplus}M
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Fee Collection Bar */}
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${colPct}%` }}
                          transition={{
                            duration: 0.55,
                            delay: 0.08 + idx * 0.05,
                            ease: MOTION_EASE,
                          }}
                          className={`w-4 sm:w-5 rounded-t-md transition-colors duration-150 ${
                            isHovered
                              ? 'bg-[#384699] dark:bg-indigo-400'
                              : 'bg-[#4857a8] dark:bg-[#5566c2]'
                          }`}
                        />

                        {/* Operational Expenses Bar */}
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${expPct}%` }}
                          transition={{
                            duration: 0.55,
                            delay: 0.12 + idx * 0.05,
                            ease: MOTION_EASE,
                          }}
                          className={`w-4 sm:w-5 rounded-t-md transition-colors duration-150 ${
                            isHovered
                              ? 'bg-slate-400 dark:bg-slate-500'
                              : 'bg-[#cbd5e1] dark:bg-slate-700'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* X-Axis Labels */}
            <div className="flex mt-2.5">
              <div className="w-12 sm:w-14 shrink-0" />
              <div className="flex-1 grid grid-cols-6 px-2 sm:px-5 text-center">
                {MONTHLY_FINANCE_DATA.map((pt, idx) => (
                  <span
                    key={pt.month}
                    className={`text-[11.5px] font-medium transition-colors ${
                      hoveredMonthIdx === idx
                        ? 'text-[#4857a8] dark:text-indigo-300 font-semibold'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {pt.month}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right (lg:col-span-4): Enrollment by Wing Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.12, ease: MOTION_EASE }}
          className={`${CARD_SURFACE} lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between`}
        >
          <div>
            <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Enrollment by Wing
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
              Total 1,284 active students
            </p>
          </div>

          {/* Multi-Segment Thick SVG Donut */}
          <div className="my-5 flex items-center justify-center relative">
            <svg
              viewBox="0 0 200 200"
              className="w-48 h-48 sm:w-52 sm:h-52 overflow-visible"
              role="img"
              aria-label="Enrollment by Wing Donut Chart: Primary 420, Middle 494, High School 370"
            >
              {/* Subtle track ring */}
              <circle
                cx="100"
                cy="100"
                r={donutRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth={donutStroke}
                className="text-slate-100 dark:text-slate-800/70"
              />

              <g transform="rotate(-90 100 100)">
                {donutArcs.map((arc) => {
                  const isActive = hoveredWingId === arc.id;
                  const isDimmed = hoveredWingId !== null && !isActive;
                  return (
                    <circle
                      key={arc.id}
                      cx="100"
                      cy="100"
                      r={donutRadius}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth={isActive ? donutStroke + 4 : donutStroke}
                      strokeDasharray={`${arc.length} ${donutCircumference - arc.length}`}
                      strokeDashoffset={arc.offset}
                      onMouseEnter={() => setHoveredWingId(arc.id)}
                      onMouseLeave={() => setHoveredWingId(null)}
                      style={{
                        opacity: isDimmed ? 0.45 : 1,
                        transition: 'stroke-width 180ms ease, opacity 180ms ease',
                      }}
                      className="cursor-pointer"
                    />
                  );
                })}
              </g>
            </svg>

            {/* Center Interactive Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              {activeWing ? (
                <>
                  <span className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none">
                    {activeWing.count}
                  </span>
                  <span className="mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {activeWing.label}
                  </span>
                  <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500">
                    {activeWing.pct.toFixed(1)}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none">
                    1,284
                  </span>
                  <span className="mt-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Active Wing Total
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 3-Column Bottom Metric Readout */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center">
            {WING_DISPLAY_ORDER.map((wing) => {
              const isSelected = hoveredWingId === wing.id;
              return (
                <button
                  key={wing.id}
                  type="button"
                  onMouseEnter={() => setHoveredWingId(wing.id)}
                  onMouseLeave={() => setHoveredWingId(null)}
                  onClick={() => onNavigate('admin-students')}
                  className={`rounded-xl py-2 px-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-100/90 dark:bg-slate-800/70'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <p className="text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                    {wing.count}
                  </p>
                  <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: wing.color }}
                    />
                    <span className="truncate">{wing.label}</span>
                  </p>
                </button>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 3. Bottom 2-Column Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left (lg:col-span-8): Recent Fee Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.14, ease: MOTION_EASE }}
          className={`${CARD_SURFACE} lg:col-span-8 flex flex-col overflow-hidden`}
        >
          <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Recent Fee Transactions
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                Latest tuition &amp; lab payments processed
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#4857a8] dark:text-indigo-400 hover:underline cursor-pointer shrink-0"
            >
              <span>View Ledger</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                onClick={() => onNavigate('fees')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('fees');
                  }
                }}
                className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-[#eef1fa] dark:bg-indigo-500/15 text-[#4857a8] dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(tx.studentName)}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {tx.studentName}
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400 truncate">
                      {tx.grade} · {tx.category} ·{' '}
                      <span className="font-mono-code text-[11px]">{tx.channel}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100 font-mono-code">
                      PKR {tx.amountPkr.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {tx.date}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      tx.status === 'Paid'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right (lg:col-span-4): Upcoming Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.18, ease: MOTION_EASE }}
          className={`${CARD_SURFACE} lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4857a8] dark:text-indigo-400 shrink-0" />
                <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Upcoming Schedule
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('admin-announcements')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#4857a8] dark:text-indigo-400 hover:underline cursor-pointer shrink-0"
              >
                Announcements
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {UPCOMING_SCHEDULE.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('admin-announcements')}
                  className="w-full text-left rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d182e] hover:border-[#4857a8]/35 dark:hover:border-indigo-400/40 hover:bg-white dark:hover:bg-[#11203d] px-4 py-3 transition-all cursor-pointer"
                >
                  <span
                    className={`block text-[10.5px] font-bold tracking-wider uppercase ${item.accent}`}
                  >
                    {item.dateBadge}
                  </span>
                  <p className="mt-1 text-[13.5px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                    {item.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
              Need instant campus insights?
            </span>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#eef1fa] dark:bg-indigo-500/15 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#4857a8] dark:text-indigo-300 hover:bg-[#e1e6f7] dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask Campus AI
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default AdminDashboard;
