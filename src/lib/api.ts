import type { GoogleBook } from '../types';

const BASE = 'https://www.googleapis.com/books/v1/volumes';

function fixUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.replace('http://', 'https://').replace('&edge=curl', '');
}

function normalise(items: GoogleBook[]): GoogleBook[] {
  return items.map(item => ({
    ...item,
    volumeInfo: {
      ...item.volumeInfo,
      imageLinks: item.volumeInfo.imageLinks
        ? {
            thumbnail: fixUrl(item.volumeInfo.imageLinks.thumbnail),
            smallThumbnail: fixUrl(item.volumeInfo.imageLinks.smallThumbnail),
          }
        : undefined,
    },
  }));
}

export async function searchBooks(query: string, maxResults = 10): Promise<GoogleBook[]> {
  if (!query.trim()) return [];
  const params = new URLSearchParams({
    q: query,
    maxResults: String(maxResults),
    printType: 'books',
  });
  try {
    const res = await fetch(`${BASE}?${params}`);
    if (!res.ok) return [];
    const data = await res.json();
    return normalise(data.items ?? []);
  } catch {
    return [];
  }
}

export async function fetchByGenre(genre: string, maxResults = 10): Promise<GoogleBook[]> {
  return searchBooks(`subject:${genre}`, maxResults);
}

export async function fetchFeatured(): Promise<GoogleBook[]> {
  return searchBooks('bestseller fiction 2024', 12);
}
