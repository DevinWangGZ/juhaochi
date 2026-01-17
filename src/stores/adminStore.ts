/**
 * 管理员状态管理
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Admin } from '@/types';

interface AdminStore {
  admin: Admin | null;
  isAuthenticated: boolean;
  setAdmin: (admin: Admin) => void;
  clearAdmin: () => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      admin: null,
      isAuthenticated: false,

      setAdmin: (admin: Admin) => {
        set({ admin, isAuthenticated: true });
      },

      clearAdmin: () => {
        set({ admin: null, isAuthenticated: false });
      },
    }),
    {
      name: 'juhaochi_admin',
    }
  )
);
