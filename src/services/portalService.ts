import {
  CAMPUS_INFO,
  CAMPUS_NOTICES,
  CAMPUS_RAG_DOCUMENTS,
  DUAL_CAMPUS_METRICS,
  INITIAL_ADMISSIONS_QUEUE,
  INITIAL_ASSIGNMENTS,
  INITIAL_CHALLANS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_TEACHER_ROSTER,
  ROLE_PROFILES,
  WEEKLY_TIMETABLE,
} from '../data/campusData';
import type {
  AdmissionApplicant,
  AdmissionStatus,
  AssignmentItem,
  CampusNotice,
  CampusNoticeInput,
  FeeChallan,
  LeaveRequest,
  LeaveRequestCategory,
  LeaveRequestInput,
  PortalPersistedState,
  RagCitation,
  RagDocument,
  RagQueryResponse,
  RosterAttendanceStatus,
  RosterStudent,
  UserRole,
  ValidationResult,
} from '../types/portal';

// ============================================================================
// 1. CONSTANTS & STORAGE SCHEMA
// ============================================================================

export const PORTAL_STORAGE_KEY = 'educators_al_ghafoor_portal_state';
export const PORTAL_SCHEMA_VERSION = 1;

const ALLOWED_LEAVE_CATEGORIES: readonly LeaveRequestCategory[] = [
  'Medical Leave',
  'Family Event',
  'Urgent Personal',
];

const ALLOWED_NOTICE_CATEGORIES: readonly CampusNotice['category'][] = [
  'Academic',
  'Events',
  'PTM',
  'Holidays',
];

const ALLOWED_ADMISSION_STATUSES: readonly AdmissionStatus[] = [
  'pending',
  'interview',
  'approved',
  'waitlisted',
];

const ALLOWED_ROSTER_STATUSES: readonly RosterAttendanceStatus[] = [
  'present',
  'absent',
  'late',
];

const ALLOWED_ASSIGNMENT_STATUSES: readonly AssignmentItem['status'][] = [
  'pending',
  'submitted',
  'graded',
];

// ============================================================================
// 2. INPUT SANITIZATION & VALIDATION HELPERS
// ============================================================================

/**
 * Strips potentially unsafe markup, control characters, and redundant whitespace.
 */
export function sanitizeText(input: string, maxLength?: number): string {
  if (typeof input !== 'string') return '';

  const cleaned = input
    // Remove script/style blocks first
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    // Strip remaining HTML tags
    .replace(/<[^>]+>/g, ' ')
    // Strip ASCII control chars except basic spacing
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();

  if (typeof maxLength === 'number' && maxLength > 0 && cleaned.length > maxLength) {
    return cleaned.slice(0, maxLength).trim();
  }

  return cleaned;
}

function isValidIsoCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 2024 || year > 2030 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Validates login passcode (and optional custom Campus ID) before portal entry.
 */
export function validatePasscode(
  passcode: string,
  campusId?: string
): ValidationResult<{ passcode: string; campusId?: string }> {
  const cleanPasscode = sanitizeText(passcode, 48);

  if (!cleanPasscode) {
    return { ok: false, error: 'Please enter your portal passcode or PIN to continue.' };
  }

  if (cleanPasscode.length < 4) {
    return {
      ok: false,
      error: 'Passcode must be at least 4 characters long (e.g., demo2026 or 4-digit PIN).',
    };
  }

  if (cleanPasscode.length > 24) {
    return { ok: false, error: 'Passcode cannot exceed 24 characters.' };
  }

  if (campusId !== undefined) {
    const cleanId = sanitizeText(campusId, 36);
    if (cleanId.length > 0 && !/^[A-Za-z0-9-]{4,32}$/.test(cleanId)) {
      return {
        ok: false,
        error: 'Campus ID may only contain letters, numbers, and hyphens (4–32 characters).',
      };
    }
    return {
      ok: true,
      data: { passcode: cleanPasscode, campusId: cleanId || undefined },
    };
  }

  return { ok: true, data: { passcode: cleanPasscode } };
}

/**
 * Validates a student/guardian leave application before persisting to the campus register.
 */
export function validateLeaveRequest(
  input: LeaveRequestInput
): ValidationResult<LeaveRequestInput> {
  if (!ALLOWED_LEAVE_CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Please select a valid leave category.' };
  }

  const effectiveDate = sanitizeText(input.effectiveDate, 20);
  if (!isValidIsoCalendarDate(effectiveDate)) {
    return {
      ok: false,
      error: 'Please enter a valid effective date (YYYY-MM-DD within active academic years).',
    };
  }

  const reason = sanitizeText(input.reason, 400);
  if (reason.length < 8) {
    return {
      ok: false,
      error: 'Please provide a brief reason of at least 8 characters for the class teacher.',
    };
  }

  return {
    ok: true,
    data: {
      category: input.category,
      effectiveDate,
      reason,
      submittedByRole: input.submittedByRole ?? 'student',
    },
  };
}

/**
 * Validates an official campus circular/notice published by Teacher or Principal/Admin.
 */
