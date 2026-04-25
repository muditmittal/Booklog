export type BookStatus = 'read' | 'reading' | 'want-to-read';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  dateAdded: string;
  dateRead?: string;
  rating: number;
  review?: string;
  status: BookStatus;
  genres: string[];
  pageCount?: number;
  description?: string;
  publishedYear?: string;
  googleBooksId?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  gradientFrom: string;
  gradientTo: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  requirement: number;
  current: number;
  category: 'reading' | 'reviewing' | 'exploring' | 'special';
}

export interface GoogleBook {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    categories?: string[];
    pageCount?: number;
    publishedDate?: string;
    averageRating?: number;
    ratingsCount?: number;
  };
}

export interface ReadingStats {
  totalBooks: number;
  booksRead: number;
  booksReading: number;
  booksWantToRead: number;
  totalReviews: number;
  avgRating: number;
  topGenres: Array<{ genre: string; count: number }>;
  fiveStarCount: number;
}
