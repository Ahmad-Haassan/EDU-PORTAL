export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type PortalTab =
  | 'overview'
  | 'academics'
  | 'attendance'
  | 'fees'
  | 'campus'
  | 'assistant';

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
