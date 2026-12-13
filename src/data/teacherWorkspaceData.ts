export interface TeacherClassSection {
  id: string;
  code: string;
  classLabel: string; // e.g. "Grade 10-A"
  subject: string; // e.g. "Computer Science"
  fullTitle: string; // e.g. "Grade 10-A • Computer Science"
  scheduleDays: string;
  timeSlot: string;
  room: string;
  studentCount: number;
  syllabusPct: number;
  weeklyHours: number;
  lessonPlans: {
    id: string;
    week: string;
    topic: string;
    resources: string;
    completed: boolean;
  }[];
}

export interface TeacherStudentRecord {
  id: string;
  rollNo: string;
  name: string;
  initials: string;
  classId: string;
  classSection: string; // e.g. "Grade 10-A"
  attendancePct: number;
  avgScore: number;
  avgGrade: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  recentNote: string;
}

export interface TeacherSchedulePeriod {
  id: string;
  classId: string;
  timeRange: string;
  classTitle: string;
  topicAndRoom: string;
  status: 'Completed' | 'Live Now' | 'Upcoming';
  attendanceSummary?: string;
}

export interface TeacherTrendPoint {
  week: string;
  assessmentAvg: number;
  attendanceRate: number;
}

export interface TeacherSubmissionItem {
  id: string;
  assignmentId: string;
  studentName: string;
  initials: string;
  rollNo: string;
  classSection: string;
  homeworkTitle: string;
  fileName: string;
  submittedAgo: string;
  status: 'Pending' | 'Graded';
  score?: number;
  maxMarks: number;
  feedback?: string;
}

export interface TeacherAssignmentRecord {
  id: string;
  classId: string;
  classBadge: string; // e.g. "Grade 10-A • Computer Science"
  title: string;
  dueDate: string; // display e.g. "Dec 15, 2026"
  dueIso: string; // "2026-12-15"
  maxMarks: number;
  submittedCount: number;
  totalStudents: number;
  description: string;
  createdAt: string;
}

export type DailyAttendanceState = 'Present' | 'Absent' | 'Late';

export interface DailyAttendanceEntry {
  studentId: string;
  rollNo: string;
  name: string;
  classId: string;
  classSection: string;
  status: DailyAttendanceState;
  remarks: string;
}

export interface TeacherExamRow {
  id: string;
  rollNo: string;
  studentName: string;
  classId: string;
  classSection: string;
  theory: number; // max 70
  practical: number; // max 30
}

export interface TeacherAnnouncementItem {
  id: string;
  tag: string; // e.g. "Admin Notice", "Grade 10-B", "Faculty", "All My Classes"
  tagTone: 'admin' | 'class' | 'faculty' | 'all';
  title: string;
  message: string;
  timestamp: string;
  author: string;
  pinned?: boolean;
  isTeacherAuthored?: boolean;
}

export interface TeacherNotificationItem {
  id: string;
  title: string;
  highlight: string;
  timeAgo: string;
  type: 'submission' | 'notice' | 'attendance';
  read: boolean;
}

export interface TeacherProfileSettings {
  name: string;
  facultyId: string;
  designation: string;
  department: string;
  email: string;
  officeHours: string;
  phone: string;
  primaryRoom: string;
  notifications: {
    submissionAlerts: boolean;
    absenceParentSms: boolean;
    examDeadlineReminders: boolean;
    dailyTimetableDigest: boolean;
  };
}

export const TEACHER_STORAGE_KEYS = {
  classes: 'educators_teacher_classes_v1',
  studentsNotes: 'educators_teacher_student_notes_v1',
  attendance: 'educators_teacher_attendance_v1',
  assignments: 'educators_teacher_assignments_v1',
  submissions: 'educators_teacher_submissions_v1',
  exams: 'educators_teacher_exams_v1',
  announcements: 'educators_teacher_announcements_v1',
  settings: 'educators_teacher_settings_v1',
} as const;

