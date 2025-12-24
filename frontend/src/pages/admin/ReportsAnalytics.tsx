import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material'
import {
  Download as DownloadIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Book as BookIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material'
import api from '../../services/api'

interface DashboardStats {
  totalStudents?: number
  totalTeachers?: number
  totalCourses?: number
  totalEnrollments?: number
}

interface AttendanceStats {
  total?: number
  present?: number
  absent?: number
  attendancePercentage?: number
}

const ReportsAnalytics = () => {
  const [stats, setStats] = useState<DashboardStats>({})
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats>({})
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [selectedCourseId, setSelectedCourseId] = useState<string>('')
  const [courses, setCourses] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardStats()
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourseId) {
      fetchAttendanceStats(parseInt(selectedCourseId))
    }
  }, [selectedCourseId])

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/api/reports/analytics')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      setError('Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await api.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    }
  }

  const fetchAttendanceStats = async (courseId: number) => {
    try {
      const response = await api.get(`/reports/attendance/${courseId}`)
      setAttendanceStats(response.data)
    } catch (error) {
      console.error('Error fetching attendance stats:', error)
    }
  }

  const handleExportExcel = async (reportType: string, courseId?: number) => {
    try {
      setExporting(true)
      const params: any = { reportType }
      if (courseId) {
        params.courseId = courseId
      }

      const response = await api.get('/api/reports/export/excel', {
        params,
        responseType: 'blob',
      })

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${reportType}_report.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting to Excel:', error)
      setError('Failed to export to Excel')
    } finally {
      setExporting(false)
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
              {loading ? <CircularProgress size={24} /> : value || 0}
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
          Reports & Analytics
        </Typography>
        <Typography variant="body2" color="textSecondary">
          View system statistics and export reports
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={<PeopleIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Teachers"
            value={stats.totalTeachers}
            icon={<SchoolIcon />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Courses"
            value={stats.totalCourses}
            icon={<BookIcon />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Enrollments"
            value={stats.totalEnrollments}
            icon={<AssessmentIcon />}
            color="info"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Dashboard Analytics</Typography>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => handleExportExcel('dashboard')}
                disabled={exporting}
              >
                Export Excel
              </Button>
            </Box>
            <Typography variant="body2" color="textSecondary">
              Export comprehensive dashboard statistics including students, teachers, courses, and enrollments.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Attendance Analytics
            </Typography>
            <Box sx={{ mb: 2 }}>
              <TextField
                select
                label="Select Course"
                fullWidth
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                sx={{ mb: 2 }}
              >
                <MenuItem value="">
                  <em>Select a course</em>
                </MenuItem>
                {courses.map((course) => (
                  <MenuItem key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            {selectedCourseId && attendanceStats.total !== undefined && (
              <Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Records
                    </Typography>
                    <Typography variant="h6">{attendanceStats.total}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Present
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {attendanceStats.present}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Absent
                    </Typography>
                    <Typography variant="h6" color="error.main">
                      {attendanceStats.absent}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Attendance %
                    </Typography>
                    <Typography variant="h6">
                      {attendanceStats.attendancePercentage?.toFixed(2)}%
                    </Typography>
                  </Grid>
                </Grid>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExportExcel('attendance', parseInt(selectedCourseId))}
                  disabled={exporting}
                  fullWidth
                >
                  Export Attendance Report
                </Button>
              </Box>
            )}
            {!selectedCourseId && (
              <Typography variant="body2" color="textSecondary">
                Select a course to view attendance analytics
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Available Reports
        </Typography>
        <Box component="ul" sx={{ pl: 3 }}>
          <li>
            <strong>Dashboard Report:</strong> Complete system overview with all key metrics
          </li>
          <li>
            <strong>Attendance Report:</strong> Detailed attendance statistics for selected courses
          </li>
        </Box>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
          All reports can be exported to Excel format for further analysis and record keeping.
        </Typography>
      </Paper>
    </Container>
  )
}

export default ReportsAnalytics

