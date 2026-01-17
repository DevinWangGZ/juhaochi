/**
 * 用户状态管理
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants';

interface UserStore {
  userId: string | null;
  userName: string | null;
  setUser: (userId: string, userName: string) => void;
  clearUser: () => void;
  isLoggedIn: () => boolean;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      userId: null,
      userName: null,
      setUser: (userId: string, userName: string) => {
        set({ userId, userName });
      },
      clearUser: () => {
        set({ userId: null, userName: null });
      },
      isLoggedIn: () => {
        const { userId } = get();
        return userId !== null && userId !== '';
      },
    }),
    {
      name: STORAGE_KEYS.USER_ID,
    }
  )
);
