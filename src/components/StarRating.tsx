import { motion } from 'framer-motion';

interface Props {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  readonly?: boolean;
}

export default function StarRating({ value, onChange, size = 28, readonly = false }: Props) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => {
        const filled = n <= value;
        return (
          <motion.button
            key={n}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(n)}
            whileTap={readonly ? {} : { scale: 0.78 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="star-btn focus:outline-none"
            style={{ lineHeight: 1, background: 'none', border: 'none', padding: 2 }}
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill={filled ? '#f59e0b' : 'none'}
              stroke={filled ? '#f59e0b' : '#cbd5e1'}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}
