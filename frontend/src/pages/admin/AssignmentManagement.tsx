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
  Autocomplete,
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
  teacher?: {
    id: number
    firstName: string
    lastName: string
    employeeId: string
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

interface Course {
  id: number
  code: string
  name: string
}

interface Teacher {
  id: number
  employeeId: string
  firstName: string
  lastName: string
}

const AssignmentManagement = () => {
  const [tabValue, setTabValue] = useState(0)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [openAssignmentDialog, setOpenAssignmentDialog] = useState(false)
  const [openEvaluateDialog, setOpenEvaluateDialog] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [assignmentFormData, setAssignmentFormData] = useState({
    teacherId: '',
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    maxMarks: '',
  })
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [evaluationFormData, setEvaluationFormData] = useState({
    marks: '',
    feedback: '',
  })

  useEffect(() => {
    fetchCourses()
    fetchTeachers()
    if (tabValue === 0) {
      fetchAssignments()
    } else {
      fetchSubmissions()
    }
  }, [tabValue])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/assignments')
      setAssignments(response.data)
    } catch (error) {
      console.error('Error fetching assignments:', error)
      setError('Failed to fetch assignments')
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async () => {
    try {
      setLoading(true)
      const assignmentsResponse = await api.get('/api/assignments')
      const allAssignments = assignmentsResponse.data
      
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
      setError('Failed to fetch submissions')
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

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/api/admin/teachers')
      setTeachers(response.data.map((t: any) => ({
        id: t.id,
        employeeId: t.employeeId,
        firstName: t.firstName,
        lastName: t.lastName,
      })))
    } catch (error) {
      console.error('Error fetching teachers:', error)
    }
  }

  const handleSaveAssignment = async () => {
    try {
      setError(null)
      if (!selectedTeacher) {
        setError('Please select a teacher')
        return
      }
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
        await api.post('/api/assignments', assignmentData, {
          params: { teacherId: selectedTeacher.id },
        })
      }
      fetchAssignments()
      setOpenAssignmentDialog(false)
      setSelectedTeacher(null)
      setAssignmentFormData({
        teacherId: '',
        courseId: '',
        title: '',
        description: '',
        dueDate: '',
        maxMarks: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save assignment')
    }
  }

  const handleDeleteAssignment = async (assignmentId: number) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return
    try {
      setError(null)
      await api.delete(`/api/assignments/${assignmentId}`)
      fetchAssignments()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete assignment')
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
      setEvaluationFormData({ marks: '', feedback: '' })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to evaluate submission')
    }
  }

  const handleDownloadSubmission = async (submissionId: number) => {
    try {
      const response = await api.get(`/api/assignments/submissions/${submissionId}/download`, {
        responseType: 'blob',
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      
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
          <Tab icon={<AssignmentIcon />} label="All Assignments" />
          <Tab icon={<CheckCircleIcon />} label="All Submissions" />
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
                    setSelectedTeacher(null)
                    setAssignmentFormData({
                      teacherId: '',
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
                      <TableCell>Teacher</TableCell>
                      <TableCell>Title</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Max Marks</TableCell>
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
                      assignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell>
                            {assignment.course?.code} - {assignment.course?.name}
                          </TableCell>
                          <TableCell>
                            {assignment.teacher ? `${assignment.teacher.firstName} ${assignment.teacher.lastName}` : 'N/A'}
                          </TableCell>
                          <TableCell>{assignment.title}</TableCell>
                          <TableCell>{new Date(assignment.dueDate).toLocaleDateString()}</TableCell>
                          <TableCell>{assignment.maxMarks}</TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedAssignment(assignment)
                                setSelectedTeacher(assignment.teacher ? {
                                  id: assignment.teacher.id,
                                  employeeId: assignment.teacher.employeeId || '',
                                  firstName: assignment.teacher.firstName,
                                  lastName: assignment.teacher.lastName,
                                } : null)
                                setAssignmentFormData({
                                  teacherId: assignment.teacher?.id?.toString() || '',
                                  courseId: assignment.course?.id?.toString() || '',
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
                              onClick={() => handleDeleteAssignment(assignment.id)}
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
                      <TableCell>Course</TableCell>
                      <TableCell>Submitted At</TableCell>
                      <TableCell>Marks</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : submissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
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
                          <TableCell>
                            {submission.assignment.course?.code} - {submission.assignment.course?.name}
                          </TableCell>
                          <TableCell>{new Date(submission.submittedAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {submission.marks !== null ? `${submission.marks}/${submission.assignment.maxMarks}` : '-'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={submission.status}
                              color={submission.status === 'EVALUATED' ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {submission.filePath && (
                              <IconButton
                                size="small"
                                onClick={() => handleDownloadSubmission(submission.id)}
                                title="Download submission"
                              >
                                <DownloadIcon />
                              </IconButton>
                            )}
                            {submission.status !== 'EVALUATED' && (
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedSubmission(submission)
                                  setEvaluationFormData({
                                    marks: submission.marks?.toString() || '',
                                    feedback: submission.feedback || '',
                                  })
                                  setOpenEvaluateDialog(true)
                                }}
                              >
                                <CheckCircleIcon />
                              </IconButton>
                            )}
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

      {/* Create/Edit Assignment Dialog */}
      <Dialog open={openAssignmentDialog} onClose={() => setOpenAssignmentDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedAssignment ? 'Edit Assignment' : 'Create Assignment'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={teachers}
              getOptionLabel={(option) => `${option.firstName} ${option.lastName} (${option.employeeId})`}
              value={selectedTeacher}
              onChange={(event, newValue) => {
                setSelectedTeacher(newValue)
                if (newValue) {
                  setAssignmentFormData({ ...assignmentFormData, teacherId: newValue.id.toString() })
                } else {
                  setAssignmentFormData({ ...assignmentFormData, teacherId: '' })
                }
              }}
              renderInput={(params) => <TextField {...params} label="Teacher" required />}
              disabled={!!selectedAssignment}
            />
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
            <TextField
              label="Due Date"
              type="datetime-local"
              fullWidth
              required
              value={assignmentFormData.dueDate}
              onChange={(e) => setAssignmentFormData({ ...assignmentFormData, dueDate: e.target.value })}
              InputLabelProps={{
                shrink: true,
              }}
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssignmentDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveAssignment}
            variant="contained"
            disabled={!selectedTeacher || !assignmentFormData.courseId || !assignmentFormData.title || !assignmentFormData.dueDate || !assignmentFormData.maxMarks}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Evaluate Submission Dialog */}
      <Dialog open={openEvaluateDialog} onClose={() => setOpenEvaluateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Evaluate Submission</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Marks"
              type="number"
              fullWidth
              required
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEvaluateDialog(false)}>Cancel</Button>
          <Button
            onClick={handleEvaluate}
            variant="contained"
            disabled={!evaluationFormData.marks}
          >
            Evaluate
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default AssignmentManagement
