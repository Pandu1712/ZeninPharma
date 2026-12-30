import { create } from 'zustand';

/**
 * In-memory guest cart used only prior to login, then merged into MySQL via /api/v1/cart/merge.
 */
export const useGuestCartStore = create((set) => ({
  items: [],

  addItem: ({ productId, variantId = null, quantity = 1, name, price }) =>
    set((state) => {
      const idx = state.items.findIndex(
        (i) => i.productId === productId && (i.variantId || null) === (variantId || null)
      );
      if (idx >= 0) {
        const next = [...state.items];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return { items: next };
      }
      return {
        items: [...state.items, { productId, variantId, quantity, name, price }],
      };
    }),

  removeItem: (productId, variantId = null) =>
    set((state) => ({
      items: state.items.filter(
        (i) => !(i.productId === productId && (i.variantId || null) === (variantId || null))
      ),
    })),

  clear: () => set({ items: [] }),
}));
