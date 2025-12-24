import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import StudentLayout from './components/student/StudentLayout'
import StudentDashboard from './pages/student/Dashboard'
import StudentCourses from './pages/student/Courses'
import StudentAttendance from './pages/student/Attendance'
import StudentSchedule from './pages/student/Schedule'
import StudentAssignments from './pages/student/Assignments'
import StudentResults from './pages/student/Results'
import StudentExamForms from './pages/student/ExamForms'
import StudentAdmitCards from './pages/student/AdmitCards'
import StudentFees from './pages/student/Fees'
import StudentDocuments from './pages/student/Documents'
import StudentNotifications from './pages/student/Notifications'
import StudentProfile from './pages/student/Profile'
import TeacherLayout from './components/teacher/TeacherLayout'
import TeacherDashboard from './pages/teacher/Dashboard'
import TeacherSchedules from './pages/teacher/Schedules'
import TeacherAttendance from './pages/teacher/Attendance'
import TeacherAssignments from './pages/teacher/Assignments'
import TeacherDocuments from './pages/teacher/Documents'
import TeacherReports from './pages/teacher/Reports'
import TeacherNotifications from './pages/teacher/Notifications'
import TeacherProfile from './pages/teacher/Profile'
import LibrarianLayout from './components/librarian/LibrarianLayout'
import LibrarianDashboard from './pages/librarian/Dashboard'
import LibrarianProfile from './pages/librarian/Profile'
import HrLayout from './components/hr/HrLayout'
import HrDashboard from './pages/hr/Dashboard'
import HrProfile from './pages/hr/Profile'
import ExaminationOfficerLayout from './components/examination/ExaminationOfficerLayout'
import ExaminationOfficerDashboard from './pages/examination/Dashboard'
import ExaminationOfficerProfile from './pages/examination/Profile'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import UserManagement from './pages/admin/UserManagement'
import StudentManagement from './pages/admin/StudentManagement'
import TeacherManagement from './pages/admin/TeacherManagement'
import CourseManagement from './pages/admin/CourseManagement'
import LibraryManagement from './pages/admin/LibraryManagement'
import ExaminationManagement from './pages/admin/ExaminationManagement'
import HrManagement from './pages/admin/HrManagement'
import ReportsAnalytics from './pages/admin/ReportsAnalytics'
import AssignmentManagement from './pages/admin/AssignmentManagement'
import NotificationManagement from './pages/admin/NotificationManagement'
import SecurityManagement from './pages/admin/SecurityManagement'
import Settings from './pages/admin/Settings'
import AdminProfile from './pages/admin/Profile'
import ProtectedRoute from './components/ProtectedRoute'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/student/*"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="schedule" element={<StudentSchedule />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="assignments" element={<StudentAssignments />} />
              <Route path="results" element={<StudentResults />} />
              <Route path="exam-forms" element={<StudentExamForms />} />
              <Route path="admit-cards" element={<StudentAdmitCards />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="documents" element={<StudentDocuments />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>
            <Route
              path="/teacher/*"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<TeacherDashboard />} />
              <Route path="schedules" element={<TeacherSchedules />} />
              <Route path="attendance" element={<TeacherAttendance />} />
              <Route path="assignments" element={<TeacherAssignments />} />
              <Route path="documents" element={<TeacherDocuments />} />
              <Route path="reports" element={<TeacherReports />} />
              <Route path="notifications" element={<TeacherNotifications />} />
              <Route path="profile" element={<TeacherProfile />} />
            </Route>
            <Route
              path="/librarian/*"
              element={
                <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                  <LibrarianLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<LibrarianDashboard />} />
              <Route path="library" element={<LibraryManagement />} />
              <Route path="profile" element={<LibrarianProfile />} />
            </Route>
            <Route
              path="/hr/*"
              element={
                <ProtectedRoute allowedRoles={['HR']}>
                  <HrLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<HrDashboard />} />
              <Route path="management" element={<HrManagement />} />
              <Route path="profile" element={<HrProfile />} />
            </Route>
            <Route
              path="/examination/*"
              element={
                <ProtectedRoute allowedRoles={['EXAMINATION_OFFICER']}>
                  <ExaminationOfficerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ExaminationOfficerDashboard />} />
              <Route path="management" element={<ExaminationManagement />} />
              <Route path="profile" element={<ExaminationOfficerProfile />} />
            </Route>
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="teachers" element={<TeacherManagement />} />
              <Route path="courses" element={<CourseManagement />} />
              <Route path="library" element={<LibraryManagement />} />
              <Route path="examination" element={<ExaminationManagement />} />
              <Route path="hr" element={<HrManagement />} />
              <Route path="assignments" element={<AssignmentManagement />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="notifications" element={<NotificationManagement />} />
              <Route path="security" element={<SecurityManagement />} />
              <Route path="settings" element={<Settings />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App

