import { create } from 'zustand';
import type { NotificationState, Notification, NotificationStatusInfo } from '../types';

interface NotificationStore extends NotificationState {
  setNotifications: (notifications: Notification[]) => void;
  setStatus: (status: NotificationStatusInfo) => void;
  setLoading: (loading: boolean) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (notificationId: number) => void;
  markAllAsRead: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  status: null,
  isLoading: false,

  setNotifications: (notifications: Notification[]) =>
    set({ notifications }),

  setStatus: (status: NotificationStatusInfo) =>
    set({ status }),

  setLoading: (isLoading: boolean) =>
    set({ isLoading }),

  addNotification: (notification: Notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),

  markAsRead: (notificationId: number) =>
    set((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, readAt: new Date().toISOString() }
          : notification
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({
        ...notification,
        readAt: notification.readAt || new Date().toISOString(),
      })),
    })),
}));
