export interface StudentCourseItem {
  id: string;
  code: string;
  name: string;
  teacher: string;
  progress: number;
  nextTopic: string;
  topics: string[];
  files: string[];
}

export type StudentHomeworkStatus = 'Pending' | 'Submitted' | 'Graded';

export interface StudentHomeworkItem {
  id: number;
  subject: string;
  title: string;
  instructions: string;
  due: string;
  status: StudentHomeworkStatus;
  gradeInfo: string;
  attachmentName?: string;
  studentNote?: string;
}

export interface StudentTodayPeriod {
  id: string;
  time: string;
  subject: string;
  room: string;
  teacher: string;
  topic: string;
  status: 'Completed' | 'Live Period' | 'Up Next' | 'Upcoming';
}

export interface StudentWeeklySlot {
  time: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;
  tueLive?: boolean;
}

export interface StudentExamDateItem {
  date: string;
  subject: string;
  code: string;
  hall: string;
  scope: string;
}

export interface StudentSubjectAttendance {
  sub: string;
  teacher: string;
  held: number;
  att: number;
  pct: string;
}

export interface StudentExamSubject {
  name: string;
  max: number;
  marks: number;
  remark: string;
}

export interface StudentIssuedBook {
  id: string;
  title: string;
  author: string;
  due: string;
  renewed: boolean;
}

export interface StudentDigitalResource {
  id: string;
  type: 'Past Paper' | 'E-Book' | 'Video Lecture' | 'Study Guide';
  subject: string;
  title: string;
  meta: string;
}

export type StudentAnnouncementCategory = 'Exams' | 'Events' | 'Academic' | 'Holidays';

export interface StudentAnnouncementItem {
  id: number;
  category: StudentAnnouncementCategory;
  title: string;
  body: string;
  date: string;
  unread: boolean;
}

export interface StudentNotificationItem {
  id: string;
  title: string;
  highlight?: string;
  timeAgo: string;
  read: boolean;
  tone: 'royal' | 'amber' | 'emerald';
  targetTab: 'student-homework' | 'student-exams' | 'student-timetable';
}

export interface StudentProfileSettings {
  email: string;
  guardianContact: string;
  houseClub: string;
  homeworkReminders: boolean;
  examAlerts: boolean;
  highContrastMode: boolean;
}

export const STUDENT_IDENTITY = {
  name: 'Ayesha Tariq',
  studentId: 'EDU-FSD-26-0842',
  gradeSection: 'Grade 10-A',
  stream: 'Science Stream',
  rollNo: 'Roll #14',
  initials: 'AT',
  dateLabel: 'Tuesday, Dec 15, 2026',
  academicYear: '2026–2027',
  overallPct: '91.4%',
  gpa: '3.92 / 4.00',
  grade: 'A+',
  rank: 'Rank #3',
  attendanceRate: '95.8%',
  presentDays: 115,
  absentDays: 3,
  lateDays: 2,
  streakDays: 14,
  syllabusRevisionPct: 82,
};

export const STUDENT_STORAGE_KEYS = {
  homework: 'eduportal.student.homework.v1',
  issuedBooks: 'eduportal.student.issuedBooks.v1',
  announcements: 'eduportal.student.announcements.v1',
  settings: 'eduportal.student.settings.v1',
};

