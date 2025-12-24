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
  TextField,
  MenuItem,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material'
import { Save as SaveIcon } from '@mui/icons-material'
import api from '../../services/api'

interface AttendanceRecord {
  id: number
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  date: string
  status: string
}

const Attendance = () => {
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourse && selectedDate) {
      fetchAttendanceRecords()
    }
  }, [selectedCourse, selectedDate])

  const fetchCourses = async () => {
    try {
      const response = await api.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    }
  }

  const fetchAttendanceRecords = async () => {
    if (!selectedCourse || !selectedDate) return
    try {
      setLoading(true)
      const response = await api.get(`/api/attendance/course/${selectedCourse}/date`, {
        params: { date: selectedDate },
      })
      
      // If attendance records exist for this date, use them
      if (response.data && response.data.length > 0) {
        setAttendanceRecords(response.data)
      } else {
        // If no attendance records exist, fetch enrolled students for the course
        try {
          const enrollmentsResponse = await api.get(`/api/enrollments/course/${selectedCourse}`)
          const students = enrollmentsResponse.data.map((enrollment: any) => ({
            id: enrollment.student.id,
            student: enrollment.student,
            date: selectedDate,
            status: 'PRESENT',
          }))
          setAttendanceRecords(students)
        } catch (err: any) {
          console.error('Error fetching enrolled students:', err)
          setError(err.response?.data?.message || 'Failed to fetch enrolled students')
          setAttendanceRecords([])
        }
      }
    } catch (error: any) {
      console.error('Error fetching attendance records:', error)
      // If attendance endpoint fails, try to fetch enrolled students
      try {
        const enrollmentsResponse = await api.get(`/api/enrollments/course/${selectedCourse}`)
        const students = enrollmentsResponse.data.map((enrollment: any) => ({
          id: enrollment.student.id,
          student: enrollment.student,
          date: selectedDate,
          status: 'PRESENT',
        }))
        setAttendanceRecords(students)
      } catch (err: any) {
        console.error('Error fetching enrolled students:', err)
        setError(err.response?.data?.message || 'Failed to fetch students')
        setAttendanceRecords([])
      }
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.student.id === studentId ? { ...record, status } : record
      )
    )
  }

  const handleSave = async () => {
    if (!selectedCourse || !selectedDate) return
    try {
      setError(null)
      const records = attendanceRecords.map(record => ({
        studentId: record.student.id,
        status: record.status,
        remarks: '',
      }))
      
      await api.post('/api/attendance/bulk', records, {
        params: {
          courseId: selectedCourse,
          date: selectedDate,
        },
      })
      setError(null)
      alert('Attendance saved successfully!')
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save attendance')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return 'success'
      case 'ABSENT':
        return 'error'
      case 'LATE':
        return 'warning'
      case 'EXCUSED':
        return 'info'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Attendance Tracking
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            select
            label="Select Course"
            sx={{ minWidth: 200 }}
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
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
          <TextField
            label="Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={!selectedCourse || !selectedDate}
          >
            Save Attendance
          </Button>
        </Box>
      </Paper>

      {selectedCourse && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Enrollment No</TableCell>
                <TableCell>Student Name</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : attendanceRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    No students found for this course
                  </TableCell>
                </TableRow>
              ) : (
                attendanceRecords.map((record) => (
                  <TableRow key={record.student.id}>
                    <TableCell>{record.student.enrollmentNo}</TableCell>
                    <TableCell>
                      {record.student.firstName} {record.student.lastName}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].map((status) => (
                          <Chip
                            key={status}
                            label={status}
                            color={getStatusColor(status) as any}
                            size="small"
                            onClick={() => handleStatusChange(record.student.id, status)}
                            variant={record.status === status ? 'filled' : 'outlined'}
                          />
                        ))}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  )
}

export default Attendance

