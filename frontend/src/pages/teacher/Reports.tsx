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
} from '@mui/material'
import { Download as DownloadIcon } from '@mui/icons-material'
import api from '../../services/api'

const Reports = () => {
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>('')

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await api.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    }
  }

  const handleExportReport = async (reportType: string) => {
    try {
      const params: any = { reportType }
      if (reportType === 'attendance' && selectedCourse) {
        params.courseId = selectedCourse
      }

      const response = await api.get('/api/reports/export/excel', {
        params,
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${reportType}_report.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting report:', error)
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Reports & Analytics
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Attendance Report
            </Typography>
            <Box sx={{ mb: 2 }}>
              <TextField
                select
                label="Select Course"
                fullWidth
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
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
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleExportReport('attendance')}
              disabled={!selectedCourse}
              fullWidth
            >
              Export Attendance Report
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Dashboard Analytics
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Export comprehensive dashboard statistics
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleExportReport('dashboard')}
              fullWidth
            >
              Export Dashboard Report
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  )
}

export default Reports

