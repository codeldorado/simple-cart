import { create } from 'zustand';
import type { CartState, CartItem, CartSummary } from '../types';

interface CartStore extends CartState {
  setItems: (items: CartItem[]) => void;
  setSummary: (summary: CartSummary) => void;
  setLoading: (loading: boolean) => void;
  addItem: (item: CartItem) => void;
  updateItem: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  summary: null,
  isLoading: false,

  setItems: (items: CartItem[]) =>
    set({ items }),

  setSummary: (summary: CartSummary) =>
    set({ summary }),

  setLoading: (isLoading: boolean) =>
    set({ isLoading }),

  addItem: (item: CartItem) =>
    set((state) => ({
      items: [...state.items, item],
    })),

  updateItem: (productId: number, quantity: number) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      ),
    })),

  removeItem: (productId: number) =>
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId),
    })),

  clearCart: () =>
    set({
      items: [],
      summary: null,
    }),
}));
