import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Alert,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
} from '@mui/material'
import { Download as DownloadIcon } from '@mui/icons-material'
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
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/students/documents')
      setDocuments(response.data)
      setError(null)
    } catch (error) {
      console.error('Error fetching documents:', error)
      setError('Failed to fetch documents')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (documentId: number, filename: string) => {
    try {
      const response = await api.get(`/api/teachers/documents/${documentId}/download`, {
        responseType: 'blob',
      })
      
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to download document')
    }
  }

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case 'NOTES':
        return 'primary'
      case 'QUESTION_PAPER':
        return 'error'
      case 'REFERENCE':
        return 'info'
      case 'SYLLABUS':
        return 'success'
      default:
        return 'default'
    }
  }

  const formatDocumentType = (type: string) => {
    return type.replace('_', ' ')
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Documents
        </Typography>
        <Typography variant="body2" color="textSecondary">
          View and download course documents for your enrolled courses
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        {loading ? (
          <Typography>Loading documents...</Typography>
        ) : documents.length === 0 ? (
          <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
            No documents available for your enrolled courses
          </Typography>
        ) : (
          <List>
            {documents.map((doc) => (
              <ListItem
                key={doc.id}
                sx={{
                  borderBottom: '1px solid #e0e0e0',
                  '&:last-child': {
                    borderBottom: 'none',
                  },
                }}
                secondaryAction={
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={() => handleDownload(doc.id, doc.originalFilename || 'document')}
                  >
                    Download
                  </Button>
                }
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle1" component="span">
                        {doc.originalFilename || doc.filePath.split('/').pop()}
                      </Typography>
                      <Chip
                        label={formatDocumentType(doc.documentType)}
                        color={getDocumentTypeColor(doc.documentType) as any}
                        size="small"
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Course: {doc.course?.code} - {doc.course?.name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  )
}

export default Documents