export function validateCampusNotice(
  input: CampusNoticeInput
): ValidationResult<CampusNoticeInput> {
  const title = sanitizeText(input.title, 120);
  const date = sanitizeText(input.date, 60);
  const summary = sanitizeText(input.summary, 500);
  const author = sanitizeText(input.author, 80);

  if (title.length < 5) {
    return {
      ok: false,
      error: 'Notice title must be at least 5 characters long.',
    };
  }

  if (!ALLOWED_NOTICE_CATEGORIES.includes(input.category)) {
    return {
      ok: false,
      error: 'Please choose a valid category (Academic, Events, PTM, or Holidays).',
    };
  }

  if (date.length < 3) {
    return {
      ok: false,
      error: 'Please provide an effective date or schedule label for this circular.',
    };
  }

  if (summary.length < 15) {
    return {
      ok: false,
      error: 'Circular summary must be at least 15 characters so families have clear details.',
    };
  }

  if (author.length < 3) {
    return {
      ok: false,
      error: 'Issuing authority / author name is required.',
    };
  }

  return {
    ok: true,
    data: {
      title,
      category: input.category,
      date,
      summary,
      author,
      pinned: Boolean(input.pinned),
    },
  };
}

// ============================================================================
// 3. RESILIENT LOCALSTORAGE PERSISTENCE LAYER
// ============================================================================

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const probeKey = '__edu_fsd_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createDefaultPortalState(): PortalPersistedState {
  return {
    version: PORTAL_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    assignments: INITIAL_ASSIGNMENTS.map((item) => ({ ...item })),
    challans: INITIAL_CHALLANS.map((item) => ({ ...item })),
    notices: CAMPUS_NOTICES.map((item) => ({ ...item })),
    leaveRequests: INITIAL_LEAVE_REQUESTS.map((item) => ({ ...item })),
    ptmConfirmed: false,
    admissionsQueue: INITIAL_ADMISSIONS_QUEUE.map((item) => ({ ...item })),
    teacherRoster: INITIAL_TEACHER_ROSTER.map((item) => ({ ...item })),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidAssignment(v: unknown): v is AssignmentItem {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.subject === 'string' &&
    typeof v.teacher === 'string' &&
    typeof v.dueDate === 'string' &&
    ALLOWED_ASSIGNMENT_STATUSES.includes(v.status as AssignmentItem['status']) &&
    (v.priority === 'high' || v.priority === 'medium' || v.priority === 'low')
  );
}

function isValidChallan(v: unknown): v is FeeChallan {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.challanNo === 'string' &&
    typeof v.psid === 'string' &&
    typeof v.month === 'string' &&
    typeof v.dueDate === 'string' &&
    typeof v.tuitionFee === 'number' &&
    typeof v.computerLabFee === 'number' &&
    typeof v.activityFee === 'number' &&
    typeof v.totalAmount === 'number' &&
    (v.status === 'paid' || v.status === 'due' || v.status === 'upcoming') &&
    typeof v.bankChannel === 'string'
  );
}

function isValidNotice(v: unknown): v is CampusNotice {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    ALLOWED_NOTICE_CATEGORIES.includes(v.category as CampusNotice['category']) &&
    typeof v.date === 'string' &&
    typeof v.summary === 'string' &&
    typeof v.author === 'string'
  );
}

function isValidLeaveRequest(v: unknown): v is LeaveRequest {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.refId === 'string' &&
    typeof v.studentName === 'string' &&
    typeof v.studentId === 'string' &&
    ALLOWED_LEAVE_CATEGORIES.includes(v.category as LeaveRequestCategory) &&
    typeof v.effectiveDate === 'string' &&
    typeof v.reason === 'string' &&
    typeof v.approvingAuthority === 'string' &&
    typeof v.submittedAt === 'string'
  );
}

function isValidAdmission(v: unknown): v is AdmissionApplicant {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.applicationNo === 'string' &&
    typeof v.studentName === 'string' &&
    typeof v.guardianName === 'string' &&
    typeof v.targetGrade === 'string' &&
    (v.campusBranch === '101-C Pre-School & Girls' || v.campusBranch === '130-C Boys') &&
    ALLOWED_ADMISSION_STATUSES.includes(v.status as AdmissionStatus)
  );
}

