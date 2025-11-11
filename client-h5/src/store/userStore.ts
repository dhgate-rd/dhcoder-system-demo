import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Enterprise, Worker, UserType } from '@/types/user';

interface UserState {
  user: Enterprise | Worker | null;
  token: string | null;
  userType: UserType | null;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: Enterprise | Worker, userType: UserType) => void;
  setToken: (token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<Enterprise | Worker>) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      userType: null,
      isAuthenticated: false,

      setUser: (user, userType) => {
        set({ user, userType, isAuthenticated: true });
      },

      setToken: (token) => {
        set({ token });
        // 同时存储到localStorage（用于axios拦截器）
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', token);
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          userType: null,
          isAuthenticated: false,
        });
        // 清除localStorage中的token
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
      },

      updateUser: (updatedFields) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updatedFields } });
        }
      },
    }),
    {
      name: 'user-storage',
      // 只持久化部分字段
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        userType: state.userType,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
