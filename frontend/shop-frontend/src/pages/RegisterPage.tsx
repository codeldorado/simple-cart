import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const RegisterPage: React.FC = () => {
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
          Register
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary">
          Registration functionality will be implemented in the next phase.
        </Typography>
      </Paper>
    </Box>
  );
};

export default RegisterPage;
