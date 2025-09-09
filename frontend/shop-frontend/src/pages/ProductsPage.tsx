import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Button,
  Paper,
  Skeleton,
  Snackbar,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { useProductStore } from '../stores/productStore';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import ProductCard from '../components/ProductCard';
import ProductFilters from '../components/ProductFilters';
import type { Product } from '../types';

const ProductsPage: React.FC = () => {
  const {
    products,
    isLoading,
    isLoadingMore,
    error,
    hasNextPage,
    totalCount,
    loadProducts,
    loadMoreProducts,
    clearProducts,
  } = useProductStore();

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Infinite scroll hook
  const { loadMoreRef } = useInfiniteScroll({
    hasNextPage,
    isLoading: isLoadingMore,
    onLoadMore: loadMoreProducts,
  });

  useEffect(() => {
    // Load products on component mount
    loadProducts(true);
  }, [loadProducts]);

  const handleRefresh = () => {
    clearProducts();
    loadProducts(true);
  };

  const handleAddToCartSuccess = (product: Product) => {
    setSnackbarMessage(`${product.name} added to cart!`);
    setSnackbarOpen(true);
  };

  const renderProductSkeleton = () => (
    <Grid container spacing={3}>
      {Array.from({ length: 8 }).map((_, index) => (
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={index}>
          <Paper sx={{ p: 2 }}>
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
            <Skeleton variant="text" height={32} sx={{ mb: 1 }} />
            <Skeleton variant="text" height={20} sx={{ mb: 1 }} />
            <Skeleton variant="text" height={20} sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Skeleton variant="text" width={80} height={24} />
              <Skeleton variant="circular" width={40} height={40} />
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );

  if (error && products.length === 0) {
    return (
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Products
        </Typography>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={handleRefresh} startIcon={<RefreshIcon />}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Products
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </Box>

      {/* Filters */}
      <ProductFilters />

      {/* Loading state for initial load */}
      {isLoading && products.length === 0 ? (
        renderProductSkeleton()
      ) : (
        <>
          {/* Products Grid */}
          {products.length > 0 ? (
            <Grid container spacing={3}>
              {products.map((product) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={product.id}>
                  <ProductCard
                    product={product}
                    onAddToCart={handleAddToCartSuccess}
                  />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <CartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No products found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search or filter criteria
              </Typography>
            </Paper>
          )}

          {/* Load More Trigger */}
          {hasNextPage && (
            <Box
              ref={loadMoreRef}
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mt: 4,
                mb: 2,
                minHeight: 100,
              }}
            >
              {isLoadingMore && (
                <Box sx={{ textAlign: 'center' }}>
                  <CircularProgress size={32} sx={{ mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    Loading more products...
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* End of results indicator */}
          {!hasNextPage && products.length > 0 && (
            <Box sx={{ textAlign: 'center', mt: 4, mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                You've reached the end of the product list
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Showing all {totalCount} products
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* Error Snackbar */}
      {error && products.length > 0 && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {/* Success Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </Box>
  );
};

export default ProductsPage;
