import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  IconButton,
  TextField,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useCartStore } from '../stores/cartStore';
import type { CartItem } from '../types';

interface CartItemCardProps {
  item: CartItem;
}

const CartItemCard: React.FC<CartItemCardProps> = ({ item }) => {
  const { updateItem, removeItem, isLoading } = useCartStore();
  const [quantity, setQuantity] = useState(item.quantity);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setQuantity(newQuantity);
    setIsUpdating(true);
    
    try {
      await updateItem(item.productId, newQuantity);
    } catch (error) {
      // Revert on error
      setQuantity(item.quantity);
      console.error('Error updating quantity:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    try {
      await removeItem(item.productId);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const handleQuantityInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  const handleQuantityInputBlur = () => {
    if (quantity !== item.quantity) {
      handleQuantityChange(quantity);
    }
  };

  const handleQuantityInputKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleQuantityInputBlur();
    }
  };

  const itemTotal = item.product.price * quantity;
  const isOutOfStock = item.product.stockQuantity === 0;
  const isLowStock = item.product.stockQuantity > 0 && item.product.stockQuantity < 10;

  return (
    <Card sx={{ display: 'flex', mb: 2, opacity: isUpdating ? 0.7 : 1 }}>
      <CardMedia
        component="img"
        sx={{ width: 120, height: 120, objectFit: 'cover' }}
        image={item.product.imageUrl || '/placeholder-product.jpg'}
        alt={item.product.name}
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.src = '/placeholder-product.jpg';
        }}
      />
      
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <CardContent sx={{ flex: 1, pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" component="h3" gutterBottom>
                {item.product.name}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {item.product.description}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <Chip
                  label={item.product.category}
                  size="small"
                  variant="outlined"
                />
                {isOutOfStock && (
                  <Chip
                    label="Out of Stock"
                    size="small"
                    color="error"
                  />
                )}
                {isLowStock && (
                  <Chip
                    label={`Only ${item.product.stockQuantity} left`}
                    size="small"
                    color="warning"
                  />
                )}
              </Box>
            </Box>
            
            <Tooltip title="Remove from cart">
              <IconButton
                onClick={handleRemove}
                disabled={isLoading || isUpdating}
                color="error"
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Box>
          
          <Divider sx={{ my: 1 }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Quantity:
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1 || isLoading || isUpdating}
                >
                  <RemoveIcon />
                </IconButton>
                
                <TextField
                  size="small"
                  value={quantity}
                  onChange={handleQuantityInputChange}
                  onBlur={handleQuantityInputBlur}
                  onKeyPress={handleQuantityInputKeyPress}
                  disabled={isLoading || isUpdating}
                  inputProps={{
                    min: 1,
                    max: item.product.stockQuantity,
                    style: { textAlign: 'center', width: '60px' }
                  }}
                  type="number"
                />
                
                <IconButton
                  size="small"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= item.product.stockQuantity || isLoading || isUpdating}
                >
                  <AddIcon />
                </IconButton>
              </Box>
            </Box>
            
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="text.secondary">
                ${item.product.price.toFixed(2)} each
              </Typography>
              <Typography variant="h6" color="primary">
                ${itemTotal.toFixed(2)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
};

export default CartItemCard;
