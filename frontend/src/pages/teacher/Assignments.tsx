import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Tabs,
  Tab,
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
  Chip,
  Alert,
  MenuItem,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Download as DownloadIcon,
} from '@mui/icons-material'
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
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  submittedAt: string
  marks: number
  feedback: string
  status: string
  filePath?: string
}

const Assignments = () => {
  const [tabValue, setTabValue] = useState(0)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openAssignmentDialog, setOpenAssignmentDialog] = useState(false)
  const [openEvaluateDialog, setOpenEvaluateDialog] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [assignmentFormData, setAssignmentFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    maxMarks: '',
  })
  const [evaluationFormData, setEvaluationFormData] = useState({
    marks: '',
    feedback: '',
  })

  useEffect(() => {
    fetchCourses()
    if (tabValue === 0) {
      fetchAssignments()
    } else {
      fetchSubmissions()
    }
  }, [tabValue])

  const fetchAssignments = async () => {
    try {
      // Get teacher's courses from dashboard
      const dashboardResponse = await api.get('/api/teachers/dashboard')
      const courses = dashboardResponse.data.courses || []
      
      // Ensure courses is an array
      const coursesArray = Array.isArray(courses) ? courses : []
      
      // Fetch assignments for each course
      const allAssignments: Assignment[] = []
      for (const course of coursesArray) {
        try {
          const assignmentsResponse = await api.get(`/api/assignments/course/${course.id}`)
          allAssignments.push(...assignmentsResponse.data)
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
      // Get teacher's courses from dashboard
      const dashboardResponse = await api.get('/api/teachers/dashboard')
      const courses = dashboardResponse.data.courses || []
      
      // Ensure courses is an array
      const coursesArray = Array.isArray(courses) ? courses : []
      
      // Fetch assignments for each course first
      const allAssignments: Assignment[] = []
      for (const course of coursesArray) {
        try {
          const assignmentsResponse = await api.get(`/api/assignments/course/${course.id}`)
          allAssignments.push(...assignmentsResponse.data)
        } catch (error) {
          console.error(`Error fetching assignments for course ${course.id}:`, error)
        }
      }
      
      // Then fetch submissions for each assignment
      const allSubmissions: Submission[] = []
      for (const assignment of allAssignments) {
        try {
          const submissionsResponse = await api.get(`/api/assignments/${assignment.id}/submissions`)
          allSubmissions.push(...submissionsResponse.data)
        } catch (error) {
          console.error(`Error fetching submissions for assignment ${assignment.id}:`, error)
        }
      }
      setSubmissions(allSubmissions)
    } catch (error) {
      console.error('Error fetching submissions:', error)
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

  const handleSaveAssignment = async () => {
    try {
      setError(null)
      const assignmentData = {
        course: { id: parseInt(assignmentFormData.courseId) },
        title: assignmentFormData.title,
        description: assignmentFormData.description,
        dueDate: assignmentFormData.dueDate,
        maxMarks: parseFloat(assignmentFormData.maxMarks),
      }

      if (selectedAssignment) {
        await api.put(`/api/assignments/${selectedAssignment.id}`, assignmentData)
      } else {
        await api.post('/api/assignments', assignmentData)
      }
      fetchAssignments()
      setOpenAssignmentDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save assignment')
    }
  }

  const handleEvaluate = async () => {
    if (!selectedSubmission) return
    try {
      setError(null)
      await api.put(`/api/assignments/submissions/${selectedSubmission.id}/evaluate`, null, {
        params: {
          marks: evaluationFormData.marks,
          feedback: evaluationFormData.feedback,
        },
      })
      fetchSubmissions()
      setOpenEvaluateDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to evaluate submission')
    }
  }

  const handleDownloadSubmission = async (submissionId: number) => {
    try {
      const response = await api.get(`/api/assignments/submissions/${submissionId}/download`, {
        responseType: 'blob',
      })
      
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      
      // Get filename from Content-Disposition header or use a default
      const contentDisposition = response.headers['content-disposition']
      let filename = 'submission.pdf'
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      }
      
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to download submission')
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Assignment Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab icon={<AssignmentIcon />} label="My Assignments" />
          <Tab icon={<CheckCircleIcon />} label="Submissions" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setSelectedAssignment(null)
                    setAssignmentFormData({
                      courseId: '',
                      title: '',
                      description: '',
                      dueDate: '',
                      maxMarks: '',
                    })
                    setOpenAssignmentDialog(true)
                  }}
                >
                  Create Assignment
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Course</TableCell>
                      <TableCell>Title</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Max Marks</TableCell>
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
                    ) : assignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No assignments found
                        </TableCell>
                      </TableRow>
                    ) : (
                      assignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell>
                            {assignment.course.code} - {assignment.course.name}
                          </TableCell>
                          <TableCell>{assignment.title}</TableCell>
                          <TableCell>{new Date(assignment.dueDate).toLocaleDateString()}</TableCell>
                          <TableCell>{assignment.maxMarks}</TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedAssignment(assignment)
                                setAssignmentFormData({
                                  courseId: assignment.course.id.toString(),
                                  title: assignment.title,
                                  description: assignment.description || '',
                                  dueDate: assignment.dueDate,
                                  maxMarks: assignment.maxMarks.toString(),
                                })
                                setOpenAssignmentDialog(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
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
            </Box>
          )}

          {tabValue === 1 && (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student</TableCell>
                      <TableCell>Assignment</TableCell>
                      <TableCell>Submitted At</TableCell>
                      <TableCell>Marks</TableCell>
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
                    ) : submissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No submissions found
                        </TableCell>
                      </TableRow>
                    ) : (
                      submissions.map((submission) => (
                        <TableRow key={submission.id}>
                          <TableCell>
                            {submission.student?.enrollmentNo || 'N/A'} - {submission.student?.firstName || ''} {submission.student?.lastName || ''}
                          </TableCell>
                          <TableCell>{submission.assignment.title}</TableCell>
                          <TableCell>{new Date(submission.submittedAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {submission.marks !== null ? `${submission.marks}/${submission.assignment.maxMarks}` : '-'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={submission.status}
                              color={submission.status === 'EVALUATED' ? 'success' : 'info'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                              {submission.filePath && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<DownloadIcon />}
                                  onClick={() => handleDownloadSubmission(submission.id)}
                                >
                                  Download
                                </Button>
                              )}
                              {submission.status !== 'EVALUATED' && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => {
                                    setSelectedSubmission(submission)
                                    setEvaluationFormData({
                                      marks: '',
                                      feedback: '',
                                    })
                                    setOpenEvaluateDialog(true)
                                  }}
                                >
                                  Evaluate
                                </Button>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Assignment Dialog */}
      <Dialog open={openAssignmentDialog} onClose={() => setOpenAssignmentDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedAssignment ? 'Edit Assignment' : 'Create New Assignment'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              select
              label="Course"
              fullWidth
              required
              value={assignmentFormData.courseId}
              onChange={(e) => setAssignmentFormData({ ...assignmentFormData, courseId: e.target.value })}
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
              label="Title"
              fullWidth
              required
              value={assignmentFormData.title}
              onChange={(e) => setAssignmentFormData({ ...assignmentFormData, title: e.target.value })}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={assignmentFormData.description}
              onChange={(e) => setAssignmentFormData({ ...assignmentFormData, description: e.target.value })}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Due Date"
                type="datetime-local"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={assignmentFormData.dueDate}
                onChange={(e) => setAssignmentFormData({ ...assignmentFormData, dueDate: e.target.value })}
              />
              <TextField
                label="Max Marks"
                type="number"
                fullWidth
                required
                value={assignmentFormData.maxMarks}
                onChange={(e) => setAssignmentFormData({ ...assignmentFormData, maxMarks: e.target.value })}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssignmentDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveAssignment}
            variant="contained"
            disabled={!assignmentFormData.courseId || !assignmentFormData.title || !assignmentFormData.dueDate}
          >
            {selectedAssignment ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Evaluate Dialog */}
      <Dialog open={openEvaluateDialog} onClose={() => setOpenEvaluateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Evaluate Submission</DialogTitle>
        <DialogContent>
          {selectedSubmission && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Assignment: {selectedSubmission.assignment.title}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Max Marks: {selectedSubmission.assignment.maxMarks}
              </Typography>
              <TextField
                label="Marks"
                type="number"
                fullWidth
                required
                inputProps={{ max: selectedSubmission.assignment.maxMarks, min: 0 }}
                value={evaluationFormData.marks}
                onChange={(e) => setEvaluationFormData({ ...evaluationFormData, marks: e.target.value })}
              />
              <TextField
                label="Feedback"
                fullWidth
                multiline
                rows={4}
                value={evaluationFormData.feedback}
                onChange={(e) => setEvaluationFormData({ ...evaluationFormData, feedback: e.target.value })}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEvaluateDialog(false)}>Cancel</Button>
          <Button
            onClick={handleEvaluate}
            variant="contained"
            disabled={!evaluationFormData.marks}
          >
            Submit Evaluation
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Assignments

