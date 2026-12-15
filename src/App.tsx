import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DisassemblingLanding } from './components/landing/DisassemblingLanding';
import { PortalLogin } from './components/login/PortalLogin';
import { PortalLayout } from './components/portal/PortalLayout';
import { StudentDashboard } from './components/portal/dashboards/StudentDashboard';
import { TeacherDashboard } from './components/portal/dashboards/TeacherDashboard';
import { ParentDashboard } from './components/portal/dashboards/ParentDashboard';
import { AdminDashboard } from './components/portal/dashboards/AdminDashboard';
import { AcademicsView } from './components/portal/AcademicsView';
import { AttendanceView } from './components/portal/AttendanceView';
import { FeesChallanView } from './components/portal/FeesChallanView';
import { CampusHubView } from './components/portal/CampusHubView';
import { CampusRagAssistant } from './components/portal/CampusRagAssistant';
import { AdminStudentsPage } from './components/portal/admin/AdminStudentsPage';
import { AdminTeachersPage } from './components/portal/admin/AdminTeachersPage';
import { AdminClassesSubjectsPage } from './components/portal/admin/AdminClassesSubjectsPage';
import { AdminAnnouncementsPage } from './components/portal/admin/AdminAnnouncementsPage';
import { AdminSettingsPage } from './components/portal/admin/AdminSettingsPage';
import { TeacherAcademicProgressPage } from './components/portal/teacher/TeacherAcademicProgressPage';
import { TeacherHomeworkPage } from './components/portal/teacher/TeacherHomeworkPage';
import { TeacherAttendancePage } from './components/portal/teacher/TeacherAttendancePage';
import { TeacherFeesAssignmentsPage } from './components/portal/teacher/TeacherFeesAssignmentsPage';
import { TeacherExamsGradingPage } from './components/portal/teacher/TeacherExamsGradingPage';
import { TeacherMessagesPtmPage } from './components/portal/teacher/TeacherMessagesPtmPage';
import { TeacherAnnouncementsPage } from './components/portal/teacher/TeacherAnnouncementsPage';
import { TeacherSettingsPage } from './components/portal/teacher/TeacherSettingsPage';
import { StudentCoursesPage } from './components/portal/student/StudentCoursesPage';
import { StudentHomeworkPage } from './components/portal/student/StudentHomeworkPage';
import { StudentTimetablePage } from './components/portal/student/StudentTimetablePage';
import { StudentAttendancePage } from './components/portal/student/StudentAttendancePage';
import { StudentExamsPage } from './components/portal/student/StudentExamsPage';
import { StudentLibraryPage } from './components/portal/student/StudentLibraryPage';
import { StudentAnnouncementsPage } from './components/portal/student/StudentAnnouncementsPage';
import { StudentSettingsPage } from './components/portal/student/StudentSettingsPage';
import type { PortalTab, UserRole } from './types/portal';

const ADMIN_ONLY_TABS: PortalTab[] = [
  'admin-students',
  'admin-teachers',
  'admin-classes',
  'admin-announcements',
  'admin-settings',
];

const TEACHER_ONLY_TABS: PortalTab[] = [
  'teacher-academic-progress',
  'teacher-homework',
  'teacher-attendance',
  'teacher-fees-assignments',
  'teacher-exams',
  'teacher-messages-ptm',
  'teacher-announcements',
  'teacher-settings',
  'teacher-students',
  'teacher-classes',
  'teacher-assignments',
];

