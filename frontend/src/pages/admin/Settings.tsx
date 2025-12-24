import { Container, Typography, Box, Paper } from '@mui/material'

const Settings = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          System Settings
        </Typography>
      </Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1">
          System configuration interface - Coming soon. This will allow admins to configure system-wide settings, email templates, and other administrative preferences.
        </Typography>
      </Paper>
    </Container>
  )
}

export default Settings

