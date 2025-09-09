import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const NotificationsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Notifications
      </Typography>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Notification display functionality will be implemented in the next phase.
        </Typography>
      </Paper>
    </Box>
  );
};

export default NotificationsPage;
