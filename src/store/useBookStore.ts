import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book, BookStatus, ReadingStats } from '../types';

interface BookStore {
  books: Book[];
  addBook: (book: Book) => void;
  removeBook: (id: string) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  getByStatus: (status: BookStatus) => Book[];
  getStats: () => ReadingStats;
}

export const useBookStore = create<BookStore>()(
  persist(
    (set, get) => ({
      books: [],

      addBook: book => set(s => ({ books: [book, ...s.books] })),

      removeBook: id => set(s => ({ books: s.books.filter(b => b.id !== id) })),

      updateBook: (id, updates) =>
        set(s => ({ books: s.books.map(b => (b.id === id ? { ...b, ...updates } : b)) })),

      getByStatus: status => get().books.filter(b => b.status === status),

      getStats: () => {
        const { books } = get();
        const read = books.filter(b => b.status === 'read');
        const avgRating =
          read.length > 0 ? read.reduce((s, b) => s + b.rating, 0) / read.length : 0;

        const genreCounts: Record<string, number> = {};
        books.forEach(b => (b.genres ?? []).forEach(g => { genreCounts[g] = (genreCounts[g] ?? 0) + 1; }));
        const topGenres = Object.entries(genreCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 6)
          .map(([genre, count]) => ({ genre, count }));

        return {
          totalBooks: books.length,
          booksRead: read.length,
          booksReading: books.filter(b => b.status === 'reading').length,
          booksWantToRead: books.filter(b => b.status === 'want-to-read').length,
          totalReviews: books.filter(b => (b.review ?? '').trim().length > 0).length,
          avgRating: Math.round(avgRating * 10) / 10,
          topGenres,
          fiveStarCount: books.filter(b => b.rating === 5).length,
        };
      },
    }),
    { name: 'booklog-books' },
  ),
);
