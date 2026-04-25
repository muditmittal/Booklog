import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import StarRating from '../components/StarRating';
import { searchBooks, fetchByGenre, fetchFeatured } from '../lib/api';
import type { GoogleBook } from '../types';

const GENRES = ['Fiction', 'Fantasy', 'Mystery', 'Sci-Fi', 'Romance', 'Thriller', 'Biography', 'History', 'Horror', 'YA', "Children's", 'Poetry'];

const GENRE_COLORS: Record<string, [string, string]> = {
  Fiction:    ['#7c3aed', '#ede9fe'],
  Fantasy:    ['#059669', '#d1fae5'],
  Mystery:    ['#1e40af', '#dbeafe'],
  'Sci-Fi':   ['#0e7490', '#cffafe'],
  Romance:    ['#be185d', '#fce7f3'],
  Thriller:   ['#92400e', '#fef3c7'],
  Biography:  ['#4338ca', '#e0e7ff'],
  History:    ['#854d0e', '#fef9c3'],
  Horror:     ['#881337', '#ffe4e6'],
  YA:         ['#6d28d9', '#ede9fe'],
  "Children's":['#047857','#d1fae5'],
  Poetry:     ['#9d174d', '#fce7f3'],
};

function BookTile({ book, onClick }: { book: GoogleBook; onClick: () => void }) {
  const { title, authors, imageLinks, averageRating } = book.volumeInfo;
  const cover = imageLinks?.thumbnail;

  return (
    <motion.div
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      onClick={onClick}
      className="cursor-pointer flex-shrink-0"
      style={{ width: 120 }}
    >
      <div
        className="rounded-2xl overflow-hidden mb-2"
        style={{ height: 168, background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
      >
        {cover ? (
          <img src={cover} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl font-black text-white">
            {title.charAt(0)}
          </div>
        )}
      </div>
      <p className="font-black text-[12px] leading-tight line-clamp-2" style={{ color: '#1e1b4b' }}>
        {title}
      </p>
      <p className="font-semibold text-[11px] mt-0.5 truncate" style={{ color: '#64748b' }}>
        {authors?.[0] ?? 'Unknown'}
      </p>
      {averageRating && (
        <div className="flex items-center gap-1 mt-0.5">
          <span className="text-[10px]">⭐</span>
          <span className="font-bold text-[11px]" style={{ color: '#f59e0b' }}>
            {averageRating.toFixed(1)}
          </span>
        </div>
      )}
    </motion.div>
  );
}

function SearchResult({ book, onClick }: { book: GoogleBook; onClick: () => void }) {
  const { title, authors, imageLinks, categories, pageCount } = book.volumeInfo;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="card p-3 flex gap-3 cursor-pointer"
    >
      <div className="rounded-xl overflow-hidden flex-shrink-0" style={{ width: 48, height: 66 }}>
        {imageLinks?.thumbnail ? (
          <img src={imageLinks.thumbnail} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="cover-placeholder w-full h-full text-lg">{title.charAt(0)}</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-sm leading-tight line-clamp-2" style={{ color: '#1e1b4b' }}>{title}</p>
        <p className="font-semibold text-xs mt-0.5 truncate" style={{ color: '#64748b' }}>{authors?.join(', ') ?? 'Unknown'}</p>
        <div className="flex gap-1 mt-1 flex-wrap">
          {categories?.slice(0, 1).map(c => (
            <span key={c} className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: '#ede9fe', color: '#7c3aed' }}>
              {c.split('/')[0].trim()}
            </span>
          ))}
          {pageCount && (
            <span className="text-[10px] font-semibold" style={{ color: '#94a3b8' }}>{pageCount} pp</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function Discover() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GoogleBook[]>([]);
  const [activeGenre, setActiveGenre] = useState('Fiction');
  const [featured, setFeatured] = useState<GoogleBook[]>([]);
  const [genreBooks, setGenreBooks] = useState<GoogleBook[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingGenre, setLoadingGenre] = useState(false);

  useEffect(() => {
    fetchFeatured().then(books => { setFeatured(books); setLoadingFeatured(false); });
  }, []);

  useEffect(() => {
    setLoadingGenre(true);
    fetchByGenre(activeGenre, 12).then(books => { setGenreBooks(books); setLoadingGenre(false); });
  }, [activeGenre]);

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q);
    if (!q.trim()) { setSearchResults([]); setSearching(false); return; }
    setSearching(true);
    const results = await searchBooks(q, 12);
    setSearchResults(results);
    setSearching(false);
  }, []);

  const goToLog = (book: GoogleBook) => {
    sessionStorage.setItem('prefill-book', JSON.stringify(book));
    navigate('/log');
  };

  const showSearch = query.trim().length > 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const SkeletonTile = () => (
    <div className="flex-shrink-0" style={{ width: 120 }}>
      <div className="shimmer rounded-2xl mb-2" style={{ height: 168 }} />
      <div className="shimmer h-3 rounded mb-1" />
      <div className="shimmer h-2.5 rounded w-3/4" />
    </div>
  );

  return (
    <PageTransition>
      {/* ── Header ── */}
      <div
        className="px-5 pt-12 pb-6"
        style={{ background: 'linear-gradient(160deg, #7c3aed 0%, #a855f7 60%, #6366f1 100%)' }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-white font-black text-xl tracking-tight">Booklog</span>
          </div>
          <div className="flex items-center gap-1 text-white/80 text-sm font-bold">
            <Sparkles size={14} />
            <span>Discover</span>
          </div>
        </div>
        <p className="text-white/90 font-bold text-[15px] mt-3">
          {greeting}, reader! 👋
        </p>
        <p className="text-white/70 text-[13px] font-semibold">
          What will you read next?
        </p>

        {/* Search bar */}
        <div className="relative mt-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#94a3b8' }} />
          <input
            className="search-input"
            placeholder="Search books, authors…"
            value={query}
            onChange={e => handleSearch(e.target.value)}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setSearchResults([]); }}
              className="absolute right-4 top-1/2 -translate-y-1/2"
            >
              <X size={16} style={{ color: '#94a3b8' }} />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-6">
        <AnimatePresence mode="wait">
          {showSearch ? (
            /* ── Search results ── */
            <motion.div
              key="search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <p className="font-black text-base" style={{ color: '#1e1b4b' }}>
                {searching ? 'Searching…' : `${searchResults.length} results`}
              </p>
              {searching && [0, 1, 2].map(i => (
                <div key={i} className="card p-3 flex gap-3">
                  <div className="shimmer rounded-xl flex-shrink-0" style={{ width: 48, height: 66 }} />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="shimmer h-3 rounded" />
                    <div className="shimmer h-2.5 rounded w-2/3" />
                  </div>
                </div>
              ))}
              {!searching && searchResults.map(book => (
                <SearchResult key={book.id} book={book} onClick={() => goToLog(book)} />
              ))}
              {!searching && searchResults.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-4xl mb-2">🔍</p>
                  <p className="font-bold text-sm" style={{ color: '#64748b' }}>No books found</p>
                </div>
              )}
            </motion.div>
          ) : (
            /* ── Browse ── */
            <motion.div key="browse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">

              {/* Featured */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🔥</span>
                  <h2 className="font-black text-base" style={{ color: '#1e1b4b' }}>Trending Now</h2>
                </div>
                <div className="flex gap-3 overflow-x-auto no-scroll pb-2 -mx-4 px-4">
                  {loadingFeatured
                    ? [0,1,2,3].map(i => <SkeletonTile key={i} />)
                    : featured.map(b => <BookTile key={b.id} book={b} onClick={() => goToLog(b)} />)
                  }
                </div>
              </section>

              {/* Genre filters */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🎭</span>
                  <h2 className="font-black text-base" style={{ color: '#1e1b4b' }}>Browse by Genre</h2>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scroll pb-2 -mx-4 px-4">
                  {GENRES.map(g => {
                    const [text, bg] = GENRE_COLORS[g] ?? ['#7c3aed', '#ede9fe'];
                    const active = g === activeGenre;
                    return (
                      <motion.button
                        key={g}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setActiveGenre(g)}
                        className="genre-pill font-black text-xs flex-shrink-0"
                        style={{
                          background: active ? text : bg,
                          color: active ? 'white' : text,
                          boxShadow: active ? `0 4px 12px ${text}44` : 'none',
                        }}
                      >
                        {g}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex gap-3 overflow-x-auto no-scroll pb-2 -mx-4 px-4 mt-3">
                  {loadingGenre
                    ? [0,1,2,3].map(i => <SkeletonTile key={i} />)
                    : genreBooks.map(b => <BookTile key={b.id} book={b} onClick={() => goToLog(b)} />)
                  }
                </div>
              </section>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom spacer for nav */}
        <div className="h-4" />
      </div>
    </PageTransition>
  );
}
