import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const ProductsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Products
      </Typography>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Product listing with infinite scroll will be implemented in the next phase.
        </Typography>
      </Paper>
    </Box>
  );
};

export default ProductsPage;
