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
  Grid,
  Autocomplete,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Book as BookIcon,
  Assignment as AssignmentIcon,
  Newspaper as NewspaperIcon,
  Warning as WarningIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material'
import api from '../../services/api'

interface Book {
  id: number
  isbn: string
  title: string
  author: string
  category: string
  rackLocation: string
  status: string
  totalCopies: number
  availableCopies: number
}

interface Student {
  id: number
  enrollmentNo: string
  firstName: string
  lastName: string
}

interface BookIssue {
  id: number
  book: Book
  student: {
    id: number
    enrollmentNo: string
    firstName: string
    lastName: string
  }
  issueDate: string
  dueDate: string
  returnDate?: string
  status: string
}

interface Newspaper {
  id: number
  name: string
  date: string
  entryDate: string
}

interface LostBook {
  id: number
  bookIssue: BookIssue
  lostDate: string
  fineAmount: number
  status: string
  remarks?: string
}

interface Fine {
  id: number
  bookIssue: BookIssue
  amount: number
  reason: string
  status: string
  createdAt: string
  updatedAt?: string
}

const LibraryManagement = () => {
  const [tabValue, setTabValue] = useState(0)
  const [books, setBooks] = useState<Book[]>([])
  const [bookIssues, setBookIssues] = useState<BookIssue[]>([])
  const [newspapers, setNewspapers] = useState<Newspaper[]>([])
  const [lostBooks, setLostBooks] = useState<LostBook[]>([])
  const [fines, setFines] = useState<Fine[]>([])
  const [loading, setLoading] = useState(true)
  const [openBookDialog, setOpenBookDialog] = useState(false)
  const [openIssueDialog, setOpenIssueDialog] = useState(false)
  const [openNewspaperDialog, setOpenNewspaperDialog] = useState(false)
  const [openLostBookDialog, setOpenLostBookDialog] = useState(false)
  const [openFineDialog, setOpenFineDialog] = useState(false)
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [bookFormData, setBookFormData] = useState({
    isbn: '',
    title: '',
    author: '',
    category: '',
    rackLocation: '',
    totalCopies: 1,
    availableCopies: 1,
  })
  const [issueFormData, setIssueFormData] = useState({
    isbn: '',
    enrollmentNo: '',
    dueDate: '',
  })
  const [bookSuggestions, setBookSuggestions] = useState<Book[]>([])
  const [studentSuggestions, setStudentSuggestions] = useState<Student[]>([])
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [bookSearchLoading, setBookSearchLoading] = useState(false)
  const [studentSearchLoading, setStudentSearchLoading] = useState(false)
  const [newspaperFormData, setNewspaperFormData] = useState({
    name: '',
    date: '',
    entryDate: '',
  })
  const [lostBookFormData, setLostBookFormData] = useState({
    issueId: '',
    fineAmount: '',
    remarks: '',
  })
  const [fineFormData, setFineFormData] = useState({
    issueId: '',
    amount: '',
    reason: '',
  })

  useEffect(() => {
    if (tabValue === 0) fetchBooks()
    if (tabValue === 1) fetchBookIssues()
    if (tabValue === 2) fetchNewspapers()
    if (tabValue === 3) fetchLostBooks()
    if (tabValue === 4) fetchFines()
  }, [tabValue])

  const fetchBooks = async () => {
    try {
      const response = await api.get('/api/library/books')
      setBooks(response.data)
    } catch (error) {
      console.error('Error fetching books:', error)
      setError('Failed to fetch books')
    } finally {
      setLoading(false)
    }
  }

  const fetchBookIssues = async () => {
    try {
      const response = await api.get('/api/library/books/issues')
      setBookIssues(response.data)
    } catch (error) {
      console.error('Error fetching book issues:', error)
      setError('Failed to fetch book issues')
    } finally {
      setLoading(false)
    }
  }

  const fetchNewspapers = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/library/newspapers')
      setNewspapers(response.data)
    } catch (error) {
      console.error('Error fetching newspapers:', error)
      setError('Failed to fetch newspapers')
    } finally {
      setLoading(false)
    }
  }

  const fetchLostBooks = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/library/books/lost')
      setLostBooks(response.data)
    } catch (error) {
      console.error('Error fetching lost books:', error)
      setError('Failed to fetch lost books')
    } finally {
      setLoading(false)
    }
  }

  const fetchFines = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/library/fines')
      setFines(response.data)
    } catch (error) {
      console.error('Error fetching fines:', error)
      setError('Failed to fetch fines')
    } finally {
      setLoading(false)
    }
  }

  const searchBooksByIsbn = async (isbn: string) => {
    if (isbn.length < 1) {
      setBookSuggestions([])
      return
    }
    try {
      setBookSearchLoading(true)
      const response = await api.get('/api/library/books/search/isbn', {
        params: { isbn },
      })
      setBookSuggestions(response.data)
    } catch (error) {
      console.error('Error searching books:', error)
      setBookSuggestions([])
    } finally {
      setBookSearchLoading(false)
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

  const handleSaveBook = async () => {
    try {
      setError(null)
      if (selectedBookForEdit) {
        await api.put(`/api/library/books/${selectedBookForEdit.id}`, bookFormData)
      } else {
        await api.post('/api/library/books', bookFormData)
      }
      fetchBooks()
      setOpenBookDialog(false)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save book')
    }
  }

  const handleIssueBook = async () => {
    try {
      setError(null)
      if (!selectedBook || !selectedStudent) {
        setError('Please select both a book and a student')
        return
      }
      await api.post('/api/library/books/issue', null, {
        params: {
          isbn: selectedBook.isbn,
          enrollmentNo: selectedStudent.enrollmentNo,
          dueDate: issueFormData.dueDate,
        },
      })
      fetchBookIssues()
      setOpenIssueDialog(false)
      // Reset form
      setSelectedBook(null)
      setSelectedStudent(null)
      setIssueFormData({
        isbn: '',
        enrollmentNo: '',
        dueDate: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to issue book')
    }
  }

  const handleReturnBook = async (issueId: number) => {
    try {
      await api.post(`/api/library/books/return/${issueId}`)
      fetchBookIssues()
    } catch (error) {
      setError('Failed to return book')
    }
  }

  const handleSaveNewspaper = async () => {
    try {
      setError(null)
      await api.post('/api/library/newspapers', {
        name: newspaperFormData.name,
        date: newspaperFormData.date,
        entryDate: newspaperFormData.entryDate || new Date().toISOString().split('T')[0],
      })
      fetchNewspapers()
      setOpenNewspaperDialog(false)
      setNewspaperFormData({
        name: '',
        date: '',
        entryDate: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save newspaper entry')
    }
  }

  const handleReportLostBook = async () => {
    try {
      setError(null)
      await api.post('/api/library/books/lost', null, {
        params: {
          issueId: lostBookFormData.issueId,
          fineAmount: lostBookFormData.fineAmount,
          remarks: lostBookFormData.remarks || undefined,
        },
      })
      fetchLostBooks()
      fetchBookIssues() // Refresh book issues to update status
      setOpenLostBookDialog(false)
      setLostBookFormData({
        issueId: '',
        fineAmount: '',
        remarks: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to report lost book')
    }
  }

  const handleCreateFine = async () => {
    try {
      setError(null)
      await api.post('/api/library/fines', null, {
        params: {
          issueId: fineFormData.issueId,
          amount: fineFormData.amount,
          reason: fineFormData.reason,
        },
      })
      fetchFines()
      setOpenFineDialog(false)
      setFineFormData({
        issueId: '',
        amount: '',
        reason: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create fine')
    }
  }

  const handleResolveLostBook = async (lostBookId: number) => {
    try {
      await api.put(`/api/library/books/lost/${lostBookId}/resolve`)
      fetchLostBooks()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to resolve lost book')
    }
  }

  const handleUpdateFineStatus = async (fineId: number, status: string) => {
    try {
      await api.put(`/api/library/fines/${fineId}/status`, null, {
        params: { status },
      })
      fetchFines()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update fine status')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
      case 'RETURNED':
        return 'success'
      case 'ISSUED':
        return 'info'
      case 'OVERDUE':
        return 'error'
      case 'LOST':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Library Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab icon={<BookIcon />} label="Books" />
          <Tab icon={<AssignmentIcon />} label="Book Issues" />
          <Tab icon={<NewspaperIcon />} label="Newspapers" />
          <Tab icon={<WarningIcon />} label="Lost Books" />
          <Tab icon={<AttachMoneyIcon />} label="Fines" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setSelectedBookForEdit(null)
                    setBookFormData({
                      isbn: '',
                      title: '',
                      author: '',
                      category: '',
                      rackLocation: '',
                      totalCopies: 1,
                      availableCopies: 1,
                    })
                    setOpenBookDialog(true)
                  }}
                >
                  Add Book
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ISBN</TableCell>
                      <TableCell>Title</TableCell>
                      <TableCell>Author</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Rack Location</TableCell>
                      <TableCell>Copies</TableCell>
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
                    ) : books.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          No books found
                        </TableCell>
                      </TableRow>
                    ) : (
                      books.map((book) => (
                        <TableRow key={book.id}>
                          <TableCell>{book.isbn}</TableCell>
                          <TableCell>{book.title}</TableCell>
                          <TableCell>{book.author}</TableCell>
                          <TableCell>{book.category}</TableCell>
                          <TableCell>{book.rackLocation}</TableCell>
                          <TableCell>
                            {book.availableCopies}/{book.totalCopies}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={book.status}
                              color={getStatusColor(book.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedBookForEdit(book)
                                setBookFormData({
                                  isbn: book.isbn || '',
                                  title: book.title,
                                  author: book.author || '',
                                  category: book.category || '',
                                  rackLocation: book.rackLocation || '',
                                  totalCopies: book.totalCopies,
                                  availableCopies: book.availableCopies,
                                })
                                setOpenBookDialog(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                if (window.confirm('Delete this book?')) {
                                  try {
                                    await api.delete(`/api/library/books/${book.id}`)
                                    fetchBooks()
                                  } catch (error) {
                                    setError('Failed to delete book')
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
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setSelectedBook(null)
                    setSelectedStudent(null)
                    setIssueFormData({
                      isbn: '',
                      enrollmentNo: '',
                      dueDate: '',
                    })
                    setBookSuggestions([])
                    setStudentSuggestions([])
                    setOpenIssueDialog(true)
                  }}
                >
                  Issue Book
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Book</TableCell>
                      <TableCell>Student</TableCell>
                      <TableCell>Issue Date</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Return Date</TableCell>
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
                    ) : bookIssues.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No book issues found
                        </TableCell>
                      </TableRow>
                    ) : (
                      bookIssues.map((issue) => (
                        <TableRow key={issue.id}>
                          <TableCell>{issue.book.title}</TableCell>
                          <TableCell>
                            {issue.student.enrollmentNo} - {issue.student.firstName} {issue.student.lastName}
                          </TableCell>
                          <TableCell>{new Date(issue.issueDate).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(issue.dueDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {issue.returnDate ? new Date(issue.returnDate).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={issue.status}
                              color={getStatusColor(issue.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {issue.status === 'ISSUED' && (
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleReturnBook(issue.id)}
                              >
                                Return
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
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setNewspaperFormData({
                      name: '',
                      date: '',
                      entryDate: new Date().toISOString().split('T')[0],
                    })
                    setOpenNewspaperDialog(true)
                  }}
                >
                  Add Newspaper Entry
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Publication Date</TableCell>
                      <TableCell>Entry Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : newspapers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          No newspaper entries found
                        </TableCell>
                      </TableRow>
                    ) : (
                      newspapers.map((newspaper) => (
                        <TableRow key={newspaper.id}>
                          <TableCell>{newspaper.name}</TableCell>
                          <TableCell>{new Date(newspaper.date).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(newspaper.entryDate).toLocaleDateString()}</TableCell>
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
                    // Ensure book issues are loaded
                    if (bookIssues.length === 0) {
                      await fetchBookIssues()
                    }
                    setLostBookFormData({
                      issueId: '',
                      fineAmount: '',
                      remarks: '',
                    })
                    setOpenLostBookDialog(true)
                  }}
                >
                  Report Lost Book
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Book</TableCell>
                      <TableCell>Student</TableCell>
                      <TableCell>Lost Date</TableCell>
                      <TableCell>Fine Amount</TableCell>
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
                    ) : lostBooks.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No lost books reported
                        </TableCell>
                      </TableRow>
                    ) : (
                      lostBooks.map((lostBook) => (
                        <TableRow key={lostBook.id}>
                          <TableCell>
                            {lostBook.bookIssue.book.title} ({lostBook.bookIssue.book.isbn})
                          </TableCell>
                          <TableCell>
                            {lostBook.bookIssue.student.enrollmentNo} - {lostBook.bookIssue.student.firstName} {lostBook.bookIssue.student.lastName}
                          </TableCell>
                          <TableCell>{new Date(lostBook.lostDate).toLocaleDateString()}</TableCell>
                          <TableCell>₹{lostBook.fineAmount.toFixed(2)}</TableCell>
                          <TableCell>
                            <Chip
                              label={lostBook.status}
                              color={lostBook.status === 'RESOLVED' ? 'success' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {lostBook.status === 'PENDING' && (
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleResolveLostBook(lostBook.id)}
                              >
                                Mark as Resolved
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

          {tabValue === 4 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={async () => {
                    // Ensure book issues are loaded
                    if (bookIssues.length === 0) {
                      await fetchBookIssues()
                    }
                    setFineFormData({
                      issueId: '',
                      amount: '',
                      reason: '',
                    })
                    setOpenFineDialog(true)
                  }}
                >
                  Create Fine
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Book</TableCell>
                      <TableCell>Student</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Reason</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Created Date</TableCell>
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
                    ) : fines.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No fines found
                        </TableCell>
                      </TableRow>
                    ) : (
                      fines.map((fine) => (
                        <TableRow key={fine.id}>
                          <TableCell>
                            {fine.bookIssue.book.title} ({fine.bookIssue.book.isbn})
                          </TableCell>
                          <TableCell>
                            {fine.bookIssue.student.enrollmentNo} - {fine.bookIssue.student.firstName} {fine.bookIssue.student.lastName}
                          </TableCell>
                          <TableCell>₹{fine.amount.toFixed(2)}</TableCell>
                          <TableCell>{fine.reason}</TableCell>
                          <TableCell>
                            <Chip
                              label={fine.status}
                              color={
                                fine.status === 'PAID' ? 'success' : fine.status === 'WAIVED' ? 'default' : 'error'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{new Date(fine.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell align="right">
                            {fine.status === 'PENDING' && (
                              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  onClick={() => handleUpdateFineStatus(fine.id, 'PAID')}
                                >
                                  Mark as Paid
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => handleUpdateFineStatus(fine.id, 'WAIVED')}
                                >
                                  Waive
                                </Button>
                              </Box>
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

      {/* Book Dialog */}
      <Dialog open={openBookDialog} onClose={() => setOpenBookDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedBookForEdit ? 'Edit Book' : 'Add New Book'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="ISBN"
              fullWidth
              value={bookFormData.isbn}
              onChange={(e) => setBookFormData({ ...bookFormData, isbn: e.target.value })}
            />
            <TextField
              label="Title"
              fullWidth
              required
              value={bookFormData.title}
              onChange={(e) => setBookFormData({ ...bookFormData, title: e.target.value })}
            />
            <TextField
              label="Author"
              fullWidth
              value={bookFormData.author}
              onChange={(e) => setBookFormData({ ...bookFormData, author: e.target.value })}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Category"
                fullWidth
                value={bookFormData.category}
                onChange={(e) => setBookFormData({ ...bookFormData, category: e.target.value })}
              />
              <TextField
                label="Rack Location"
                fullWidth
                value={bookFormData.rackLocation}
                onChange={(e) => setBookFormData({ ...bookFormData, rackLocation: e.target.value })}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Total Copies"
                type="number"
                fullWidth
                value={bookFormData.totalCopies}
                onChange={(e) =>
                  setBookFormData({
                    ...bookFormData,
                    totalCopies: parseInt(e.target.value) || 1,
                    availableCopies: parseInt(e.target.value) || 1,
                  })
                }
              />
              <TextField
                label="Available Copies"
                type="number"
                fullWidth
                value={bookFormData.availableCopies}
                onChange={(e) =>
                  setBookFormData({ ...bookFormData, availableCopies: parseInt(e.target.value) || 0 })
                }
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBookDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveBook} variant="contained" disabled={!bookFormData.title}>
            {selectedBookForEdit ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Issue Book Dialog */}
      <Dialog open={openIssueDialog} onClose={() => setOpenIssueDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Issue Book</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={bookSuggestions}
              getOptionLabel={(option) => `${option.isbn} - ${option.title}${option.author ? ` by ${option.author}` : ''}`}
              loading={bookSearchLoading}
              value={selectedBook}
              onChange={(event, newValue) => {
                setSelectedBook(newValue)
                if (newValue) {
                  setIssueFormData({ ...issueFormData, isbn: newValue.isbn })
                } else {
                  setIssueFormData({ ...issueFormData, isbn: '' })
                }
              }}
              onInputChange={(event, newInputValue) => {
                setIssueFormData({ ...issueFormData, isbn: newInputValue })
                searchBooksByIsbn(newInputValue)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Book ISBN"
                  fullWidth
                  required
                  placeholder="Start typing ISBN number..."
                />
              )}
              noOptionsText="No books found"
            />
            <Autocomplete
              options={studentSuggestions}
              getOptionLabel={(option) => `${option.enrollmentNo} - ${option.firstName} ${option.lastName}`}
              loading={studentSearchLoading}
              value={selectedStudent}
              onChange={(event, newValue) => {
                setSelectedStudent(newValue)
                if (newValue) {
                  setIssueFormData({ ...issueFormData, enrollmentNo: newValue.enrollmentNo })
                } else {
                  setIssueFormData({ ...issueFormData, enrollmentNo: '' })
                }
              }}
              onInputChange={(event, newInputValue) => {
                setIssueFormData({ ...issueFormData, enrollmentNo: newInputValue })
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
            <TextField
              label="Due Date"
              type="date"
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              value={issueFormData.dueDate}
              onChange={(e) => setIssueFormData({ ...issueFormData, dueDate: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenIssueDialog(false)}>Cancel</Button>
          <Button
            onClick={handleIssueBook}
            variant="contained"
            disabled={!selectedBook || !selectedStudent || !issueFormData.dueDate}
          >
            Issue
          </Button>
        </DialogActions>
      </Dialog>

      {/* Newspaper Entry Dialog */}
      <Dialog open={openNewspaperDialog} onClose={() => setOpenNewspaperDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Newspaper Entry</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Newspaper Name"
              fullWidth
              required
              value={newspaperFormData.name}
              onChange={(e) => setNewspaperFormData({ ...newspaperFormData, name: e.target.value })}
              placeholder="e.g., The Times, Daily News"
            />
            <TextField
              label="Publication Date"
              type="date"
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              value={newspaperFormData.date}
              onChange={(e) => setNewspaperFormData({ ...newspaperFormData, date: e.target.value })}
            />
            <TextField
              label="Entry Date"
              type="date"
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              value={newspaperFormData.entryDate}
              onChange={(e) => setNewspaperFormData({ ...newspaperFormData, entryDate: e.target.value })}
              helperText="Date when the newspaper was entered into the system"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewspaperDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveNewspaper}
            variant="contained"
            disabled={!newspaperFormData.name || !newspaperFormData.date}
          >
            Add Entry
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report Lost Book Dialog */}
      <Dialog open={openLostBookDialog} onClose={() => setOpenLostBookDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Report Lost Book</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={bookIssues.filter((issue) => issue.status === 'ISSUED')}
              getOptionLabel={(option) =>
                `${option.book.title} (${option.book.isbn}) - ${option.student.enrollmentNo} (Due: ${new Date(option.dueDate).toLocaleDateString()})`
              }
              value={bookIssues.find((issue) => issue.id.toString() === lostBookFormData.issueId) || null}
              onChange={(event, newValue) => {
                setLostBookFormData({
                  ...lostBookFormData,
                  issueId: newValue ? newValue.id.toString() : '',
                })
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Book Issue"
                  fullWidth
                  required
                  placeholder="Select a book issue..."
                />
              )}
              noOptionsText="No issued books available"
            />
            <TextField
              label="Fine Amount"
              type="number"
              fullWidth
              required
              inputProps={{ step: '0.01', min: '0' }}
              value={lostBookFormData.fineAmount}
              onChange={(e) => setLostBookFormData({ ...lostBookFormData, fineAmount: e.target.value })}
              helperText="Fine amount to be charged for the lost book"
            />
            <TextField
              label="Remarks"
              fullWidth
              multiline
              rows={3}
              value={lostBookFormData.remarks}
              onChange={(e) => setLostBookFormData({ ...lostBookFormData, remarks: e.target.value })}
              placeholder="Optional remarks about the lost book..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLostBookDialog(false)}>Cancel</Button>
          <Button
            onClick={handleReportLostBook}
            variant="contained"
            disabled={!lostBookFormData.issueId || !lostBookFormData.fineAmount}
          >
            Report Lost
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Fine Dialog */}
      <Dialog open={openFineDialog} onClose={() => setOpenFineDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Fine</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={bookIssues}
              getOptionLabel={(option) =>
                `${option.book.title} (${option.book.isbn}) - ${option.student.enrollmentNo} - Status: ${option.status}`
              }
              value={bookIssues.find((issue) => issue.id.toString() === fineFormData.issueId) || null}
              onChange={(event, newValue) => {
                setFineFormData({
                  ...fineFormData,
                  issueId: newValue ? newValue.id.toString() : '',
                })
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Book Issue"
                  fullWidth
                  required
                  placeholder="Select a book issue..."
                />
              )}
              noOptionsText="No book issues available"
            />
            <TextField
              label="Fine Amount"
              type="number"
              fullWidth
              required
              inputProps={{ step: '0.01', min: '0' }}
              value={fineFormData.amount}
              onChange={(e) => setFineFormData({ ...fineFormData, amount: e.target.value })}
              helperText="Amount of fine to be charged"
            />
            <TextField
              label="Reason"
              fullWidth
              required
              value={fineFormData.reason}
              onChange={(e) => setFineFormData({ ...fineFormData, reason: e.target.value })}
              placeholder="e.g., Overdue, Damage, Late return"
              helperText="Reason for the fine"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenFineDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateFine}
            variant="contained"
            disabled={!fineFormData.issueId || !fineFormData.amount || !fineFormData.reason}
          >
            Create Fine
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default LibraryManagement

