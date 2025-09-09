import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  Skeleton,
  Container,
  Grid,
  Card,
  CardContent,
  Snackbar,
} from '@mui/material';
import {
  ShoppingCart as CartIcon,
  ShoppingBag as EmptyCartIcon,
} from '@mui/icons-material';
import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '../stores/authStore';
import CartItemCard from '../components/CartItemCard';
import CartSummary from '../components/CartSummary';

const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const {
    items,
    summary,
    isLoading,
    error,
    loadCart,
    clearCart,
    setError,
    getTotalItems,
    getTotalAmount,
  } = useCartStore();

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    }
  }, [isAuthenticated, loadCart]);

  const handleClearCart = async () => {
    try {
      await clearCart();
      setSnackbarMessage('Cart cleared successfully');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleCloseError = () => {
    setError(null);
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
            <CartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Please log in to view your cart
            </Typography>
            <Typography variant="body1" color="text.secondary">
              You need to be logged in to access your shopping cart.
            </Typography>
          </Paper>
        </Box>
      </Container>
    );
  }

  if (isLoading && items.length === 0) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Shopping Cart
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              {[1, 2, 3].map((index) => (
                <Card key={index} sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Skeleton variant="rectangular" width={100} height={100} />
                      <Box sx={{ flex: 1 }}>
                        <Skeleton variant="text" width="60%" height={32} />
                        <Skeleton variant="text" width="40%" height={24} />
                        <Skeleton variant="text" width="30%" height={24} />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="50%" height={32} />
                  <Skeleton variant="text" width="70%" height={24} />
                  <Skeleton variant="text" width="60%" height={24} />
                  <Skeleton variant="rectangular" width="100%" height={48} sx={{ mt: 2 }} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Shopping Cart
          </Typography>
          <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
            <EmptyCartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Your cart is empty
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Add some products to your cart to get started.
            </Typography>
            <Button
              variant="contained"
              size="large"
              href="/products"
              sx={{ minWidth: 200 }}
            >
              Continue Shopping
            </Button>
          </Paper>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Shopping Cart ({getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'})
          </Typography>
          <Button
            variant="outlined"
            color="error"
            onClick={handleClearCart}
            disabled={isLoading}
          >
            Clear Cart
          </Button>
        </Box>

        {error && (
          <Alert severity="error" onClose={handleCloseError} sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Cart Items */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {items.map((item) => (
                <CartItemCard key={item.id} item={item} />
              ))}
            </Box>
          </Grid>

          {/* Cart Summary */}
          <Grid size={{ xs: 12, md: 4 }}>
            <CartSummary
              summary={summary}
              totalItems={getTotalItems()}
              totalAmount={getTotalAmount()}
              isLoading={isLoading}
            />
          </Grid>
        </Grid>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          message={snackbarMessage}
        />
      </Box>
    </Container>
  );
};

export default CartPage;
