import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useGuestCartStore } from '../store/useGuestCartStore.js';
import { useToastStore } from '../store/useToastStore.js';

const EMPTY_CART = {
  items: [],
  summary: {
    mrpTotal: 0,
    subtotal: 0,
    productDiscount: 0,
    couponDiscount: 0,
    appliedCoupon: null,
    taxableAmount: 0,
    gstPercent: 12,
    taxAmount: 0,
    deliveryCharge: 0,
    grandTotal: 0,
  },
  stockIssues: [],
  isValidForCheckout: false,
};

export function useCart() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ['cart'],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get('/cart');
      return res.data?.data || EMPTY_CART;
    },
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const addGuestItem = useGuestCartStore((s) => s.addItem);
  const toast = useToastStore();

  return useMutation({
    mutationFn: async ({ productId, variantId = null, quantity = 1, name, price }) => {
      if (!user) {
        addGuestItem({ productId, variantId, quantity, name, price });
        return { guest: true };
      }
      const res = await api.post('/cart/items', { productId, variantId, quantity });
      return res.data?.data;
    },
    onSuccess: (data) => {
      if (data?.guest) {
        toast.info('Saved to guest bag', 'Sign in to sync and complete checkout.');
      } else {
        queryClient.setQueryData(['cart'], data);
        toast.success('Added to cart', 'Item saved to your cart.');
      }
    },
    onError: (err) => {
      toast.error('Could not add item', err.response?.data?.message || 'Please try again.');
    },
  });
}

export function useWishlist() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ['wishlist'],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get('/wishlist');
      return res.data?.data?.items || [];
    },
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore();

  return useMutation({
    mutationFn: async ({ productId, isWishlisted }) => {
      if (!user) throw new Error('AUTH_REQUIRED');
      const res = isWishlisted
        ? await api.delete(`/wishlist/${productId}`)
        : await api.post(`/wishlist/${productId}`);
      return res.data?.data?.items || [];
    },
    onSuccess: (items) => {
      queryClient.setQueryData(['wishlist'], items);
    },
    onError: (err) => {
      if (err.message === 'AUTH_REQUIRED') {
        toast.info('Sign in required', 'Please sign in to save items to your wishlist.');
      } else {
        toast.error('Wishlist update failed', err.response?.data?.message || 'Please try again.');
      }
    },
  });
}

export function useMoveWishlistToCart() {
  const queryClient = useQueryClient();
  const toast = useToastStore();

  return useMutation({
    mutationFn: async ({ productId, variantId = null }) => {
      const res = await api.post(`/wishlist/${productId}/move-to-cart`, { variantId });
      return res.data?.data;
    },
    onSuccess: (data) => {
      if (data?.cart) queryClient.setQueryData(['cart'], data.cart);
      if (data?.wishlist) queryClient.setQueryData(['wishlist'], data.wishlist);
      toast.success('Moved to cart', 'Item moved from wishlist to your cart.');
    },
    onError: (err) => {
      toast.error('Could not move item', err.response?.data?.message || 'Item may require verification.');
    },
  });
}
