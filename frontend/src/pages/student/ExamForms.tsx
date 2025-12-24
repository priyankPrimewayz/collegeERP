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
import { useAuth } from '../../context/AuthContext'

interface Exam {
  id: number
  name: string
  type: string
  examDate: string
}

interface ExamForm {
  id: number
  exam: Exam
  formType: string
  status: string
  submittedAt: string
}

const ExamForms = () => {
  const { user } = useAuth()
  const [examForms, setExamForms] = useState<ExamForm[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [studentId, setStudentId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [formType, setFormType] = useState('REGULAR')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStudentInfo()
    fetchExams()
  }, [user])

  useEffect(() => {
    if (studentId) {
      fetchExamForms()
    }
  }, [studentId])

  const fetchStudentInfo = async () => {
    try {
      const response = await api.get('/api/students/dashboard')
      if (response.data.student && response.data.student.id) {
        setStudentId(response.data.student.id)
      }
    } catch (error) {
      console.error('Error fetching student info:', error)
    }
  }

  const fetchExamForms = async () => {
    if (!studentId) return
    try {
      const response = await api.get(`/api/examination/forms/student/${studentId}`)
      setExamForms(response.data)
    } catch (error) {
      console.error('Error fetching exam forms:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchExams = async () => {
    try {
      const response = await api.get('/api/examination/exams')
      setExams(response.data)
    } catch (error) {
      console.error('Error fetching exams:', error)
    }
  }

  const handleSubmit = async () => {
    if (!selectedExam || !studentId) {
      setError('Student information not available')
      return
    }
    try {
      setError(null)
      await api.post('/api/examination/forms', null, {
        params: {
          studentId: studentId,
          examId: selectedExam.id,
          formType: formType,
        },
      })
      fetchExamForms()
      setOpenDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit exam form')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'success'
      case 'PENDING':
        return 'warning'
      case 'REJECTED':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Exam Forms
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Submit Exam Form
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
              <TableCell>Exam</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Form Type</TableCell>
              <TableCell>Submitted At</TableCell>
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
            ) : examForms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No exam forms submitted
                </TableCell>
              </TableRow>
            ) : (
              examForms.map((form) => (
                <TableRow key={form.id}>
                  <TableCell>{form.exam.name}</TableCell>
                  <TableCell>{form.exam.type}</TableCell>
                  <TableCell>{form.formType}</TableCell>
                  <TableCell>{new Date(form.submittedAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={form.status}
                      color={getStatusColor(form.status) as any}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Exam Form</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              select
              label="Select Exam"
              fullWidth
              required
              value={selectedExam?.id || ''}
              onChange={(event) => {
                const examId = parseInt(event.target.value)
                const exam = exams.find(exam => exam.id === examId)
                setSelectedExam(exam || null)
              }}
            >
              <MenuItem value="">
                <em>Select an exam</em>
              </MenuItem>
              {exams.map((exam) => (
                <MenuItem key={exam.id} value={exam.id}>
                  {exam.name} ({exam.type})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Form Type"
              fullWidth
              required
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
            >
              <MenuItem value="REGULAR">Regular</MenuItem>
              <MenuItem value="RE_APPEAR">Re-Appear</MenuItem>
              <MenuItem value="RE_CHECKING">Re-Checking</MenuItem>
              <MenuItem value="RE_EVALUATION">Re-Evaluation</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!selectedExam}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default ExamForms

