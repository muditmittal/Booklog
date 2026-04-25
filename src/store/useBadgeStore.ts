import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Badge, Book } from '../types';
import { computeBadges } from '../lib/badges';

interface BadgeStore {
  badges: Badge[];
  syncBadges: (books: Book[]) => Badge[];
}

export const useBadgeStore = create<BadgeStore>()(
  persist(
    (set, get) => ({
      badges: [],

      syncBadges: books => {
        const next = computeBadges(books);
        const prev = get().badges;
        const newlyUnlocked = next.filter(
          nb => nb.unlocked && !prev.find(pb => pb.id === nb.id)?.unlocked,
        );
        set({ badges: next });
        return newlyUnlocked;
      },
    }),
    { name: 'booklog-badges' },
  ),
);
