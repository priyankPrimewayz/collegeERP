import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Paper,
  CircularProgress,
} from '@mui/material'
import {
  School as SchoolIcon,
  Event as EventIcon,
  Assignment as AssignmentIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material'
import api from '../../services/api'

interface DashboardStats {
  enrolledCourses?: number
  totalAssignments?: number
  attendancePercentage?: number
  gpa?: number
  attendanceSummary?: Record<string, { present: number; total: number; percentage: number }>
}

const StudentDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/api/students/dashboard')
      const data = response.data
      
      // Calculate overall attendance percentage from attendanceSummary
      let overallAttendancePercentage: number | undefined = undefined
      if (data.attendanceSummary && Object.keys(data.attendanceSummary).length > 0) {
        const attendanceData = Object.values(data.attendanceSummary) as Array<{ present: number; total: number; percentage: number }>
        const totalPresent = attendanceData.reduce((sum, course) => sum + (course.present || 0), 0)
        const totalClasses = attendanceData.reduce((sum, course) => sum + (course.total || 0), 0)
        if (totalClasses > 0) {
          overallAttendancePercentage = (totalPresent / totalClasses) * 100
        } else {
          overallAttendancePercentage = 0
        }
      }

      // Fetch assignments count - try to get from student's enrolled courses
      let totalAssignments: number | undefined = undefined
      try {
        const coursesResponse = await api.get('/api/students/courses')
        const courses = coursesResponse.data
        let assignmentCount = 0
        for (const course of courses) {
          try {
            const assignmentsResponse = await api.get(`/api/assignments/course/${course.id}`)
            if (Array.isArray(assignmentsResponse.data)) {
              assignmentCount += assignmentsResponse.data.length
            }
          } catch (error) {
            // Skip if assignments can't be fetched for this course
          }
        }
        totalAssignments = assignmentCount
      } catch (error) {
        // If assignments endpoint fails, leave it undefined
        console.error('Error fetching assignments:', error)
      }

      setStats({
        enrolledCourses: data.enrolledCourses,
        totalAssignments: totalAssignments,
        attendancePercentage: overallAttendancePercentage,
        gpa: data.gpa !== null && data.gpa !== undefined ? data.gpa : undefined,
        attendanceSummary: data.attendanceSummary,
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon, color }: any) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4">
              {loading ? <CircularProgress size={24} /> : value !== undefined ? value : '-'}
            </Typography>
          </Box>
          <Box
            sx={{
              bgcolor: `${color}.light`,
              color: `${color}.main`,
              borderRadius: '50%',
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Student Dashboard
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Welcome to your student portal
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Enrolled Courses"
            value={stats.enrolledCourses}
            icon={<SchoolIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Assignments"
            value={stats.totalAssignments}
            icon={<AssignmentIcon />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Attendance %"
            value={
              stats.attendancePercentage !== undefined
                ? `${stats.attendancePercentage.toFixed(1)}%`
                : '-'
            }
            icon={<EventIcon />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="GPA"
            value={stats.gpa !== undefined && stats.gpa !== null ? stats.gpa.toFixed(2) : '-'}
            icon={<AssessmentIcon />}
            color="info"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Use the sidebar menu to access:
        </Typography>
        <Box component="ul" sx={{ mt: 2, pl: 3 }}>
          <li>View your enrolled courses and enroll in new ones</li>
          <li>Check your class schedule and timetable</li>
          <li>View attendance records</li>
          <li>Submit assignments and track deadlines</li>
          <li>View results and grades</li>
          <li>Submit exam forms and download admit cards</li>
          <li>View fee statements and receipts</li>
        </Box>
      </Paper>
    </Container>
  )
}

export default StudentDashboard

