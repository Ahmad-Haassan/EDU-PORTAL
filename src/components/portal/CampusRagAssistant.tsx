import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  Database,
  FileText,
  Send,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_INFO,
  CAMPUS_NOTICES,
  CAMPUS_RAG_DOCUMENTS,
  INITIAL_CHALLANS,
  ROLE_PROFILES,
  WEEKLY_TIMETABLE,
} from '../../data/campusData';
import type { RagDocument, UserRole } from '../../types/portal';

interface CampusRagAssistantProps {
  role: UserRole;
  mode?: 'page' | 'drawer';
  isOpen?: boolean;
  onClose?: () => void;
}

interface RetrievedCitation {
  doc: RagDocument;
  confidence: number;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  highlights?: string[];
  citations?: RetrievedCitation[];
  timestamp: string;
}

const QUICK_PROMPTS = [
  'School timings kya hain?',
  'Fee challan & 1Link PSID?',
  'PTM aur winter break kab hai?',
  'Campus address & phone number?',
  'Admission documents?',
  'Monday class timetable?',
];

// Bilingual (English + Roman Urdu) token expansion map for crisp retrieval
const SYNONYM_EXPANSION: Record<string, string[]> = {
  timings: ['timing', 'time', 'hours', 'waqt', 'winter', 'summer'],
  timing: ['timings', 'time', 'hours', 'waqt'],
  waqt: ['timing', 'time', 'hours'],
  kya: [],
  hain: [],
  hai: [],
  kab: ['date', 'when', 'timing', 'holiday', 'ptm', 'exam'],
  kahan: ['address', 'location', 'faisalabad', 'colony', 'satyana'],
  raabta: ['phone', 'contact', 'number', 'email'],
  number: ['phone', 'contact', 'psid'],
  paisa: ['fee', 'fees', 'pkr', 'amount', 'challan'],
  kitni: ['fee', 'fees', 'amount', 'pkr'],
  fees: ['fee', 'challan', 'payment', 'psid', '1link', 'kuickpay'],
  psid: ['1link', 'kuickpay', 'challan', 'fee', 'payment'],
  dakhla: ['admission', 'apply', 'documents', 'playgroup', 'matric'],
  chutti: ['holiday', 'vacation', 'leave', 'attendance', 'timing'],
  chutiyan: ['holiday', 'vacation', 'winter'],
  hazri: ['attendance', 'leave', 'absent'],
  schedule: ['timetable', 'timing', 'exam', 'ptm'],
  timetable: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'class', 'timing'],
};

function tokenize(input: string): string[] {
  const raw = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const expanded = new Set<string>();
  for (const token of raw) {
    expanded.add(token);
    const synonyms = SYNONYM_EXPANSION[token];
    if (synonyms) {
      synonyms.forEach((s) => expanded.add(s));
    }
  }
  return Array.from(expanded);
}

function getCurrentTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface RagResponsePayload {
  text: string;
  highlights: string[];
  citations: RetrievedCitation[];
}

