export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type PortalTab =
  | 'overview'
  | 'academics'
  | 'attendance'
  | 'fees'
  | 'campus'
  | 'assistant'
  | 'admin-students'
  | 'admin-teachers'
  | 'admin-classes'
  | 'admin-announcements'
  | 'admin-settings'
  | 'teacher-students'
  | 'teacher-classes'
  | 'teacher-academic-progress'
  | 'teacher-homework'
  | 'teacher-attendance'
  | 'teacher-fees-assignments'
  | 'teacher-assignments'
  | 'teacher-exams'
  | 'teacher-messages-ptm'
  | 'teacher-announcements'
  | 'teacher-settings'
  | 'student-courses'
  | 'student-homework'
  | 'student-timetable'
  | 'student-attendance'
  | 'student-exams'
  | 'student-library'
  | 'student-announcements'
  | 'student-settings';

export interface RoleProfile {
  role: UserRole;
  label: string;
  tagline: string;
  name: string;
  campusId: string;
  gradeOrDept: string;
  sectionOrWing: string;
  initials: string;
  accentFrom: string;
  accentTo: string;
  accentHex: string;
  email: string;
  quickStats: {
    label: string;
    value: string;
    trend: string;
    positive?: boolean;
  }[];
}

export interface SubjectResult {
  id: string;
  subject: string;
  code: string;
  teacher: string;
  term1: number;
  term2: number;
  finalScore: number;
  maxScore: number;
  grade: string;
  remarks: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  time: string;
  subject: string;
  teacher: string;
  room: string;
  type: 'core' | 'lab' | 'activity';
  isLive?: boolean;
}

export interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  teacher: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface AttendanceDay {
  date: string;
  dayNum: number;
  status: 'present' | 'absent' | 'late' | 'holiday' | 'weekend';
  note?: string;
}

export interface FeeChallan {
  id: string;
  challanNo: string;
  psid: string;
  month: string;
  dueDate: string;
  tuitionFee: number;
  computerLabFee: number;
  activityFee: number;
  totalAmount: number;
  status: 'paid' | 'due' | 'upcoming';
  paidDate?: string;
  bankChannel: string;
}

export interface CampusNotice {
  id: string;
  title: string;
  category: 'Academic' | 'Events' | 'PTM' | 'Holidays';
  date: string;
  summary: string;
  pinned?: boolean;
  author: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  experience: string;
  initials: string;
}

export interface RagDocument {
  id: string;
  title: string;
  category: string;
  updatedAt: string;
  keywords: string[];
  content: string;
}

// --- Extended Role-Specific & Service Domain Types ---

export type CampusBranchName = '101-C Pre-School & Girls' | '130-C Boys';

export type RosterAttendanceStatus = 'present' | 'absent' | 'late';

export interface RosterStudent {
  id: string;
  rollNo: string;
  name: string;
  campusWing: CampusBranchName;
  section: string;
  attendanceStatus: RosterAttendanceStatus;
  lastCheckIn: string;
  avgScore: number;
  pendingScripts: number;
  guardianPhone: string;
}

export interface GradingQueueItem {
  id: string;
  title: string;
  section: string;
  subject: string;
  submittedCount: number;
  totalStudents: number;
  gradedCount: number;
  dueLabel: string;
  status: 'needs-grading' | 'in-progress' | 'completed';
  priority: 'high' | 'medium' | 'low';
}

export interface PtmSlotInfo {
  id: string;
  date: string;
  timeSlot: string;
  room: string;
  campusWing: CampusBranchName;
  teacherName: string;
  teacherRole: string;
  wardName: string;
  agenda: string[];
}

export interface GuardianAlert {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  category: 'attendance' | 'academic' | 'finance' | 'ptm';
  severity: 'info' | 'success' | 'warning';
}

export interface CampusBranchMetrics {
  id: string;
  branchCode: string;
  name: CampusBranchName;
  address: string;
  phone: string;
  wings: string[];
  enrolledStudents: number;
  capacity: number;
  facultyCount: number;
  attendanceRate: number;
  feeCollectionRate: number;
  activeLabs: number;
  headName: string;
}

export type AdmissionStatus = 'pending' | 'interview' | 'approved' | 'waitlisted';

export interface AdmissionApplicant {
  id: string;
  applicationNo: string;
  studentName: string;
  guardianName: string;
  phone: string;
  targetGrade: string;
  campusBranch: CampusBranchName;
  appliedDate: string;
  documentsVerified: boolean;
  assessmentScore?: string;
  status: AdmissionStatus;
  notes?: string;
}

export type LeaveRequestCategory = 'Medical Leave' | 'Family Event' | 'Urgent Personal';

export type LeaveRequestStatus = 'pending' | 'approved' | 'reviewed';

export interface LeaveRequest {
  id: string;
  refId: string;
  studentName: string;
  studentId: string;
  category: LeaveRequestCategory;
  effectiveDate: string;
  reason: string;
  submittedByRole: UserRole;
  approvingAuthority: string;
  status: LeaveRequestStatus;
  submittedAt: string;
}

export interface LeaveRequestInput {
  category: LeaveRequestCategory;
  effectiveDate: string;
  reason: string;
  submittedByRole?: UserRole;
}

export interface CampusNoticeInput {
  title: string;
  category: CampusNotice['category'];
  date: string;
  summary: string;
  author: string;
  pinned?: boolean;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface RagCitation {
  doc: RagDocument;
  /** Relevance score normalized to 0–99% */
  relevance: number;
  /** Alias of relevance for backwards compatibility with UI citation chips */
  confidence: number;
  matchedKeywords: string[];
}

export interface RagQueryResponse {
  query: string;
  normalizedQuery: string;
  answer: string;
  highlights: string[];
  citations: RagCitation[];
  topRelevance: number;
  detectedLanguage: 'en' | 'roman-ur' | 'bilingual';
  responseTimeMs: number;
}

export interface PortalPersistedState {
  version: number;
  updatedAt: string;
  assignments: AssignmentItem[];
  challans: FeeChallan[];
  notices: CampusNotice[];
  leaveRequests: LeaveRequest[];
  ptmConfirmed: boolean;
  admissionsQueue: AdmissionApplicant[];
  teacherRoster: RosterStudent[];
}
