import { create } from 'zustand';
import type { NotificationState, Notification, NotificationStatusInfo, CreateNotification } from '../types';
import apiService from '../services/api';

interface NotificationStore extends NotificationState {
  // Basic setters
  setNotifications: (notifications: Notification[]) => void;
  setStatus: (status: NotificationStatusInfo) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Local state management
  addNotificationLocal: (notification: Notification) => void;
  markAsReadLocal: (notificationId: number) => void;
  markAllAsReadLocal: () => void;

  // API actions
  loadNotifications: (unreadOnly?: boolean) => Promise<void>;
  loadNotificationStatus: () => Promise<void>;
  createNotification: (notification: CreateNotification) => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  triggerWelcomeNotification: () => Promise<void>;

  // Computed properties
  getUnreadCount: () => number;
  getUnreadNotifications: () => Notification[];
  getLatestNotification: () => Notification | null;

  // Error state
  error: string | null;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  // Initial state
  notifications: [],
  status: null,
  isLoading: false,
  error: null,

  // Basic setters
  setNotifications: (notifications: Notification[]) => set({ notifications }),
  setStatus: (status: NotificationStatusInfo) => set({ status }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error }),

  // Local state management
  addNotificationLocal: (notification: Notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),

  markAsReadLocal: (notificationId: number) =>
    set((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, readAt: new Date().toISOString() }
          : notification
      ),
    })),

  markAllAsReadLocal: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({
        ...notification,
        readAt: notification.readAt || new Date().toISOString(),
      })),
    })),

  // API actions
  loadNotifications: async (unreadOnly: boolean = false) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.getNotifications(unreadOnly);
      if (response.success && response.data) {
        set({ notifications: response.data });
      } else {
        set({ error: response.message || 'Failed to load notifications' });
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      set({ error: 'Failed to load notifications' });
    } finally {
      set({ isLoading: false });
    }
  },

  loadNotificationStatus: async () => {
    try {
      const response = await apiService.getNotificationStatus();
      if (response.success && response.data) {
        set({ status: response.data });
      } else {
        set({ error: response.message || 'Failed to load notification status' });
      }
    } catch (error) {
      console.error('Error loading notification status:', error);
      set({ error: 'Failed to load notification status' });
    }
  },

  createNotification: async (notification: CreateNotification) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.createNotification(notification);
      if (response.success && response.data) {
        get().addNotificationLocal(response.data);
        await get().loadNotificationStatus();
      } else {
        set({ error: response.message || 'Failed to create notification' });
      }
    } catch (error) {
      console.error('Error creating notification:', error);
      set({ error: 'Failed to create notification' });
    } finally {
      set({ isLoading: false });
    }
  },

  markAsRead: async (notificationId: number) => {
    try {
      const response = await apiService.markNotificationAsRead(notificationId);
      if (response.success) {
        get().markAsReadLocal(notificationId);
        await get().loadNotificationStatus();
      } else {
        set({ error: response.message || 'Failed to mark notification as read' });
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      set({ error: 'Failed to mark notification as read' });
    }
  },

  markAllAsRead: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.markAllNotificationsAsRead();
      if (response.success) {
        get().markAllAsReadLocal();
        await get().loadNotificationStatus();
      } else {
        set({ error: response.message || 'Failed to mark all notifications as read' });
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      set({ error: 'Failed to mark all notifications as read' });
    } finally {
      set({ isLoading: false });
    }
  },

  triggerWelcomeNotification: async () => {
    try {
      const response = await apiService.triggerWelcomeNotification();
      if (response.success) {
        // Refresh notifications and status after triggering
        await get().loadNotifications();
        await get().loadNotificationStatus();
      } else {
        set({ error: response.message || 'Failed to trigger welcome notification' });
      }
    } catch (error) {
      console.error('Error triggering welcome notification:', error);
      set({ error: 'Failed to trigger welcome notification' });
    }
  },

  // Computed properties
  getUnreadCount: () => {
    const state = get();
    return state.notifications.filter(n => !n.readAt).length;
  },

  getUnreadNotifications: () => {
    const state = get();
    return state.notifications.filter(n => !n.readAt);
  },

  getLatestNotification: () => {
    const state = get();
    if (state.notifications.length === 0) return null;
    return state.notifications.reduce((latest, current) =>
      new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest
    );
  },
}));
