import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const LoginPage: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
      }}
    >
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h4" component="h1" textAlign="center" gutterBottom>
          Login
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary">
          Login functionality will be implemented in the next phase.
        </Typography>
      </Paper>
    </Box>
  );
};

export default LoginPage;
