import { Container, Typography, Box, Paper, Grid } from '@mui/material'
import { Book as BookIcon, Newspaper as NewspaperIcon } from '@mui/icons-material'

const LibrarianDashboard = () => {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Librarian Dashboard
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
              onClick={() => window.location.href = '/librarian/library'}
            >
              <BookIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">Library Management</Typography>
              <Typography variant="body2" color="text.secondary">
                Manage books, issues, and fines
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  )
}

export default LibrarianDashboard

