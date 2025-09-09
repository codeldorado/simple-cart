import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Link,
  Divider,
} from '@mui/material';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { useNotificationStore } from '../stores/notificationStore';
import apiService from '../services/api';
import type { LoginRequest } from '../types';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, setLoading, isLoading } = useAuthStore();
  const { setItems, setSummary } = useCartStore();
  const { setNotifications, setStatus } = useNotificationStore();

  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
  });
  const [error, setError] = useState<string>('');

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await apiService.login(formData);

      if (response.success && response.data) {
        // Update auth state
        login(response.data.token, response.data.user);

        // Load user's cart and notifications
        try {
          const [cartResponse, notificationStatusResponse] = await Promise.all([
            apiService.getCart(),
            apiService.getNotificationStatus(),
          ]);

          if (cartResponse.success && cartResponse.data) {
            setItems(cartResponse.data);
          }

          if (notificationStatusResponse.success && notificationStatusResponse.data) {
            setStatus(notificationStatusResponse.data);
          }

          // Load cart summary
          const summaryResponse = await apiService.getCartSummary();
          if (summaryResponse.success && summaryResponse.data) {
            setSummary(summaryResponse.data);
          }

          // Load notifications
          const notificationsResponse = await apiService.getNotifications();
          if (notificationsResponse.success && notificationsResponse.data) {
            setNotifications(notificationsResponse.data);
          }
        } catch (loadError) {
          console.error('Error loading user data:', loadError);
          // Don't block login for data loading errors
        }

        // Navigate to intended page or home
        navigate(from, { replace: true });
      } else {
        setError(response.message || 'Login failed. Please try again.');
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      const error = err as { response?: { data?: { message?: string; errors?: string[] } } };
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.data?.errors && error.response.data.errors.length > 0) {
        setError(error.response.data.errors.join(', '));
      } else {
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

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
        <Typography variant="body2" textAlign="center" color="text.secondary" sx={{ mb: 3 }}>
          Welcome back! Please sign in to your account.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="username"
            label="Username"
            name="username"
            autoComplete="username"
            autoFocus
            value={formData.username}
            onChange={handleChange}
            disabled={isLoading}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            disabled={isLoading}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={isLoading || !formData.username || !formData.password}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box textAlign="center">
          <Typography variant="body2" color="text.secondary">
            Don't have an account?{' '}
            <Link component={RouterLink} to="/register" underline="hover">
              Sign up here
            </Link>
          </Typography>
        </Box>

        <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Demo Accounts:
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            • testuser / password123
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            • admin / admin123
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default LoginPage;