export const STUDENT_COURSES: StudentCourseItem[] = [
  {
    id: 'math',
    code: 'MTH-101',
    name: 'Mathematics',
    teacher: 'Mr. Adeel Chaudhry',
    progress: 84,
    nextTopic: 'Ch. 7: Trigonometric Identities & Proofs',
    topics: [
      'Ch. 5: Quadratic Equations (Completed)',
      'Ch. 6: Sets & Functions (Completed)',
      'Ch. 7: Trigonometry (In Progress)',
      'Ch. 8: Coordinate Geometry (Upcoming)',
    ],
    files: ['Trigonometry_Formulas_Sheet.pdf', 'Ch7_Practice_Problems_Solved.pdf'],
  },
  {
    id: 'phy',
    code: 'PHY-102',
    name: 'Physics',
    teacher: 'Prof. Sarah Jenkins',
    progress: 80,
    nextTopic: 'Ch. 6: Electromagnetic Induction',
    topics: [
      'Ch. 4: Electrostatics (Completed)',
      'Ch. 5: Current Electricity (Completed)',
      'Ch. 6: Electromagnetism (In Progress)',
      'Ch. 7: Introductory Electronics (Upcoming)',
    ],
    files: ['Electromagnetism_Lecture_Slides.pdf', 'Ohms_Law_Lab_Manual.pdf'],
  },
  {
    id: 'chem',
    code: 'CHM-103',
    name: 'Chemistry',
    teacher: 'Dr. Zubair Siddiqui',
    progress: 76,
    nextTopic: 'Ch. 6: Acids, Bases & Salts Titration',
    topics: [
      'Ch. 4: Structure of Molecules (Completed)',
      'Ch. 5: Physical States of Matter (Completed)',
      'Ch. 6: Solutions & Titration (In Progress)',
    ],
    files: ['Chemical_Bonding_Summary.pdf', 'Periodic_Table_Reference.pdf'],
  },
  {
    id: 'eng',
    code: 'ENG-104',
    name: 'English Literature',
    teacher: 'Mrs. Nadia Khan',
    progress: 86,
    nextTopic: 'Unit 5: Romantic Poetry & Essay Structure',
    topics: [
      'Unit 3: Modern Prose (Completed)',
      'Unit 4: Grammar & Synthesis (Completed)',
      'Unit 5: Poetry Appreciation (In Progress)',
    ],
    files: ['Essay_Writing_Rubric.pdf', 'Poetry_Annotations_Guide.pdf'],
  },
  {
    id: 'cs',
    code: 'CSC-105',
    name: 'Computer Science',
    teacher: 'Ms. Sadia Mehmood',
    progress: 90,
    nextTopic: 'Unit 6: Python File Handling & CSV Parsing',
    topics: [
      'Unit 4: Functions & Modules (Completed)',
      'Unit 5: Lists & Dictionaries (Completed)',
      'Unit 6: File I/O Operations (In Progress)',
    ],
    files: ['Python_File_Handling_CheatSheet.pdf', 'Sample_Exam_Programs.zip'],
  },
  {
    id: 'hist',
    code: 'HST-106',
    name: 'World History',
    teacher: 'Mr. Tariq Mehmood',
    progress: 78,
    nextTopic: 'Ch. 5: Industrial Revolution & Global Trade',
    topics: [
      'Ch. 3: Age of Exploration (Completed)',
      'Ch. 4: Constitutional Reforms (Completed)',
      'Ch. 5: Industrial Era (In Progress)',
    ],
    files: ['Industrial_Revolution_Timeline.pdf', 'Map_Study_Pack.pdf'],
  },
];

export const INITIAL_STUDENT_HOMEWORK: StudentHomeworkItem[] = [
  {
    id: 1,
    subject: 'Physics',
    title: 'Magnetic Fields & Solenoid Numericals',
    instructions: 'Solve Q1 to Q12 from Chapter 6 exercise and attach scanned PDF.',
    due: 'Tomorrow, Dec 16',
    status: 'Pending',
    gradeInfo: 'Awaiting submission',
  },
  {
    id: 2,
    subject: 'Mathematics',
    title: 'Trigonometric Identities Worksheet #8',
    instructions: 'Prove all 10 identities showing intermediate algebraic steps.',
    due: 'Dec 17, 2026',
    status: 'Pending',
    gradeInfo: 'Awaiting submission',
  },
  {
    id: 3,
    subject: 'Chemistry',
    title: 'Molarity & Solution Preparation Lab Notes',
    instructions: 'Complete observation table from Tuesday lab session.',
    due: 'Dec 18, 2026',
    status: 'Pending',
    gradeInfo: 'Awaiting submission',
  },
  {
    id: 4,
    subject: 'Computer Science',
    title: 'Python Student Gradebook Mini-Project',
    instructions: 'Submit .py source code implementing dictionary search.',
    due: 'Dec 12, 2026',
    status: 'Submitted',
    gradeInfo: 'Submitted on time • Under review',
  },
  {
    id: 5,
    subject: 'Physics',
    title: 'Ohm’s Law Verification Lab Report',
    instructions: 'Include V-I graph and percentage error calculation.',
    due: 'Dec 10, 2026',
    status: 'Graded',
    gradeInfo: '94 / 100 • Excellent circuit diagrams!',
  },
];

