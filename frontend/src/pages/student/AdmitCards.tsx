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
  Button,
} from '@mui/material'
import { Download as DownloadIcon } from '@mui/icons-material'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface AdmitCard {
  id: number
  exam: {
    id: number
    name: string
    type: string
    examDate: string
  }
  rollNumber: string
  hallNumber: string
  generatedAt: string
}

const AdmitCards = () => {
  const { user } = useAuth()
  const [admitCards, setAdmitCards] = useState<AdmitCard[]>([])
  const [studentId, setStudentId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudentInfo()
  }, [user])

  useEffect(() => {
    if (studentId) {
      fetchAdmitCards()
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

  const fetchAdmitCards = async () => {
    if (!studentId) return
    try {
      setLoading(true)
      const response = await api.get(`/api/examination/admit-cards/student/${studentId}`)
      setAdmitCards(response.data)
    } catch (error) {
      console.error('Error fetching admit cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (admitCard: AdmitCard) => {
    try {
      const response = await api.get(`/api/examination/admit-cards/${admitCard.id}/download`, {
        responseType: 'blob',
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `AdmitCard_${admitCard.rollNumber}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading admit card:', error)
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Admit Cards
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Exam</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Exam Date</TableCell>
              <TableCell>Roll Number</TableCell>
              <TableCell>Hall Number</TableCell>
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
            ) : admitCards.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No admit cards available
                </TableCell>
              </TableRow>
            ) : (
              admitCards.map((admitCard) => (
                <TableRow key={admitCard.id}>
                  <TableCell>{admitCard.exam.name}</TableCell>
                  <TableCell>{admitCard.exam.type}</TableCell>
                  <TableCell>
                    {admitCard.exam.examDate
                      ? new Date(admitCard.exam.examDate).toLocaleDateString()
                      : '-'}
                  </TableCell>
                  <TableCell>{admitCard.rollNumber}</TableCell>
                  <TableCell>{admitCard.hallNumber}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={() => handleDownload(admitCard)}
                    >
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  )
}

export default AdmitCards

