import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, PaginationQuery } from '../types';
import apiService from '../services/api';

interface ProductState {
  // Product data
  products: Product[];
  categories: string[];
  
  // Pagination state
  currentPage: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
  
  // Filter and search state
  searchTerm: string;
  selectedCategory: string;
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  
  // Loading states
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  
  // Actions
  setProducts: (products: Product[]) => void;
  addProducts: (products: Product[]) => void;
  setCategories: (categories: string[]) => void;
  setLoading: (loading: boolean) => void;
  setLoadingMore: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Filter actions
  setSearchTerm: (term: string) => void;
  setSelectedCategory: (category: string) => void;
  setSortBy: (sortBy: string) => void;
  setSortDirection: (direction: 'asc' | 'desc') => void;
  
  // Pagination actions
  setCurrentPage: (page: number) => void;
  setPaginationData: (data: { totalCount: number; hasNextPage: boolean }) => void;
  
  // API actions
  loadProducts: (reset?: boolean) => Promise<void>;
  loadMoreProducts: () => Promise<void>;
  loadCategories: () => Promise<void>;
  searchProducts: (term: string) => Promise<void>;
  filterByCategory: (category: string) => Promise<void>;
  sortProducts: (sortBy: string, direction: 'asc' | 'desc') => Promise<void>;
  
  // Reset actions
  resetFilters: () => void;
  clearProducts: () => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (set, get) => ({
      // Initial state
      products: [],
      categories: [],
      currentPage: 1,
      pageSize: 12, // Good for grid layout
      totalCount: 0,
      hasNextPage: false,
      searchTerm: '',
      selectedCategory: '',
      sortBy: 'name',
      sortDirection: 'asc',
      isLoading: false,
      isLoadingMore: false,
      error: null,
      
      // Basic setters
      setProducts: (products) => set({ products }),
      addProducts: (newProducts) => set((state) => ({ 
        products: [...state.products, ...newProducts] 
      })),
      setCategories: (categories) => set({ categories }),
      setLoading: (isLoading) => set({ isLoading }),
      setLoadingMore: (isLoadingMore) => set({ isLoadingMore }),
      setError: (error) => set({ error }),
      
      // Filter setters
      setSearchTerm: (searchTerm) => set({ searchTerm }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setSortBy: (sortBy) => set({ sortBy }),
      setSortDirection: (sortDirection) => set({ sortDirection }),
      
      // Pagination setters
      setCurrentPage: (currentPage) => set({ currentPage }),
      setPaginationData: ({ totalCount, hasNextPage }) => set({ totalCount, hasNextPage }),
      
      // API actions
      loadProducts: async (reset = false) => {
        const state = get();
        
        if (reset) {
          set({ currentPage: 1, products: [], error: null });
        }
        
        set({ isLoading: true, error: null });
        
        try {
          const query: PaginationQuery = {
            page: reset ? 1 : state.currentPage,
            pageSize: state.pageSize,
            search: state.searchTerm || undefined,
            category: state.selectedCategory || undefined,
            sortBy: state.sortBy,
            sortDirection: state.sortDirection,
          };
          
          const response = await apiService.getProducts(query);
          
          if (response.success && response.data) {
            const { items, totalCount, hasNextPage } = response.data;
            
            if (reset) {
              set({ 
                products: items,
                totalCount,
                hasNextPage,
                currentPage: 1,
              });
            } else {
              set((state) => ({
                products: [...state.products, ...items],
                totalCount,
                hasNextPage,
              }));
            }
          } else {
            set({ error: response.message || 'Failed to load products' });
          }
        } catch (error) {
          console.error('Error loading products:', error);
          set({ error: 'Failed to load products' });
        } finally {
          set({ isLoading: false });
        }
      },
      
      loadMoreProducts: async () => {
        const state = get();
        
        if (!state.hasNextPage || state.isLoadingMore) return;
        
        set({ isLoadingMore: true, currentPage: state.currentPage + 1 });
        
        try {
          const query: PaginationQuery = {
            page: state.currentPage + 1,
            pageSize: state.pageSize,
            search: state.searchTerm || undefined,
            category: state.selectedCategory || undefined,
            sortBy: state.sortBy,
            sortDirection: state.sortDirection,
          };
          
          const response = await apiService.getProducts(query);
          
          if (response.success && response.data) {
            const { items, hasNextPage } = response.data;
            
            set((state) => ({
              products: [...state.products, ...items],
              hasNextPage,
              currentPage: state.currentPage + 1,
            }));
          }
        } catch (error) {
          console.error('Error loading more products:', error);
          set({ error: 'Failed to load more products' });
        } finally {
          set({ isLoadingMore: false });
        }
      },
      
      loadCategories: async () => {
        try {
          const response = await apiService.getCategories();
          if (response.success && response.data) {
            set({ categories: response.data });
          }
        } catch (error) {
          console.error('Error loading categories:', error);
        }
      },
      
      searchProducts: async (term: string) => {
        set({ searchTerm: term });
        await get().loadProducts(true);
      },
      
      filterByCategory: async (category: string) => {
        set({ selectedCategory: category });
        await get().loadProducts(true);
      },
      
      sortProducts: async (sortBy: string, direction: 'asc' | 'desc') => {
        set({ sortBy, sortDirection: direction });
        await get().loadProducts(true);
      },
      
      // Reset actions
      resetFilters: () => {
        set({
          searchTerm: '',
          selectedCategory: '',
          sortBy: 'name',
          sortDirection: 'asc',
        });
        get().loadProducts(true);
      },
      
      clearProducts: () => set({ 
        products: [], 
        currentPage: 1, 
        totalCount: 0, 
        hasNextPage: false 
      }),
    }),
    {
      name: 'product-storage',
      partialize: (state) => ({
        // Only persist filter preferences, not the actual products
        searchTerm: state.searchTerm,
        selectedCategory: state.selectedCategory,
        sortBy: state.sortBy,
        sortDirection: state.sortDirection,
        pageSize: state.pageSize,
      }),
    }
  )
);