export const TEACHER_IDENTITY = {
  name: 'Ms. Sadia Mehmood',
  initials: 'SM',
  facultyId: 'FAC-FSD-AG-119',
  designation: 'Senior Computer Science & STEM Lead',
  department: 'Department of STEM & Computing',
  email: 'sadia.mehmood@educators.edu.pk',
  officeHours: 'Mon–Thu, 03:00 PM – 04:30 PM',
  phone: '+92 300 7412890',
  primaryRoom: 'STEM Lab B · 101-C Block',
  campus: 'The Educators — Al Ghafoor Campus, Faisalabad',
  termLabel: 'Academic Term: 2026–27',
  todayDateLabel: 'Sunday, Dec 13, 2026',
};

export const INITIAL_TEACHER_CLASSES: TeacherClassSection[] = [
  {
    id: '10-A',
    code: 'CS-10A',
    classLabel: 'Grade 10-A',
    subject: 'Computer Science',
    fullTitle: 'Grade 10-A • Computer Science',
    scheduleDays: 'Mon, Wed, Sun',
    timeSlot: '08:30 AM',
    room: 'STEM Lab B',
    studentCount: 36,
    syllabusPct: 78,
    weeklyHours: 6,
    lessonPlans: [
      {
        id: 'lp-10a-1',
        week: 'Unit 1 · Weeks 1–3',
        topic: 'C Programming Fundamentals, Data Types & I/O Streams',
        resources: 'Lab Workbook Ch.1–2 · 12 Practice Programs',
        completed: true,
      },
      {
        id: 'lp-10a-2',
        week: 'Unit 2 · Weeks 4–6',
        topic: 'Control Structures, Nested Loops & Modular Functions',
        resources: 'Solved Flowcharts Deck · Quiz Bank #02',
        completed: true,
      },
      {
        id: 'lp-10a-3',
        week: 'Unit 3 · Weeks 7–9',
        topic: 'Arrays, Recursion & Sorting Algorithms Lab',
        resources: 'Visualizer Slides · Recursion Lab Sheet',
        completed: true,
      },
      {
        id: 'lp-10a-4',
        week: 'Unit 4 · Weeks 10–12',
        topic: 'Boolean Logic Gates & BISE Practical Portfolio Prep',
        resources: 'BISE Faisalabad Past 5-Year Practical Pack',
        completed: false,
      },
    ],
  },
  {
    id: '10-B',
    code: 'CS-10B',
    classLabel: 'Grade 10-B',
    subject: 'Computer Science',
    fullTitle: 'Grade 10-B • Computer Science',
    scheduleDays: 'Tue, Thu, Sun',
    timeSlot: '10:15 AM',
    room: 'Computer Lab 02',
    studentCount: 36,
    syllabusPct: 74,
    weeklyHours: 6,
    lessonPlans: [
      {
        id: 'lp-10b-1',
        week: 'Unit 1 · Weeks 1–3',
        topic: 'Structured C Syntax, Operators & Input Validation',
        resources: 'Guided Coding Manual · Lab Sheet #01',
        completed: true,
      },
      {
        id: 'lp-10b-2',
        week: 'Unit 2 · Weeks 4–6',
        topic: 'Conditional Branching & Iteration Diagnostics',
        resources: 'Debugging Drill Pack · Worksheet #03',
        completed: true,
      },
      {
        id: 'lp-10b-3',
        week: 'Unit 3 · Weeks 7–9',
        topic: 'Lab: Digital Circuits, Logic Gates & Truth Tables',
        resources: 'Logic Simulator Lab Manual · Diagram Kit',
        completed: true,
      },
      {
        id: 'lp-10b-4',
        week: 'Unit 4 · Weeks 10–12',
        topic: 'Pointers, File Handling & Pre-Board Viva Revision',
        resources: 'Mock Viva Rubric · Sample Papers',
        completed: false,
      },
    ],
  },
  {
    id: '9-A',
    code: 'STEM-9A',
    classLabel: 'Grade 9-A',
    subject: 'Computing & STEM',
    fullTitle: 'Grade 9-A • Computing & STEM',
    scheduleDays: 'Mon, Wed, Sun',
    timeSlot: '12:00 PM',
    room: 'Room 108',
    studentCount: 35,
    syllabusPct: 82,
    weeklyHours: 5,
    lessonPlans: [
      {
        id: 'lp-9a-1',
        week: 'Unit 1 · Weeks 1–3',
        topic: 'Problem Solving, Algorithms & Flowchart Design',
        resources: 'Algorithm Template Pack · Activity #01',
        completed: true,
      },
      {
        id: 'lp-9a-2',
        week: 'Unit 2 · Weeks 4–6',
        topic: 'Binary, Hexadecimal & Data Representation Systems',
        resources: 'Conversion Worksheets · Speed Drills',
        completed: true,
      },
      {
        id: 'lp-9a-3',
        week: 'Unit 3 · Weeks 7–9',
        topic: 'Computer Networks, Topologies & Cyber Safety',
        resources: 'Network Case Study Deck · Quiz #04',
        completed: true,
      },
      {
        id: 'lp-9a-4',
        week: 'Unit 4 · Weeks 10–12',
        topic: 'HTML5 Semantic Markup & Mini-Website Lab',
        resources: 'Starter HTML Lab Kit · Assessment Rubric',
        completed: false,
      },
    ],
  },
  {
    id: '9-B',
    code: 'STEM-9B',
    classLabel: 'Grade 9-B',
    subject: 'Computing & STEM',
    fullTitle: 'Grade 9-B • Computing & STEM',
    scheduleDays: 'Tue, Thu, Sun',
    timeSlot: '02:00 PM',
    room: 'Room 110',
    studentCount: 35,
    syllabusPct: 80,
    weeklyHours: 5,
    lessonPlans: [
      {
        id: 'lp-9b-1',
        week: 'Unit 1 · Weeks 1–3',
        topic: 'Computational Thinking & Pseudocode Foundations',
        resources: 'Pseudocode Workbook · Practice Set A',
        completed: true,
      },
      {
        id: 'lp-9b-2',
        week: 'Unit 2 · Weeks 4–6',
        topic: 'Boolean Algebra, Truth Tables & Logic Diagrams',
        resources: 'Interactive Truth Table Sheet',
        completed: true,
      },
      {
        id: 'lp-9b-3',
        week: 'Unit 3 · Weeks 7–9',
        topic: 'Data Communication, Protocols & Digital Ethics',
        resources: 'Case Studies · Unit Review Deck',
        completed: true,
      },
      {
        id: 'lp-9b-4',
        week: 'Unit 4 · Weeks 10–12',
        topic: 'Web Page Styling with CSS3 & STEM Showcase Prep',
        resources: 'CSS Lab Guide · Exhibition Checklist',
        completed: false,
      },
    ],
  },
];