function isValidRosterStudent(v: unknown): v is RosterStudent {
  if (!isRecord(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.rollNo === 'string' &&
    typeof v.name === 'string' &&
    typeof v.section === 'string' &&
    ALLOWED_ROSTER_STATUSES.includes(v.attendanceStatus as RosterAttendanceStatus) &&
    typeof v.avgScore === 'number'
  );
}

function isValidPersistedState(payload: unknown): payload is PortalPersistedState {
  if (!isRecord(payload)) return false;
  if (payload.version !== PORTAL_SCHEMA_VERSION) return false;
  if (typeof payload.ptmConfirmed !== 'boolean') return false;

  const arraysValid =
    Array.isArray(payload.assignments) &&
    payload.assignments.every(isValidAssignment) &&
    Array.isArray(payload.challans) &&
    payload.challans.every(isValidChallan) &&
    Array.isArray(payload.notices) &&
    payload.notices.every(isValidNotice) &&
    Array.isArray(payload.leaveRequests) &&
    payload.leaveRequests.every(isValidLeaveRequest) &&
    Array.isArray(payload.admissionsQueue) &&
    payload.admissionsQueue.every(isValidAdmission) &&
    Array.isArray(payload.teacherRoster) &&
    payload.teacherRoster.every(isValidRosterStudent);

  return arraysValid;
}

/**
 * Safely hydrates persisted portal state from localStorage with schema validation.
 * Automatically falls back to clean defaults if storage is corrupted, outdated, or unavailable.
 */
export function loadPortalState(): PortalPersistedState {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return createDefaultPortalState();
  }

  try {
    const raw = storage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) {
      return createDefaultPortalState();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidPersistedState(parsed)) {
      storage.removeItem(PORTAL_STORAGE_KEY);
      return createDefaultPortalState();
    }

    return parsed;
  } catch {
    try {
      storage.removeItem(PORTAL_STORAGE_KEY);
    } catch {
      // Ignore cleanup failures in restricted environments
    }
    return createDefaultPortalState();
  }
}

/**
 * Persists validated portal state to localStorage with schema stamp.
 */
export function savePortalState(
  state: PortalPersistedState
): { ok: true; updatedAt: string } | { ok: false; error: string } {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return { ok: false, error: 'Browser storage is unavailable; changes kept in session memory.' };
  }

  try {
    const updatedAt = new Date().toISOString();
    const payload: PortalPersistedState = {
      ...state,
      version: PORTAL_SCHEMA_VERSION,
      updatedAt,
    };
    storage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, updatedAt };
  } catch {
    return { ok: false, error: 'Unable to persist changes to localStorage (quota or privacy mode).' };
  }
}

/**
 * Resets localStorage state back to verified Al Ghafoor Campus demo seed data.
 */
export function resetPortalState(): PortalPersistedState {
  const fresh = createDefaultPortalState();
  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.removeItem(PORTAL_STORAGE_KEY);
      storage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Fall back to returning fresh in-memory state
    }
  }
  return fresh;
}

// ============================================================================
// 4. GROUNDED CAMPUS RAG RETRIEVAL ENGINE (ENGLISH + ROMAN URDU)
// ============================================================================

export interface RagQueryOptions {
  role?: UserRole;
  challans?: FeeChallan[];
  notices?: CampusNotice[];
  documents?: RagDocument[];
}

const STOPWORDS = new Set<string>([
  // English stopwords
  'a',
  'an',
  'the',
  'is',
  'are',
  'was',
  'were',
  'am',
  'be',
  'been',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'with',
  'by',
  'from',
  'about',
  'as',
  'into',
  'and',
  'or',
  'but',
  'if',
  'then',
  'what',
  'which',
  'who',
  'whom',
  'how',
  'tell',
  'me',
  'my',
  'our',
  'your',
  'we',
  'you',
  'i',
  'it',
  'this',
  'that',
  'these',
  'those',
  'do',
  'does',
  'did',
  'can',
  'could',
  'would',
  'should',
  'please',
  'pls',
  'give',
  'show',
  'need',
  'want',
  'info',
  'information',
  // Roman Urdu stopwords
  'kya',
  'kia',
  'hai',
  'hain',
  'he',
  'ho',
  'ka',
  'ki',
  'ke',
  'ko',
  'se',
  'mein',
  'main',
  'me',
  'par',
  'pe',
  'aur',
  'or',
  'bhi',
  'ya',
  'mujhe',
  'muje',
  'hum',
  'ham',
  'ap',
  'aap',
  'bata',
  'batao',
  'batayein',
  'batain',
  'zara',
  'plz',
  'ji',
]);

const ROMAN_URDU_MARKERS = new Set<string>([
  'kya',
  'kia',
  'hai',
  'hain',
  'kab',
  'kahan',
  'kidhar',
  'waqt',
  'raabta',
  'rabta',
  'paisa',
  'paise',
  'kitni',
  'kitna',
  'dakhla',
  'chutti',
  'chutiyan',
  'chuttiyan',
  'hazri',
  'batao',
  'batayein',
  'aur',
  'salam',
  'assalam',
  'shukriya',
  'madad',
  'subah',
  'jumma',
  'imtihan',
  'parcha',
  'fees',
]);

/**
 * Bilingual English & Roman Urdu semantic synonym expansion table with weights.
 */