export const STUDENT_TODAY_PERIODS: StudentTodayPeriod[] = [
  {
    id: 'p1',
    time: '08:30 AM – 09:20 AM',
    subject: 'Mathematics',
    room: 'Room 204',
    teacher: 'Mr. Adeel Chaudhry',
    topic: 'Trigonometry',
    status: 'Completed',
  },
  {
    id: 'p2',
    time: '10:30 AM – 11:20 AM',
    subject: 'Physics',
    room: 'Physics Lab 02',
    teacher: 'Prof. Sarah Jenkins',
    topic: 'Electromagnetism',
    status: 'Live Period',
  },
  {
    id: 'p3',
    time: '11:30 AM – 12:20 PM',
    subject: 'Computer Science',
    room: 'IT Lab 01',
    teacher: 'Ms. Sadia Mehmood',
    topic: 'Python File I/O',
    status: 'Up Next',
  },
  {
    id: 'p4',
    time: '01:00 PM – 01:50 PM',
    subject: 'English Literature',
    room: 'Room 204',
    teacher: 'Mrs. Nadia Khan',
    topic: 'Poetry Analysis',
    status: 'Upcoming',
  },
];

export const STUDENT_SUBJECT_PERFORMANCE = [
  { label: 'Mathematics', shortLabel: 'Math', myScore: 92, classAvg: 80 },
  { label: 'Physics', shortLabel: 'Physics', myScore: 94, classAvg: 78 },
  { label: 'Chemistry', shortLabel: 'Chem', myScore: 88, classAvg: 77 },
  { label: 'English', shortLabel: 'English', myScore: 89, classAvg: 82 },
  { label: 'Comp. Sci', shortLabel: 'Comp. Sci', myScore: 96, classAvg: 84 },
  { label: 'History', shortLabel: 'History', myScore: 89, classAvg: 81 },
];

export const STUDENT_MONTHLY_PROGRESS = [
  { month: 'Jul', myScore: 86, classAvg: 79 },
  { month: 'Aug', myScore: 88, classAvg: 80 },
  { month: 'Sep', myScore: 89, classAvg: 80 },
  { month: 'Oct', myScore: 90, classAvg: 81 },
  { month: 'Nov', myScore: 91, classAvg: 80 },
  { month: 'Dec', myScore: 91.4, classAvg: 81 },
];

export const STUDENT_WEEKLY_TIMETABLE: StudentWeeklySlot[] = [
  {
    time: '08:30 – 09:20',
    mon: 'Physics',
    tue: 'Mathematics',
    wed: 'Chemistry',
    thu: 'English',
    fri: 'Comp. Sci',
    sat: 'Physics Lab',
  },
  {
    time: '09:30 – 10:20',
    mon: 'Mathematics',
    tue: 'English',
    wed: 'Physics',
    thu: 'Chemistry',
    fri: 'Mathematics',
    sat: 'Comp. Lab',
  },
  {
    time: '10:30 – 11:20',
    mon: 'Chemistry',
    tue: 'Physics (Live)',
    wed: 'Comp. Sci',
    thu: 'World History',
    fri: 'English',
    sat: 'Library',
    tueLive: true,
  },
  {
    time: '11:30 – 12:20',
    mon: 'English',
    tue: 'Comp. Sci',
    wed: 'Mathematics',
    thu: 'Physics',
    fri: 'World History',
    sat: 'Sports / Club',
  },
];

