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
  Chip,
  Alert,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material'
import api from '../../services/api'

interface Student {
  id: number
  enrollmentNo: string
  firstName: string
  lastName: string
  phone: string
  address: string
  semester: number
  batch: string
  gpa: number
  user: {
    id: number
    email: string
    status: string
  }
}

const StudentManagement = () => {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    enrollmentNo: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    semester: 1,
    batch: '',
    email: '',
    gpa: 0,
  })

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const response = await api.get('/api/admin/students')
      setStudents(response.data)
    } catch (error) {
      console.error('Error fetching students:', error)
      setError('Failed to fetch students')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (student?: Student) => {
    if (student) {
      setSelectedStudent(student)
      setFormData({
        enrollmentNo: student.enrollmentNo,
        firstName: student.firstName,
        lastName: student.lastName,
        phone: student.phone || '',
        address: student.address || '',
        semester: student.semester,
        batch: student.batch || '',
        email: student.user.email,
        gpa: student.gpa || 0,
      })
    } else {
      setSelectedStudent(null)
      setFormData({
        enrollmentNo: '',
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        semester: 1,
        batch: '',
        email: '',
        gpa: 0,
      })
    }
    setOpenDialog(true)
    setError(null)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setSelectedStudent(null)
    setError(null)
  }

  const handleSave = async () => {
    try {
      setError(null)
      const studentData = {
        enrollmentNo: formData.enrollmentNo,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        address: formData.address,
        semester: formData.semester,
        batch: formData.batch,
        gpa: formData.gpa,
        user: {
          email: formData.email,
        },
      }

      if (selectedStudent) {
        // Update student - would need update endpoint
        setError('Update functionality not yet implemented')
      } else {
        await api.post('/api/users/students', studentData)
        fetchStudents()
        handleCloseDialog()
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save student')
    }
  }

  const handleDelete = async (student: Student) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        // Delete the user, which will cascade delete the student
        if (student.user && student.user.id) {
          await api.delete(`/api/users/${student.user.id}`)
          fetchStudents()
        } else {
          setError('Student user information not available')
        }
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to delete student')
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'success'
      case 'INACTIVE':
        return 'default'
      case 'SUSPENDED':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Student Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Student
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
              <TableCell>Enrollment No</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Semester</TableCell>
              <TableCell>Batch</TableCell>
              <TableCell>GPA</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>{student.enrollmentNo}</TableCell>
                  <TableCell>{`${student.firstName} ${student.lastName}`}</TableCell>
                  <TableCell>{student.user.email}</TableCell>
                  <TableCell>{student.semester}</TableCell>
                  <TableCell>{student.batch}</TableCell>
                  <TableCell>{student.gpa?.toFixed(2) || '0.00'}</TableCell>
                  <TableCell>
                    <Chip
                      label={student.user.status}
                      color={getStatusColor(student.user.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(student)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(student)}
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

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedStudent ? 'Edit Student' : 'Add New Student'}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Enrollment Number"
              fullWidth
              required
              value={formData.enrollmentNo}
              onChange={(e) => setFormData({ ...formData, enrollmentNo: e.target.value })}
              disabled={!!selectedStudent}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="First Name"
                fullWidth
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              />
              <TextField
                label="Last Name"
                fullWidth
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              />
            </Box>
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={!!selectedStudent}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Phone"
                fullWidth
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <TextField
                label="Semester"
                type="number"
                fullWidth
                required
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: parseInt(e.target.value) || 1 })}
              />
            </Box>
            <TextField
              label="Batch"
              fullWidth
              value={formData.batch}
              onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
            />
            <TextField
              label="Address"
              fullWidth
              multiline
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
            <TextField
              label="GPA"
              type="number"
              fullWidth
              inputProps={{ step: 0.01, min: 0, max: 10 }}
              value={formData.gpa}
              onChange={(e) => setFormData({ ...formData, gpa: parseFloat(e.target.value) || 0 })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={!formData.enrollmentNo || !formData.firstName || !formData.email}>
            {selectedStudent ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default StudentManagement