const BILINGUAL_EXPANSION: Record<string, { terms: string[]; weight: number }> = {
  // Timings
  timings: { terms: ['timing', 'time', 'hours', 'waqt', 'winter', 'summer'], weight: 1.2 },
  timing: { terms: ['timings', 'time', 'hours', 'waqt'], weight: 1.2 },
  waqt: { terms: ['timing', 'time', 'hours', 'winter', 'summer'], weight: 1.35 },
  subah: { terms: ['timing', 'time', 'winter', 'summer', 'open'], weight: 1.25 },
  jumma: { terms: ['friday', 'timing', 'hours'], weight: 1.35 },
  kab: { terms: ['date', 'timing', 'holiday', 'ptm', 'exam', 'winter'], weight: 1.1 },

  // Location & Contact
  kahan: { terms: ['address', 'location', 'faisalabad', 'colony', '101-c', '130-c'], weight: 1.4 },
  kidhar: { terms: ['address', 'location', 'faisalabad', 'colony'], weight: 1.4 },
  raabta: { terms: ['phone', 'contact', 'number', 'email'], weight: 1.4 },
  rabta: { terms: ['phone', 'contact', 'number', 'email'], weight: 1.4 },
  number: { terms: ['phone', 'contact', 'psid'], weight: 1.15 },
  satyana: { terms: ['address', 'location', 'colony', 'faisalabad'], weight: 1.25 },
  branch: { terms: ['101-c', '130-c', 'wing', 'girls', 'boys', 'campus'], weight: 1.25 },

  // Fees & Challan
  paisa: { terms: ['fee', 'fees', 'pkr', 'amount', 'challan'], weight: 1.35 },
  paise: { terms: ['fee', 'fees', 'pkr', 'amount', 'challan'], weight: 1.35 },
  kitni: { terms: ['fee', 'fees', 'amount', 'pkr'], weight: 1.2 },
  kitna: { terms: ['fee', 'fees', 'amount', 'pkr'], weight: 1.2 },
  fees: { terms: ['fee', 'challan', 'payment', 'psid', '1link', 'kuickpay'], weight: 1.25 },
  fee: { terms: ['fees', 'challan', 'payment', 'psid', '1link'], weight: 1.25 },
  psid: { terms: ['1link', 'kuickpay', 'challan', 'fee', 'payment'], weight: 1.4 },
  voucher: { terms: ['challan', 'fee', 'payment', 'bank', 'psid'], weight: 1.25 },

  // Admissions
  dakhla: { terms: ['admission', 'apply', 'documents', 'playgroup', 'matric'], weight: 1.45 },
  admissions: { terms: ['admission', 'apply', 'documents', 'wings'], weight: 1.25 },
  form: { terms: ['admission', 'documents', 'b-form', 'apply'], weight: 1.15 },

  // Holidays, PTM & Exams
  chutti: { terms: ['holiday', 'vacation', 'leave', 'attendance', 'timing'], weight: 1.35 },
  chutiyan: { terms: ['holiday', 'vacation', 'winter', 'exam'], weight: 1.45 },
  chuttiyan: { terms: ['holiday', 'vacation', 'winter', 'exam'], weight: 1.45 },
  imtihan: { terms: ['exam', 'pre-board', 'bise', 'paper', 'result'], weight: 1.4 },
  parcha: { terms: ['exam', 'paper', 'pre-board', 'bise'], weight: 1.35 },
  exams: { terms: ['exam', 'pre-board', 'bise', 'result'], weight: 1.25 },

  // Attendance & Leave
  hazri: { terms: ['attendance', 'leave', 'absent', 'medical'], weight: 1.45 },
  leave: { terms: ['attendance', 'medical', 'absent', 'application'], weight: 1.25 },

  // Timetable & Wings
  schedule: { terms: ['timetable', 'timing', 'exam', 'ptm'], weight: 1.15 },
  timetable: { terms: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'class', 'timing'], weight: 1.25 },
  principal: { terms: ['riffat', 'faculty', '101-c', 'campus', 'wings'], weight: 1.3 },
  labs: { terms: ['lab', 'stem', 'robotics', '101-c', '130-c'], weight: 1.25 },
};

function detectQueryLanguage(rawTokens: string[]): 'en' | 'roman-ur' | 'bilingual' {
  if (rawTokens.length === 0) return 'en';
  let romanUrduHits = 0;
  for (const token of rawTokens) {
    if (ROMAN_URDU_MARKERS.has(token)) {
      romanUrduHits += 1;
    }
  }
  if (romanUrduHits === 0) return 'en';
  if (romanUrduHits >= Math.max(2, Math.ceil(rawTokens.length * 0.6))) return 'roman-ur';
  return 'bilingual';
}

interface WeightedToken {
  term: string;
  weight: number;
  isOriginal: boolean;
}

function extractWeightedTokens(cleanQuery: string): {
  rawTokens: string[];
  meaningfulTokens: string[];
  weightedTokens: WeightedToken[];
} {
  const rawTokens = cleanQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const meaningfulTokens = rawTokens.filter((w) => !STOPWORDS.has(w));
  const tokenMap = new Map<string, WeightedToken>();

  for (const token of meaningfulTokens) {
    const existing = tokenMap.get(token);
    const expansion = BILINGUAL_EXPANSION[token];
    const baseWeight = expansion ? expansion.weight : 1.0;

    if (!existing || baseWeight > existing.weight) {
      tokenMap.set(token, { term: token, weight: baseWeight, isOriginal: true });
    }

    if (expansion) {
      for (const synonym of expansion.terms) {
        if (!tokenMap.has(synonym)) {
          tokenMap.set(synonym, {
            term: synonym,
            weight: Math.max(0.75, baseWeight * 0.72),
            isOriginal: false,
          });
        }
      }
    }
  }

  return {
    rawTokens,
    meaningfulTokens,
    weightedTokens: Array.from(tokenMap.values()),
  };
}

