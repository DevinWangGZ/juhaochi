/**
 * 选择记录状态管理
 */

import { create } from 'zustand';
import { Dish } from '@/types';

interface SelectionItem {
  dish: Dish;
  quantity: number;
  note?: string;
}

interface SelectionStore {
  selections: Map<string, SelectionItem>;
  addSelection: (dish: Dish, quantity?: number, note?: string) => void;
  removeSelection: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  updateNote: (dishId: string, note: string) => void;
  clearSelections: () => void;
  getSelectionCount: () => number;
  isSelected: (dishId: string) => boolean;
  getSelection: (dishId: string) => SelectionItem | undefined;
}

export const useSelectionStore = create<SelectionStore>()((set, get) => ({
  selections: new Map(),

  addSelection: (dish: Dish, quantity = 1, note) => {
    set((state) => {
      const newSelections = new Map(state.selections);
      newSelections.set(dish.id, { dish, quantity, note });
      return { selections: newSelections };
    });
  },

  removeSelection: (dishId: string) => {
    set((state) => {
      const newSelections = new Map(state.selections);
      newSelections.delete(dishId);
      return { selections: newSelections };
    });
  },

  updateQuantity: (dishId: string, quantity: number) => {
    set((state) => {
      const newSelections = new Map(state.selections);
      const item = newSelections.get(dishId);
      if (item) {
        newSelections.set(dishId, { ...item, quantity });
      }
      return { selections: newSelections };
    });
  },

  updateNote: (dishId: string, note: string) => {
    set((state) => {
      const newSelections = new Map(state.selections);
      const item = newSelections.get(dishId);
      if (item) {
        newSelections.set(dishId, { ...item, note });
      }
      return { selections: newSelections };
    });
  },

  clearSelections: () => {
    set({ selections: new Map() });
  },

  getSelectionCount: () => {
    return get().selections.size;
  },

  isSelected: (dishId: string) => {
    return get().selections.has(dishId);
  },

  getSelection: (dishId: string) => {
    return get().selections.get(dishId);
  },
}));
