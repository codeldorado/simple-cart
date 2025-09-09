import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Divider,
  Skeleton,
  Chip,
} from '@mui/material';
import {
  ShoppingCart as CartIcon,
  LocalShipping as ShippingIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import type { CartSummary as CartSummaryType } from '../types';

interface CartSummaryProps {
  summary: CartSummaryType | null;
  totalItems: number;
  totalAmount: number;
  isLoading: boolean;
}

const CartSummary: React.FC<CartSummaryProps> = ({
  totalItems,
  totalAmount,
  isLoading,
}) => {
  // Calculate shipping (free shipping over $50)
  const shippingThreshold = 50;
  const shippingCost = totalAmount >= shippingThreshold ? 0 : 5.99;
  const finalTotal = totalAmount + shippingCost;
  const amountForFreeShipping = shippingThreshold - totalAmount;

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Order Summary
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Skeleton variant="text" width="70%" height={24} />
            <Skeleton variant="text" width="60%" height={24} />
            <Skeleton variant="text" width="80%" height={24} />
            <Skeleton variant="rectangular" width="100%" height={48} sx={{ mt: 2 }} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ position: 'sticky', top: 20 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <ReceiptIcon color="primary" />
          <Typography variant="h6">
            Order Summary
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Items Summary */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CartIcon fontSize="small" color="action" />
              <Typography variant="body1">
                Items ({totalItems})
              </Typography>
            </Box>
            <Typography variant="body1">
              ${totalAmount.toFixed(2)}
            </Typography>
          </Box>

          {/* Shipping */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ShippingIcon fontSize="small" color="action" />
              <Typography variant="body1">
                Shipping
              </Typography>
            </Box>
            <Typography variant="body1" color={shippingCost === 0 ? 'success.main' : 'text.primary'}>
              {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
            </Typography>
          </Box>

          {/* Free Shipping Progress */}
          {shippingCost > 0 && amountForFreeShipping > 0 && (
            <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
              <Typography variant="body2" color="info.contrastText" sx={{ mb: 1 }}>
                Add ${amountForFreeShipping.toFixed(2)} more for FREE shipping!
              </Typography>
              <Box
                sx={{
                  width: '100%',
                  height: 4,
                  bgcolor: 'info.dark',
                  borderRadius: 2,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${Math.min((totalAmount / shippingThreshold) * 100, 100)}%`,
                    height: '100%',
                    bgcolor: 'success.main',
                    transition: 'width 0.3s ease',
                  }}
                />
              </Box>
            </Box>
          )}

          {shippingCost === 0 && (
            <Chip
              label="🎉 You qualify for FREE shipping!"
              color="success"
              variant="filled"
              sx={{ alignSelf: 'center' }}
            />
          )}

          <Divider />

          {/* Total */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Total
            </Typography>
            <Typography variant="h6" color="primary">
              ${finalTotal.toFixed(2)}
            </Typography>
          </Box>

          {/* Checkout Button */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={totalItems === 0}
            sx={{
              mt: 2,
              py: 1.5,
              fontSize: '1.1rem',
              fontWeight: 'bold',
            }}
          >
            Proceed to Checkout
          </Button>

          {/* Continue Shopping */}
          <Button
            variant="outlined"
            size="medium"
            fullWidth
            href="/products"
            sx={{ mt: 1 }}
          >
            Continue Shopping
          </Button>

          {/* Security Notice */}
          <Box sx={{ mt: 2, p: 1.5, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
              🔒 Secure checkout with SSL encryption
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CartSummary;
