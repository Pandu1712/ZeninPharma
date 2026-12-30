import { create } from 'zustand';
import api from '../services/api.js';

export const STAFF_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'PRODUCT_MANAGER',
  'INVENTORY_MANAGER',
  'ORDER_MANAGER',
  'CUSTOMER_SUPPORT',
];

export const useAuthStore = create((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,

  fetchMe: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/auth/me');
      set({ user: res.data?.data?.user || null, isLoading: false, isInitialized: true });
      return res.data?.data?.user || null;
    } catch {
      set({ user: null, isLoading: false, isInitialized: true });
      return null;
    }
  },

  register: async (payload) => {
    const res = await api.post('/auth/register', payload);
    const user = res.data?.data?.user || null;
    set({ user, isInitialized: true });
    return res.data;
  },

  login: async (payload) => {
    const res = await api.post('/auth/login', payload);
    const user = res.data?.data?.user || null;
    set({ user, isInitialized: true });
    return res.data;
  },

  adminLogin: async (payload) => {
    const res = await api.post('/admin/auth/login', payload);
    const user = res.data?.data?.user || null;
    set({ user, isInitialized: true });
    return res.data;
  },

  logout: async () => {
    const currentUser = get().user;
    try {
      const endpoint =
        currentUser && STAFF_ROLES.includes(currentUser.role)
          ? '/admin/auth/logout'
          : '/auth/logout';
      await api.post(endpoint);
    } finally {
      set({ user: null });
    }
  },

  setUser: (user) => set({ user }),
}));
