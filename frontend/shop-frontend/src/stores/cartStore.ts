import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartState, CartItem, CartSummary, AddToCart, UpdateCartItem } from '../types';
import apiService from '../services/api';

interface CartStore extends CartState {
  // Basic setters
  setItems: (items: CartItem[]) => void;
  setSummary: (summary: CartSummary) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Local state management
  addItemLocal: (item: CartItem) => void;
  updateItemLocal: (productId: number, quantity: number) => void;
  removeItemLocal: (productId: number) => void;
  clearCartLocal: () => void;

  // API actions
  loadCart: () => Promise<void>;
  addItem: (productId: number, quantity: number) => Promise<void>;
  updateItem: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshSummary: () => Promise<void>;

  // Computed properties
  getTotalItems: () => number;
  getTotalAmount: () => number;
  getItemCount: (productId: number) => number;
  isItemInCart: (productId: number) => boolean;

  // Error state
  error: string | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      summary: null,
      isLoading: false,
      error: null,

      // Basic setters
      setItems: (items: CartItem[]) => set({ items }),
      setSummary: (summary: CartSummary) => set({ summary }),
      setLoading: (isLoading: boolean) => set({ isLoading }),
      setError: (error: string | null) => set({ error }),

      // Local state management (for optimistic updates)
      addItemLocal: (item: CartItem) =>
        set((state) => {
          const existingItem = state.items.find(i => i.productId === item.productId);
          if (existingItem) {
            return {
              items: state.items.map(i =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),

      updateItemLocal: (productId: number, quantity: number) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          ),
        })),

      removeItemLocal: (productId: number) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      clearCartLocal: () =>
        set({
          items: [],
          summary: null,
        }),

      // API actions
      loadCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiService.getCart();
          if (response.success && response.data) {
            set({ items: response.data });
            await get().refreshSummary();
          } else {
            set({ error: response.message || 'Failed to load cart' });
          }
        } catch (error) {
          console.error('Error loading cart:', error);
          set({ error: 'Failed to load cart' });
        } finally {
          set({ isLoading: false });
        }
      },

      addItem: async (productId: number, quantity: number) => {
        set({ isLoading: true, error: null });
        try {
          const addToCartData: AddToCart = { productId, quantity };
          const response = await apiService.addToCart(addToCartData);

          if (response.success && response.data) {
            get().addItemLocal(response.data);
            await get().refreshSummary();
          } else {
            set({ error: response.message || 'Failed to add item to cart' });
          }
        } catch (error) {
          console.error('Error adding item to cart:', error);
          set({ error: 'Failed to add item to cart' });
        } finally {
          set({ isLoading: false });
        }
      },

      updateItem: async (productId: number, quantity: number) => {
        set({ isLoading: true, error: null });
        try {
          const updateData: UpdateCartItem = { quantity };
          const response = await apiService.updateCartItem(productId, updateData);

          if (response.success && response.data) {
            get().updateItemLocal(productId, quantity);
            await get().refreshSummary();
          } else {
            set({ error: response.message || 'Failed to update item' });
          }
        } catch (error) {
          console.error('Error updating cart item:', error);
          set({ error: 'Failed to update item' });
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (productId: number) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiService.removeFromCart(productId);

          if (response.success) {
            get().removeItemLocal(productId);
            await get().refreshSummary();
          } else {
            set({ error: response.message || 'Failed to remove item' });
          }
        } catch (error) {
          console.error('Error removing cart item:', error);
          set({ error: 'Failed to remove item' });
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiService.clearCart();

          if (response.success) {
            get().clearCartLocal();
          } else {
            set({ error: response.message || 'Failed to clear cart' });
          }
        } catch (error) {
          console.error('Error clearing cart:', error);
          set({ error: 'Failed to clear cart' });
        } finally {
          set({ isLoading: false });
        }
      },

      refreshSummary: async () => {
        try {
          const response = await apiService.getCartSummary();
          if (response.success && response.data) {
            set({ summary: response.data });
          }
        } catch (error) {
          console.error('Error refreshing cart summary:', error);
        }
      },

      // Computed properties
      getTotalItems: () => {
        const state = get();
        return state.items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalAmount: () => {
        const state = get();
        return state.items.reduce((total, item) => {
          return total + (item.productPrice * item.quantity);
        }, 0);
      },

      getItemCount: (productId: number) => {
        const state = get();
        const item = state.items.find(item => item.productId === productId);
        return item ? item.quantity : 0;
      },

      isItemInCart: (productId: number) => {
        const state = get();
        return state.items.some(item => item.productId === productId);
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        // Only persist items for offline capability
        items: state.items,
      }),
    }
  )
);
