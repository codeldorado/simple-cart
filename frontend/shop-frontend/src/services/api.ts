import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { 
  ApiResponse, 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  User,
  Product,
  PagedResult,
  PaginationQuery,
  CartItem,
  CartSummary,
  AddToCart,
  UpdateCartItem,
  Notification,
  NotificationStatusInfo,
  CreateNotification
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: 'http://localhost:5091/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth-storage');
        if (token) {
          try {
            const authData = JSON.parse(token);
            if (authData.state?.token) {
              config.headers.Authorization = `Bearer ${authData.state.token}`;
            }
          } catch (error) {
            console.error('Error parsing auth token:', error);
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Clear auth state on 401
          localStorage.removeItem('auth-storage');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response: AxiosResponse<ApiResponse<LoginResponse>> = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    const response: AxiosResponse<ApiResponse<User>> = await this.api.post('/auth/register', userData);
    return response.data;
  }

  async getProfile(): Promise<ApiResponse<User>> {
    const response: AxiosResponse<ApiResponse<User>> = await this.api.get('/auth/profile');
    return response.data;
  }

  async validateToken(token: string): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.post('/auth/validate', token);
    return response.data;
  }

  // Product endpoints
  async getProducts(query: PaginationQuery): Promise<ApiResponse<PagedResult<Product>>> {
    const params = new URLSearchParams();
    if (query.page) params.append('page', query.page.toString());
    if (query.pageSize) params.append('pageSize', query.pageSize.toString());
    if (query.search) params.append('search', query.search);
    if (query.category) params.append('category', query.category);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortDirection) params.append('sortDirection', query.sortDirection);

    const response: AxiosResponse<ApiResponse<PagedResult<Product>>> = await this.api.get(`/products?${params}`);
    return response.data;
  }

  async getProduct(id: number): Promise<ApiResponse<Product>> {
    const response: AxiosResponse<ApiResponse<Product>> = await this.api.get(`/products/${id}`);
    return response.data;
  }

  async getCategories(): Promise<ApiResponse<string[]>> {
    const response: AxiosResponse<ApiResponse<string[]>> = await this.api.get('/products/categories');
    return response.data;
  }

  // Cart endpoints
  async getCart(): Promise<ApiResponse<CartItem[]>> {
    const response: AxiosResponse<ApiResponse<CartItem[]>> = await this.api.get('/cart');
    return response.data;
  }

  async addToCart(item: AddToCart): Promise<ApiResponse<CartItem>> {
    const response: AxiosResponse<ApiResponse<CartItem>> = await this.api.post('/cart/items', item);
    return response.data;
  }

  async updateCartItem(productId: number, update: UpdateCartItem): Promise<ApiResponse<CartItem>> {
    const response: AxiosResponse<ApiResponse<CartItem>> = await this.api.put(`/cart/items/${productId}`, update);
    return response.data;
  }

  async removeFromCart(productId: number): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.delete(`/cart/items/${productId}`);
    return response.data;
  }

  async clearCart(): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.delete('/cart');
    return response.data;
  }

  async getCartSummary(): Promise<ApiResponse<CartSummary>> {
    const response: AxiosResponse<ApiResponse<CartSummary>> = await this.api.get('/cart/summary');
    return response.data;
  }

  // Notification endpoints
  async getNotifications(unreadOnly: boolean = false): Promise<ApiResponse<Notification[]>> {
    const response: AxiosResponse<ApiResponse<Notification[]>> = await this.api.get(`/notifications?unreadOnly=${unreadOnly}`);
    return response.data;
  }

  async getNotification(id: number): Promise<ApiResponse<Notification>> {
    const response: AxiosResponse<ApiResponse<Notification>> = await this.api.get(`/notifications/${id}`);
    return response.data;
  }

  async createNotification(notification: CreateNotification): Promise<ApiResponse<Notification>> {
    const response: AxiosResponse<ApiResponse<Notification>> = await this.api.post('/notifications', notification);
    return response.data;
  }

  async markNotificationAsRead(id: number): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.put(`/notifications/${id}/read`);
    return response.data;
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.put('/notifications/read-all');
    return response.data;
  }

  async getNotificationStatus(): Promise<ApiResponse<NotificationStatusInfo>> {
    const response: AxiosResponse<ApiResponse<NotificationStatusInfo>> = await this.api.get('/notifications/status');
    return response.data;
  }

  async triggerWelcomeNotification(): Promise<ApiResponse<boolean>> {
    const response: AxiosResponse<ApiResponse<boolean>> = await this.api.post('/notifications/welcome');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
