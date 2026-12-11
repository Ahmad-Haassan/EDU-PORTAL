export interface AdminSubjectScore {
  subject: string;
  code: string;
  score: number;
  maxScore: number;
  grade: string;
  remarks: string;
}

export interface AdminStudentRecord {
  id: string;
  rollNo: string;
  name: string;
  grade: string;
  section: string;
  email: string;
  password: string;
  guardianName: string;
  guardianPhone: string;
  attendanceRate: number;
  overallPct: number;
  status: 'Active' | 'Probation' | 'New';
  subjects: AdminSubjectScore[];
}

export interface TeacherCourseDetail {
  id: string;
  code: string;
  title: string;
  grade: string;
  weeklyHours: number;
  outline: { week: string; topic: string; status: 'Completed' | 'In Progress' | 'Upcoming' }[];
  content: string[];
}

export interface AdminTeacherRecord {
  id: string;
  facultyId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  password: string;
  phone: string;
  experience: string;
  status: 'Active' | 'On Leave';
  courses: TeacherCourseDetail[];
}

export interface EditableStudentVoucher {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  grade: string;
  month: string;
  dueDate: string;
  psid: string;
  tuitionFee: number;
  labFee: number;
  activityFee: number;
  discount: number;
  status: 'Draft' | 'Issued' | 'Paid';
  issuedAt?: string;
}

export interface ClassPerformanceAnalytics {
  id: string;
  className: string;
  studentCount: number;
  averageScore: number;
  passRate: number;
  attendanceAvg: number;
  gradeDistribution: {
    grade: 'A+' | 'A' | 'B' | 'C';
    count: number;
    color: string;
  }[];
  subjectAverages: {
    subject: string;
    short: string;
    avg: number;
  }[];
  topStudent: { name: string; score: number };
  needsSupport: { name: string; weakSubject: string; score: number }[];
}

export interface CampusTimingsConfig {
  activeSeason: 'Winter' | 'Summer';
  monThuStart: string;
  monThuEnd: string;
  fridayStart: string;
  fridayEnd: string;
  assemblyMinutes: number;
  gateOpensBeforeMin: number;
}

export const SINGLE_CAMPUS_META = {
  brand: 'THE EDUCATORS',
  subtitle: 'A Project of Beaconhouse',
  campusName: 'Al Ghafoor Campus, Faisalabad',
  campusCode: 'FSD-AG-101C',
  address: "101-C, People's Colony No. 1, Faisalabad",
  phone: '041-8548113',
  email: 'alghafoor.campus@educators.edu.pk',
  session: 'Session 2026–2027',
};

export const INITIAL_CAMPUS_TIMINGS: CampusTimingsConfig = {
  activeSeason: 'Winter',
  monThuStart: '08:15',
  monThuEnd: '14:00',
  fridayStart: '08:15',
  fridayEnd: '12:30',
  assemblyMinutes: 15,
  gateOpensBeforeMin: 20,
};

