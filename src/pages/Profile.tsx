import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { useBookStore } from '../store/useBookStore';
import { useBadgeStore } from '../store/useBadgeStore';
import { computeBadges } from '../lib/badges';
import StarRating from '../components/StarRating';

const TIER_THRESHOLDS = [
  { min: 0,   label: 'New Reader',   emoji: '🌱', color: '#64748b' },
  { min: 1,   label: 'Page Turner',  emoji: '📄', color: '#2563eb' },
  { min: 5,   label: 'Bookworm',     emoji: '🐛', color: '#059669' },
  { min: 10,  label: 'Story Seeker', emoji: '🔭', color: '#7c3aed' },
  { min: 25,  label: 'Novel Nerd',   emoji: '🤓', color: '#d97706' },
  { min: 50,  label: 'Bibliophile',  emoji: '🏛️', color: '#b45309' },
  { min: 100, label: 'Legend',       emoji: '👑', color: '#ca8a04' },
];

function getTier(booksRead: number) {
  let tier = TIER_THRESHOLDS[0];
  for (const t of TIER_THRESHOLDS) {
    if (booksRead >= t.min) tier = t;
  }
  return tier;
}

const GENRE_PALETTE = ['#7c3aed','#059669','#2563eb','#d97706','#be185d','#0e7490'];

export default function Profile() {
  const { books, getStats } = useBookStore();
  const { badges } = useBadgeStore();
  const stats = getStats();

  const allBadges = badges.length > 0 ? badges : computeBadges(books);
  const unlockedBadges = allBadges.filter(b => b.unlocked);

  const tier = getTier(stats.booksRead);
  const nextTier = TIER_THRESHOLDS.find(t => t.min > stats.booksRead);
  const toNextTier = nextTier ? nextTier.min - stats.booksRead : 0;

  const recentBooks = useMemo(
    () => [...books].sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()).slice(0, 5),
    [books],
  );

  const maxGenreCount = stats.topGenres[0]?.count ?? 1;

  return (
    <PageTransition>
      {/* Header */}
      <div
        className="px-5 pt-12 pb-8 flex flex-col items-center text-center"
        style={{ background: 'linear-gradient(160deg, #1e1b4b 0%, #312e81 60%, #4c1d95 100%)' }}
      >
        {/* Avatar */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
          className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white mb-3"
          style={{ background: `linear-gradient(135deg, ${tier.color}, #a855f7)`, boxShadow: '0 6px 24px rgba(124,58,237,0.5)' }}
        >
          {tier.emoji}
        </motion.div>

        <h1 className="text-white font-black text-xl">My Reading Journey</h1>
        <div
          className="mt-1 px-4 py-1.5 rounded-full font-black text-sm"
          style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}
        >
          {tier.emoji} {tier.label}
        </div>

        {nextTier && (
          <p className="text-white/60 text-xs font-semibold mt-2">
            {toNextTier} book{toNextTier !== 1 ? 's' : ''} to reach {nextTier.emoji} {nextTier.label}
          </p>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 mt-5 w-full">
          {[
            { label: 'Books Read', value: stats.booksRead, emoji: '📚' },
            { label: 'Reviews',    value: stats.totalReviews, emoji: '✍️' },
            { label: 'Badges',     value: unlockedBadges.length, emoji: '🏆' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.12)' }}>
              <p className="text-2xl">{s.emoji}</p>
              <p className="text-white font-black text-xl leading-none mt-0.5">{s.value}</p>
              <p className="text-white/60 text-[10px] font-bold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5 pb-8">

        {/* Avg rating */}
        {stats.avgRating > 0 && (
          <div className="card p-4">
            <p className="font-black text-sm mb-2" style={{ color: '#1e1b4b' }}>⭐ Average Rating</p>
            <div className="flex items-center gap-3">
              <StarRating value={Math.round(stats.avgRating)} size={22} readonly />
              <span className="font-black text-2xl" style={{ color: '#f59e0b' }}>
                {stats.avgRating.toFixed(1)}
              </span>
            </div>
          </div>
        )}

        {/* Top genres */}
        {stats.topGenres.length > 0 && (
          <div className="card p-4">
            <p className="font-black text-sm mb-3" style={{ color: '#1e1b4b' }}>🎭 Top Genres</p>
            <div className="space-y-2.5">
              {stats.topGenres.map((g, i) => (
                <div key={g.genre}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs" style={{ color: '#475569' }}>{g.genre}</span>
                    <span className="font-black text-xs" style={{ color: GENRE_PALETTE[i % GENRE_PALETTE.length] }}>
                      {g.count} book{g.count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="progress-track">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(g.count / maxGenreCount) * 100}%` }}
                      transition={{ duration: 0.7, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                      className="progress-fill"
                      style={{ background: `linear-gradient(90deg, ${GENRE_PALETTE[i % GENRE_PALETTE.length]}, ${GENRE_PALETTE[(i + 1) % GENRE_PALETTE.length]})` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Badges preview */}
        {unlockedBadges.length > 0 && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-black text-sm" style={{ color: '#1e1b4b' }}>🏆 Recent Badges</p>
              <Link to="/badges">
                <span className="font-black text-xs" style={{ color: '#7c3aed' }}>See all →</span>
              </Link>
            </div>
            <div className="flex gap-2 flex-wrap">
              {unlockedBadges.slice(0, 6).map(badge => (
                <motion.div
                  key={badge.id}
                  whileTap={{ scale: 0.88 }}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${badge.gradientFrom}, ${badge.gradientTo})`,
                    boxShadow: `0 3px 10px ${badge.gradientFrom}44`,
                  }}
                  title={badge.name}
                >
                  {badge.emoji}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Recent reads */}
        {recentBooks.length > 0 && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-black text-sm" style={{ color: '#1e1b4b' }}>📖 Recent Reads</p>
              <Link to="/library">
                <span className="font-black text-xs" style={{ color: '#7c3aed' }}>Library →</span>
              </Link>
            </div>
            <div className="space-y-3">
              {recentBooks.map(book => (
                <div key={book.id} className="flex gap-3 items-center">
                  <div className="rounded-xl overflow-hidden flex-shrink-0" style={{ width: 38, height: 52 }}>
                    {book.coverUrl ? (
                      <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="cover-placeholder w-full h-full text-base">{book.title.charAt(0)}</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-xs leading-tight truncate" style={{ color: '#1e1b4b' }}>{book.title}</p>
                    <p className="font-semibold text-[10px] truncate" style={{ color: '#64748b' }}>{book.author}</p>
                    <StarRating value={book.rating} size={11} readonly />
                  </div>
                  <span className="text-[10px] font-bold flex-shrink-0" style={{ color: '#94a3b8' }}>
                    {new Date(book.dateAdded).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {books.length === 0 && (
          <div className="text-center py-10">
            <p className="text-5xl mb-3">🌱</p>
            <p className="font-black text-base" style={{ color: '#1e1b4b' }}>Your journey starts here!</p>
            <p className="font-semibold text-sm mt-1" style={{ color: '#64748b' }}>
              Log your first book to build your reading profile
            </p>
            <Link to="/log">
              <motion.button
                whileTap={{ scale: 0.94 }}
                className="mt-4 px-6 py-3 rounded-2xl font-black text-sm text-white"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
              >
                Log a Book
              </motion.button>
            </Link>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
