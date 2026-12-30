import { create } from 'zustand';

let nextToastId = 1;

export const useToastStore = create((set) => ({
  toasts: [],

  addToast: ({ type = 'info', title, message, duration = 4000 }) => {
    const id = nextToastId++;
    set((state) => ({
      toasts: [...state.toasts, { id, type, title, message }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
    return id;
  },

  success: (title, message) =>
    useToastStore.getState().addToast({ type: 'success', title, message }),

  error: (title, message) =>
    useToastStore.getState().addToast({ type: 'error', title, message }),

  info: (title, message) =>
    useToastStore.getState().addToast({ type: 'info', title, message }),

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
