import type { Badge, Book } from '../types';

type BadgeDef = Omit<Badge, 'unlocked' | 'unlockedAt' | 'progress' | 'current'>;

const DEFS: BadgeDef[] = [
  { id: 'first-page', name: 'First Page', description: 'Log your very first book', emoji: '📖', gradientFrom: '#8B5CF6', gradientTo: '#A855F7', requirement: 1, category: 'reading' },
  { id: 'bookworm', name: 'Bookworm', description: 'Log 5 books', emoji: '🐛', gradientFrom: '#10B981', gradientTo: '#34D399', requirement: 5, category: 'reading' },
  { id: 'page-turner', name: 'Page Turner', description: 'Log 10 books', emoji: '📚', gradientFrom: '#3B82F6', gradientTo: '#60A5FA', requirement: 10, category: 'reading' },
  { id: 'novel-nerd', name: 'Novel Nerd', description: 'Log 25 books', emoji: '🤓', gradientFrom: '#F97316', gradientTo: '#FB923C', requirement: 25, category: 'reading' },
  { id: 'bibliophile', name: 'Bibliophile', description: 'Log 50 books', emoji: '🏛️', gradientFrom: '#D97706', gradientTo: '#F59E0B', requirement: 50, category: 'reading' },
  { id: 'legend', name: 'Legend', description: 'Log 100 books', emoji: '👑', gradientFrom: '#CA8A04', gradientTo: '#EAB308', requirement: 100, category: 'reading' },
  { id: 'honest-opinion', name: 'Honest Opinion', description: 'Write your first review', emoji: '💬', gradientFrom: '#EC4899', gradientTo: '#F472B6', requirement: 1, category: 'reviewing' },
  { id: 'book-critic', name: 'Book Critic', description: 'Write 5 reviews', emoji: '✍️', gradientFrom: '#BE185D', gradientTo: '#EC4899', requirement: 5, category: 'reviewing' },
  { id: 'master-critic', name: 'Master Critic', description: 'Write 10 reviews', emoji: '🎭', gradientFrom: '#9D174D', gradientTo: '#BE185D', requirement: 10, category: 'reviewing' },
  { id: 'genre-curious', name: 'Genre Curious', description: 'Read 3 different genres', emoji: '🎨', gradientFrom: '#0891B2', gradientTo: '#22D3EE', requirement: 3, category: 'exploring' },
  { id: 'genre-explorer', name: 'Genre Explorer', description: 'Read 5 different genres', emoji: '🗺️', gradientFrom: '#0E7490', gradientTo: '#0891B2', requirement: 5, category: 'exploring' },
  { id: 'generalist', name: 'Generalist', description: 'Read 8 different genres', emoji: '🌈', gradientFrom: '#6D28D9', gradientTo: '#0891B2', requirement: 8, category: 'exploring' },
  { id: 'gold-standard', name: 'Gold Standard', description: 'Give five ⭐⭐⭐⭐⭐ ratings', emoji: '⭐', gradientFrom: '#B45309', gradientTo: '#D97706', requirement: 5, category: 'special' },
  { id: 'speed-reader', name: 'Speed Reader', description: 'Log 3 books in one week', emoji: '⚡', gradientFrom: '#7C3AED', gradientTo: '#0EA5E9', requirement: 3, category: 'special' },
  { id: 'night-owl', name: 'Night Owl', description: 'Log a book after 10 pm', emoji: '🦉', gradientFrom: '#1E1B4B', gradientTo: '#4C1D95', requirement: 1, category: 'special' },
];

export { DEFS as BADGE_DEFINITIONS };

function uniqueGenres(books: Book[]): string[] {
  const all = books.flatMap(b => b.genres ?? []).map(g => g.toLowerCase().trim());
  return [...new Set(all)];
}

function booksInLastNDays(books: Book[], days: number): Book[] {
  const cutoff = Date.now() - days * 86_400_000;
  return books.filter(b => new Date(b.dateAdded).getTime() >= cutoff);
}

export function computeBadges(books: Book[]): Badge[] {
  const reviewed = books.filter(b => (b.review ?? '').trim().length > 0);
  const genres = uniqueGenres(books);
  const fiveStars = books.filter(b => b.rating === 5);
  const lastWeek = booksInLastNDays(books, 7);
  const nightBook = books.find(b => new Date(b.dateAdded).getHours() >= 22);

  return DEFS.map(def => {
    let current = 0;
    let unlockedAt: string | undefined;

    switch (def.id) {
      case 'first-page': case 'bookworm': case 'page-turner':
      case 'novel-nerd': case 'bibliophile': case 'legend':
        current = books.length;
        if (current >= def.requirement) {
          const sorted = [...books].sort(
            (a, b) => new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime(),
          );
          unlockedAt = sorted[def.requirement - 1]?.dateAdded;
        }
        break;
      case 'honest-opinion': case 'book-critic': case 'master-critic':
        current = reviewed.length;
        if (current >= def.requirement) {
          const sorted = [...reviewed].sort(
            (a, b) => new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime(),
          );
          unlockedAt = sorted[def.requirement - 1]?.dateAdded;
        }
        break;
      case 'genre-curious': case 'genre-explorer': case 'generalist':
        current = genres.length;
        break;
      case 'gold-standard':
        current = fiveStars.length;
        break;
      case 'speed-reader':
        current = lastWeek.length;
        break;
      case 'night-owl':
        current = nightBook ? 1 : 0;
        unlockedAt = nightBook?.dateAdded;
        break;
    }

    const unlocked = current >= def.requirement;
    const progress = Math.min(100, Math.round((current / def.requirement) * 100));
    return { ...def, unlocked, unlockedAt, progress, current };
  });
}
