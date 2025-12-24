import { Container, Typography, Box, Paper, Grid } from '@mui/material'
import { Business as BusinessIcon, People as PeopleIcon, Event as EventIcon, AttachMoney as AttachMoneyIcon } from '@mui/icons-material'

const HrDashboard = () => {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        HR Dashboard
      </Typography>
      <Box sx={{ mt: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <Paper
              sx={{
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
              onClick={() => window.location.href = '/hr/management'}
            >
              <BusinessIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">HR Management</Typography>
              <Typography variant="body2" color="text.secondary">
                Manage employees, leaves, payroll, and appraisals
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  )
}

export default HrDashboard