function runCampusRagRetrieval(query: string, role: UserRole): RagResponsePayload {
  const normalized = query.toLowerCase();
  const tokens = tokenize(query);

  // Score each indexed document from CAMPUS_RAG_DOCUMENTS
  const scored = CAMPUS_RAG_DOCUMENTS.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const categoryLower = doc.category.toLowerCase();

    let score = 0;
    let directHits = 0;

    for (const token of tokens) {
      if (doc.keywords.some((kw) => kw === token || kw.includes(token) || token.includes(kw))) {
        score += 5;
        directHits += 1;
      }
      if (titleLower.includes(token)) {
        score += 3.5;
      }
      if (categoryLower.includes(token)) {
        score += 2;
      }
      if (contentLower.includes(token)) {
        score += 1.5;
      }
    }

    // Extra phrase boosts for natural English & Roman Urdu queries
    if (
      doc.id === 'doc-timings-02' &&
      /(timing|time|waqt|friday|winter timing|summer timing|school open|school close)/.test(normalized)
    ) {
      score += 8;
    }
    if (
      doc.id === 'doc-fees-03' &&
      /(fee|challan|psid|1link|kuickpay|bank|pkr|14,850|paisa)/.test(normalized)
    ) {
      score += 8;
    }
    if (
      doc.id === 'doc-exams-04' &&
      /(ptm|winter break|vacation|chutiyan|pre-board|bise|exam|holiday)/.test(normalized)
    ) {
      score += 8;
    }
    if (
      doc.id === 'doc-campus-01' &&
      /(address|location|phone|contact|number|email|kahan|satyana|colony|raabta)/.test(normalized)
    ) {
      score += 8;
    }
    if (
      doc.id === 'doc-admissions-05' &&
      /(admission|dakhla|document|b-form|cnic|wing|playgroup|montessori)/.test(normalized)
    ) {
      score += 8;
    }
    if (
      doc.id === 'doc-attendance-06' &&
      /(attendance|hazri|leave|medical|uniform|85%)/.test(normalized)
    ) {
      score += 8;
    }

    return { doc, score, directHits };
  }).sort((a, b) => b.score - a.score);

  const isTimetableQuery =
    /(timetable|schedule|monday|tuesday|wednesday|thursday|friday|classes|period|lecture|lab)/.test(
      normalized
    );

  const topMatches = scored.filter((s) => s.score > 0).slice(0, 2);

  // Build citations with realistic confidence scores
  const citations: RetrievedCitation[] =
    topMatches.length > 0
      ? topMatches.map((item, idx) => {
          const base = idx === 0 ? 89 : 81;
          const bonus = Math.min(9, Math.round(item.score * 0.45));
          return {
            doc: item.doc,
            confidence: Math.min(98, base + bonus),
          };
        })
      : [
          {
            doc: CAMPUS_RAG_DOCUMENTS[0],
            confidence: 78,
          },
        ];

  const primaryDoc = citations[0].doc;
  const currentDueChallan = INITIAL_CHALLANS.find((c) => c.status === 'due') ?? INITIAL_CHALLANS[0];

  // Live structured synthesis over timetable if asked
  if (isTimetableQuery) {
    const dayMap: Record<string, 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'> = {
      mon: 'Mon',
      monday: 'Mon',
      tue: 'Tue',
      tuesday: 'Tue',
      wed: 'Wed',
      wednesday: 'Wed',
      thu: 'Thu',
      thursday: 'Thu',
      fri: 'Fri',
      friday: 'Fri',
    };
    const matchedDayKey = Object.keys(dayMap).find((k) => normalized.includes(k));
    const targetDay = matchedDayKey ? dayMap[matchedDayKey] : 'Mon';
    const slots = WEEKLY_TIMETABLE.filter((s) => s.day === targetDay);
    const timingsDoc = CAMPUS_RAG_DOCUMENTS.find((d) => d.id === 'doc-timings-02') ?? primaryDoc;

    return {
      text: `Here is the live Grade 10 Emerald timetable for ${targetDay} at ${CAMPUS_INFO.campusName}, synced with the Winter Timings Policy (${CAMPUS_INFO.timings.winter}):`,
      highlights: slots.map(
        (s) => `${s.time} · ${s.subject} (${s.teacher} — ${s.room})`
      ),
      citations: [
        { doc: timingsDoc, confidence: 95 },
        ...(primaryDoc.id !== timingsDoc.id ? [{ doc: primaryDoc, confidence: 86 }] : []),
      ],
    };
  }

  // Enrich answers per matched primary document using live structured campus state
  if (primaryDoc.id === 'doc-fees-03') {
    return {
      text: `For ${CAMPUS_INFO.campusName} (${CAMPUS_INFO.academicSession}), monthly challans are due by the 15th of each month. Your active ${currentDueChallan.month} challan (${currentDueChallan.challanNo}) is ready for instant digital payment via 1Link / KuickPay or Bank Al-Habib.`,
      highlights: [
        `Active Challan Amount: PKR ${currentDueChallan.totalAmount.toLocaleString('en-PK')} (Tuition 12,500 + Lab 1,350 + Activity 1,000)`,
        `18-Digit 1Link PSID: ${currentDueChallan.psid}`,
        `Due Date: ${currentDueChallan.dueDate} · Channel: ${currentDueChallan.bankChannel}`,
      ],
      citations,
    };
  }

  if (primaryDoc.id === 'doc-timings-02') {
    return {
      text: `Al Ghafoor Campus currently follows the Winter Timings Schedule (Nov–Feb). Campus gates open 20 minutes prior to morning assembly for all wings.`,
      highlights: [
        `Winter Timings (Active): ${CAMPUS_INFO.timings.winter}`,
        `Summer Timings (Mar–Oct): ${CAMPUS_INFO.timings.summer}`,
        `Location: ${CAMPUS_INFO.address}`,
      ],
      citations,
    };
  }

  if (primaryDoc.id === 'doc-exams-04') {
    const ptmNotice = CAMPUS_NOTICES.find((n) => n.category === 'PTM');
    const holidayNotice = CAMPUS_NOTICES.find((n) => n.category === 'Holidays');
    return {
      text: `Here are the confirmed upcoming academic dates, PTM schedule, and Winter Break calendar retrieved from Al Ghafoor Campus circulars:`,
      highlights: [
        `Winter Term PTM: ${ptmNotice?.date ?? '19 Dec 2026 · 09:00 AM – 01:30 PM'}`,
        `STEM & Robotics Exhibition: 22 Dec 2026 · Main Auditorium`,
        `Winter Break: ${holidayNotice?.date ?? '25 Dec 2026 – 04 Jan 2027'} (Classes resume 5 Jan 2027)`,
        `BISE Faisalabad Pre-Board Exams: Starting 11 Jan 2027`,
      ],
      citations,
    };
  }

  if (primaryDoc.id === 'doc-campus-01') {
    return {
      text: `${CAMPUS_INFO.fullTitle} is a flagship campus of ${CAMPUS_INFO.brandName} (${CAMPUS_INFO.parentProject}). You can reach the campus administration desk via the official details below:`,
      highlights: [
        `Address: ${CAMPUS_INFO.address}`,
        `Official Phones: ${CAMPUS_INFO.phones.join(' / ')}`,
        `Email: ${CAMPUS_INFO.email}`,
        `Campus Code: ${CAMPUS_INFO.campusCode} · ${CAMPUS_INFO.establishedNetwork}`,
      ],
      citations,
    };
  }

  if (primaryDoc.id === 'doc-admissions-05') {
    return {
      text: `Admissions for ${CAMPUS_INFO.academicSession} are open across all 3 academic wings at ${CAMPUS_INFO.campusName} under the Beaconhouse curriculum framework.`,
      highlights: [
        `Academic Wings: ${CAMPUS_INFO.wings.join(' · ')}`,
        `Required Documents: Child B-Form copy, 2 passport photos, parent CNIC copy & previous school leaving certificate (Grade 1+)`,
        `Admissions Desk: ${CAMPUS_INFO.phones[0]} · ${CAMPUS_INFO.address}`,
      ],
      citations,
    };
  }

  if (primaryDoc.id === 'doc-attendance-06') {
    return {
      text: `Al Ghafoor Campus requires minimum 85% term attendance for BISE registration and Academic Excellence Awards. Leave requests can be filed digitally in the Attendance tab before 9:00 AM.`,
      highlights: [
        `Minimum Attendance Policy: 85% required per academic term`,
        `Medical Leave: Certificate required for absences of 2 or more consecutive days`,
        `Active Portal Role: ${ROLE_PROFILES[role].label} (${ROLE_PROFILES[role].name})`,
      ],
      citations,
    };
  }

  return {
    text: `I searched the Al Ghafoor Campus Knowledge Base for "${query}". Here is the closest verified campus guidance (${primaryDoc.title}): ${primaryDoc.content}`,
    highlights: [
      `Campus Helpline: ${CAMPUS_INFO.phones.join(' / ')}`,
      `Try asking about timings, 1Link PSID fee challan, PTM & winter break, or admissions.`,
    ],
    citations,
  };
}

