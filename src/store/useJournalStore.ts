
import { storage } from '../services/storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { JournalEntry } from '../types/entry';

interface JournalState {
  entries: JournalEntry[];
  addEntry: (entry: JournalEntry) => void;
  deleteEntry: (id: string) => void;
  getEntryById: (id: string) => JournalEntry | undefined;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entries: [],
      addEntry: (entry) => set((state) => ({ entries: [entry, ...state.entries] })),
      deleteEntry: (id) => set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
      getEntryById: (id) => get().entries.find((entry) => entry.id === id),
    }),
    {
      name: 'aoj-entries',
      storage: createJSONStorage(() => ({ getItem: storage.getItem, setItem: storage.setItem, removeItem: storage.removeItem })),
    }
  )
);
