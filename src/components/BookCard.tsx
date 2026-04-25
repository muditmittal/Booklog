import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Book } from '../types';
import StarRating from './StarRating';

interface Props {
  book: Book;
  onRemove?: (id: string) => void;
  compact?: boolean;
}

const STATUS_LABEL: Record<string, string> = {
  read: 'Read',
  reading: 'Reading',
  'want-to-read': 'Want to read',
};
const STATUS_CLASS: Record<string, string> = {
  read: 'status-read',
  reading: 'status-reading',
  'want-to-read': 'status-want',
};

export default function BookCard({ book, onRemove, compact = false }: Props) {
  const [showDelete, setShowDelete] = useState(false);

  const coverStyle = {
    width: compact ? 52 : 64,
    height: compact ? 72 : 90,
    borderRadius: 10,
    flexShrink: 0,
    overflow: 'hidden' as const,
  };

  const Cover = () =>
    book.coverUrl ? (
      <img
        src={book.coverUrl}
        alt={book.title}
        style={coverStyle}
        className="object-cover"
      />
    ) : (
      <div className="cover-placeholder" style={coverStyle}>
        {book.title.charAt(0)}
      </div>
    );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -60 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="card p-4 flex gap-3 cursor-pointer relative overflow-hidden"
      onClick={() => onRemove && setShowDelete(v => !v)}
    >
      <Cover />

      <div className="flex-1 min-w-0">
        <p className="font-black text-[15px] leading-tight truncate" style={{ color: '#1e1b4b' }}>
          {book.title}
        </p>
        <p className="font-semibold text-xs mt-0.5 truncate" style={{ color: '#64748b' }}>
          {book.author}
        </p>

        <div className="mt-1.5 flex items-center gap-2 flex-wrap">
          <StarRating value={book.rating} size={14} readonly />
          <span
            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${STATUS_CLASS[book.status]}`}
          >
            {STATUS_LABEL[book.status]}
          </span>
        </div>

        {book.genres.length > 0 && (
          <div className="mt-1.5 flex gap-1 flex-wrap">
            {book.genres.slice(0, 2).map(g => (
              <span
                key={g}
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#ede9fe', color: '#7c3aed' }}
              >
                {g}
              </span>
            ))}
          </div>
        )}

        {book.review && (
          <p className="mt-1.5 text-[11px] font-semibold leading-snug line-clamp-2" style={{ color: '#94a3b8' }}>
            "{book.review}"
          </p>
        )}
      </div>

      {/* Delete overlay */}
      <AnimatePresence>
        {showDelete && onRemove && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={e => { e.stopPropagation(); onRemove(book.id); }}
            className="absolute right-3 top-3 w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: '#fee2e2' }}
          >
            <Trash2 size={16} style={{ color: '#ef4444' }} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