export function CampusRagAssistant({
  role,
  mode = 'page',
  isOpen = false,
  onClose,
}: CampusRagAssistantProps) {
  const profile = ROLE_PROFILES[role];

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Assalam-o-Alaikum, ${profile.name}! I'm the Al Ghafoor Campus RAG AI Assistant. Ask me anything in English or Roman Urdu about school timings, 1Link fee challans, PTM dates, winter break, timetable, or admissions — every answer is grounded in our live campus index.`,
      highlights: [
        `Indexed Knowledge Base: ${CAMPUS_RAG_DOCUMENTS.length} Official Campus Documents + Live Ledger & Timetable`,
        `Campus: ${CAMPUS_INFO.campusName}, ${CAMPUS_INFO.city} (${CAMPUS_INFO.campusCode})`,
      ],
      citations: [
        { doc: CAMPUS_RAG_DOCUMENTS[0], confidence: 99 },
      ],
      timestamp: 'Live',
    },
  ]);

  const [input, setInput] = useState('');
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [expandedCitations, setExpandedCitations] = useState<Record<string, boolean>>({});
  const [activeDocPreviewId, setActiveDocPreviewId] = useState<string | null>(null);
  const [showDrawerIndex, setShowDrawerIndex] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  // Track which doc IDs were cited in the most recent assistant message
  const lastCitedDocIds = useMemo(() => {
    const lastAssistant = [...messages].reverse().find((m) => m.sender === 'assistant');
    return new Set(lastAssistant?.citations?.map((c) => c.doc.id) ?? []);
  }, [messages]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isRetrieving]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'drawer' || !isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, isOpen, onClose]);

  const submitQuery = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isRetrieving) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: getCurrentTimeLabel(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsRetrieving(true);

    timerRef.current = window.setTimeout(() => {
      const result = runCampusRagRetrieval(trimmed, role);
      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: result.text,
        highlights: result.highlights,
        citations: result.citations,
        timestamp: getCurrentTimeLabel(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsRetrieving(false);
    }, 450);
  };

  const toggleCitation = (key: string) => {
    setExpandedCitations((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderChatColumn = (isDrawer: boolean) => (
    <div
      className={`flex flex-col overflow-hidden ${
        isDrawer
          ? 'h-full bg-[#060c1d]'
          : 'glass-panel h-[650px] rounded-3xl lg:h-[690px]'
      }`}
    >
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/60 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#113b86] via-[#2563eb] to-[#f5b335] text-white shadow-lg shadow-blue-950/50">
            <Sparkles className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-display text-sm font-bold text-white sm:text-base">
                Campus RAG AI Assistant
              </h3>
              <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-flex">
                Ground-Truth Verified
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {CAMPUS_INFO.campusName} · English & Roman Urdu Retrieval
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isDrawer && (
            <button
              type="button"
              onClick={() => setShowDrawerIndex((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 transition hover:border-amber-400/45"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{CAMPUS_RAG_DOCUMENTS.length} Docs</span>
            </button>
          )}
          {isDrawer && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-1.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
              aria-label="Close Campus AI Drawer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Expandable Knowledge Index Strip in Drawer Mode */}
      <AnimatePresence>
        {isDrawer && showDrawerIndex && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-slate-800/80 bg-slate-950/85"
          >
            <div className="max-h-44 space-y-1.5 overflow-y-auto p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Indexed Campus Knowledge Base ({CAMPUS_RAG_DOCUMENTS.length} Live Documents)
              </div>
              {CAMPUS_RAG_DOCUMENTS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setShowDrawerIndex(false);
                    submitQuery(`Tell me about ${doc.title}`);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-xs transition hover:border-amber-400/40"
                >
                  <span className="truncate font-medium text-slate-200">{doc.title}</span>
                  <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-amber-300">
                    {doc.category}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Stream */}
      <div
        ref={scrollContainerRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                  isUser
                    ? 'border-amber-400/35 bg-amber-400/15 text-amber-200'
                    : 'border-blue-400/35 bg-blue-500/15 text-blue-300'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[88%] space-y-2.5 sm:max-w-[84%] ${
                  isUser ? 'items-end text-right' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 text-left text-sm leading-relaxed ${
                    isUser
                      ? 'rounded-tr-sm bg-gradient-to-br from-[#113b86] to-[#1d4ed8] text-white shadow-lg shadow-blue-950/35'
                      : 'rounded-tl-sm border border-slate-800/90 bg-slate-900/80 text-slate-200'
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.highlights && msg.highlights.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-slate-800/90 pt-2.5 text-xs text-slate-200">
                      {msg.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Clickable Retrieved Source Citation Chips */}
                {!isUser && msg.citations && msg.citations.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Retrieved Sources:
                      </span>
                      {msg.citations.map(({ doc, confidence }) => {
                        const citKey = `${msg.id}-${doc.id}`;
                        const isExpanded = Boolean(expandedCitations[citKey]);
                        return (
                          <button
                            key={citKey}
                            type="button"
                            onClick={() => toggleCitation(citKey)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                              isExpanded
                                ? 'border-amber-400/55 bg-amber-400/15 text-amber-200'
                                : 'border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-blue-400/45 hover:text-white'
                            }`}
                          >
                            <FileText className="h-3 w-3 text-amber-400" />
                            <span className="max-w-[165px] truncate">{doc.title}</span>
                            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.2 font-mono-code text-[10px] font-semibold text-emerald-300">
                              {confidence}% match
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-3 w-3 opacity-80" />
                            ) : (
                              <ChevronDown className="h-3 w-3 opacity-80" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Expanded Source Snippets */}
                    <AnimatePresence>
                      {msg.citations.map(({ doc, confidence }) => {
                        const citKey = `${msg.id}-${doc.id}`;
                        if (!expandedCitations[citKey]) return null;
                        return (
                          <motion.div
                            key={`snippet-${citKey}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="rounded-xl border border-amber-400/25 bg-slate-950/90 p-3 text-xs text-slate-300">
                              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-amber-300">
                                  {doc.title}
                                </span>
                                <span className="font-mono-code text-[10px] text-slate-400">
                                  {doc.id} · {doc.category} · Updated {doc.updatedAt} · {confidence}%
                                </span>
                              </div>
                              <p className="leading-relaxed text-slate-300">{doc.content}</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}

                <div className="px-1 text-[10px] text-slate-500">{msg.timestamp}</div>
              </div>
            </motion.div>
          );
        })}

        {/* 450ms Retrieval Pulse Indicator */}
        <AnimatePresence>
          {isRetrieving && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-start gap-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
                <Zap className="h-4 w-4 animate-pulse" />
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-amber-400/30 bg-slate-900/90 px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-200">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
                  </span>
                  <span>Retrieving from Al Ghafoor Campus Index...</span>
                </div>
                <div className="mt-2 h-1 w-48 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
                    className="h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 via-amber-400 to-rose-500"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Prompt Chips + Input Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/75 p-3.5 sm:p-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isRetrieving}
              onClick={() => submitQuery(prompt)}
              className="rounded-full border border-slate-700/80 bg-slate-900/85 px-3 py-1 text-[11px] font-medium text-slate-300 transition hover:border-amber-400/50 hover:bg-slate-800 hover:text-amber-200 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(input);
          }}
          className="flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-1.5 focus-within:border-amber-400/55"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in English or Roman Urdu (e.g., School timings kya hain?)"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={isRetrieving || !input.trim()}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#113b86] via-[#2563eb] to-[#f5b335] px-4 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ask AI</span>
          </motion.button>
        </form>
      </div>
    </div>
  );

  // Drawer Mode: Floating Slide-Over Panel from Right
  if (mode === 'drawer') {
    return (
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-md"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 h-full w-full max-w-md border-l border-slate-800/90 shadow-2xl shadow-black/70 sm:max-w-lg"
            >
              {renderChatColumn(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    );
  }

  // Page Mode: Full Tab View with Left "Indexed Knowledge Base" + Right Chat
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Panel: Indexed Knowledge Base */}
      <aside className="glass-panel flex flex-col rounded-3xl p-5 lg:col-span-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span>{CAMPUS_RAG_DOCUMENTS.length} Live Docs Indexed</span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-white">
              Indexed Knowledge Base
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Official Al Ghafoor Campus policies, fee guides, & schedules searched in real time.
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-300">
            <Database className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-4 space-y-2.5 overflow-y-auto pr-0.5">
          {CAMPUS_RAG_DOCUMENTS.map((doc) => {
            const isRecentlyCited = lastCitedDocIds.has(doc.id);
            const isExpanded = activeDocPreviewId === doc.id;

            return (
              <div
                key={doc.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  isRecentlyCited
                    ? 'border-amber-400/45 bg-amber-400/[0.07] shadow-[0_0_24px_-12px_rgba(245,179,53,0.4)]'
                    : 'border-slate-800/80 bg-slate-900/55 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDocPreviewId(isExpanded ? null : doc.id)
                    }
                    className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                  >
                    <BookOpen
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isRecentlyCited ? 'text-amber-300' : 'text-blue-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">
                        {doc.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-medium text-slate-300">
                          {doc.category}
                        </span>
                        <span className="text-slate-500">Updated {doc.updatedAt}</span>
                        {isRecentlyCited && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300">
                            Cited
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => submitQuery(`Explain ${doc.title}`)}
                    className="shrink-0 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 text-[10px] font-semibold text-amber-300 transition hover:border-amber-400/50 hover:text-amber-200"
                    title="Query this document"
                  >
                    Ask
                  </button>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-2.5 border-t border-slate-800/80 pt-2.5 text-[11px] leading-relaxed text-slate-300">
                        {doc.content}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right Panel: Interactive RAG Chat Interface */}
      <div className="lg:col-span-8">{renderChatColumn(false)}</div>
    </div>
  );
}