export const INITIAL_TEACHER_STUDENTS: TeacherStudentRecord[] = [
  {
    id: 'ts-1',
    rollNo: '10A-01',
    name: 'Amina Tariq',
    initials: 'AT',
    classId: '10-A',
    classSection: 'Grade 10-A',
    attendancePct: 98,
    avgScore: 94,
    avgGrade: 'A+',
    parentName: 'Mr. Tariq Mahmood',
    parentPhone: '+92 300 4128901',
    parentEmail: 'tariq.mahmood@family.pk',
    recentNote: 'Consistent distinction holder in Python & C lab assessments.',
  },
  {
    id: 'ts-2',
    rollNo: '10A-02',
    name: 'Hamza Raza',
    initials: 'HR',
    classId: '10-A',
    classSection: 'Grade 10-A',
    attendancePct: 92,
    avgScore: 88,
    avgGrade: 'A',
    parentName: 'Mr. Shakeel Raza',
    parentPhone: '+92 321 8841209',
    parentEmail: 'shakeel.raza@family.pk',
    recentNote: 'Strong practical coding speed; encourage neater dry-run traces.',
  },
  {
    id: 'ts-3',
    rollNo: '10B-01',
    name: 'Bilal Ahmed',
    initials: 'BA',
    classId: '10-B',
    classSection: 'Grade 10-B',
    attendancePct: 89,
    avgScore: 83,
    avgGrade: 'B+',
    parentName: 'Mr. Kashif Ahmed',
    parentPhone: '+92 333 5519023',
    parentEmail: 'kashif.ahmed@family.pk',
    recentNote: 'Good engagement in lab circuits; occasional morning tardiness.',
  },
  {
    id: 'ts-4',
    rollNo: '10B-02',
    name: 'Sara Malik',
    initials: 'SM',
    classId: '10-B',
    classSection: 'Grade 10-B',
    attendancePct: 96,
    avgScore: 95,
    avgGrade: 'A+',
    parentName: 'Dr. Imran Malik',
    parentPhone: '+92 301 9923411',
    parentEmail: 'imran.malik@family.pk',
    recentNote: 'Leads Grade 10-B robotics team for upcoming STEM Exhibition.',
  },
  {
    id: 'ts-5',
    rollNo: '10B-03',
    name: 'Usman Ali',
    initials: 'UA',
    classId: '10-B',
    classSection: 'Grade 10-B',
    attendancePct: 84,
    avgScore: 78,
    avgGrade: 'B',
    parentName: 'Mr. Naveed Ali',
    parentPhone: '+92 345 7712398',
    parentEmail: 'naveed.ali@family.pk',
    recentNote: 'Needs follow-up on missed lab journal and attendance threshold.',
  },
  {
    id: 'ts-6',
    rollNo: '9A-01',
    name: 'Zainab Khan',
    initials: 'ZK',
    classId: '9-A',
    classSection: 'Grade 9-A',
    attendancePct: 97,
    avgScore: 91,
    avgGrade: 'A',
    parentName: 'Mrs. Samina Khan',
    parentPhone: '+92 300 1122334',
    parentEmail: 'samina.khan@family.pk',
    recentNote: 'Exemplary binary conversion accuracy and clear documentation.',
  },
  {
    id: 'ts-7',
    rollNo: '9B-01',
    name: 'Daniyal Sheikh',
    initials: 'DS',
    classId: '9-B',
    classSection: 'Grade 9-B',
    attendancePct: 91,
    avgScore: 86,
    avgGrade: 'A-',
    parentName: 'Mr. Salman Sheikh',
    parentPhone: '+92 312 6655443',
    parentEmail: 'salman.sheikh@family.pk',
    recentNote: 'Active participant in HTML5 lab exercises and peer code reviews.',
  },
  {
    id: 'ts-8',
    rollNo: '9A-02',
    name: 'Hira Fatima',
    initials: 'HF',
    classId: '9-A',
    classSection: 'Grade 9-A',
    attendancePct: 95,
    avgScore: 90,
    avgGrade: 'A+',
    parentName: 'Mr. Zahid Iqbal',
    parentPhone: '+92 300 6629104',
    parentEmail: 'zahid.iqbal@family.pk',
    recentNote: 'Strong grasp of network topologies and cyber-safety principles.',
  },
];

