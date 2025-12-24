import { Container, Typography, Box, Paper } from '@mui/material'

const NotificationManagement = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Notification Management
        </Typography>
      </Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1">
          Notification management interface - Coming soon. This will allow admins to send notifications to users and manage notification preferences.
        </Typography>
      </Paper>
    </Container>
  )
}

export default NotificationManagement

