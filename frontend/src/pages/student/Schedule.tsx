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
} from '@mui/material'
import api from '../../services/api'

interface Schedule {
  id: number
  course: {
    id: number
    code: string
    name: string
  }
  teacher: {
    id: number
    firstName: string
    lastName: string
  }
  dayOfWeek: number
  startTime: string
  endTime: string
  room: string
}

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const Schedule = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    try {
      const response = await api.get('/api/students/schedule')
      setSchedules(response.data)
    } catch (error) {
      console.error('Error fetching schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Class Schedule
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Your weekly timetable
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Day</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Teacher</TableCell>
              <TableCell>Room</TableCell>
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
                  No schedule found
                </TableCell>
              </TableRow>
            ) : (
              schedules
                .sort((a, b) => {
                  if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek
                  return a.startTime.localeCompare(b.startTime)
                })
                .map((schedule) => (
                  <TableRow key={schedule.id}>
                    <TableCell>{daysOfWeek[schedule.dayOfWeek]}</TableCell>
                    <TableCell>
                      {schedule.startTime} - {schedule.endTime}
                    </TableCell>
                    <TableCell>
                      {schedule.course.code} - {schedule.course.name}
                    </TableCell>
                    <TableCell>
                      {schedule.teacher.firstName} {schedule.teacher.lastName}
                    </TableCell>
                    <TableCell>{schedule.room || '-'}</TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  )
}

export default Schedule

