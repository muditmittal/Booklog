import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BookOpen, Trophy, User } from 'lucide-react';

const TABS = [
  { path: '/',         icon: Home,     label: 'Discover' },
  { path: '/library',  icon: BookOpen,  label: 'Library'  },
  { path: '/log',      icon: null,      label: 'Log'      },   // centre FAB
  { path: '/badges',   icon: Trophy,    label: 'Badges'   },
  { path: '/profile',  icon: User,      label: 'Profile'  },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around px-1 h-[72px]">
        {TABS.map(({ path, icon: Icon, label }) => {
          const active = pathname === path;

          /* ── centre FAB ── */
          if (!Icon) {
            return (
              <Link key={path} to={path} className="flex flex-col items-center -mt-8">
                <motion.div
                  whileTap={{ scale: 0.88 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="w-[58px] h-[58px] rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    boxShadow: '0 6px 20px rgba(124,58,237,0.55)',
                  }}
                >
                  {/* Plus icon */}
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </motion.div>
                <span className="text-[10px] font-black mt-1" style={{ color: '#7c3aed' }}>
                  {label}
                </span>
              </Link>
            );
          }

          return (
            <Link key={path} to={path} className="flex flex-col items-center gap-0.5 px-3 py-1 relative">
              <motion.div whileTap={{ scale: 0.8 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}>
                <Icon
                  size={22}
                  strokeWidth={active ? 2.5 : 1.8}
                  style={{ color: active ? '#7c3aed' : '#94a3b8' }}
                />
                {active && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-1.5 h-1.5 rounded-full"
                    style={{ background: '#7c3aed' }}
                  />
                )}
              </motion.div>
              <span
                className="text-[10px] font-black"
                style={{ color: active ? '#7c3aed' : '#94a3b8' }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