export const STUDENT_EXAM_DATESHEET: StudentExamDateItem[] = [
  {
    date: 'Sun, Dec 20, 2026',
    subject: 'Physics Paper I',
    code: 'PHY-102',
    hall: 'Main Hall A • Seat 14',
    scope: 'Chapters 1 to 6',
  },
  {
    date: 'Tue, Dec 22, 2026',
    subject: 'Mathematics Paper I',
    code: 'MTH-101',
    hall: 'Main Hall A • Seat 14',
    scope: 'Chapters 1 to 7',
  },
  {
    date: 'Thu, Dec 24, 2026',
    subject: 'Chemistry Theory',
    code: 'CHM-103',
    hall: 'Science Block • Seat 09',
    scope: 'Chapters 1 to 6',
  },
  {
    date: 'Sat, Dec 26, 2026',
    subject: 'Computer Science',
    code: 'CSC-105',
    hall: 'IT Lab 01 • Workstation 14',
    scope: 'Units 1 to 6 (Python)',
  },
];

// Dec 2026 starts on Tuesday (1 leading null for Monday)
export const STUDENT_DEC_CALENDAR: (('P' | 'A' | 'L' | 'H') | null)[] = [
  null,
  'P', 'P', 'P', 'P', 'P', 'H',
  'P', 'P', 'L', 'P', 'P', 'H',
  'P', 'P', 'A', 'P', 'P', 'H',
  'P', 'P', 'P', 'P', 'P', 'H',
  'P', 'P', 'P', 'H', 'H', 'H', 'H',
];

export const STUDENT_SUBJECT_ATTENDANCE: StudentSubjectAttendance[] = [
  { sub: 'Mathematics', teacher: 'Mr. Adeel Chaudhry', held: 24, att: 23, pct: '95.8%' },
  { sub: 'Physics', teacher: 'Prof. Sarah Jenkins', held: 24, att: 24, pct: '100%' },
  { sub: 'Chemistry', teacher: 'Dr. Zubair Siddiqui', held: 20, att: 19, pct: '95.0%' },
  { sub: 'Computer Science', teacher: 'Ms. Sadia Mehmood', held: 20, att: 19, pct: '95.0%' },
  { sub: 'English Literature', teacher: 'Mrs. Nadia Khan', held: 18, att: 17, pct: '94.4%' },
];

export const STUDENT_EXAM_SUBJECTS_BASE: StudentExamSubject[] = [
  { name: 'Computer Science', max: 100, marks: 96, remark: 'Top score in Python practical' },
  { name: 'Physics', max: 100, marks: 94, remark: 'Strong conceptual clarity' },
  { name: 'Mathematics', max: 100, marks: 92, remark: 'Consistent problem-solving accuracy' },
  { name: 'English Literature', max: 100, marks: 89, remark: 'Well-structured analytical essays' },
  { name: 'World History', max: 100, marks: 89, remark: 'Thorough historical timelines' },
  { name: 'Chemistry', max: 100, marks: 88, remark: 'Good lab accuracy' },
];

export const INITIAL_STUDENT_ISSUED_BOOKS: StudentIssuedBook[] = [
  {
    id: 'LIB-402',
    title: 'Concepts of Modern Physics (Vol. 2)',
    author: 'Arthur Beiser',
    due: 'Dec 22, 2026',
    renewed: false,
  },
  {
    id: 'LIB-719',
    title: 'Python Crash Course (3rd Edition)',
    author: 'Eric Matthes',
    due: 'Dec 26, 2026',
    renewed: false,
  },
];

