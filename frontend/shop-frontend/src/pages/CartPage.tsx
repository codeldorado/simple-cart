import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const CartPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Shopping Cart
      </Typography>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Shopping cart functionality will be implemented in the next phase.
        </Typography>
      </Paper>
    </Box>
  );
};

export default CartPage;
