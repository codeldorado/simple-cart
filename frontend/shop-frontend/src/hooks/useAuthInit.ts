import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { useNotificationStore } from '../stores/notificationStore';
import apiService from '../services/api';

export const useAuthInit = () => {
  const { isAuthenticated, token, clearAuth } = useAuthStore();
  const { setItems, setSummary } = useCartStore();
  const { setNotifications, setStatus } = useNotificationStore();

  useEffect(() => {
    const initializeUserData = async () => {
      if (!isAuthenticated || !token) {
        return;
      }

      try {
        // Validate token and load user data
        const [cartResponse, notificationStatusResponse] = await Promise.all([
          apiService.getCart().catch(() => null),
          apiService.getNotificationStatus().catch(() => null),
        ]);

        if (cartResponse?.success && cartResponse.data) {
          setItems(cartResponse.data);
        }

        if (notificationStatusResponse?.success && notificationStatusResponse.data) {
          setStatus(notificationStatusResponse.data);
        }

        // Load cart summary
        try {
          const summaryResponse = await apiService.getCartSummary();
          if (summaryResponse.success && summaryResponse.data) {
            setSummary(summaryResponse.data);
          }
        } catch (error) {
          console.error('Error loading cart summary:', error);
        }

        // Load notifications
        try {
          const notificationsResponse = await apiService.getNotifications();
          if (notificationsResponse.success && notificationsResponse.data) {
            setNotifications(notificationsResponse.data);
          }
        } catch (error) {
          console.error('Error loading notifications:', error);
        }
      } catch (error) {
        console.error('Error initializing user data:', error);
        // If token is invalid, clear auth state
        clearAuth();
      }
    };

    initializeUserData();
  }, [isAuthenticated, token, clearAuth, setItems, setSummary, setNotifications, setStatus]);
};
