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
  Alert,
} from '@mui/material'
import { Upload as UploadIcon } from '@mui/icons-material'
import api from '../../services/api'

interface Assignment {
  id: number
  course: {
    id: number
    code: string
    name: string
  }
  title: string
  description: string
  dueDate: string
  maxMarks: number
}

interface Submission {
  id: number
  assignment: Assignment
  submittedAt: string
  marks: number
  feedback: string
  status: string
}

const Assignments = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [openSubmitDialog, setOpenSubmitDialog] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAssignments()
    fetchSubmissions()
  }, [])

  const fetchAssignments = async () => {
    try {
      // Get student's enrolled courses first
      const coursesResponse = await api.get('/api/students/courses')
      const courses = coursesResponse.data
      
      // Ensure courses is an array
      const coursesArray = Array.isArray(courses) ? courses : []
      
      // Fetch assignments for each course
      const allAssignments: Assignment[] = []
      for (const course of coursesArray) {
        try {
          const assignmentsResponse = await api.get(`/api/assignments/course/${course.id}`)
          if (Array.isArray(assignmentsResponse.data)) {
            allAssignments.push(...assignmentsResponse.data)
          }
        } catch (error) {
          console.error(`Error fetching assignments for course ${course.id}:`, error)
        }
      }
      setAssignments(allAssignments)
    } catch (error) {
      console.error('Error fetching assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async () => {
    try {
      const response = await api.get('/api/assignments/student/submissions')
      setSubmissions(response.data)
    } catch (error) {
      console.error('Error fetching submissions:', error)
    }
  }

  const handleSubmit = async () => {
    if (!selectedAssignment || !file) return
    try {
      setError(null)
      const formData = new FormData()
      formData.append('file', file)
      
      await api.post(`/api/assignments/${selectedAssignment.id}/submit`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      fetchSubmissions()
      setOpenSubmitDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit assignment')
    }
  }

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date()
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Assignments
        </Typography>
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
              <TableCell>Course</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Max Marks</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : assignments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No assignments found
                </TableCell>
              </TableRow>
            ) : (
              assignments.map((assignment) => {
                const submission = submissions.find(s => s.assignment.id === assignment.id)
                return (
                  <TableRow key={assignment.id}>
                    <TableCell>
                      {assignment.course.code} - {assignment.course.name}
                    </TableCell>
                    <TableCell>{assignment.title}</TableCell>
                    <TableCell>
                      {new Date(assignment.dueDate).toLocaleDateString()}
                      {isOverdue(assignment.dueDate) && (
                        <Chip label="Overdue" color="error" size="small" sx={{ ml: 1 }} />
                      )}
                    </TableCell>
                    <TableCell>{assignment.maxMarks}</TableCell>
                    <TableCell>
                      {submission ? (
                        <Chip
                          label={submission.status}
                          color={submission.status === 'EVALUATED' ? 'success' : 'info'}
                          size="small"
                        />
                      ) : (
                        <Chip label="Not Submitted" color="default" size="small" />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      {!submission && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<UploadIcon />}
                          onClick={() => {
                            setSelectedAssignment(assignment)
                            setOpenSubmitDialog(true)
                          }}
                        >
                          Submit
                        </Button>
                      )}
                      {submission && submission.marks !== null && (
                        <Typography variant="body2">
                          Marks: {submission.marks}/{assignment.maxMarks}
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openSubmitDialog} onClose={() => setOpenSubmitDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Assignment</DialogTitle>
        <DialogContent>
          {selectedAssignment && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedAssignment.title}
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                {selectedAssignment.description}
              </Typography>
              <Typography variant="body2" gutterBottom>
                Due Date: {new Date(selectedAssignment.dueDate).toLocaleString()}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ width: '100%' }}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSubmitDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!file}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Assignments