const STUDENT_ONLY_TABS: PortalTab[] = [
  'student-courses',
  'student-homework',
  'student-timetable',
  'student-attendance',
  'student-exams',
  'student-library',
  'student-announcements',
  'student-settings',
];

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [teacherAttendanceClassId, setTeacherAttendanceClassId] = useState<string | undefined>(
    undefined
  );
  const [openTeacherCreateAssignment, setOpenTeacherCreateAssignment] = useState(false);

  const handleLogin = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setActiveTab('overview');
    setTeacherAttendanceClassId(undefined);
    setOpenTeacherCreateAssignment(false);
    setIsAuthenticated(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setTeacherAttendanceClassId(undefined);
    setOpenTeacherCreateAssignment(false);
    if (nextRole !== 'admin' && ADMIN_ONLY_TABS.includes(activeTab)) {
      setActiveTab('overview');
    } else if (nextRole !== 'teacher' && TEACHER_ONLY_TABS.includes(activeTab)) {
      setActiveTab('overview');
    } else if (nextRole === 'teacher' && activeTab !== 'overview' && !TEACHER_ONLY_TABS.includes(activeTab)) {
      setActiveTab('overview');
    } else if (nextRole !== 'student' && STUDENT_ONLY_TABS.includes(activeTab)) {
      setActiveTab('overview');
    } else if (nextRole === 'student' && activeTab !== 'overview' && !STUDENT_ONLY_TABS.includes(activeTab)) {
      setActiveTab('overview');
    } else if (nextRole === 'admin' && (activeTab === 'campus' || activeTab === 'assistant')) {
      setActiveTab('overview');
    }
  };

  const handleLogout = () => {
    setIsAssistantOpen(false);
    setIsAuthenticated(false);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleTeacherQuickAttendance = (classId?: string) => {
    setTeacherAttendanceClassId(classId);
    setActiveTab('teacher-attendance');
  };

  const handleTeacherQuickNewAssignment = () => {
    setOpenTeacherCreateAssignment(true);
    setActiveTab('teacher-homework');
  };

  const renderRoleDashboard = () => {
    const props = {
      onNavigate: (tab: PortalTab) => setActiveTab(tab),
      onOpenAssistant: () => setIsAssistantOpen(true),
    };
    switch (role) {
      case 'student':
        return <StudentDashboard {...props} />;
      case 'teacher':
        return (
          <TeacherDashboard
            {...props}
            onQuickAttendance={handleTeacherQuickAttendance}
            onQuickNewAssignment={handleTeacherQuickNewAssignment}
          />
        );
      case 'parent':
        return <ParentDashboard {...props} />;
      case 'admin':
        return <AdminDashboard {...props} />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      {!isAuthenticated ? (
        <motion.div
          key="landing-stage"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <DisassemblingLanding>
            <PortalLogin onLogin={handleLogin} />
          </DisassemblingLanding>
        </motion.div>
      ) : (
        <motion.div
          key="portal-stage"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-screen bg-[#f8fafc] dark:bg-[#050b18] text-slate-900 dark:text-slate-100"
        >
          <PortalLayout
            role={role}
            onChangeRole={handleRoleChange}
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            onLogout={handleLogout}
            onOpenAssistantDrawer={() => setIsAssistantOpen(true)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${role}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'overview' && renderRoleDashboard()}
                {activeTab === 'admin-students' && <AdminStudentsPage />}
                {activeTab === 'admin-teachers' && <AdminTeachersPage />}
                {activeTab === 'admin-classes' && <AdminClassesSubjectsPage />}
                {activeTab === 'admin-announcements' && <AdminAnnouncementsPage />}
                {activeTab === 'admin-settings' && <AdminSettingsPage />}
                {(activeTab === 'teacher-academic-progress' ||
                  activeTab === 'teacher-students' ||
                  activeTab === 'teacher-classes') && (
                  <TeacherAcademicProgressPage onNavigate={(tab) => setActiveTab(tab)} />
                )}
                {(activeTab === 'teacher-homework' || activeTab === 'teacher-assignments') && (
                  <TeacherHomeworkPage
                    openCreateModalOnMount={openTeacherCreateAssignment}
                    onConsumedCreateFlag={() => setOpenTeacherCreateAssignment(false)}
                  />
                )}
                {activeTab === 'teacher-attendance' && (
                  <TeacherAttendancePage initialClassId={teacherAttendanceClassId} />
                )}
                {activeTab === 'teacher-fees-assignments' && (
                  <TeacherFeesAssignmentsPage onNavigate={(tab) => setActiveTab(tab)} />
                )}
                {activeTab === 'teacher-exams' && <TeacherExamsGradingPage />}
                {activeTab === 'teacher-messages-ptm' && <TeacherMessagesPtmPage />}
                {activeTab === 'teacher-announcements' && <TeacherAnnouncementsPage />}
                {activeTab === 'teacher-settings' && <TeacherSettingsPage />}
                {activeTab === 'student-courses' && <StudentCoursesPage />}
                {activeTab === 'student-homework' && <StudentHomeworkPage />}
                {activeTab === 'student-timetable' && <StudentTimetablePage />}
                {activeTab === 'student-attendance' && <StudentAttendancePage />}
                {activeTab === 'student-exams' && <StudentExamsPage />}
                {activeTab === 'student-library' && <StudentLibraryPage />}
                {activeTab === 'student-announcements' && <StudentAnnouncementsPage />}
                {activeTab === 'student-settings' && <StudentSettingsPage />}
                {activeTab === 'academics' && <AcademicsView role={role} />}
                {activeTab === 'attendance' && <AttendanceView role={role} />}
                {activeTab === 'fees' && <FeesChallanView role={role} />}
                {activeTab === 'campus' && <CampusHubView role={role} />}
                {activeTab === 'assistant' && <CampusRagAssistant role={role} mode="page" />}
              </motion.div>
            </AnimatePresence>
          </PortalLayout>

          {/* Floating RAG Campus Knowledge Assistant Drawer */}
          <CampusRagAssistant
            role={role}
            mode="drawer"
            isOpen={isAssistantOpen}
            onClose={() => setIsAssistantOpen(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;