export const INITIAL_ADMIN_STUDENTS: AdminStudentRecord[] = [
  {
    id: 'stu-1',
    rollNo: 'EDU-26-0842',
    name: 'Ayesha Tariq',
    grade: 'Grade 10',
    section: 'Emerald',
    email: 'ayesha.tariq@alghafoor.educators.edu.pk',
    password: 'Edu@8421',
    guardianName: 'Mr. Tariq Mahmood',
    guardianPhone: '0300-8661420',
    attendanceRate: 96.4,
    overallPct: 92.8,
    status: 'Active',
    subjects: [
      { subject: 'Computer Science', code: 'CS-101', score: 97, maxScore: 100, grade: 'A+', remarks: 'Top performer in Python & algorithms lab.' },
      { subject: 'Mathematics', code: 'MTH-102', score: 95, maxScore: 100, grade: 'A+', remarks: 'Strong analytical accuracy.' },
      { subject: 'English Language', code: 'ENG-105', score: 94, maxScore: 100, grade: 'A+', remarks: 'Excellent essays & debate leadership.' },
      { subject: 'Physics', code: 'PHY-103', score: 92, maxScore: 100, grade: 'A+', remarks: 'Consistent numerical problem solving.' },
      { subject: 'Urdu & Islamiat', code: 'URD-106', score: 90, maxScore: 100, grade: 'A+', remarks: 'Graceful expression.' },
      { subject: 'Chemistry', code: 'CHM-104', score: 89, maxScore: 100, grade: 'A', remarks: 'Can improve organic equation speed.' },
    ],
  },
  {
    id: 'stu-2',
    rollNo: 'EDU-26-0845',
    name: 'Muhammad Bilal Raza',
    grade: 'Grade 10',
    section: 'Emerald',
    email: 'bilal.raza@alghafoor.educators.edu.pk',
    password: 'Edu@8459',
    guardianName: 'Mr. Shakeel Raza',
    guardianPhone: '0321-7652190',
    attendanceRate: 88.5,
    overallPct: 76.2,
    status: 'Active',
    subjects: [
      { subject: 'Computer Science', code: 'CS-101', score: 86, maxScore: 100, grade: 'A', remarks: 'Good hands-on coding intuition.' },
      { subject: 'Urdu & Islamiat', code: 'URD-106', score: 82, maxScore: 100, grade: 'A', remarks: 'Steady classroom participation.' },
      { subject: 'English Language', code: 'ENG-105', score: 78, maxScore: 100, grade: 'B+', remarks: 'Good comprehension, needs grammar polish.' },
      { subject: 'Chemistry', code: 'CHM-104', score: 74, maxScore: 100, grade: 'B', remarks: 'Needs extra revision in stoichiometry.' },
      { subject: 'Mathematics', code: 'MTH-102', score: 70, maxScore: 100, grade: 'B', remarks: 'Practice trigonometry proofs daily.' },
      { subject: 'Physics', code: 'PHY-103', score: 67, maxScore: 100, grade: 'C+', remarks: 'Weak in electromagnetism numericals — extra coaching recommended.' },
    ],
  },
  {
    id: 'stu-3',
    rollNo: 'EDU-26-0851',
    name: 'Zainab Khalid',
    grade: 'Grade 9',
    section: 'Sapphire',
    email: 'zainab.khalid@alghafoor.educators.edu.pk',
    password: 'Edu@8513',
    guardianName: 'Mrs. Samina Khalid',
    guardianPhone: '0333-6510924',
    attendanceRate: 98.1,
    overallPct: 90.5,
    status: 'Active',
    subjects: [
      { subject: 'Mathematics', code: 'MTH-092', score: 96, maxScore: 100, grade: 'A+', remarks: 'Outstanding Olympiad candidate.' },
      { subject: 'Physics', code: 'PHY-093', score: 93, maxScore: 100, grade: 'A+', remarks: 'Clear conceptual mastery.' },
      { subject: 'Computer Science', code: 'CS-091', score: 91, maxScore: 100, grade: 'A+', remarks: 'Clean HTML/CSS & flowcharting.' },
      { subject: 'Chemistry', code: 'CHM-094', score: 89, maxScore: 100, grade: 'A', remarks: 'Well-maintained practical notebook.' },
      { subject: 'English Language', code: 'ENG-095', score: 88, maxScore: 100, grade: 'A', remarks: 'Strong vocabulary.' },
      { subject: 'Urdu & Islamiat', code: 'URD-096', score: 86, maxScore: 100, grade: 'A', remarks: 'Consistent written work.' },
    ],
  },
  {
    id: 'stu-4',
    rollNo: 'EDU-26-0860',
    name: 'Hamza Shahzad',
    grade: 'Grade 9',
    section: 'Sapphire',
    email: 'hamza.shahzad@alghafoor.educators.edu.pk',
    password: 'Edu@8604',
    guardianName: 'Mr. Shahzad Anwar',
    guardianPhone: '0301-7124883',
    attendanceRate: 81.0,
    overallPct: 65.8,
    status: 'Probation',
    subjects: [
      { subject: 'Computer Science', code: 'CS-091', score: 81, maxScore: 100, grade: 'A', remarks: 'Enjoys lab sessions.' },
      { subject: 'Urdu & Islamiat', code: 'URD-096', score: 74, maxScore: 100, grade: 'B', remarks: 'Satisfactory progress.' },
      { subject: 'English Language', code: 'ENG-095', score: 69, maxScore: 100, grade: 'C+', remarks: 'Needs reading comprehension drills.' },
      { subject: 'Chemistry', code: 'CHM-094', score: 62, maxScore: 100, grade: 'C', remarks: 'Missed two lab quizzes.' },
      { subject: 'Physics', code: 'PHY-093', score: 56, maxScore: 100, grade: 'C', remarks: 'Needs remedial numerical clinic.' },
      { subject: 'Mathematics', code: 'MTH-092', score: 53, maxScore: 100, grade: 'D+', remarks: 'Low score in algebra — PTM intervention scheduled.' },
    ],
  },
  {
    id: 'stu-5',
    rollNo: 'EDU-26-0872',
    name: 'Hira Fatima',
    grade: 'Grade 8',
    section: 'Pearl',
    email: 'hira.fatima@alghafoor.educators.edu.pk',
    password: 'Edu@8726',
    guardianName: 'Dr. Imran Siddique',
    guardianPhone: '0300-6629104',
    attendanceRate: 95.2,
    overallPct: 87.3,
    status: 'Active',
    subjects: [
      { subject: 'English Language', code: 'ENG-085', score: 94, maxScore: 100, grade: 'A+', remarks: 'Creative writer & debate winner.' },
      { subject: 'Computer Science', code: 'CS-081', score: 90, maxScore: 100, grade: 'A+', remarks: 'Great Scratch & Python basics.' },
      { subject: 'General Science', code: 'SCI-083', score: 88, maxScore: 100, grade: 'A', remarks: 'Inquisitive in experiments.' },
      { subject: 'Urdu & Islamiat', code: 'URD-086', score: 87, maxScore: 100, grade: 'A', remarks: 'Neat calligraphy & essays.' },
      { subject: 'Mathematics', code: 'MTH-082', score: 84, maxScore: 100, grade: 'A', remarks: 'Good geometry skills.' },
      { subject: 'Social Studies', code: 'SST-084', score: 81, maxScore: 100, grade: 'A', remarks: 'Active in group presentations.' },
    ],
  },
  {
    id: 'stu-6',
    rollNo: 'EDU-26-0889',
    name: 'Saadullah Akram',
    grade: 'Grade 7',
    section: 'Topaz',
    email: 'saadullah.akram@alghafoor.educators.edu.pk',
    password: 'Edu@8891',
    guardianName: 'Mr. Akram Javed',
    guardianPhone: '0312-4490811',
    attendanceRate: 92.4,
    overallPct: 81.5,
    status: 'New',
    subjects: [
      { subject: 'Mathematics', code: 'MTH-072', score: 89, maxScore: 100, grade: 'A', remarks: 'Quick mental math.' },
      { subject: 'Computer Science', code: 'CS-071', score: 87, maxScore: 100, grade: 'A', remarks: 'Fast learner in lab.' },
      { subject: 'General Science', code: 'SCI-073', score: 83, maxScore: 100, grade: 'A', remarks: 'Strong diagrams.' },
      { subject: 'Urdu & Islamiat', code: 'URD-076', score: 80, maxScore: 100, grade: 'A', remarks: 'Good memorization.' },
      { subject: 'Social Studies', code: 'SST-074', score: 78, maxScore: 100, grade: 'B+', remarks: 'Consistent homework.' },
      { subject: 'English Language', code: 'ENG-075', score: 72, maxScore: 100, grade: 'B', remarks: 'Focus on essay structure.' },
    ],
  },
];