export const STUDENT_DIGITAL_RESOURCES: StudentDigitalResource[] = [
  {
    id: 'res-1',
    type: 'Past Paper',
    subject: 'Physics',
    title: 'Grade 10 Mid-Term Past Papers (2021–2025)',
    meta: 'PDF Bundle • 4.2 MB',
  },
  {
    id: 'res-2',
    type: 'E-Book',
    subject: 'Mathematics',
    title: 'Advanced High School Trigonometry & Algebra',
    meta: 'Interactive PDF • 312 Pages',
  },
  {
    id: 'res-3',
    type: 'Video Lecture',
    subject: 'Computer Science',
    title: 'Python File I/O & Exception Handling Masterclass',
    meta: 'HD Video • 42 mins',
  },
  {
    id: 'res-4',
    type: 'Past Paper',
    subject: 'Chemistry',
    title: 'Solved Stoichiometry & Titration Question Bank',
    meta: 'PDF • 2.8 MB',
  },
  {
    id: 'res-5',
    type: 'Study Guide',
    subject: 'English',
    title: 'Critical Essay Writing & Comprehension Handbook',
    meta: 'PDF • 1.9 MB',
  },
  {
    id: 'res-6',
    type: 'Video Lecture',
    subject: 'Physics',
    title: 'Electromagnetic Induction 3D Lab Simulation',
    meta: 'HD Video • 28 mins',
  },
];

export const INITIAL_STUDENT_ANNOUNCEMENTS: StudentAnnouncementItem[] = [
  {
    id: 1,
    category: 'Exams',
    title: 'Term 1 Mid-Term Examination Hall Tickets Issued',
    body: 'Students can download their verified Mid-Term Admit Cards from the Class Timetable section. Report 20 minutes early.',
    date: 'Today, 09:00 AM',
    unread: true,
  },
  {
    id: 2,
    category: 'Events',
    title: 'Inter-House Robotics & Science Fair Registrations',
    body: 'Team submissions for the annual STEM exhibition close this Friday. Contact Ms. Sadia Mehmood in IT Lab 01.',
    date: 'Yesterday',
    unread: true,
  },
  {
    id: 3,
    category: 'Academic',
    title: 'Extra Revision Clinics for Grade 10 Physics & Math',
    body: 'Optional after-school doubt-clearing sessions will run from 02:15 PM to 03:15 PM in Room 204.',
    date: 'Dec 12, 2026',
    unread: false,
  },
  {
    id: 4,
    category: 'Holidays',
    title: 'Winter Break Schedule (Dec 28 – Jan 05)',
    body: 'Campus will remain closed for Winter Vacation starting Dec 28. Classes resume on Wednesday, Jan 06, 2027.',
    date: 'Dec 09, 2026',
    unread: false,
  },
];

export const INITIAL_STUDENT_NOTIFICATIONS: StudentNotificationItem[] = [
  {
    id: 'stu-n1',
    title: "Prof. Sarah Jenkins graded your Ohm's Law Lab Report",
    highlight: '94/100',
    timeAgo: '25 mins ago',
    read: false,
    tone: 'royal',
    targetTab: 'student-homework',
  },
  {
    id: 'stu-n2',
    title: 'Reminder: Physics Magnetic Fields homework due tomorrow.',
    timeAgo: '2 hours ago',
    read: false,
    tone: 'amber',
    targetTab: 'student-homework',
  },
  {
    id: 'stu-n3',
    title: 'Mid-Term Examination Hall Ticket is now available.',
    timeAgo: 'Yesterday',
    read: true,
    tone: 'emerald',
    targetTab: 'student-timetable',
  },
];

export const INITIAL_STUDENT_SETTINGS: StudentProfileSettings = {
  email: 'ayesha.tariq@alghafoor.educators.edu.pk',
  guardianContact: 'Mr. Tariq Mahmood (+92 300 8419201)',
  houseClub: 'Falcon House • Robotics Club',
  homeworkReminders: true,
  examAlerts: true,
  highContrastMode: false,
};

export function readStudentStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStudentStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('student-workspace-sync', { detail: { key } }));
  } catch {
    // ignore storage quota errors
  }
}
