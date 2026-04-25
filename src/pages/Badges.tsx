import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import BadgeCard from '../components/BadgeCard';
import { useBadgeStore } from '../store/useBadgeStore';
import { useBookStore } from '../store/useBookStore';
import { computeBadges } from '../lib/badges';

const CATEGORIES = [
  { id: 'all',       label: 'All',       emoji: '🏆' },
  { id: 'reading',   label: 'Reading',   emoji: '📚' },
  { id: 'reviewing', label: 'Reviewing', emoji: '✍️' },
  { id: 'exploring', label: 'Exploring', emoji: '🗺️' },
  { id: 'special',   label: 'Special',   emoji: '✨' },
];

export default function Badges() {
  const { books } = useBookStore();
  const { badges, syncBadges } = useBadgeStore();
  const [filter, setFilter] = useState<string>('all');
  const [newlyUnlocked, setNewlyUnlocked] = useState<Set<string>>(new Set());

  useEffect(() => {
    const nl = syncBadges(books);
    if (nl.length > 0) setNewlyUnlocked(new Set(nl.map(b => b.id)));
  }, [books]);

  const allBadges = badges.length > 0 ? badges : computeBadges(books);
  const unlocked = allBadges.filter(b => b.unlocked);
  const locked = allBadges.filter(b => !b.unlocked);
  const total = allBadges.length;
  const pct = Math.round((unlocked.length / total) * 100);

  const visible = filter === 'all'
    ? allBadges
    : allBadges.filter(b => b.category === filter);

  const visibleUnlocked = visible.filter(b => b.unlocked);
  const visibleLocked = visible.filter(b => !b.unlocked);

  return (
    <PageTransition>
      {/* Header */}
      <div
        className="px-5 pt-12 pb-6"
        style={{ background: 'linear-gradient(160deg, #92400e 0%, #d97706 50%, #fbbf24 100%)' }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Trophy size={22} className="text-white" />
          <h1 className="text-white font-black text-xl">My Badges</h1>
        </div>
        <p className="text-white/70 font-semibold text-[13px]">
          {unlocked.length} of {total} unlocked
        </p>

        {/* Overall progress */}
        <div className="mt-4 bg-white/20 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white font-black text-sm">Overall Progress</span>
            <span className="text-white font-black text-base">{pct}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/20 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #fff8, #fff)' }}
            />
          </div>

          {/* Unlocked previews */}
          {unlocked.length > 0 && (
            <div className="flex gap-1 mt-3 flex-wrap">
              {unlocked.slice(0, 8).map(b => (
                <span key={b.id} className="text-2xl" title={b.name}>{b.emoji}</span>
              ))}
              {unlocked.length > 8 && (
                <span className="text-white/70 font-bold text-sm self-center">+{unlocked.length - 8}</span>
              )}
            </div>
          )}

          {unlocked.length === 0 && (
            <p className="text-white/60 text-xs font-semibold mt-2">Log your first book to start earning!</p>
          )}
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto no-scroll pb-2 -mx-4 px-4 mb-4">
          {CATEGORIES.map(cat => {
            const active = cat.id === filter;
            return (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => setFilter(cat.id)}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full font-black text-xs"
                style={{
                  background: active ? '#d97706' : '#fef3c7',
                  color: active ? 'white' : '#92400e',
                  boxShadow: active ? '0 4px 12px rgba(217,119,6,0.4)' : 'none',
                }}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Unlocked badges */}
        <AnimatePresence>
          {visibleUnlocked.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base">🏆</span>
                <h2 className="font-black text-sm" style={{ color: '#1e1b4b' }}>Earned</h2>
                <span className="font-black text-xs px-2 py-0.5 rounded-full" style={{ background: '#fef3c7', color: '#d97706' }}>
                  {visibleUnlocked.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {visibleUnlocked.map(badge => (
                  <BadgeCard
                    key={badge.id}
                    badge={badge}
                    animate={newlyUnlocked.has(badge.id)}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Locked badges */}
        {visibleLocked.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-base">🔒</span>
              <h2 className="font-black text-sm" style={{ color: '#1e1b4b' }}>Locked</h2>
              <span className="font-black text-xs px-2 py-0.5 rounded-full" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                {visibleLocked.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 pb-6">
              {visibleLocked.map(badge => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          </div>
        )}

        {visible.length === 0 && (
          <div className="text-center py-12">
            <p className="text-4xl mb-2">🔍</p>
            <p className="font-bold text-sm" style={{ color: '#64748b' }}>No badges in this category</p>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
