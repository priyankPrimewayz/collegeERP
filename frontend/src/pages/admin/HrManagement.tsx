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
  People as PeopleIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material'
import { Autocomplete } from '@mui/material'
import api from '../../services/api'

interface Employee {
  id: number
  employeeId: string
  department: string
  designation: string
  joiningDate: string
  user: {
    id: number
    email: string
  }
}

interface User {
  id: number
  email: string
  role: string
  status: string
}

interface Leave {
  id: number
  employee: Employee
  type: string
  startDate: string
  endDate: string
  status: string
  reason: string
}

interface Payroll {
  id: number
  employee: Employee
  month: number
  year: number
  basicSalary: number
  allowances: number
  deductions: number
  netSalary: number
}

interface PerformanceAppraisal {
  id: number
  employee: Employee
  appraisalYear: number
  rating: number
  comments: string
}

const HrManagement = () => {
  const [tabValue, setTabValue] = useState(0)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [payrolls, setPayrolls] = useState<Payroll[]>([])
  const [appraisals, setAppraisals] = useState<PerformanceAppraisal[]>([])
  const [loading, setLoading] = useState(true)
  const [openEmployeeDialog, setOpenEmployeeDialog] = useState(false)
  const [openLeaveDialog, setOpenLeaveDialog] = useState(false)
  const [openPayrollDialog, setOpenPayrollDialog] = useState(false)
  const [openAppraisalDialog, setOpenAppraisalDialog] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [userSuggestions, setUserSuggestions] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [userSearchLoading, setUserSearchLoading] = useState(false)
  const [employeeSuggestions, setEmployeeSuggestions] = useState<Employee[]>([])
  const [selectedEmployeeForLeave, setSelectedEmployeeForLeave] = useState<Employee | null>(null)
  const [selectedEmployeeForPayroll, setSelectedEmployeeForPayroll] = useState<Employee | null>(null)
  const [selectedEmployeeForAppraisal, setSelectedEmployeeForAppraisal] = useState<Employee | null>(null)
  const [employeeSearchLoading, setEmployeeSearchLoading] = useState(false)
  const [employeeFormData, setEmployeeFormData] = useState({
    employeeId: '',
    department: '',
    designation: '',
    joiningDate: '',
    userId: '',
  })
  const [leaveFormData, setLeaveFormData] = useState({
    employeeId: '',
    type: 'SICK',
    startDate: '',
    endDate: '',
    reason: '',
  })
  const [payrollFormData, setPayrollFormData] = useState({
    employeeId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basicSalary: '',
    allowances: '',
    deductions: '',
  })
  const [appraisalFormData, setAppraisalFormData] = useState({
    appraisalYear: new Date().getFullYear(),
    rating: '',
    comments: '',
  })

  useEffect(() => {
    if (tabValue === 0) fetchEmployees()
    if (tabValue === 1) fetchLeaves()
    if (tabValue === 2) fetchPayrolls()
    if (tabValue === 3) fetchAppraisals()
  }, [tabValue])

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/api/hr/employees')
      setEmployees(response.data)
    } catch (error) {
      console.error('Error fetching employees:', error)
      setError('Failed to fetch employees')
    } finally {
      setLoading(false)
    }
  }

  const fetchLeaves = async () => {
    try {
      const response = await api.get('/api/hr/leaves')
      setLeaves(response.data)
    } catch (error) {
      console.error('Error fetching leaves:', error)
      setError('Failed to fetch leaves')
    } finally {
      setLoading(false)
    }
  }

  const fetchPayrolls = async () => {
    try {
      const response = await api.get('/api/hr/payroll')
      setPayrolls(response.data)
    } catch (error) {
      console.error('Error fetching payrolls:', error)
      setError('Failed to fetch payrolls')
    } finally {
      setLoading(false)
    }
  }

  const fetchAppraisals = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/hr/appraisals')
      setAppraisals(response.data)
    } catch (error) {
      console.error('Error fetching appraisals:', error)
      setError('Failed to fetch appraisals')
    } finally {
      setLoading(false)
    }
  }

  const searchUsersByEmail = async (email: string) => {
    if (email.length < 1) {
      setUserSuggestions([])
      return
    }
    try {
      setUserSearchLoading(true)
      const response = await api.get('/api/users/search', {
        params: { email },
      })
      // Filter out users that already have employee records
      const existingEmployeeUserIds = employees.map(emp => emp.user.id)
      const availableUsers = response.data.filter((user: User) => 
        !existingEmployeeUserIds.includes(user.id) && 
        (selectedEmployee ? user.id !== selectedEmployee.user.id : true)
      )
      setUserSuggestions(availableUsers)
    } catch (error) {
      console.error('Error searching users:', error)
      setUserSuggestions([])
    } finally {
      setUserSearchLoading(false)
    }
  }

  const handleSaveEmployee = async () => {
    try {
      setError(null)
      if (!selectedUser && !selectedEmployee) {
        setError('Please select a user')
        return
      }
      const employeeData = {
        employeeId: employeeFormData.employeeId,
        department: employeeFormData.department,
        designation: employeeFormData.designation,
        joiningDate: employeeFormData.joiningDate,
        user: {
          id: selectedUser ? selectedUser.id : parseInt(employeeFormData.userId),
        },
      }

      if (selectedEmployee) {
        await api.put(`/api/hr/employees/${selectedEmployee.id}`, employeeData)
      } else {
        await api.post('/api/hr/employees', employeeData)
      }
      fetchEmployees()
      setOpenEmployeeDialog(false)
      // Reset form
      setSelectedUser(null)
      setUserSuggestions([])
      setEmployeeFormData({
        employeeId: '',
        department: '',
        designation: '',
        joiningDate: '',
        userId: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save employee')
    }
  }

  const searchEmployeesByEmployeeId = async (employeeId: string) => {
    if (employeeId.length < 1) {
      setEmployeeSuggestions([])
      return
    }
    try {
      setEmployeeSearchLoading(true)
      const response = await api.get('/api/hr/employees/search', {
        params: { employeeId },
      })
      setEmployeeSuggestions(response.data)
    } catch (error) {
      console.error('Error searching employees:', error)
      setEmployeeSuggestions([])
    } finally {
      setEmployeeSearchLoading(false)
    }
  }

  const handleSaveLeave = async () => {
    try {
      setError(null)
      if (!selectedEmployeeForLeave) {
        setError('Please select an employee')
        return
      }
      await api.post('/api/hr/leaves', leaveFormData, {
        params: { employeeId: selectedEmployeeForLeave.id },
      })
      fetchLeaves()
      setOpenLeaveDialog(false)
      // Reset form
      setSelectedEmployeeForLeave(null)
      setEmployeeSuggestions([])
      setLeaveFormData({
        employeeId: '',
        type: 'SICK',
        startDate: '',
        endDate: '',
        reason: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save leave')
    }
  }

  const handleSavePayroll = async () => {
    try {
      setError(null)
      if (!selectedEmployeeForPayroll) {
        setError('Please select an employee')
        return
      }
      if (!payrollFormData.basicSalary || payrollFormData.basicSalary.trim() === '') {
        setError('Basic salary is required')
        return
      }
      const payrollPayload = {
        month: payrollFormData.month,
        year: payrollFormData.year,
        basicSalary: parseFloat(payrollFormData.basicSalary) || 0,
        allowances: parseFloat(payrollFormData.allowances) || 0,
        deductions: parseFloat(payrollFormData.deductions) || 0,
      }
      await api.post('/api/hr/payroll', payrollPayload, {
        params: { employeeId: selectedEmployeeForPayroll.id },
      })
      fetchPayrolls()
      setOpenPayrollDialog(false)
      // Reset form
      setSelectedEmployeeForPayroll(null)
      setEmployeeSuggestions([])
      setPayrollFormData({
        employeeId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        basicSalary: '',
        allowances: '',
        deductions: '',
      })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to save payroll'
      if (errorMessage.includes('already exists') || errorMessage.includes('duplicate') || errorMessage.includes('Duplicate')) {
        setError('Payroll already exists for this employee for the selected month and year. Please select a different month/year or update the existing payroll.')
      } else {
        setError(errorMessage)
      }
    }
  }

  const handleSaveAppraisal = async () => {
    try {
      setError(null)
      if (!selectedEmployeeForAppraisal) {
        setError('Please select an employee')
        return
      }
      if (!appraisalFormData.rating) {
        setError('Please enter a rating')
        return
      }
      const rating = parseFloat(appraisalFormData.rating)
      if (isNaN(rating) || rating < 0 || rating > 5) {
        setError('Rating must be between 0 and 5')
        return
      }
      await api.post(
        '/api/hr/appraisals',
        {
          appraisalYear: appraisalFormData.appraisalYear,
          rating: rating,
          comments: appraisalFormData.comments || null,
        },
        {
          params: { employeeId: selectedEmployeeForAppraisal.id },
        }
      )
      fetchAppraisals()
      setOpenAppraisalDialog(false)
      // Reset form
      setSelectedEmployeeForAppraisal(null)
      setEmployeeSuggestions([])
      setAppraisalFormData({
        appraisalYear: new Date().getFullYear(),
        rating: '',
        comments: '',
      })
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save appraisal')
    }
  }

  const handleUpdateLeaveStatus = async (leaveId: number, status: string) => {
    try {
      await api.put(`/api/hr/leaves/${leaveId}/status`, null, {
        params: { status },
      })
      fetchLeaves()
    } catch (error) {
      setError('Failed to update leave status')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
        return 'success'
      case 'PENDING':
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
          HR Portal Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab icon={<PeopleIcon />} label="Employees" />
          <Tab icon={<EventIcon />} label="Leaves" />
          <Tab icon={<AttachMoneyIcon />} label="Payroll" />
          <Tab icon={<AssessmentIcon />} label="Performance" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setSelectedEmployee(null)
                    setSelectedUser(null)
                    setUserSuggestions([])
                    setEmployeeFormData({
                      employeeId: '',
                      department: '',
                      designation: '',
                      joiningDate: '',
                      userId: '',
                    })
                    setOpenEmployeeDialog(true)
                  }}
                >
                  Add Employee
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee ID</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Designation</TableCell>
                      <TableCell>Joining Date</TableCell>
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
                    ) : employees.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No employees found
                        </TableCell>
                      </TableRow>
                    ) : (
                      employees.map((employee) => (
                        <TableRow key={employee.id}>
                          <TableCell>{employee.employeeId}</TableCell>
                          <TableCell>{employee.user?.email}</TableCell>
                          <TableCell>{employee.department}</TableCell>
                          <TableCell>{employee.designation}</TableCell>
                          <TableCell>
                            {employee.joiningDate
                              ? new Date(employee.joiningDate).toLocaleDateString()
                              : '-'}
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedEmployee(employee)
                                setSelectedUser(null) // Reset selected user when editing
                                setEmployeeFormData({
                                  employeeId: employee.employeeId,
                                  department: employee.department || '',
                                  designation: employee.designation || '',
                                  joiningDate: employee.joiningDate || '',
                                  userId: employee.user?.id?.toString() || '',
                                })
                                setOpenEmployeeDialog(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                if (window.confirm('Delete this employee?')) {
                                  try {
                                    await api.delete(`/api/hr/employees/${employee.id}`)
                                    fetchEmployees()
                                  } catch (error) {
                                    setError('Failed to delete employee')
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
                  onClick={async () => {
                    setLeaveFormData({
                      employeeId: '',
                      type: 'SICK',
                      startDate: '',
                      endDate: '',
                      reason: '',
                    })
                    setSelectedEmployeeForLeave(null)
                    setEmployeeSuggestions([])
                    // Fetch employees if not already loaded
                    if (employees.length === 0) {
                      await fetchEmployees()
                    }
                    setOpenLeaveDialog(true)
                  }}
                >
                  Add Leave
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Start Date</TableCell>
                      <TableCell>End Date</TableCell>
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
                    ) : leaves.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No leaves found
                        </TableCell>
                      </TableRow>
                    ) : (
                      leaves.map((leave) => (
                        <TableRow key={leave.id}>
                          <TableCell>
                            {leave.employee.employeeId} - {leave.employee.user?.email}
                          </TableCell>
                          <TableCell>{leave.type}</TableCell>
                          <TableCell>{new Date(leave.startDate).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(leave.endDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Chip
                              label={leave.status}
                              color={getStatusColor(leave.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            {leave.status === 'PENDING' && (
                              <>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  sx={{ mr: 1 }}
                                  onClick={() => handleUpdateLeaveStatus(leave.id, 'APPROVED')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="error"
                                  onClick={() => handleUpdateLeaveStatus(leave.id, 'REJECTED')}
                                >
                                  Reject
                                </Button>
                              </>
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
                  onClick={async () => {
                    setPayrollFormData({
                      employeeId: '',
                      month: new Date().getMonth() + 1,
                      year: new Date().getFullYear(),
                      basicSalary: '',
                      allowances: '',
                      deductions: '',
                    })
                    setSelectedEmployeeForPayroll(null)
                    setEmployeeSuggestions([])
                    // Fetch employees if not already loaded
                    if (employees.length === 0) {
                      await fetchEmployees()
                    }
                    setOpenPayrollDialog(true)
                  }}
                >
                  Add Payroll
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>Month/Year</TableCell>
                      <TableCell>Basic Salary</TableCell>
                      <TableCell>Allowances</TableCell>
                      <TableCell>Deductions</TableCell>
                      <TableCell>Net Salary</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : payrolls.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No payroll records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      payrolls.map((payroll) => (
                        <TableRow key={payroll.id}>
                          <TableCell>
                            {payroll.employee.employeeId} - {payroll.employee.user?.email}
                          </TableCell>
                          <TableCell>
                            {payroll.month}/{payroll.year}
                          </TableCell>
                          <TableCell>₹{payroll.basicSalary.toFixed(2)}</TableCell>
                          <TableCell>₹{payroll.allowances.toFixed(2)}</TableCell>
                          <TableCell>₹{payroll.deductions.toFixed(2)}</TableCell>
                          <TableCell>₹{payroll.netSalary.toFixed(2)}</TableCell>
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
                    setAppraisalFormData({
                      appraisalYear: new Date().getFullYear(),
                      rating: '',
                      comments: '',
                    })
                    setSelectedEmployeeForAppraisal(null)
                    setEmployeeSuggestions([])
                    // Fetch employees if not already loaded
                    if (employees.length === 0) {
                      await fetchEmployees()
                    }
                    setOpenAppraisalDialog(true)
                  }}
                >
                  Add Appraisal
                </Button>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>Appraisal Year</TableCell>
                      <TableCell>Rating</TableCell>
                      <TableCell>Comments</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : appraisals.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          No performance appraisals found
                        </TableCell>
                      </TableRow>
                    ) : (
                      appraisals.map((appraisal) => (
                        <TableRow key={appraisal.id}>
                          <TableCell>
                            {appraisal.employee.employeeId} - {appraisal.employee.user?.email || 'N/A'}
                          </TableCell>
                          <TableCell>{appraisal.appraisalYear}</TableCell>
                          <TableCell>{appraisal.rating !== null && appraisal.rating !== undefined ? appraisal.rating.toFixed(2) : 'N/A'}</TableCell>
                          <TableCell>{appraisal.comments || 'No comments'}</TableCell>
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

      {/* Employee Dialog */}
      <Dialog open={openEmployeeDialog} onClose={() => setOpenEmployeeDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedEmployee ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Employee ID"
              fullWidth
              required
              value={employeeFormData.employeeId}
              onChange={(e) => setEmployeeFormData({ ...employeeFormData, employeeId: e.target.value })}
              disabled={!!selectedEmployee}
            />
            {selectedEmployee ? (
              <TextField
                label="User ID"
                type="number"
                fullWidth
                required
                value={employeeFormData.userId}
                disabled
                helperText="User cannot be changed for existing employee"
              />
            ) : (
              <Autocomplete
                options={userSuggestions}
                getOptionLabel={(option) => `${option.email} (${option.role})`}
                loading={userSearchLoading}
                value={selectedUser}
                onChange={(event, newValue) => {
                  setSelectedUser(newValue)
                  if (newValue) {
                    setEmployeeFormData({ ...employeeFormData, userId: newValue.id.toString() })
                  } else {
                    setEmployeeFormData({ ...employeeFormData, userId: '' })
                  }
                }}
                onInputChange={(event, newInputValue) => {
                  searchUsersByEmail(newInputValue)
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="User Email"
                    fullWidth
                    required
                    placeholder="Start typing email address..."
                    helperText="User must exist in the system and not already be an employee"
                  />
                )}
                noOptionsText="No users found"
              />
            )}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Department"
                fullWidth
                value={employeeFormData.department}
                onChange={(e) => setEmployeeFormData({ ...employeeFormData, department: e.target.value })}
              />
              <TextField
                label="Designation"
                fullWidth
                value={employeeFormData.designation}
                onChange={(e) => setEmployeeFormData({ ...employeeFormData, designation: e.target.value })}
              />
            </Box>
            <TextField
              label="Joining Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={employeeFormData.joiningDate}
              onChange={(e) => setEmployeeFormData({ ...employeeFormData, joiningDate: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEmployeeDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveEmployee}
            variant="contained"
            disabled={!employeeFormData.employeeId || !employeeFormData.userId}
          >
            {selectedEmployee ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Leave Dialog */}
      <Dialog open={openLeaveDialog} onClose={() => setOpenLeaveDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Leave</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={employeeSuggestions}
              getOptionLabel={(option) => `${option.employeeId} - ${option.user?.email || ''}${option.department ? ` (${option.department})` : ''}`}
              loading={employeeSearchLoading}
              value={selectedEmployeeForLeave}
              onChange={(event, newValue) => {
                setSelectedEmployeeForLeave(newValue)
                if (newValue) {
                  setLeaveFormData({ ...leaveFormData, employeeId: newValue.id.toString() })
                } else {
                  setLeaveFormData({ ...leaveFormData, employeeId: '' })
                }
              }}
              onInputChange={(event, newInputValue) => {
                searchEmployeesByEmployeeId(newInputValue)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Employee"
                  fullWidth
                  required
                  placeholder="Start typing employee ID..."
                  helperText="Search by employee ID"
                />
              )}
              noOptionsText="No employees found"
            />
            <TextField
              label="Leave Type"
              select
              fullWidth
              required
              value={leaveFormData.type}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, type: e.target.value })}
            >
              <MenuItem value="SICK">Sick</MenuItem>
              <MenuItem value="CASUAL">Casual</MenuItem>
              <MenuItem value="EARNED">Earned</MenuItem>
              <MenuItem value="MATERNITY">Maternity</MenuItem>
              <MenuItem value="PATERNITY">Paternity</MenuItem>
            </TextField>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Start Date"
                type="date"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={leaveFormData.startDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, startDate: e.target.value })}
              />
              <TextField
                label="End Date"
                type="date"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={leaveFormData.endDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, endDate: e.target.value })}
              />
            </Box>
            <TextField
              label="Reason"
              fullWidth
              multiline
              rows={3}
              value={leaveFormData.reason}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, reason: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLeaveDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveLeave}
            variant="contained"
            disabled={!selectedEmployeeForLeave || !leaveFormData.startDate || !leaveFormData.endDate}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Payroll Dialog */}
      <Dialog open={openPayrollDialog} onClose={() => setOpenPayrollDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Payroll</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={employeeSuggestions}
              getOptionLabel={(option) => `${option.employeeId} - ${option.user?.email || ''}${option.department ? ` (${option.department})` : ''}`}
              loading={employeeSearchLoading}
              value={selectedEmployeeForPayroll}
              onChange={(event, newValue) => {
                setSelectedEmployeeForPayroll(newValue)
                if (newValue) {
                  setPayrollFormData({ ...payrollFormData, employeeId: newValue.id.toString() })
                } else {
                  setPayrollFormData({ ...payrollFormData, employeeId: '' })
                }
              }}
              onInputChange={(event, newInputValue) => {
                searchEmployeesByEmployeeId(newInputValue)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Employee"
                  fullWidth
                  required
                  placeholder="Start typing employee ID..."
                  helperText="Search by employee ID"
                />
              )}
              noOptionsText="No employees found"
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Month"
                type="number"
                fullWidth
                required
                inputProps={{ min: 1, max: 12 }}
                value={payrollFormData.month}
                onChange={(e) =>
                  setPayrollFormData({ ...payrollFormData, month: parseInt(e.target.value) || 1 })
                }
              />
              <TextField
                label="Year"
                type="number"
                fullWidth
                required
                value={payrollFormData.year}
                onChange={(e) =>
                  setPayrollFormData({ ...payrollFormData, year: parseInt(e.target.value) || new Date().getFullYear() })
                }
              />
            </Box>
            <TextField
              label="Basic Salary"
              type="number"
              fullWidth
              required
              value={payrollFormData.basicSalary}
              onChange={(e) => setPayrollFormData({ ...payrollFormData, basicSalary: e.target.value })}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Allowances"
                type="number"
                fullWidth
                value={payrollFormData.allowances}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, allowances: e.target.value })}
              />
              <TextField
                label="Deductions"
                type="number"
                fullWidth
                value={payrollFormData.deductions}
                onChange={(e) => setPayrollFormData({ ...payrollFormData, deductions: e.target.value })}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPayrollDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSavePayroll}
            variant="contained"
            disabled={!selectedEmployeeForPayroll || !payrollFormData.basicSalary}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Appraisal Dialog */}
      <Dialog open={openAppraisalDialog} onClose={() => setOpenAppraisalDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Performance Appraisal</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Autocomplete
              options={employeeSuggestions}
              getOptionLabel={(option) => `${option.employeeId} - ${option.user?.email || ''}${option.department ? ` (${option.department})` : ''}`}
              loading={employeeSearchLoading}
              value={selectedEmployeeForAppraisal}
              onChange={(event, newValue) => {
                setSelectedEmployeeForAppraisal(newValue)
              }}
              onInputChange={(event, newInputValue) => {
                searchEmployeesByEmployeeId(newInputValue)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Employee"
                  fullWidth
                  required
                  placeholder="Start typing employee ID..."
                  helperText="Search by employee ID"
                />
              )}
              noOptionsText="No employees found"
            />
            <TextField
              label="Appraisal Year"
              type="number"
              fullWidth
              required
              value={appraisalFormData.appraisalYear}
              onChange={(e) =>
                setAppraisalFormData({ ...appraisalFormData, appraisalYear: parseInt(e.target.value) || new Date().getFullYear() })
              }
              inputProps={{ min: 2000, max: 2100 }}
            />
            <TextField
              label="Rating"
              type="number"
              fullWidth
              required
              inputProps={{ min: 0, max: 5, step: 0.1 }}
              value={appraisalFormData.rating}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, rating: e.target.value })}
              helperText="Rating must be between 0 and 5"
            />
            <TextField
              label="Comments"
              fullWidth
              multiline
              rows={4}
              value={appraisalFormData.comments}
              onChange={(e) => setAppraisalFormData({ ...appraisalFormData, comments: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAppraisalDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveAppraisal}
            variant="contained"
            disabled={!selectedEmployeeForAppraisal || !appraisalFormData.rating}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default HrManagement