export const TEACHER_TREND_SERIES: Record<string, TeacherTrendPoint[]> = {
  all: [
    { week: 'Week 1', assessmentAvg: 81, attendanceRate: 92 },
    { week: 'Week 2', assessmentAvg: 84, attendanceRate: 94 },
    { week: 'Week 3', assessmentAvg: 83, attendanceRate: 91 },
    { week: 'Week 4', assessmentAvg: 87, attendanceRate: 95 },
    { week: 'Week 5', assessmentAvg: 89, attendanceRate: 93 },
    { week: 'Week 6', assessmentAvg: 91, attendanceRate: 94.3 },
  ],
  '10-A': [
    { week: 'Week 1', assessmentAvg: 84, attendanceRate: 94 },
    { week: 'Week 2', assessmentAvg: 86, attendanceRate: 96 },
    { week: 'Week 3', assessmentAvg: 87, attendanceRate: 94 },
    { week: 'Week 4', assessmentAvg: 90, attendanceRate: 97 },
    { week: 'Week 5', assessmentAvg: 92, attendanceRate: 95 },
    { week: 'Week 6', assessmentAvg: 94, attendanceRate: 96.5 },
  ],
  '10-B': [
    { week: 'Week 1', assessmentAvg: 79, attendanceRate: 91 },
    { week: 'Week 2', assessmentAvg: 82, attendanceRate: 92 },
    { week: 'Week 3', assessmentAvg: 80, attendanceRate: 89 },
    { week: 'Week 4', assessmentAvg: 85, attendanceRate: 94 },
    { week: 'Week 5', assessmentAvg: 87, attendanceRate: 93 },
    { week: 'Week 6', assessmentAvg: 89, attendanceRate: 94.4 },
  ],
  '9-A': [
    { week: 'Week 1', assessmentAvg: 82, attendanceRate: 93 },
    { week: 'Week 2', assessmentAvg: 85, attendanceRate: 95 },
    { week: 'Week 3', assessmentAvg: 84, attendanceRate: 92 },
    { week: 'Week 4', assessmentAvg: 88, attendanceRate: 96 },
    { week: 'Week 5', assessmentAvg: 89, attendanceRate: 94 },
    { week: 'Week 6', assessmentAvg: 91, attendanceRate: 95.1 },
  ],
  '9-B': [
    { week: 'Week 1', assessmentAvg: 78, attendanceRate: 90 },
    { week: 'Week 2', assessmentAvg: 81, attendanceRate: 92 },
    { week: 'Week 3', assessmentAvg: 80, attendanceRate: 89 },
    { week: 'Week 4', assessmentAvg: 84, attendanceRate: 93 },
    { week: 'Week 5', assessmentAvg: 86, attendanceRate: 91 },
    { week: 'Week 6', assessmentAvg: 88, attendanceRate: 92.2 },
  ],
};

