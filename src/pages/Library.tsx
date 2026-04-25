import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import BookCard from '../components/BookCard';
import { useBookStore } from '../store/useBookStore';
import type { BookStatus } from '../types';

const FILTERS: { label: string; value: BookStatus | 'all'; emoji: string }[] = [
  { label: 'All',          value: 'all',          emoji: '📚' },
  { label: 'Read',         value: 'read',         emoji: '✅' },
  { label: 'Reading',      value: 'reading',      emoji: '📖' },
  { label: 'Want to read', value: 'want-to-read', emoji: '🔖' },
];

export default function Library() {
  const { books, removeBook, getStats } = useBookStore();
  const stats = getStats();
  const [filter, setFilter] = useState<BookStatus | 'all'>('all');

  const visible = filter === 'all' ? books : books.filter(b => b.status === filter);

  const STAT_CARDS = [
    { label: 'Total',   value: stats.totalBooks,    color: '#7c3aed', bg: '#ede9fe', emoji: '📚' },
    { label: 'Read',    value: stats.booksRead,     color: '#059669', bg: '#d1fae5', emoji: '✅' },
    { label: 'Reading', value: stats.booksReading,  color: '#2563eb', bg: '#dbeafe', emoji: '📖' },
    { label: 'Avg ★',  value: stats.avgRating || '—', color: '#d97706', bg: '#fef3c7', emoji: '⭐' },
  ];

  return (
    <PageTransition>
      {/* Header */}
      <div
        className="px-5 pt-12 pb-5"
        style={{ background: 'linear-gradient(160deg, #1e1b4b 0%, #4c1d95 100%)' }}
      >
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={22} className="text-white" />
          <h1 className="text-white font-black text-xl">My Library</h1>
        </div>
        <p className="text-white/60 text-[13px] font-semibold">
          {stats.totalBooks === 0 ? 'Start logging books!' : `${stats.totalBooks} book${stats.totalBooks !== 1 ? 's' : ''} in your collection`}
        </p>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {STAT_CARDS.map(s => (
            <div
              key={s.label}
              className="rounded-2xl p-2 text-center"
              style={{ background: 'rgba(255,255,255,0.12)' }}
            >
              <p className="text-lg">{s.emoji}</p>
              <p className="text-white font-black text-lg leading-none">{s.value}</p>
              <p className="text-white/60 text-[10px] font-bold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto no-scroll pb-2 -mx-4 px-4 mb-4">
          {FILTERS.map(f => {
            const active = f.value === filter;
            const count = f.value === 'all' ? books.length : books.filter(b => b.status === f.value).length;
            return (
              <motion.button
                key={f.value}
                whileTap={{ scale: 0.91 }}
                onClick={() => setFilter(f.value)}
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full font-black text-xs"
                style={{
                  background: active ? '#7c3aed' : '#ede9fe',
                  color: active ? 'white' : '#7c3aed',
                  boxShadow: active ? '0 4px 14px rgba(124,58,237,0.4)' : 'none',
                }}
              >
                <span>{f.emoji}</span>
                <span>{f.label}</span>
                <span
                  className="rounded-full px-1.5 py-0 text-[10px] font-black"
                  style={{
                    background: active ? 'rgba(255,255,255,0.25)' : 'rgba(124,58,237,0.15)',
                    color: active ? 'white' : '#7c3aed',
                  }}
                >
                  {count}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Book list */}
        <AnimatePresence mode="popLayout">
          {visible.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-16"
            >
              <p className="text-5xl mb-3">📭</p>
              <p className="font-black text-base" style={{ color: '#1e1b4b' }}>
                {filter === 'all' ? 'No books yet' : `No ${filter} books`}
              </p>
              <p className="font-semibold text-sm mt-1" style={{ color: '#64748b' }}>
                Tap the + button to log a book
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
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={false}
              className="space-y-3 pb-4"
            >
              {visible.map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 380, damping: 28 }}
                >
                  <BookCard book={book} onRemove={removeBook} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
