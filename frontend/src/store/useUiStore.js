import { create } from 'zustand';

export const useUiStore = create((set) => ({
  selectedCity: 'Hyderabad',
  mobileMenuOpen: false,
  setSelectedCity: (city) => set({ selectedCity: city }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
}));