export const TODAY_CLASS_SCHEDULE: TeacherSchedulePeriod[] = [
  {
    id: 'per-1',
    classId: '10-A',
    timeRange: '08:30 AM – 09:20 AM',
    classTitle: 'Grade 10-A • Computer Science',
    topicAndRoom: 'Ch. 6: Recursion & Sorting • STEM Lab B',
    status: 'Completed',
  },
  {
    id: 'per-2',
    classId: '10-B',
    timeRange: '10:15 AM – 11:05 AM',
    classTitle: 'Grade 10-B • Computer Science',
    topicAndRoom: 'Lab: Digital Logic Gates Verification • Lab 02',
    status: 'Live Now',
    attendanceSummary: '34 / 36 Present',
  },
  {
    id: 'per-3',
    classId: '9-A',
    timeRange: '12:00 PM – 12:50 PM',
    classTitle: 'Grade 9-A • Computing & STEM',
    topicAndRoom: 'Binary Systems & Networks • Room 108',
    status: 'Upcoming',
  },
  {
    id: 'per-4',
    classId: '9-B',
    timeRange: '02:00 PM – 02:50 PM',
    classTitle: 'Grade 9-B • Computing & STEM',
    topicAndRoom: 'HTML5 Semantic Elements • Room 110',
    status: 'Upcoming',
  },
];

export const INITIAL_TEACHER_ASSIGNMENTS: TeacherAssignmentRecord[] = [
  {
    id: 'asg-1',
    classId: '10-A',
    classBadge: 'Grade 10-A • Computer Science',
    title: 'Recursion & Sorting Lab Report',
    dueDate: 'Dec 15, 2026',
    dueIso: '2026-12-15',
    maxMarks: 50,
    submittedCount: 32,
    totalStudents: 36,
    description:
      'Submit annotated C/Python source files and complexity trace tables for Bubble Sort, Binary Search, and recursive factorial.',
    createdAt: 'Dec 09, 2026',
  },
  {
    id: 'asg-2',
    classId: '10-B',
    classBadge: 'Grade 10-B • Computer Science',
    title: 'Logic Gates & Truth Table Diagrams',
    dueDate: 'Dec 16, 2026',
    dueIso: '2026-12-16',
    maxMarks: 40,
    submittedCount: 28,
    totalStudents: 36,
    description:
      'Draw NAND, NOR, and XOR composite circuit diagrams and verify outputs using complete truth tables.',
    createdAt: 'Dec 10, 2026',
  },
  {
    id: 'asg-3',
    classId: '9-A',
    classBadge: 'Grade 9-A • Computing & STEM',
    title: 'Binary Conversion & Network Safety Worksheet',
    dueDate: 'Dec 18, 2026',
    dueIso: '2026-12-18',
    maxMarks: 30,
    submittedCount: 30,
    totalStudents: 35,
    description:
      'Complete 15 binary-hex conversion exercises and outline 5 core campus cyber-hygiene protocols.',
    createdAt: 'Dec 11, 2026',
  },
];