/**
 * Grounded Al Ghafoor Campus RAG Retrieval Engine.
 * Performs stopword filtering, bilingual English/Roman Urdu keyword weighting,
 * relevance scoring (0–99%), and live structured synthesis with cited source docs.
 */
export function queryCampusRag(
  query: string,
  options?: RagQueryOptions
): RagQueryResponse {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const cleanQuery = sanitizeText(query, 280);
  const normalizedQuery = cleanQuery.toLowerCase();
  const role: UserRole = options?.role ?? 'student';
  const docs = options?.documents && options.documents.length > 0 ? options.documents : CAMPUS_RAG_DOCUMENTS;
  const challans = options?.challans && options.challans.length > 0 ? options.challans : INITIAL_CHALLANS;
  const notices = options?.notices && options.notices.length > 0 ? options.notices : CAMPUS_NOTICES;

  const { rawTokens, meaningfulTokens, weightedTokens } = extractWeightedTokens(cleanQuery);
  const detectedLanguage = detectQueryLanguage(rawTokens);

  if (!cleanQuery || meaningfulTokens.length === 0) {
    const fallbackDoc = docs[0];
    const elapsed = Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime));
    return {
      query: cleanQuery,
      normalizedQuery,
      answer: `Please ask a specific question about ${CAMPUS_INFO.campusName} in English or Roman Urdu — for example, school timings, 1Link PSID fee challan, PTM schedule, winter break, admissions documents, or Grade 10 timetable.`,
      highlights: [
        `Campus Helplines: ${CAMPUS_INFO.phones.join(' / ')}`,
        `Indexed Campus Documents: ${docs.length} verified records available`,
      ],
      citations: fallbackDoc
        ? [{ doc: fallbackDoc, relevance: 0, confidence: 0, matchedKeywords: [] }]
        : [],
      topRelevance: 0,
      detectedLanguage,
      responseTimeMs: elapsed,
    };
  }

  // Score every indexed document
  const scoredDocs = docs
    .map((doc) => {
      const titleLower = doc.title.toLowerCase();
      const contentLower = doc.content.toLowerCase();
      const categoryLower = doc.category.toLowerCase();
      const matchedKeywordSet = new Set<string>();

      let rawScore = 0;

      for (const { term, weight, isOriginal } of weightedTokens) {
        let matchedThisTerm = false;

        for (const kw of doc.keywords) {
          if (kw === term) {
            rawScore += (isOriginal ? 6.0 : 3.8) * weight;
            matchedKeywordSet.add(kw);
            matchedThisTerm = true;
            break;
          }
          if (term.length >= 3 && (kw.includes(term) || term.includes(kw))) {
            rawScore += (isOriginal ? 4.0 : 2.5) * weight;
            matchedKeywordSet.add(kw);
            matchedThisTerm = true;
            break;
          }
        }

        if (titleLower.includes(term)) {
          rawScore += (isOriginal ? 3.8 : 2.2) * weight;
          if (!matchedThisTerm) matchedKeywordSet.add(term);
        }

        if (categoryLower.includes(term)) {
          rawScore += (isOriginal ? 2.2 : 1.2) * weight;
        }

        if (contentLower.includes(term)) {
          rawScore += (isOriginal ? 1.6 : 0.9) * weight;
        }
      }

      // High-precision domain phrase boosts (English + Roman Urdu)
      if (
        doc.id === 'doc-timings-02' &&
        /(timing|time|waqt|friday|jumma|winter timing|summer timing|school open|school close|subah)/.test(
          normalizedQuery
        )
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-fees-03' &&
        /(fee|challan|psid|1link|kuickpay|bank|pkr|14,850|14850|paisa|paise|voucher)/.test(
          normalizedQuery
        )
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-exams-04' &&
        /(ptm|winter break|vacation|chutiyan|chuttiyan|pre-board|bise|exam|imtihan|holiday|result|report)/.test(
          normalizedQuery
        )
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-campus-01' &&
        /(address|location|phone|contact|number|email|kahan|kidhar|satyana|colony|raabta|rabta)/.test(
          normalizedQuery
        )
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-admissions-05' &&
        /(admission|dakhla|document|b-form|cnic|playgroup|montessori|apply)/.test(normalizedQuery)
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-attendance-06' &&
        /(attendance|hazri|leave|medical|uniform|85%|absent)/.test(normalizedQuery)
      ) {
        rawScore += 9;
      }
      if (
        doc.id === 'doc-wings-07' &&
        /(101-c|130-c|boys campus|girls campus|principal|riffat|stem lab|robotics|strength|faculty|branch)/.test(
          normalizedQuery
        )
      ) {
        rawScore += 9;
      }

      return {
        doc,
        rawScore,
        matchedKeywords: Array.from(matchedKeywordSet).slice(0, 6),
      };
    })
    .sort((a, b) => b.rawScore - a.rawScore);

  const positiveMatches = scoredDocs.filter((item) => item.rawScore > 0);
  const topScore = positiveMatches[0]?.rawScore ?? 0;

  // Convert raw BM25-like score to calibrated 0–99% relevance score
  const toRelevancePercent = (rawScore: number, rankIndex: number): number => {
    if (rawScore <= 0) return 0;
    // Smooth logarithmic saturation capped strictly at 99%
    const saturated = 62 + Math.round(37 * (1 - Math.exp(-rawScore / 14)));
    const rankPenalty = rankIndex * 4;
    const relativeFactor = topScore > 0 ? Math.max(0.78, rawScore / topScore) : 1;
    const adjusted = Math.round(saturated * relativeFactor) - rankPenalty;
    return Math.max(12, Math.min(99, adjusted));
  };

  const topCitations: RagCitation[] =
    positiveMatches.length > 0
      ? positiveMatches.slice(0, 2).map((item, idx) => {
          const relevance = toRelevancePercent(item.rawScore, idx);
          return {
            doc: item.doc,
            relevance,
            confidence: relevance,
            matchedKeywords: item.matchedKeywords,
          };
        })
      : [
          {
            doc: docs[0],
            relevance: 42,
            confidence: 42,
            matchedKeywords: [],
          },
        ];

  const primaryDoc = topCitations[0].doc;
  const topRelevance = topCitations[0].relevance;
  const isTimetableQuery =
    /(timetable|schedule|monday|tuesday|wednesday|thursday|friday|classes|period|lecture|class schedule)/.test(
      normalizedQuery
    );

  const finish = (
    answer: string,
    highlights: string[],
    citations: RagCitation[] = topCitations
  ): RagQueryResponse => {
    const elapsed = Math.max(
      1,
      Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime)
    );
    return {
      query: cleanQuery,
      normalizedQuery,
      answer,
      highlights,
      citations,
      topRelevance: citations[0]?.relevance ?? topRelevance,
      detectedLanguage,
      responseTimeMs: elapsed,
    };
  };

  // Live structured synthesis: Weekly Timetable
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
      jumma: 'Fri',
    };
    const matchedDayKey = Object.keys(dayMap).find((k) => normalizedQuery.includes(k));
    const targetDay = matchedDayKey ? dayMap[matchedDayKey] : 'Mon';
    const slots = WEEKLY_TIMETABLE.filter((s) => s.day === targetDay);
    const timingsDoc = docs.find((d) => d.id === 'doc-timings-02') ?? primaryDoc;
    const timetableCitations: RagCitation[] = [
      {
        doc: timingsDoc,
        relevance: 95,
        confidence: 95,
        matchedKeywords: ['timing', targetDay.toLowerCase(), 'winter'],
      },
      ...(primaryDoc.id !== timingsDoc.id
        ? [{ ...topCitations[0], relevance: Math.min(89, topCitations[0].relevance), confidence: Math.min(89, topCitations[0].relevance) }]
        : []),
    ];

    return finish(
      `Here is the live Grade 10 Emerald timetable for ${targetDay} at ${CAMPUS_INFO.campusName}, synchronized with the active Winter Timings Policy (${CAMPUS_INFO.timings.winter}):`,
      slots.map((s) => `${s.time} · ${s.subject} (${s.teacher} — ${s.room})`),
      timetableCitations
    );
  }

  // Live structured synthesis: Fee Challans (grounded in current persisted ledger!)
  if (primaryDoc.id === 'doc-fees-03') {
    const dueChallan = challans.find((c) => c.status === 'due');
    const latestPaid = challans.find((c) => c.status === 'paid');
    const focusChallan = dueChallan ?? challans[0];

    if (!dueChallan && latestPaid) {
      return finish(
        `Great news — all due fee challans in your ${CAMPUS_INFO.campusName} ledger are settled! Your most recent payment (${latestPaid.month} · ${latestPaid.challanNo}) is verified paid.`,
        [
          `Latest Settled Challan: ${latestPaid.month} · PKR ${latestPaid.totalAmount.toLocaleString('en-PK')} (${latestPaid.paidDate ?? 'Verified Paid'})`,
          `Standard Monthly Breakdown: Tuition PKR 12,500 + Computer Lab PKR 1,350 + Activity PKR 1,000`,
          `Channels: 1Link / KuickPay (18-digit PSID), HBL Konnect, or Bank Al-Habib`,
        ]
      );
    }

    return finish(
      `For ${CAMPUS_INFO.campusName} (${CAMPUS_INFO.academicSession}), monthly challans are due by the 15th of each month. Your active ${focusChallan.month} challan (${focusChallan.challanNo}) is ready for instant digital payment via 1Link / KuickPay or Bank Al-Habib.`,
      [
        `Active Challan Amount: PKR ${focusChallan.totalAmount.toLocaleString('en-PK')} (Tuition ${focusChallan.tuitionFee.toLocaleString('en-PK')} + Lab ${focusChallan.computerLabFee.toLocaleString('en-PK')} + Activity ${focusChallan.activityFee.toLocaleString('en-PK')})`,
        `18-Digit 1Link PSID: ${focusChallan.psid}`,
        `Due Date: ${focusChallan.dueDate} · Channel: ${focusChallan.bankChannel}`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-timings-02') {
    return finish(
      `Al Ghafoor Campus currently follows the Winter Timings Schedule (Nov–Feb). Campus gates at both 101-C and 130-C open 20 minutes prior to morning assembly.`,
      [
        `Winter Timings (Active): ${CAMPUS_INFO.timings.winter}`,
        `Summer Timings (Mar–Oct): ${CAMPUS_INFO.timings.summer}`,
        `Location: ${CAMPUS_INFO.address}`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-exams-04') {
    const ptmNotice = notices.find((n) => n.category === 'PTM');
    const holidayNotice = notices.find((n) => n.category === 'Holidays');
    return finish(
      `Here are the confirmed upcoming academic dates, Winter Term PTM schedule, and holiday calendar retrieved from live Al Ghafoor Campus circulars:`,
      [
        `Winter Term PTM: ${ptmNotice?.date ?? '19 Dec 2026 · 09:00 AM – 01:30 PM'}`,
        `STEM & Robotics Exhibition: 22 Dec 2026 · Main Auditorium`,
        `Winter Break: ${holidayNotice?.date ?? '25 Dec 2026 – 04 Jan 2027'} (Classes resume 5 Jan 2027)`,
        `BISE Faisalabad Pre-Board Exams: Starting 11 Jan 2027`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-campus-01') {
    return finish(
      `${CAMPUS_INFO.fullTitle} is an officially approved flagship campus of ${CAMPUS_INFO.brandName} (${CAMPUS_INFO.parentProject}). Reach our People's Colony No. 1 campus desks directly below:`,
      [
        `Pre-School & Girls Campus: 101-C, People's Colony No. 1 · Tel: ${CAMPUS_INFO.phones[0]}`,
        `Boys Campus: 130-C, People's Colony No. 1 · Tel: ${CAMPUS_INFO.phones[1]}`,
        `Official Email: ${CAMPUS_INFO.email} · Campus Code: ${CAMPUS_INFO.campusCode}`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-admissions-05') {
    return finish(
      `Admissions for ${CAMPUS_INFO.academicSession} are open across both Al Ghafoor branches (101-C Pre-School & Girls and 130-C Boys) under the Beaconhouse curriculum framework.`,
      [
        `Academic Wings: ${CAMPUS_INFO.wings.join(' · ')}`,
        `Required Documents: Child B-Form copy, 2 passport photos, parent CNIC copy & previous school leaving certificate (Grade 1+)`,
        `Admissions Desk: ${CAMPUS_INFO.phones.join(' / ')}`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-attendance-06') {
    return finish(
      `Al Ghafoor Campus requires at least 85% term attendance for BISE registration and Academic Excellence Awards. Leave applications can be filed digitally in the Attendance tab before 9:00 AM.`,
      [
        `Minimum Attendance Threshold: 85% per academic term`,
        `Medical Leave Policy: Medical certificate required for 2 or more consecutive days`,
        `Active Portal Session: ${ROLE_PROFILES[role].label} (${ROLE_PROFILES[role].name})`,
      ]
    );
  }

  if (primaryDoc.id === 'doc-wings-07') {
    return finish(
      `${CAMPUS_INFO.campusName} operates two coordinated branches in People's Colony No. 1 under Principal Mrs. Riffat Jabeen, serving 1,240 students with 84 faculty members.`,
      DUAL_CAMPUS_METRICS.map(
        (b) =>
          `${b.name} (${b.branchCode}): ${b.enrolledStudents} students · ${b.facultyCount} faculty · ${b.activeLabs} Labs · Tel: ${b.phone}`
      )
    );
  }

  return finish(
    `I searched the Al Ghafoor Campus Knowledge Base for "${cleanQuery}". Here is the closest verified policy (${primaryDoc.title}): ${primaryDoc.content}`,
    [
      `Campus Helplines: ${CAMPUS_INFO.phones.join(' / ')}`,
      `Try asking about school timings, 1Link PSID fee challan, PTM & winter break, 101-C / 130-C wings, or admissions.`,
    ]
  );
}

// ============================================================================
// 5. DOMAIN STATE PROCESSORS (IMMUTABLE & VALIDATED)
// ============================================================================

/**
 * Settles a fee challan via 1Link / KuickPay instant reconciliation.
 */
export function settleChallan(
  challans: FeeChallan[],
  challanId: string,
  settlementLabel = '10 Dec 2026 · 1Link Instant'
): ValidationResult<{ challans: FeeChallan[]; settled: FeeChallan }> {
  const existing = challans.find((c) => c.id === challanId);
  if (!existing) {
    return { ok: false, error: 'Selected fee challan could not be found in the ledger.' };
  }
  if (existing.status === 'paid') {
    return { ok: false, error: `${existing.month} challan is already marked as paid.` };
  }

  const settled: FeeChallan = {
    ...existing,
    status: 'paid',
    paidDate: settlementLabel,
    bankChannel: '1Link / KuickPay · Settled',
  };

  const nextChallans = challans.map((item) => (item.id === challanId ? settled : item));
  return { ok: true, data: { challans: nextChallans, settled } };
}

/**
 * Updates an assignment's workflow status (pending -> submitted -> graded).
 */
export function updateAssignmentStatus(
  assignments: AssignmentItem[],
  assignmentId: string,
  nextStatus: AssignmentItem['status'] = 'submitted',
  score?: string
): ValidationResult<{ assignments: AssignmentItem[]; updated: AssignmentItem }> {
  if (!ALLOWED_ASSIGNMENT_STATUSES.includes(nextStatus)) {
    return { ok: false, error: 'Invalid assignment status specified.' };
  }

  const existing = assignments.find((a) => a.id === assignmentId);
  if (!existing) {
    return { ok: false, error: 'Assignment item was not found.' };
  }

  const cleanScore = score !== undefined ? sanitizeText(score, 24) : existing.score;
  const updated: AssignmentItem = {
    ...existing,
    status: nextStatus,
    ...(cleanScore ? { score: cleanScore } : {}),
  };

  const nextAssignments = assignments.map((item) =>
    item.id === assignmentId ? updated : item
  );
  return { ok: true, data: { assignments: nextAssignments, updated } };
}

/**
 * Updates a student's daily attendance status in the Teacher class roster.
 */
export function updateRosterAttendance(
  roster: RosterStudent[],
  studentId: string,
  status: RosterAttendanceStatus
): ValidationResult<{ roster: RosterStudent[]; updated: RosterStudent }> {
  if (!ALLOWED_ROSTER_STATUSES.includes(status)) {
    return { ok: false, error: 'Invalid attendance status. Must be present, late, or absent.' };
  }

  const existing = roster.find((s) => s.id === studentId);
  if (!existing) {
    return { ok: false, error: 'Student not found in active class roster.' };
  }

  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const gateLabel = existing.campusWing === '130-C Boys' ? '130-C Gate' : 'Gate 1';
  const lastCheckIn =
    status === 'present'
      ? `${nowTime} · ${gateLabel} (Verified)`
      : status === 'late'
        ? `${nowTime} · Marked Late`
        : 'Absent · Marked by Faculty';

  const updated: RosterStudent = {
    ...existing,
    attendanceStatus: status,
    lastCheckIn,
  };

  const nextRoster = roster.map((student) => (student.id === studentId ? updated : student));
  return { ok: true, data: { roster: nextRoster, updated } };
}

/**
 * Updates an admission applicant's workflow stage across 101-C or 130-C queues.
 */
export function updateAdmissionApplicationStatus(
  admissions: AdmissionApplicant[],
  applicantId: string,
  nextStatus: AdmissionStatus
): ValidationResult<{ admissions: AdmissionApplicant[]; updated: AdmissionApplicant }> {
  if (!ALLOWED_ADMISSION_STATUSES.includes(nextStatus)) {
    return { ok: false, error: 'Invalid admission workflow status.' };
  }

  const existing = admissions.find((a) => a.id === applicantId);
  if (!existing) {
    return { ok: false, error: 'Admission application record not found.' };
  }

  const updated: AdmissionApplicant = {
    ...existing,
    status: nextStatus,
  };

  const nextAdmissions = admissions.map((item) => (item.id === applicantId ? updated : item));
  return { ok: true, data: { admissions: nextAdmissions, updated } };
}

/**
 * Validates and publishes a new official Campus Notice to the noticeboard feed.
 */
export function publishCampusNotice(
  notices: CampusNotice[],
  input: CampusNoticeInput
): ValidationResult<{ notices: CampusNotice[]; created: CampusNotice }> {
  const validation = validateCampusNotice(input);
  if (!validation.ok) {
    return validation;
  }

  const created: CampusNotice = {
    id: `n-${Date.now().toString(36)}`,
    title: validation.data.title,
    category: validation.data.category,
    date: validation.data.date,
    summary: validation.data.summary,
    author: validation.data.author,
    pinned: Boolean(validation.data.pinned),
  };

  return {
    ok: true,
    data: {
      notices: [created, ...notices],
      created,
    },
  };
}

/**
 * Validates and logs a digital Leave Request to the attendance register.
 */
export function createLeaveRequestRecord(
  leaveRequests: LeaveRequest[],
  input: LeaveRequestInput,
  studentName = ROLE_PROFILES.student.name,
  studentId = ROLE_PROFILES.student.campusId
): ValidationResult<{ leaveRequests: LeaveRequest[]; created: LeaveRequest }> {
  const validation = validateLeaveRequest(input);
  if (!validation.ok) {
    return validation;
  }

  const randomCode = Math.floor(1000 + Math.random() * 8999);
  const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const created: LeaveRequest = {
    id: `lv-${Date.now().toString(36)}`,
    refId: `LV-2026-${randomCode}`,
    studentName: sanitizeText(studentName, 80) || ROLE_PROFILES.student.name,
    studentId: sanitizeText(studentId, 32) || ROLE_PROFILES.student.campusId,
    category: validation.data.category,
    effectiveDate: validation.data.effectiveDate,
    reason: validation.data.reason,
    submittedByRole: validation.data.submittedByRole ?? 'student',
    approvingAuthority: 'Ms. Sadia Mehmood',
    status: 'pending',
    submittedAt: `10 Dec 2026 · ${nowLabel}`,
  };

  return {
    ok: true,
    data: {
      leaveRequests: [created, ...leaveRequests],
      created,
    },
  };
}
