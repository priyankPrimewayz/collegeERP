import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import api from '../../services/api'

interface Course {
  id: number
  code: string
  name: string
  credits: number
  department: string
}

interface Enrollment {
  id: number
  course: Course
  semester: number
  grade: string
  status: string
}

const Courses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Enrollment[]>([])
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [openEnrollDialog, setOpenEnrollDialog] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [semester, setSemester] = useState(1)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEnrolledCourses()
    fetchAllCourses()
  }, [])

  const fetchEnrolledCourses = async () => {
    try {
      const response = await api.get('/api/students/courses')
      setEnrolledCourses(response.data.map((course: Course) => ({
        course,
        semester: 1,
        grade: null,
        status: 'ENROLLED',
      })))
    } catch (error) {
      console.error('Error fetching enrolled courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAllCourses = async () => {
    try {
      const response = await api.get('/api/courses')
      setAllCourses(response.data)
    } catch (error) {
      console.error('Error fetching all courses:', error)
    }
  }

  const handleEnroll = async () => {
    if (!selectedCourse) return
    try {
      setError(null)
      await api.post('/api/enrollments', null, {
        params: {
          courseId: selectedCourse.id,
          semester: semester,
        },
      })
      fetchEnrolledCourses()
      setOpenEnrollDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to enroll in course')
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          My Courses
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenEnrollDialog(true)}
        >
          Enroll in Course
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Course Code</TableCell>
              <TableCell>Course Name</TableCell>
              <TableCell>Credits</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Semester</TableCell>
              <TableCell>Grade</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : enrolledCourses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No enrolled courses found
                </TableCell>
              </TableRow>
            ) : (
              enrolledCourses.map((enrollment) => (
                <TableRow key={enrollment.course.id}>
                  <TableCell>{enrollment.course.code}</TableCell>
                  <TableCell>{enrollment.course.name}</TableCell>
                  <TableCell>{enrollment.course.credits}</TableCell>
                  <TableCell>{enrollment.course.department}</TableCell>
                  <TableCell>{enrollment.semester}</TableCell>
                  <TableCell>{enrollment.grade || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={enrollment.status}
                      color={enrollment.status === 'ENROLLED' ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openEnrollDialog} onClose={() => setOpenEnrollDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Enroll in Course</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              select
              label="Select Course"
              fullWidth
              value={selectedCourse?.id || ''}
              onChange={(e) => {
                const course = allCourses.find(c => c.id === parseInt(e.target.value))
                setSelectedCourse(course || null)
              }}
            >
              <MenuItem value="">
                <em>Select a course</em>
              </MenuItem>
              {allCourses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Semester"
              type="number"
              fullWidth
              value={semester}
              onChange={(e) => setSemester(parseInt(e.target.value) || 1)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEnrollDialog(false)}>Cancel</Button>
          <Button onClick={handleEnroll} variant="contained" disabled={!selectedCourse}>
            Enroll
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Courses