export const INITIAL_ADMIN_TEACHERS: AdminTeacherRecord[] = [
  {
    id: 'tch-1',
    facultyId: 'FAC-AG-119',
    name: 'Ms. Sadia Mehmood',
    designation: 'Senior Computer Science & STEM Lead',
    department: 'STEM & Computing',
    email: 'sadia.mehmood@alghafoor.educators.edu.pk',
    password: 'Fac@1190',
    phone: '0300-7412890',
    experience: '11 Years · MS Computer Science',
    status: 'Active',
    courses: [
      {
        id: 'c-cs10',
        code: 'CS-101',
        title: 'Computer Science — Matric (Grade 10)',
        grade: 'Grade 10 Emerald',
        weeklyHours: 6,
        outline: [
          { week: 'Weeks 1–4', topic: 'C Programming Fundamentals, Data Types & I/O', status: 'Completed' },
          { week: 'Weeks 5–8', topic: 'Control Structures, Loops & Modular Functions', status: 'Completed' },
          { week: 'Weeks 9–12', topic: 'Arrays, Recursion & Basic Sorting Algorithms', status: 'In Progress' },
          { week: 'Weeks 13–16', topic: 'Boolean Logic Gates & BISE Practical Portfolio', status: 'Upcoming' },
        ],
        content: [
          'Lab Workbook: 24 Graded C/Python Programs & Flowcharts',
          'Interactive Algorithm Visualizer Slides (Bubble & Binary Search)',
          'BISE Faisalabad Past 5-Year Objective & Practical Bank',
          'STEM Robotics Mini-Project Rubric (Arduino + Sensors)',
        ],
      },
      {
        id: 'c-cs9',
        code: 'CS-091',
        title: 'Foundations of Computing (Grade 9)',
        grade: 'Grade 9 Sapphire',
        weeklyHours: 5,
        outline: [
          { week: 'Weeks 1–4', topic: 'Problem Solving, Flowcharts & Pseudocode', status: 'Completed' },
          { week: 'Weeks 5–9', topic: 'Binary Number Systems & Data Representation', status: 'Completed' },
          { week: 'Weeks 10–14', topic: 'Computer Networks, Cyber Safety & HTML5', status: 'In Progress' },
        ],
        content: [
          'Binary & Hexadecimal Interactive Conversion Worksheets',
          'HTML5 & CSS3 Starter Webpage Lab Manual',
          'Digital Citizenship & Network Security Case Pack',
        ],
      },
    ],
  },
  {
    id: 'tch-2',
    facultyId: 'FAC-AG-104',
    name: 'Mr. Kamran Siddiqui',
    designation: 'Senior Mathematics Lead',
    department: 'Mathematics',
    email: 'kamran.siddiqui@alghafoor.educators.edu.pk',
    password: 'Fac@1042',
    phone: '0321-8663412',
    experience: '14 Years · MPhil Mathematics',
    status: 'Active',
    courses: [
      {
        id: 'c-mth10',
        code: 'MTH-102',
        title: 'Matric Science Mathematics (Grade 10)',
        grade: 'Grade 10 Emerald',
        weeklyHours: 7,
        outline: [
          { week: 'Weeks 1–5', topic: 'Quadratic Equations & Theory of Quadratic Roots', status: 'Completed' },
          { week: 'Weeks 6–10', topic: 'Partial Fractions, Sets & Functions', status: 'Completed' },
          { week: 'Weeks 11–14', topic: 'Trigonometric Identities & Circle Theorems', status: 'In Progress' },
          { week: 'Weeks 15–18', topic: 'Full BISE Mock Papers & Timed Drills', status: 'Upcoming' },
        ],
        content: [
          'Step-by-Step Theorem Proof Compendium (Chapters 9–12)',
          'Weekly Timed Formula & MCQ Speed Assessments',
          'Remedial Algebra Practice Booklet for Struggling Learners',
        ],
      },
    ],
  },
  {
    id: 'tch-3',
    facultyId: 'FAC-AG-127',
    name: 'Ms. Hina Farooq',
    designation: 'Physics Coordinator',
    department: 'Physical Sciences',
    email: 'hina.farooq@alghafoor.educators.edu.pk',
    password: 'Fac@1277',
    phone: '0334-7102938',
    experience: '9 Years · MSc Physics',
    status: 'Active',
    courses: [
      {
        id: 'c-phy10',
        code: 'PHY-103',
        title: 'Applied Physics & Practicals (Grade 10)',
        grade: 'Grade 10 Emerald',
        weeklyHours: 6,
        outline: [
          { week: 'Weeks 1–4', topic: 'Simple Harmonic Motion & Mechanical Waves', status: 'Completed' },
          { week: 'Weeks 5–9', topic: 'Geometrical Optics & Electrostatics', status: 'Completed' },
          { week: 'Weeks 10–14', topic: 'Current Electricity & Electromagnetic Induction', status: 'In Progress' },
          { week: 'Weeks 15–17', topic: 'Atomic & Nuclear Physics + Lab Viva Prep', status: 'Upcoming' },
        ],
        content: [
          'Physics Lab Apparatus Manuals (Vernier, Prism, Ohm’s Law)',
          'Solved Numerical Worksheet Series (#01–#10)',
          'Visual Circuit & Magnetic Field Demonstration Deck',
        ],
      },
    ],
  },
  {
    id: 'tch-4',
    facultyId: 'FAC-AG-132',
    name: 'Ms. Zara Cheema',
    designation: 'English Language & Debate Patron',
    department: 'Languages & Humanities',
    email: 'zara.cheema@alghafoor.educators.edu.pk',
    password: 'Fac@1325',
    phone: '0302-9918450',
    experience: '8 Years · MA English Literature',
    status: 'Active',
    courses: [
      {
        id: 'c-eng10',
        code: 'ENG-105',
        title: 'English Composition & Literature (Grades 9–10)',
        grade: 'Grade 9 & 10',
        weeklyHours: 6,
        outline: [
          { week: 'Weeks 1–5', topic: 'Essay Architecture, Argumentation & Summary Skills', status: 'Completed' },
          { week: 'Weeks 6–10', topic: 'Direct/Indirect Narration & Active-Passive Mastery', status: 'Completed' },
          { week: 'Weeks 11–15', topic: 'Comprehension Passages, Translation & Public Speaking', status: 'In Progress' },
        ],
        content: [
          'Model Essay Anthology (30 Board-Standard Essays)',
          'Weekly Grammar & Idioms Mastery Cards',
          'Inter-School Declamation & Debate Prep Guide',
        ],
      },
    ],
  },
];

