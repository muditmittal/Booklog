import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ChevronLeft, Sparkles, BookOpen, Star, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import PageTransition from '../components/PageTransition';
import StarRating from '../components/StarRating';
import { searchBooks } from '../lib/api';
import { useBookStore } from '../store/useBookStore';
import { useBadgeStore } from '../store/useBadgeStore';
import type { GoogleBook, BookStatus } from '../types';

function genresFromCategories(cats?: string[]): string[] {
  if (!cats || cats.length === 0) return [];
  const set = new Set<string>();
  cats.forEach(c => c.split('/').map(s => s.trim()).filter(Boolean).forEach(s => set.add(s)));
  return [...set].slice(0, 4);
}

function publishedYear(date?: string): string | undefined {
  if (!date) return undefined;
  return date.slice(0, 4);
}

// ─── Book Detail Form ─────────────────────────────────────────────────────────
function BookDetailForm({
  book,
  onBack,
  onSave,
}: {
  book: GoogleBook;
  onBack: () => void;
  onSave: () => void;
}) {
  const { title, authors, description, imageLinks, categories, pageCount, publishedDate, averageRating, ratingsCount } = book.volumeInfo;
  const cover = imageLinks?.thumbnail;
  const genres = genresFromCategories(categories);
  const year = publishedYear(publishedDate);

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [status, setStatus] = useState<BookStatus>('read');
  const [saving, setSaving] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const { addBook, books } = useBookStore();
  const { syncBadges } = useBadgeStore();
  const navigate = useNavigate();

  const STATUS_OPTIONS: { value: BookStatus; label: string; emoji: string; color: string }[] = [
    { value: 'read',         label: 'Read',         emoji: '✅', color: '#059669' },
    { value: 'reading',      label: 'Reading',      emoji: '📖', color: '#2563eb' },
    { value: 'want-to-read', label: 'Want to read', emoji: '🔖', color: '#7c3aed' },
  ];

  const handleSave = async () => {
    if (rating === 0 && status === 'read') {
      toast('⭐ Add a star rating first!');
      return;
    }
    setSaving(true);
    const newBook = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      title,
      author: authors?.join(', ') ?? 'Unknown',
      coverUrl: cover,
      dateAdded: new Date().toISOString(),
      rating,
      review: review.trim() || undefined,
      status,
      genres,
      pageCount,
      description,
      publishedYear: year,
      googleBooksId: book.id,
    };
    addBook(newBook);

    const allBooks = [newBook, ...books];
    const newBadges = syncBadges(allBooks);

    setTimeout(() => {
      setSaving(false);
      if (newBadges.length > 0) {
        toast(`🏆 Badge unlocked: ${newBadges.map(b => b.name).join(', ')}!`, { duration: 4000 });
      } else {
        toast('📚 Book logged!');
      }
      onSave();
      navigate('/library');
    }, 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="page overflow-y-auto"
    >
      {/* Back button */}
      <div className="px-4 pt-12 pb-2 flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={onBack}
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: '#ede9fe' }}
        >
          <ChevronLeft size={20} style={{ color: '#7c3aed' }} />
        </motion.button>
        <h2 className="font-black text-lg" style={{ color: '#1e1b4b' }}>Log This Book</h2>
      </div>

      <div className="px-4 pb-8 space-y-4">
        {/* ── Book info card (AI-enriched) ── */}
        <div className="card p-4">
          {/* Enrichment badge */}
          <div className="flex items-center gap-1.5 mb-3 px-2 py-1 rounded-xl w-fit" style={{ background: '#f0fdf4' }}>
            <Sparkles size={12} style={{ color: '#059669' }} />
            <span className="text-[10px] font-black" style={{ color: '#059669' }}>Auto-filled from Google Books</span>
          </div>

          <div className="flex gap-4">
            {/* Cover */}
            <div className="flex-shrink-0 rounded-2xl overflow-hidden" style={{ width: 90, height: 128 }}>
              {cover ? (
                <img src={cover} alt={title} className="w-full h-full object-cover" />
              ) : (
                <div className="cover-placeholder w-full h-full text-2xl">{title.charAt(0)}</div>
              )}
            </div>

            {/* Metadata */}
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-base leading-tight" style={{ color: '#1e1b4b' }}>{title}</h3>
              <p className="font-bold text-sm mt-0.5" style={{ color: '#64748b' }}>{authors?.join(', ') ?? 'Unknown author'}</p>

              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {year && (
                  <span className="text-[11px] font-bold" style={{ color: '#94a3b8' }}>📅 {year}</span>
                )}
                {pageCount && (
                  <span className="text-[11px] font-bold" style={{ color: '#94a3b8' }}>📄 {pageCount} pages</span>
                )}
              </div>

              {/* Google Books community rating */}
              {averageRating && (
                <div className="flex items-center gap-2 mt-2 px-2.5 py-1.5 rounded-xl w-fit" style={{ background: '#fef3c7' }}>
                  <Star size={12} fill="#f59e0b" style={{ color: '#f59e0b' }} />
                  <span className="font-black text-xs" style={{ color: '#92400e' }}>
                    {averageRating.toFixed(1)}
                  </span>
                  {ratingsCount && (
                    <span className="flex items-center gap-0.5">
                      <Users size={10} style={{ color: '#92400e' }} />
                      <span className="text-[10px] font-bold" style={{ color: '#92400e' }}>
                        {ratingsCount >= 1000 ? `${(ratingsCount / 1000).toFixed(1)}k` : ratingsCount}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {/* Genres */}
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {genres.map(g => (
                    <span key={g} className="text-[10px] font-black px-2 py-0.5 rounded-full" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                      {g}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {description && (
            <div className="mt-3">
              <p
                className="text-[12px] font-semibold leading-relaxed"
                style={{ color: '#475569' }}
              >
                <span className={descExpanded ? '' : 'line-clamp-3'}>{description}</span>
              </p>
              {description.length > 140 && (
                <button
                  onClick={() => setDescExpanded(v => !v)}
                  className="text-[11px] font-black mt-1"
                  style={{ color: '#7c3aed' }}
                >
                  {descExpanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Reading status ── */}
        <div className="card p-4">
          <p className="font-black text-sm mb-3" style={{ color: '#1e1b4b' }}>
            <BookOpen size={14} className="inline mr-1.5" />
            Reading Status
          </p>
          <div className="flex gap-2">
            {STATUS_OPTIONS.map(opt => (
              <motion.button
                key={opt.value}
                whileTap={{ scale: 0.91 }}
                onClick={() => setStatus(opt.value)}
                className="flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl font-black text-[11px]"
                style={{
                  background: status === opt.value ? opt.color : '#f8f7ff',
                  color: status === opt.value ? 'white' : '#64748b',
                  boxShadow: status === opt.value ? `0 4px 12px ${opt.color}44` : 'none',
                }}
              >
                <span className="text-base">{opt.emoji}</span>
                {opt.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* ── Your rating ── */}
        <div className="card p-4">
          <p className="font-black text-sm mb-3" style={{ color: '#1e1b4b' }}>
            ⭐ Your Rating
          </p>
          <div className="flex items-center gap-3">
            <StarRating value={rating} onChange={setRating} size={36} />
            {rating > 0 && (
              <span className="font-black text-2xl" style={{ color: '#f59e0b' }}>
                {['', '😕', '😐', '🙂', '😊', '🤩'][rating]}
              </span>
            )}
          </div>
          {rating === 0 && (
            <p className="text-[11px] font-semibold mt-2" style={{ color: '#94a3b8' }}>Tap a star to rate</p>
          )}
        </div>

        {/* ── Review (optional) ── */}
        <div className="card p-4">
          <p className="font-black text-sm mb-2" style={{ color: '#1e1b4b' }}>
            💬 Your Review <span className="text-[11px] font-semibold" style={{ color: '#94a3b8' }}>(optional)</span>
          </p>
          <textarea
            value={review}
            onChange={e => setReview(e.target.value)}
            placeholder="What did you think? Share your thoughts…"
            rows={4}
            className="w-full resize-none rounded-2xl p-3 text-sm font-semibold focus:outline-none transition-all"
            style={{
              background: '#f8f7ff',
              border: '2px solid #ede9fe',
              color: '#1e1b4b',
              fontFamily: 'Nunito, sans-serif',
            }}
            onFocus={e => {
              e.target.style.borderColor = '#7c3aed';
              e.target.style.boxShadow = '0 0 0 4px rgba(124,58,237,0.1)';
            }}
            onBlur={e => {
              e.target.style.borderColor = '#ede9fe';
              e.target.style.boxShadow = 'none';
            }}
          />
          <p className="text-[10px] font-semibold text-right mt-1" style={{ color: '#94a3b8' }}>
            {review.length} / 500
          </p>
        </div>

        {/* ── Save button ── */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 rounded-3xl font-black text-base text-white flex items-center justify-center gap-2"
          style={{
            background: saving ? '#a78bfa' : 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
            boxShadow: '0 6px 24px rgba(124,58,237,0.45)',
          }}
        >
          {saving ? (
            <>
              <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>
                📚
              </motion.span>
              Saving…
            </>
          ) : (
            <>📚 Add to My Library</>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── Search Results ───────────────────────────────────────────────────────────
function SearchResult({ book, onClick }: { book: GoogleBook; onClick: () => void }) {
  const { title, authors, imageLinks, categories, averageRating, pageCount } = book.volumeInfo;
  const genres = genresFromCategories(categories);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="card p-3.5 flex gap-3 cursor-pointer"
    >
      <div className="flex-shrink-0 rounded-xl overflow-hidden" style={{ width: 52, height: 72 }}>
        {imageLinks?.thumbnail ? (
          <img src={imageLinks.thumbnail} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="cover-placeholder w-full h-full text-xl">{title.charAt(0)}</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-sm leading-tight line-clamp-2" style={{ color: '#1e1b4b' }}>{title}</p>
        <p className="font-semibold text-xs mt-0.5 truncate" style={{ color: '#64748b' }}>
          {authors?.join(', ') ?? 'Unknown'}
        </p>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {genres.slice(0, 2).map(g => (
            <span key={g} className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ background: '#ede9fe', color: '#7c3aed' }}>
              {g}
            </span>
          ))}
          {averageRating && (
            <span className="text-[10px] font-bold flex items-center gap-0.5" style={{ color: '#d97706' }}>
              ⭐ {averageRating.toFixed(1)}
            </span>
          )}
          {pageCount && (
            <span className="text-[10px] font-semibold" style={{ color: '#94a3b8' }}>{pageCount}pp</span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center flex-shrink-0">
        <span className="text-[11px] font-black px-2 py-1 rounded-xl" style={{ background: '#ede9fe', color: '#7c3aed' }}>
          + Log
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LogBook() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GoogleBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<GoogleBook | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check for prefilled book from Discover page
  useEffect(() => {
    const raw = sessionStorage.getItem('prefill-book');
    if (raw) {
      try { setSelected(JSON.parse(raw)); } catch { /* ignore */ }
      sessionStorage.removeItem('prefill-book');
    }
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    const r = await searchBooks(q, 15);
    setResults(r);
    setLoading(false);
  }, []);

  const handleQueryChange = (v: string) => {
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(v), 350);
  };

  const handleBack = () => { setSelected(null); setQuery(''); setResults([]); };

  return (
    <PageTransition>
      <AnimatePresence mode="wait">
        {selected ? (
          <BookDetailForm key="detail" book={selected} onBack={handleBack} onSave={handleBack} />
        ) : (
          <motion.div
            key="search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -30 }}
          >
            {/* Header */}
            <div
              className="px-5 pt-12 pb-6"
              style={{ background: 'linear-gradient(160deg, #4c1d95 0%, #7c3aed 100%)' }}
            >
              <h1 className="text-white font-black text-xl mb-1">📚 Log a Book</h1>
              <p className="text-white/70 text-[13px] font-semibold mb-4">
                Search any book — we'll auto-fill the details
              </p>
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#94a3b8' }} />
                <input
                  autoFocus
                  className="search-input"
                  placeholder="Search title, author, ISBN…"
                  value={query}
                  onChange={e => handleQueryChange(e.target.value)}
                />
                {query && (
                  <button onClick={() => { setQuery(''); setResults([]); }} className="absolute right-4 top-1/2 -translate-y-1/2">
                    <X size={16} style={{ color: '#94a3b8' }} />
                  </button>
                )}
              </div>
            </div>

            <div className="px-4 pt-4 space-y-3 pb-8">
              {loading && [0,1,2,3].map(i => (
                <div key={i} className="card p-3 flex gap-3">
                  <div className="shimmer rounded-xl flex-shrink-0" style={{ width: 52, height: 72 }} />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="shimmer h-3 rounded" />
                    <div className="shimmer h-2.5 rounded w-2/3" />
                    <div className="shimmer h-2 rounded w-1/2" />
                  </div>
                </div>
              ))}

              {!loading && results.map(book => (
                <SearchResult key={book.id} book={book} onClick={() => setSelected(book)} />
              ))}

              {!loading && query.trim() && results.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-4xl mb-2">🤷</p>
                  <p className="font-bold text-sm" style={{ color: '#64748b' }}>No results for "{query}"</p>
                </div>
              )}

              {!query && (
                <div className="text-center py-12">
                  <p className="text-5xl mb-3">🔍</p>
                  <p className="font-black text-base" style={{ color: '#1e1b4b' }}>Search for a book</p>
                  <p className="font-semibold text-sm mt-1" style={{ color: '#64748b' }}>
                    We'll pull in cover, author, genres,<br />description & community ratings
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
