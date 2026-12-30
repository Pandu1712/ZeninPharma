import { describe, it, expect } from 'vitest';
import api from '../src/services/api.js';
import { useToastStore } from '../src/store/useToastStore.js';
import { useAuthStore, STAFF_ROLES } from '../src/store/useAuthStore.js';

describe('Frontend foundation configuration & stores', () => {
  it('configures Axios with /api/v1 baseURL and credentials', () => {
    expect(api.defaults.baseURL).toBe('/api/v1');
    expect(api.defaults.withCredentials).toBe(true);
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('manages toast notifications in Zustand store', () => {
    const id = useToastStore.getState().addToast({
      type: 'success',
      title: 'Saved',
      message: 'Test notification',
      duration: 0,
    });
    expect(useToastStore.getState().toasts.length).toBe(1);
    useToastStore.getState().dismissToast(id);
    expect(useToastStore.getState().toasts.length).toBe(0);
  });

  it('initializes auth store cleanly and defines staff roles', () => {
    expect(useAuthStore.getState().user).toBeNull();
    expect(STAFF_ROLES).toContain('SUPER_ADMIN');
    expect(STAFF_ROLES).not.toContain('CUSTOMER');
  });
});
