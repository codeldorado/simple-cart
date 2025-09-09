// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

// User Types
export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

// Product Types
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProduct {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  stockQuantity: number;
}

export interface UpdateProduct {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  imageUrl?: string;
  stockQuantity?: number;
}

// Pagination Types
export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Cart Types
export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productPrice: number;
  productImageUrl?: string;
  quantity: number;
  totalPrice: number;
  createdAt: string;
}

export interface AddToCart {
  productId: number;
  quantity: number;
}

export interface UpdateCartItem {
  quantity: number;
}

export interface CartSummary {
  totalItems: number;
  totalAmount: number;
  items: CartItem[];
}

// Notification Types
export const NotificationType = {
  General: 0,
  LoginWelcome: 1,
  OrderUpdate: 2,
  ProductAlert: 3
} as const;

export type NotificationType = typeof NotificationType[keyof typeof NotificationType];

export const NotificationStatusEnum = {
  Pending: 0,
  Sent: 1,
  Failed: 2,
  Read: 3
} as const;

export type NotificationStatusEnum = typeof NotificationStatusEnum[keyof typeof NotificationStatusEnum];

export interface Notification {
  id: number;
  userId: number;
  message: string;
  type: NotificationType;
  status: NotificationStatusEnum;
  createdAt: string;
  sentAt?: string;
  readAt?: string;
}

export interface CreateNotification {
  message: string;
  type: NotificationType;
}

export interface NotificationStatusInfo {
  totalNotifications: number;
  unreadNotifications: number;
  pendingNotifications: number;
  latestNotification?: Notification;
}

// UI State Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface CartState {
  items: CartItem[];
  summary: CartSummary | null;
  isLoading: boolean;
}

export interface NotificationState {
  notifications: Notification[];
  status: NotificationStatusInfo | null;
  isLoading: boolean;
}
