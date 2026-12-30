import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data?.data?.categories || [];
    },
  });
}

export function useProducts(filters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== '' && val !== false && val !== null) {
          params.set(key, String(val));
        }
      });
      const res = await api.get(`/products?${params.toString()}`);
      return (
        res.data?.data || {
          items: [],
          pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
        }
      );
    },
  });
}

export function useProductDetail(slug) {
  return useQuery({
    queryKey: ['product', slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const res = await api.get(`/products/${slug}`);
      return res.data?.data?.product || null;
    },
  });
}
