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
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material'
import api from '../../services/api'

interface Schedule {
  id: number
  course: {
    id: number
    code: string
    name: string
  }
  dayOfWeek: number
  startTime: string
  endTime: string
  room: string
}

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const Schedules = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    courseId: '',
    dayOfWeek: 1,
    startTime: '',
    endTime: '',
    room: '',
  })

  useEffect(() => {
    fetchSchedules()
    fetchCourses()
  }, [])

  const fetchSchedules = async () => {
    try {
      const response = await api.get('/api/teachers/schedules')
      setSchedules(response.data)
    } catch (error) {
      console.error('Error fetching schedules:', error)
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

  const handleSave = async () => {
    try {
      setError(null)
      const scheduleData = {
        course: { id: parseInt(formData.courseId) },
        dayOfWeek: formData.dayOfWeek,
        startTime: formData.startTime,
        endTime: formData.endTime,
        room: formData.room,
      }

      if (selectedSchedule) {
        await api.put(`/teachers/schedules/${selectedSchedule.id}`, scheduleData)
      } else {
        await api.post('/api/teachers/schedules', scheduleData)
      }
      fetchSchedules()
      setOpenDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save schedule')
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Lecture Schedules
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedSchedule(null)
            setFormData({
              courseId: '',
              dayOfWeek: 1,
              startTime: '',
              endTime: '',
              room: '',
            })
            setOpenDialog(true)
          }}
        >
          Add Schedule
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
              <TableCell>Day</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Room</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : schedules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No schedules found
                </TableCell>
              </TableRow>
            ) : (
              schedules.map((schedule) => (
                <TableRow key={schedule.id}>
                  <TableCell>{daysOfWeek[schedule.dayOfWeek]}</TableCell>
                  <TableCell>
                    {schedule.startTime} - {schedule.endTime}
                  </TableCell>
                  <TableCell>
                    {schedule.course.code} - {schedule.course.name}
                  </TableCell>
                  <TableCell>{schedule.room || '-'}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedSchedule(schedule)
                        setFormData({
                          courseId: schedule.course.id.toString(),
                          dayOfWeek: schedule.dayOfWeek,
                          startTime: schedule.startTime,
                          endTime: schedule.endTime,
                          room: schedule.room || '',
                        })
                        setOpenDialog(true)
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={async () => {
                        if (window.confirm('Delete this schedule?')) {
                          try {
                            await api.delete(`/teachers/schedules/${schedule.id}`)
                            fetchSchedules()
                          } catch (error) {
                            setError('Failed to delete schedule')
                          }
                        }
                      }}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedSchedule ? 'Edit Schedule' : 'Add New Schedule'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              select
              label="Course"
              fullWidth
              required
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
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
              select
              label="Day of Week"
              fullWidth
              required
              value={formData.dayOfWeek}
              onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
            >
              {daysOfWeek.map((day, index) => (
                <MenuItem key={index} value={index}>
                  {day}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Start Time"
                type="time"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
              <TextField
                label="End Time"
                type="time"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </Box>
            <TextField
              label="Room"
              fullWidth
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={!formData.courseId || !formData.startTime || !formData.endTime}>
            {selectedSchedule ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Schedules

