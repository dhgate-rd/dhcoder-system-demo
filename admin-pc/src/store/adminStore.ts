/**
 * 管理员状态管理
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Admin } from '@/types';

interface AdminState {
  admin: Admin | null;
  token: string | null;
  setAdmin: (admin: Admin) => void;
  setToken: (token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      admin: null,
      token: null,
      
      setAdmin: (admin) => set({ admin }),
      
      setToken: (token) => {
        set({ token });
        if (typeof window !== 'undefined') {
          localStorage.setItem('admin_token', token);
        }
      },
      
      logout: () => {
        set({ admin: null, token: null });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('admin_token');
        }
      },
      
      isAuthenticated: () => {
        const { admin, token } = get();
        return !!(admin && token);
      },
    }),
    {
      name: 'admin-storage',
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
      }),
    }
  )
);
