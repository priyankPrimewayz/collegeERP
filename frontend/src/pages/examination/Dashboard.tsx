import { Container, Typography, Box, Paper, Grid } from '@mui/material'
import { Assignment as AssignmentIcon } from '@mui/icons-material'

const ExaminationOfficerDashboard = () => {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Examination Cell Dashboard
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
              onClick={() => window.location.href = '/examination/management'}
            >
              <AssignmentIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">Examination Management</Typography>
              <Typography variant="body2" color="text.secondary">
                Manage exams, forms, admit cards, results, and revaluation
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  )
}

export default ExaminationOfficerDashboard