export const INITIAL_TEACHER_SUBMISSIONS: TeacherSubmissionItem[] = [
  {
    id: 'sub-1',
    assignmentId: 'asg-1',
    studentName: 'Amina Tariq',
    initials: 'AT',
    rollNo: '10A-01',
    classSection: 'Grade 10-A',
    homeworkTitle: 'Recursion & Sorting Lab Report',
    fileName: 'recursion_lab_report.pdf',
    submittedAgo: '18 mins ago',
    status: 'Pending',
    maxMarks: 100,
  },
  {
    id: 'sub-2',
    assignmentId: 'asg-2',
    studentName: 'Bilal Ahmed',
    initials: 'BA',
    rollNo: '10B-01',
    classSection: 'Grade 10-B',
    homeworkTitle: 'Logic Gates & Truth Table Diagrams',
    fileName: 'logic_circuits_hw4.pdf',
    submittedAgo: '45 mins ago',
    status: 'Pending',
    maxMarks: 100,
  },
  {
    id: 'sub-3',
    assignmentId: 'asg-3',
    studentName: 'Zainab Khan',
    initials: 'ZK',
    rollNo: '9A-01',
    classSection: 'Grade 9-A',
    homeworkTitle: 'Binary Conversion & Network Safety Worksheet',
    fileName: 'binary_networks_ws3.docx',
    submittedAgo: '2 hours ago',
    status: 'Pending',
    maxMarks: 100,
  },
  {
    id: 'sub-4',
    assignmentId: 'asg-1',
    studentName: 'Hamza Raza',
    initials: 'HR',
    rollNo: '10A-02',
    classSection: 'Grade 10-A',
    homeworkTitle: 'Recursion & Sorting Lab Report',
    fileName: 'hamza_lab04.pdf',
    submittedAgo: '3 hours ago',
    status: 'Graded',
    score: 92,
    maxMarks: 100,
    feedback: 'Clean recursion trace and well-structured test cases.',
  },
  {
    id: 'sub-5',
    assignmentId: 'asg-2',
    studentName: 'Sara Malik',
    initials: 'SM',
    rollNo: '10B-02',
    classSection: 'Grade 10-B',
    homeworkTitle: 'Logic Gates & Truth Table Diagrams',
    fileName: 'sara_truth_tables.pdf',
    submittedAgo: '4 hours ago',
    status: 'Graded',
    score: 96,
    maxMarks: 100,
    feedback: 'Outstanding clarity and accurate Karnaugh reduction.',
  },
];

export const INITIAL_DAILY_ATTENDANCE: DailyAttendanceEntry[] = [
  { studentId: 'ts-1', rollNo: '10A-01', name: 'Amina Tariq', classId: '10-A', classSection: 'Grade 10-A', status: 'Present', remarks: '' },
  { studentId: 'ts-2', rollNo: '10A-02', name: 'Hamza Raza', classId: '10-A', classSection: 'Grade 10-A', status: 'Present', remarks: '' },
  { studentId: 'ts-3', rollNo: '10B-01', name: 'Bilal Ahmed', classId: '10-B', classSection: 'Grade 10-B', status: 'Late', remarks: 'Arrived 10 mins late (fog)' },
  { studentId: 'ts-4', rollNo: '10B-02', name: 'Sara Malik', classId: '10-B', classSection: 'Grade 10-B', status: 'Present', remarks: '' },
  { studentId: 'ts-5', rollNo: '10B-03', name: 'Usman Ali', classId: '10-B', classSection: 'Grade 10-B', status: 'Absent', remarks: 'Medical leave slip awaited' },
  { studentId: 'ts-6', rollNo: '9A-01', name: 'Zainab Khan', classId: '9-A', classSection: 'Grade 9-A', status: 'Present', remarks: '' },
  { studentId: 'ts-7', rollNo: '9B-01', name: 'Daniyal Sheikh', classId: '9-B', classSection: 'Grade 9-B', status: 'Present', remarks: '' },
];