export const INITIAL_EDITABLE_VOUCHERS: EditableStudentVoucher[] = [
  {
    id: 'vch-1',
    studentId: 'stu-1',
    studentName: 'Ayesha Tariq',
    rollNo: 'EDU-26-0842',
    grade: 'Grade 10',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004281',
    tuitionFee: 12500,
    labFee: 1350,
    activityFee: 1000,
    discount: 0,
    status: 'Issued',
    issuedAt: '01 Dec 2026',
  },
  {
    id: 'vch-2',
    studentId: 'stu-2',
    studentName: 'Muhammad Bilal Raza',
    rollNo: 'EDU-26-0845',
    grade: 'Grade 10',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004294',
    tuitionFee: 12500,
    labFee: 1350,
    activityFee: 1000,
    discount: 1000,
    status: 'Draft',
  },
  {
    id: 'vch-3',
    studentId: 'stu-3',
    studentName: 'Zainab Khalid',
    rollNo: 'EDU-26-0851',
    grade: 'Grade 9',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004312',
    tuitionFee: 12000,
    labFee: 1200,
    activityFee: 1000,
    discount: 1500,
    status: 'Paid',
    issuedAt: '01 Dec 2026',
  },
  {
    id: 'vch-4',
    studentId: 'stu-4',
    studentName: 'Hamza Shahzad',
    rollNo: 'EDU-26-0860',
    grade: 'Grade 9',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004328',
    tuitionFee: 12000,
    labFee: 1200,
    activityFee: 1000,
    discount: 0,
    status: 'Draft',
  },
  {
    id: 'vch-5',
    studentId: 'stu-5',
    studentName: 'Hira Fatima',
    rollNo: 'EDU-26-0872',
    grade: 'Grade 8',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004355',
    tuitionFee: 11200,
    labFee: 1000,
    activityFee: 900,
    discount: 500,
    status: 'Issued',
    issuedAt: '02 Dec 2026',
  },
  {
    id: 'vch-6',
    studentId: 'stu-6',
    studentName: 'Saadullah Akram',
    rollNo: 'EDU-26-0889',
    grade: 'Grade 7',
    month: 'December 2026',
    dueDate: '15 Dec 2026',
    psid: '100994827163004379',
    tuitionFee: 10500,
    labFee: 850,
    activityFee: 850,
    discount: 0,
    status: 'Draft',
  },
];

