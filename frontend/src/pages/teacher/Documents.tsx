import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material'
import { Upload as UploadIcon, Delete as DeleteIcon } from '@mui/icons-material'
import api from '../../services/api'

interface Document {
  id: number
  course: {
    id: number
    code: string
    name: string
  }
  documentType: string
  filePath: string
  originalFilename: string
  uploadedAt: string
}

const Documents = () => {
  const [courses, setCourses] = useState<any[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [openDialog, setOpenDialog] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    courseId: '',
    documentType: 'NOTES',
    file: null as File | null,
  })

  useEffect(() => {
    fetchCourses()
    fetchDocuments()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await api.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    }
  }

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/api/teachers/documents')
      setDocuments(response.data)
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const handleUpload = async () => {
    if (!formData.courseId || !formData.file) return
    try {
      setError(null)
      const uploadData = new FormData()
      uploadData.append('file', formData.file)
      uploadData.append('courseId', formData.courseId)
      uploadData.append('documentType', formData.documentType)

      await api.post('/api/teachers/documents/upload', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      fetchDocuments()
      setOpenDialog(false)
      setFormData({
        courseId: '',
        documentType: 'NOTES',
        file: null,
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to upload document')
    }
  }

  const handleDelete = async (documentId: number) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return
    try {
      setError(null)
      await api.delete(`/api/teachers/documents/${documentId}`)
      fetchDocuments()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete document')
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Document Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Upload Document
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <List>
          {documents.length === 0 ? (
            <ListItem>
              <ListItemText primary="No documents uploaded yet" />
            </ListItem>
          ) : (
            documents.map((doc) => (
              <ListItem
                key={doc.id}
                secondaryAction={
                  <IconButton edge="end" color="error" onClick={() => handleDelete(doc.id)}>
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={doc.originalFilename || doc.filePath.split('/').pop()}
                  secondary={`Course: ${doc.course?.code} - ${doc.course?.name} | Type: ${doc.documentType} | Uploaded: ${new Date(doc.uploadedAt).toLocaleDateString()}`}
                />
              </ListItem>
            ))
          )}
        </List>
      </Paper>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Document</DialogTitle>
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
              label="Document Type"
              fullWidth
              required
              value={formData.documentType}
              onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
            >
              <MenuItem value="NOTES">Notes</MenuItem>
              <MenuItem value="QUESTION_PAPER">Question Paper</MenuItem>
              <MenuItem value="REFERENCE">Reference Material</MenuItem>
              <MenuItem value="SYLLABUS">Syllabus</MenuItem>
            </TextField>
            <Box>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={(e) => setFormData({ ...formData, file: e.target.files?.[0] || null })}
                style={{ width: '100%' }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleUpload} variant="contained" disabled={!formData.courseId || !formData.file}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Documents