export const INITIAL_TEACHER_EXAMS: TeacherExamRow[] = [
  { id: 'ex-1', rollNo: '10A-01', studentName: 'Amina Tariq', classId: '10-A', classSection: 'Grade 10-A', theory: 66, practical: 28 },
  { id: 'ex-2', rollNo: '10A-02', studentName: 'Hamza Raza', classId: '10-A', classSection: 'Grade 10-A', theory: 60, practical: 27 },
  { id: 'ex-3', rollNo: '10B-01', studentName: 'Bilal Ahmed', classId: '10-B', classSection: 'Grade 10-B', theory: 55, practical: 25 },
  { id: 'ex-4', rollNo: '10B-02', studentName: 'Sara Malik', classId: '10-B', classSection: 'Grade 10-B', theory: 67, practical: 29 },
  { id: 'ex-5', rollNo: '9A-01', studentName: 'Zainab Khan', classId: '9-A', classSection: 'Grade 9-A', theory: 63, practical: 28 },
  { id: 'ex-6', rollNo: '9B-01', studentName: 'Daniyal Sheikh', classId: '9-B', classSection: 'Grade 9-B', theory: 58, practical: 27 },
];

export const INITIAL_TEACHER_ANNOUNCEMENTS: TeacherAnnouncementItem[] = [
  {
    id: 'ta-1',
    tag: 'Admin Notice',
    tagTone: 'admin',
    title: 'Mid-Term Exam Date Sheet Published',
    message:
      'All faculty members are requested to submit verified question papers and practical rubrics to the Al Ghafoor examination cell by Dec 17.',
    timestamp: '2 hours ago',
    author: 'Principal Office · Mrs. Riffat Jabeen',
    pinned: true,
    isTeacherAuthored: false,
  },
  {
    id: 'ta-2',
    tag: 'Grade 10-B',
    tagTone: 'class',
    title: 'Bring Lab Manuals Tomorrow',
    message:
      'Students must bring completed logic circuit diagrams and signed lab journals for tomorrow’s practical session in Computer Lab 02.',
    timestamp: 'Yesterday',
    author: 'Ms. Sadia Mehmood',
    pinned: false,
    isTeacherAuthored: true,
  },
  {
    id: 'ta-3',
    tag: 'Faculty',
    tagTone: 'faculty',
    title: 'Parent-Teacher Meeting (PTM)',
    message:
      'Winter Term PTM is scheduled for Saturday, Dec 19 from 09:00 AM to 01:30 PM at 101-C Block. Please keep term report summaries ready.',
    timestamp: '2 days ago',
    author: 'Campus Administration',
    pinned: false,
    isTeacherAuthored: false,
  },
];

export const INITIAL_TEACHER_NOTIFICATIONS: TeacherNotificationItem[] = [
  {
    id: 'tn-1',
    title: 'Grade 10-A submitted 32/36 CS Lab reports.',
    highlight: 'Grade 10-A',
    timeAgo: '15 mins ago',
    type: 'submission',
    read: false,
  },
  {
    id: 'tn-2',
    title: 'Admin posted Mid-Term Exam Schedule.',
    highlight: 'Mid-Term Exam Schedule',
    timeAgo: '2 hours ago',
    type: 'notice',
    read: false,
  },
  {
    id: 'tn-3',
    title: 'Grade 10-B live period attendance window is open.',
    highlight: 'Grade 10-B',
    timeAgo: '3 hours ago',
    type: 'attendance',
    read: true,
  },
];

export const DEFAULT_TEACHER_SETTINGS: TeacherProfileSettings = {
  name: TEACHER_IDENTITY.name,
  facultyId: TEACHER_IDENTITY.facultyId,
  designation: TEACHER_IDENTITY.designation,
  department: TEACHER_IDENTITY.department,
  email: TEACHER_IDENTITY.email,
  officeHours: TEACHER_IDENTITY.officeHours,
  phone: TEACHER_IDENTITY.phone,
  primaryRoom: TEACHER_IDENTITY.primaryRoom,
  notifications: {
    submissionAlerts: true,
    absenceParentSms: true,
    examDeadlineReminders: true,
    dailyTimetableDigest: false,
  },
};

export function calculateLetterGrade(total: number): string {
  if (total >= 90) return 'A+';
  if (total >= 80) return 'A';
  if (total >= 75) return 'B+';
  if (total >= 70) return 'B';
  if (total >= 60) return 'C';
  if (total >= 50) return 'D';
  return 'F';
}
