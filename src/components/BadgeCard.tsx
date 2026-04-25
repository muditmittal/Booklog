import { motion } from 'framer-motion';
import type { Badge } from '../types';

interface Props {
  badge: Badge;
  animate?: boolean;
}

export default function BadgeCard({ badge, animate = false }: Props) {
  const locked = !badge.unlocked;

  return (
    <motion.div
      initial={animate ? { scale: 0, rotate: -15 } : false}
      animate={animate ? { scale: 1, rotate: 0 } : {}}
      transition={{ type: 'spring', stiffness: 350, damping: 18, delay: 0.1 }}
      whileTap={{ scale: 0.93 }}
      className="flex flex-col items-center gap-2 p-3 rounded-3xl cursor-pointer"
      style={{
        background: locked ? '#f8f7ff' : 'white',
        boxShadow: locked
          ? 'none'
          : `0 4px 20px rgba(0,0,0,0.06), 0 0 0 1px rgba(124,58,237,0.08)`,
        border: locked ? '1.5px solid #ede9fe' : 'none',
        opacity: locked ? 0.55 : 1,
      }}
    >
      {/* Emoji in gradient circle */}
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
        style={{
          background: locked
            ? '#ede9fe'
            : `linear-gradient(135deg, ${badge.gradientFrom} 0%, ${badge.gradientTo} 100%)`,
          boxShadow: locked ? 'none' : `0 4px 14px ${badge.gradientFrom}55`,
          filter: locked ? 'grayscale(1)' : 'none',
        }}
      >
        {badge.emoji}
      </div>

      <div className="text-center min-w-0 w-full">
        <p
          className="font-black text-[12px] leading-tight truncate"
          style={{ color: locked ? '#94a3b8' : '#1e1b4b' }}
        >
          {badge.name}
        </p>
        <p className="font-semibold text-[10px] leading-tight mt-0.5 line-clamp-2" style={{ color: '#94a3b8' }}>
          {badge.description}
        </p>

        {/* Progress bar */}
        {!badge.unlocked && (
          <div className="mt-2 progress-track">
            <div
              className="progress-fill"
              style={{ width: `${badge.progress}%` }}
            />
          </div>
        )}

        {badge.unlocked && (
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-black mt-1.5"
            style={{ color: badge.gradientFrom }}
          >
            ✓ Unlocked
          </span>
        )}
      </div>
    </motion.div>
  );
}
