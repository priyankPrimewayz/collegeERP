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
  IconButton,
} from '@mui/material'
import { Refresh as RefreshIcon } from '@mui/icons-material'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Result {
  id: number
  exam: {
    id: number
    name: string
    type: string
  }
  marks: number
  grade: string
  status: string
}

interface RevaluationRequest {
  id: number
  result: {
    id: number
  }
  requestType: string
  status: string
  requestedAt: string
}

const Results = () => {
  const { user } = useAuth()
  const [results, setResults] = useState<Result[]>([])
  const [revaluationRequests, setRevaluationRequests] = useState<RevaluationRequest[]>([])
  const [studentId, setStudentId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [openRevaluationDialog, setOpenRevaluationDialog] = useState(false)
  const [selectedResultForRevaluation, setSelectedResultForRevaluation] = useState<Result | null>(null)
  const [requestType, setRequestType] = useState<string>('RE_CHECKING')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStudentInfo()
  }, [user])

  useEffect(() => {
    if (studentId) {
      fetchResults()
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

  const fetchResults = async () => {
    if (!studentId) return
    try {
      setLoading(true)
      const response = await api.get(`/api/examination/results/student/${studentId}`)
      setResults(response.data)
      // Fetch revaluation requests after results are loaded
      if (response.data.length > 0) {
        fetchRevaluationRequestsForResults(response.data)
      }
    } catch (error) {
      console.error('Error fetching results:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRevaluationRequestsForResults = async (resultsData: Result[]) => {
    if (!studentId) return
    try {
      // Fetch revaluation requests for the logged-in student
      const response = await api.get(`/api/examination/revaluation/student/${studentId}`)
      setRevaluationRequests(response.data)
    } catch (error) {
      console.error('Error fetching revaluation requests:', error)
    }
  }

  const fetchRevaluationRequests = async () => {
    if (!studentId) return
    try {
      // Fetch all revaluation requests and filter by student's results
      const response = await api.get('/api/examination/revaluation')
      const studentResultIds = results.map(r => r.id)
      const studentRequests = response.data.filter((req: RevaluationRequest) => 
        studentResultIds.includes(req.result.id)
      )
      setRevaluationRequests(studentRequests)
    } catch (error) {
      console.error('Error fetching revaluation requests:', error)
    }
  }

  const handleOpenRevaluationDialog = (result: Result) => {
    setSelectedResultForRevaluation(result)
    setRequestType('RE_CHECKING')
    setError(null)
    setOpenRevaluationDialog(true)
  }

  const handleSubmitRevaluation = async () => {
    if (!selectedResultForRevaluation) return
    try {
      setError(null)
      await api.post('/api/examination/revaluation', null, {
        params: {
          resultId: selectedResultForRevaluation.id,
          requestType: requestType,
        },
      })
      setOpenRevaluationDialog(false)
      fetchResults() // Refresh results and revaluation requests
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit revaluation request')
    }
  }

  const getRevaluationStatusForResult = (resultId: number): RevaluationRequest | null => {
    return revaluationRequests.find(req => req.result.id === resultId) || null
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
      case 'APPROVED':
      case 'COMPLETED':
        return 'success'
      case 'PENDING':
        return 'warning'
      case 'UNDER_REVALUATION':
        return 'info'
      case 'REJECTED':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Results & Grades
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Exam</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Marks</TableCell>
              <TableCell>Grade</TableCell>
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
            ) : results.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No results found
                </TableCell>
              </TableRow>
            ) : (
              results.map((result) => {
                const revaluationRequest = getRevaluationStatusForResult(result.id)
                return (
                  <TableRow key={result.id}>
                    <TableCell>{result.exam.name}</TableCell>
                    <TableCell>{result.exam.type}</TableCell>
                    <TableCell>{result.marks}</TableCell>
                    <TableCell>
                      <Chip label={result.grade} color="primary" size="small" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Chip
                          label={result.status}
                          color={getStatusColor(result.status) as any}
                          size="small"
                        />
                        {revaluationRequest && (
                          <Chip
                            label={`Revaluation: ${revaluationRequest.status}`}
                            color={getStatusColor(revaluationRequest.status) as any}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {result.status === 'PUBLISHED' && !revaluationRequest && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<RefreshIcon />}
                          onClick={() => handleOpenRevaluationDialog(result)}
                        >
                          Request Revaluation
                        </Button>
                      )}
                      {revaluationRequest && (
                        <Chip
                          label={`${revaluationRequest.requestType.replace(/_/g, ' ')} - ${revaluationRequest.status}`}
                          size="small"
                          color={getStatusColor(revaluationRequest.status) as any}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Revaluation Request Dialog */}
      <Dialog open={openRevaluationDialog} onClose={() => setOpenRevaluationDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Request Revaluation</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            {selectedResultForRevaluation && (
              <>
                <TextField
                  label="Exam"
                  value={`${selectedResultForRevaluation.exam.name} (${selectedResultForRevaluation.exam.type})`}
                  fullWidth
                  disabled
                />
                <TextField
                  label="Current Marks"
                  value={selectedResultForRevaluation.marks}
                  fullWidth
                  disabled
                />
                <TextField
                  label="Current Grade"
                  value={selectedResultForRevaluation.grade}
                  fullWidth
                  disabled
                />
              </>
            )}
            <TextField
              label="Request Type"
              select
              fullWidth
              required
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
            >
              <MenuItem value="RE_CHECKING">Re-checking (Re-check the answer sheet)</MenuItem>
              <MenuItem value="RE_EVALUATION">Re-evaluation (Re-evaluate the answers)</MenuItem>
              <MenuItem value="RE_APPEAR">Re-appear (Request to reappear for the exam)</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRevaluationDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitRevaluation}
            variant="contained"
            disabled={!requestType}
          >
            Submit Request
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Results

