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
  CardMembership as CardIcon,
  Assessment as AssessmentIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material'
import { Autocomplete } from '@mui/material'
import api from '../../services/api'

interface Exam {
  id: number
  name: string
  type: string
  semester: number
  examDate: string
  status: string
}

interface ExamForm {
  id: number
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  exam: Exam
  formType: string
  status: string
  submittedAt: string
}

interface Result {
  id: number
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  exam: Exam
  marks: number
  grade: string
  status: string
}

interface AdmitCard {
  id: number
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  exam: Exam
  rollNumber: string
  hallNumber: string
  generatedAt: string
}

interface Student {
  id: number
  enrollmentNo: string
  firstName: string
  lastName: string
}

interface RevaluationRequest {
  id: number
  result: {
    id: number
    student: {
      id: number
      enrollmentNo: string
      firstName: string
      lastName: string
    }
    exam: Exam
    marks: number
    grade: string
  }
  requestType: string
  status: string
  requestedAt: string
}

const ExaminationManagement = () => {
  const [tabValue, setTabValue] = useState(0)
  const [exams, setExams] = useState<Exam[]>([])
  const [examForms, setExamForms] = useState<ExamForm[]>([])
  const [admitCards, setAdmitCards] = useState<AdmitCard[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [revaluationRequests, setRevaluationRequests] = useState<RevaluationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [openExamDialog, setOpenExamDialog] = useState(false)
  const [openResultDialog, setOpenResultDialog] = useState(false)
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [examFormData, setExamFormData] = useState({
    name: '',
    type: 'MAJOR',
    semester: 1,
    examDate: '',
    status: 'PLANNED',
  })
  const [resultFormData, setResultFormData] = useState({
    enrollmentNo: '',
    examId: '',
    marks: '',
    grade: '',
  })
  const [studentSuggestions, setStudentSuggestions] = useState<Student[]>([])
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedExamForResult, setSelectedExamForResult] = useState<Exam | null>(null)
  const [studentSearchLoading, setStudentSearchLoading] = useState(false)

  useEffect(() => {
    if (tabValue === 0) fetchExams()
    if (tabValue === 1) fetchExamForms()
    if (tabValue === 2) fetchAdmitCards()
    if (tabValue === 3) fetchResults()
    if (tabValue === 4) fetchRevaluationRequests()
  }, [tabValue])

  const fetchExams = async () => {
    try {
      const response = await api.get('/api/examination/exams')
      setExams(response.data)
    } catch (error) {
      console.error('Error fetching exams:', error)
      setError('Failed to fetch exams')
    } finally {
      setLoading(false)
    }
  }

  const fetchExamForms = async () => {
    try {
      const response = await api.get('/api/examination/forms')
      setExamForms(response.data)
    } catch (error) {
      console.error('Error fetching exam forms:', error)
      setError('Failed to fetch exam forms')
    } finally {
      setLoading(false)
    }
  }

  const fetchAdmitCards = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/examination/admit-cards')
      setAdmitCards(response.data)
    } catch (error) {
      console.error('Error fetching admit cards:', error)
      setError('Failed to fetch admit cards')
    } finally {
      setLoading(false)
    }
  }

  const fetchResults = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/examination/results')
      setResults(response.data)
    } catch (error) {
      console.error('Error fetching results:', error)
      setError('Failed to fetch results')
    } finally {
      setLoading(false)
    }
  }

  const fetchRevaluationRequests = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/examination/revaluation')
      setRevaluationRequests(response.data)
    } catch (error) {
      console.error('Error fetching revaluation requests:', error)
      setError('Failed to fetch revaluation requests')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRevaluationStatus = async (requestId: number, status: string) => {
    try {
      setError(null)
      await api.put(`/api/examination/revaluation/${requestId}/status`, null, {
        params: { status },
      })
      fetchRevaluationRequests()
      // Also refresh results if status affects result status
      if (tabValue === 3) {
        fetchResults()
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update revaluation status')
    }
  }

  const handleSaveExam = async () => {
    try {
      setError(null)
      if (selectedExam) {
        await api.put(`/api/examination/exams/${selectedExam.id}`, examFormData)
      } else {
        await api.post('/api/examination/exams', examFormData)
      }
      fetchExams()
      setOpenExamDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save exam')
    }
  }

  const searchStudentsByEnrollment = async (enrollmentNo: string) => {
    if (enrollmentNo.length < 1) {
      setStudentSuggestions([])
      return
    }
    try {
      setStudentSearchLoading(true)
      const response = await api.get('/api/library/students/search/enrollment', {
        params: { enrollmentNo },
      })
      setStudentSuggestions(response.data)
    } catch (error) {
      console.error('Error searching students:', error)
      setStudentSuggestions([])
    } finally {
      setStudentSearchLoading(false)
    }
  }

  const handleSaveResult = async () => {
    try {
      setError(null)
      if (!selectedStudent || !selectedExamForResult) {
        setError('Please select both a student and an exam')
        return
      }
      await api.post('/api/examination/results', null, {
        params: {
          enrollmentNo: selectedStudent.enrollmentNo,
          examId: selectedExamForResult.id,
          marks: resultFormData.marks,
          grade: resultFormData.grade,
        },
      })
      fetchResults()
      setOpenResultDialog(false)
      // Reset form
      setSelectedStudent(null)
      setSelectedExamForResult(null)
      setResultFormData({
        enrollmentNo: '',
        examId: '',
        marks: '',
        grade: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save result')
    }
  }

  const handleUpdateFormStatus = async (formId: number, status: string) => {
    try {
      await api.put(`/api/examination/forms/${formId}/status`, null, {
        params: { status },
      })
      fetchExamForms()
      // Refresh admit cards if status changed to APPROVED
      if (status === 'APPROVED' && tabValue === 2) {
        fetchAdmitCards()
      }
    } catch (error) {
      setError('Failed to update form status')
    }
  }

  const handleGenerateAdmitCard = async (studentId: number, examId: number) => {
    try {
      setError(null)
      await api.post('/api/examination/admit-cards', null, {
        params: {
          studentId: studentId,
          examId: examId,
        },
      })
      fetchAdmitCards()
      fetchExamForms() // Refresh to show updated status
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to generate admit card')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'PUBLISHED':
      case 'COMPLETED':
        return 'success'
      case 'PENDING':
      case 'PLANNED':
        return 'warning'
      case 'REJECTED':
      case 'CANCELLED':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Examination Cell Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab icon={<AssignmentIcon />} label="Exams" />
          <Tab icon={<CardIcon />} label="Exam Forms" />
          <Tab icon={<CardIcon />} label="Admit Cards" />
          <Tab icon={<AssessmentIcon />} label="Results" />
          <Tab icon={<RefreshIcon />} label="Revaluation" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setSelectedExam(null)
                    setExamFormData({
                      name: '',
                      type: 'MAJOR',
                      semester: 1,
                      examDate: '',
                      status: 'PLANNED',
                    })
                    setOpenExamDialog(true)
                  }}
                >
                  Add Exam
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Semester</TableCell>
                      <TableCell>Exam Date</TableCell>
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
                    ) : exams.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No exams found
                        </TableCell>
                      </TableRow>
                    ) : (
                      exams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell>{exam.name}</TableCell>
                          <TableCell>{exam.type}</TableCell>
                          <TableCell>{exam.semester}</TableCell>
                          <TableCell>
                            {exam.examDate ? new Date(exam.examDate).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={exam.status}
                              color={getStatusColor(exam.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedExam(exam)
                                setExamFormData({
                                  name: exam.name,
                                  type: exam.type,
                                  semester: exam.semester || 1,
                                  examDate: exam.examDate || '',
                                  status: exam.status,
                                })
                                setOpenExamDialog(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                if (window.confirm('Delete this exam?')) {
                                  try {
                                    await api.delete(`/api/examination/exams/${exam.id}`)
                                    fetchExams()
                                  } catch (error) {
                                    setError('Failed to delete exam')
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
            </Box>
          )}

          {tabValue === 1 && (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student</TableCell>
                      <TableCell>Exam</TableCell>
                      <TableCell>Form Type</TableCell>
                      <TableCell>Submitted At</TableCell>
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
                    ) : examForms.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No exam forms found
                        </TableCell>
                      </TableRow>
                    ) : (
                      examForms.map((form) => (
                        <TableRow key={form.id}>
                          <TableCell>
                            {form.student.enrollmentNo} - {form.student.firstName} {form.student.lastName}
                          </TableCell>
                          <TableCell>{form.exam.name}</TableCell>
                          <TableCell>{form.formType}</TableCell>
                          <TableCell>
                            {new Date(form.submittedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={form.status}
                              color={getStatusColor(form.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {form.status === 'PENDING' && (
                              <>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  sx={{ mr: 1 }}
                                  onClick={() => handleUpdateFormStatus(form.id, 'APPROVED')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="error"
                                  onClick={() => handleUpdateFormStatus(form.id, 'REJECTED')}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            {form.status === 'APPROVED' && (
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                onClick={() => handleGenerateAdmitCard(form.student.id, form.exam.id)}
                              >
                                Generate Admit Card
                              </Button>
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

          {tabValue === 2 && (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student</TableCell>
                      <TableCell>Exam</TableCell>
                      <TableCell>Roll Number</TableCell>
                      <TableCell>Hall Number</TableCell>
                      <TableCell>Exam Date</TableCell>
                      <TableCell>Generated At</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : admitCards.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No admit cards found. Approve exam forms and generate admit cards.
                        </TableCell>
                      </TableRow>
                    ) : (
                      admitCards.map((admitCard) => (
                        <TableRow key={admitCard.id}>
                          <TableCell>
                            {admitCard.student.enrollmentNo} - {admitCard.student.firstName} {admitCard.student.lastName}
                          </TableCell>
                          <TableCell>{admitCard.exam.name}</TableCell>
                          <TableCell>{admitCard.rollNumber}</TableCell>
                          <TableCell>{admitCard.hallNumber}</TableCell>
                          <TableCell>
                            {admitCard.exam.examDate ? new Date(admitCard.exam.examDate).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell>{new Date(admitCard.generatedAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {tabValue === 3 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={async () => {
                    setResultFormData({
                      enrollmentNo: '',
                      examId: '',
                      marks: '',
                      grade: '',
                    })
                    setSelectedStudent(null)
                    setSelectedExamForResult(null)
                    setStudentSuggestions([])
                    // Fetch exams if not already loaded
                    if (exams.length === 0) {
                      await fetchExams()
                    }
                    setOpenResultDialog(true)
                  }}
                >
                  Add Result
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student</TableCell>
                      <TableCell>Exam</TableCell>
                      <TableCell>Marks</TableCell>
                      <TableCell>Grade</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : results.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No results found
                        </TableCell>
                      </TableRow>
                    ) : (
                      results.map((result) => (
                        <TableRow key={result.id}>
                          <TableCell>
                            {result.student.enrollmentNo} - {result.student.firstName} {result.student.lastName}
                          </TableCell>
                          <TableCell>{result.exam.name}</TableCell>
                          <TableCell>{result.marks}</TableCell>
                          <TableCell>{result.grade}</TableCell>
                          <TableCell>
                            <Chip
                              label={result.status}
                              color={getStatusColor(result.status) as any}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {tabValue === 4 && (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student</TableCell>
                      <TableCell>Exam</TableCell>
                      <TableCell>Marks</TableCell>
                      <TableCell>Request Type</TableCell>
                      <TableCell>Requested At</TableCell>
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
                    ) : revaluationRequests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No revaluation requests found
                        </TableCell>
                      </TableRow>
                    ) : (
                      revaluationRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            {request.result.student.enrollmentNo} - {request.result.student.firstName} {request.result.student.lastName}
                          </TableCell>
                          <TableCell>
                            {request.result.exam.name} ({request.result.exam.type})
                          </TableCell>
                          <TableCell>{request.result.marks} ({request.result.grade})</TableCell>
                          <TableCell>
                            <Chip label={request.requestType.replace(/_/g, ' ')} size="small" />
                          </TableCell>
                          <TableCell>
                            {new Date(request.requestedAt).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={request.status}
                              color={getStatusColor(request.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {request.status === 'PENDING' && (
                              <>
                                <Button
                                  size="small"
                                  color="success"
                                  variant="outlined"
                                  onClick={() => handleUpdateRevaluationStatus(request.id, 'APPROVED')}
                                  sx={{ mr: 1 }}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="small"
                                  color="error"
                                  variant="outlined"
                                  onClick={() => handleUpdateRevaluationStatus(request.id, 'REJECTED')}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            {request.status === 'APPROVED' && (
                              <Button
                                size="small"
                                color="primary"
                                variant="outlined"
                                onClick={() => handleUpdateRevaluationStatus(request.id, 'COMPLETED')}
                              >
                                Mark Complete
                              </Button>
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

      {/* Exam Dialog */}
      <Dialog open={openExamDialog} onClose={() => setOpenExamDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedExam ? 'Edit Exam' : 'Add New Exam'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Exam Name"
              fullWidth
              required
              value={examFormData.name}
              onChange={(e) => setExamFormData({ ...examFormData, name: e.target.value })}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Type"
                select
                fullWidth
                required
                value={examFormData.type}
                onChange={(e) => setExamFormData({ ...examFormData, type: e.target.value })}
              >
                <MenuItem value="MAJOR">Major</MenuItem>
                <MenuItem value="MINOR">Minor</MenuItem>
                <MenuItem value="MID_TERM">Mid Term</MenuItem>
                <MenuItem value="FINAL">Final</MenuItem>
              </TextField>
              <TextField
                label="Semester"
                type="number"
                fullWidth
                value={examFormData.semester}
                onChange={(e) => setExamFormData({ ...examFormData, semester: parseInt(e.target.value) || 1 })}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Exam Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={examFormData.examDate}
                onChange={(e) => setExamFormData({ ...examFormData, examDate: e.target.value })}
              />
              <TextField
                label="Status"
                select
                fullWidth
                value={examFormData.status}
                onChange={(e) => setExamFormData({ ...examFormData, status: e.target.value })}
              >
                <MenuItem value="PLANNED">Planned</MenuItem>
                <MenuItem value="SCHEDULED">Scheduled</MenuItem>
                <MenuItem value="ONGOING">Ongoing</MenuItem>
                <MenuItem value="COMPLETED">Completed</MenuItem>
                <MenuItem value="CANCELLED">Cancelled</MenuItem>
              </TextField>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenExamDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveExam} variant="contained" disabled={!examFormData.name}>
            {selectedExam ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Result Dialog */}
      <Dialog open={openResultDialog} onClose={() => setOpenResultDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Result</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={studentSuggestions}
              getOptionLabel={(option) => `${option.enrollmentNo} - ${option.firstName} ${option.lastName}`}
              loading={studentSearchLoading}
              value={selectedStudent}
              onChange={(event, newValue) => {
                setSelectedStudent(newValue)
                if (newValue) {
                  setResultFormData({ ...resultFormData, enrollmentNo: newValue.enrollmentNo })
                } else {
                  setResultFormData({ ...resultFormData, enrollmentNo: '' })
                }
              }}
              onInputChange={(event, newInputValue) => {
                setResultFormData({ ...resultFormData, enrollmentNo: newInputValue })
                searchStudentsByEnrollment(newInputValue)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Student Enrollment Number"
                  fullWidth
                  required
                  placeholder="Start typing enrollment number..."
                />
              )}
              noOptionsText="No students found"
            />
            <Autocomplete
              options={exams}
              getOptionLabel={(option) => `${option.name} (${option.type})${option.examDate ? ` - ${new Date(option.examDate).toLocaleDateString()}` : ''}`}
              value={selectedExamForResult}
              onChange={(event, newValue) => {
                setSelectedExamForResult(newValue)
                if (newValue) {
                  setResultFormData({ ...resultFormData, examId: newValue.id.toString() })
                } else {
                  setResultFormData({ ...resultFormData, examId: '' })
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Exam"
                  fullWidth
                  required
                  placeholder="Search for an exam..."
                />
              )}
              noOptionsText="No exams found"
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Marks"
                type="number"
                fullWidth
                required
                value={resultFormData.marks}
                onChange={(e) => setResultFormData({ ...resultFormData, marks: e.target.value })}
              />
              <TextField
                label="Grade"
                fullWidth
                required
                value={resultFormData.grade}
                onChange={(e) => setResultFormData({ ...resultFormData, grade: e.target.value })}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResultDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveResult}
            variant="contained"
            disabled={!selectedStudent || !selectedExamForResult || !resultFormData.marks || !resultFormData.grade}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default ExaminationManagement