export const CLASS_PERFORMANCE_ANALYTICS: ClassPerformanceAnalytics[] = [
  {
    id: 'grade-10',
    className: 'Grade 10',
    studentCount: 112,
    averageScore: 88.4,
    passRate: 97.3,
    attendanceAvg: 95.6,
    gradeDistribution: [
      { grade: 'A+', count: 44, color: '#00a98d' },
      { grade: 'A', count: 38, color: '#0066b3' },
      { grade: 'B', count: 22, color: '#fec907' },
      { grade: 'C', count: 8, color: '#f97316' },
    ],
    subjectAverages: [
      { subject: 'Computer Science', short: 'CS', avg: 92 },
      { subject: 'Mathematics', short: 'Math', avg: 87 },
      { subject: 'Physics', short: 'Phy', avg: 84 },
      { subject: 'Chemistry', short: 'Chem', avg: 86 },
      { subject: 'English', short: 'Eng', avg: 90 },
      { subject: 'Urdu', short: 'Urdu', avg: 89 },
    ],
    topStudent: { name: 'Ayesha Tariq', score: 92.8 },
    needsSupport: [
      { name: 'Muhammad Bilal Raza', weakSubject: 'Physics', score: 67 },
      { name: 'Usman Ghani', weakSubject: 'Mathematics', score: 64 },
    ],
  },
  {
    id: 'grade-9',
    className: 'Grade 9',
    studentCount: 124,
    averageScore: 84.1,
    passRate: 94.4,
    attendanceAvg: 93.8,
    gradeDistribution: [
      { grade: 'A+', count: 36, color: '#00a98d' },
      { grade: 'A', count: 45, color: '#0066b3' },
      { grade: 'B', count: 29, color: '#fec907' },
      { grade: 'C', count: 14, color: '#f97316' },
    ],
    subjectAverages: [
      { subject: 'Computer Science', short: 'CS', avg: 88 },
      { subject: 'Mathematics', short: 'Math', avg: 80 },
      { subject: 'Physics', short: 'Phy', avg: 79 },
      { subject: 'Chemistry', short: 'Chem', avg: 82 },
      { subject: 'English', short: 'Eng', avg: 87 },
      { subject: 'Urdu', short: 'Urdu', avg: 88 },
    ],
    topStudent: { name: 'Zainab Khalid', score: 90.5 },
    needsSupport: [
      { name: 'Hamza Shahzad', weakSubject: 'Mathematics', score: 53 },
      { name: 'Danish Ali', weakSubject: 'Physics', score: 61 },
    ],
  },
  {
    id: 'grade-8',
    className: 'Grade 8',
    studentCount: 138,
    averageScore: 86.7,
    passRate: 96.8,
    attendanceAvg: 95.1,
    gradeDistribution: [
      { grade: 'A+', count: 48, color: '#00a98d' },
      { grade: 'A', count: 52, color: '#0066b3' },
      { grade: 'B', count: 28, color: '#fec907' },
      { grade: 'C', count: 10, color: '#f97316' },
    ],
    subjectAverages: [
      { subject: 'Computer Science', short: 'CS', avg: 91 },
      { subject: 'Mathematics', short: 'Math', avg: 84 },
      { subject: 'Science', short: 'Sci', avg: 86 },
      { subject: 'English', short: 'Eng', avg: 89 },
      { subject: 'Social Studies', short: 'SST', avg: 85 },
      { subject: 'Urdu', short: 'Urdu', avg: 86 },
    ],
    topStudent: { name: 'Hira Fatima', score: 87.3 },
    needsSupport: [
      { name: 'Taha Nadeem', weakSubject: 'Mathematics', score: 63 },
    ],
  },
  {
    id: 'grade-7',
    className: 'Grade 7',
    studentCount: 142,
    averageScore: 85.2,
    passRate: 97.9,
    attendanceAvg: 96.0,
    gradeDistribution: [
      { grade: 'A+', count: 45, color: '#00a98d' },
      { grade: 'A', count: 58, color: '#0066b3' },
      { grade: 'B', count: 31, color: '#fec907' },
      { grade: 'C', count: 8, color: '#f97316' },
    ],
    subjectAverages: [
      { subject: 'Computer Science', short: 'CS', avg: 89 },
      { subject: 'Mathematics', short: 'Math', avg: 85 },
      { subject: 'Science', short: 'Sci', avg: 84 },
      { subject: 'English', short: 'Eng', avg: 82 },
      { subject: 'Social Studies', short: 'SST', avg: 86 },
      { subject: 'Urdu', short: 'Urdu', avg: 85 },
    ],
    topStudent: { name: 'Saadullah Akram', score: 81.5 },
    needsSupport: [
      { name: 'Rayan Kashif', weakSubject: 'English', score: 66 },
    ],
  },
  {
    id: 'grade-6',
    className: 'Grade 6',
    studentCount: 146,
    averageScore: 89.1,
    passRate: 98.6,
    attendanceAvg: 96.8,
    gradeDistribution: [
      { grade: 'A+', count: 62, color: '#00a98d' },
      { grade: 'A', count: 51, color: '#0066b3' },
      { grade: 'B', count: 26, color: '#fec907' },
      { grade: 'C', count: 7, color: '#f97316' },
    ],
    subjectAverages: [
      { subject: 'Computer Science', short: 'CS', avg: 93 },
      { subject: 'Mathematics', short: 'Math', avg: 88 },
      { subject: 'Science', short: 'Sci', avg: 90 },
      { subject: 'English', short: 'Eng', avg: 89 },
      { subject: 'Social Studies', short: 'SST', avg: 87 },
      { subject: 'Urdu', short: 'Urdu', avg: 88 },
    ],
    topStudent: { name: 'Eman Fatima', score: 94.2 },
    needsSupport: [
      { name: 'Abdullah Tariq', weakSubject: 'Urdu', score: 68 },
    ],
  },
];
