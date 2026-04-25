import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import BottomNav from './components/BottomNav';
import Discover from './pages/Discover';
import Library from './pages/Library';
import LogBook from './pages/LogBook';
import Badges from './pages/Badges';
import Profile from './pages/Profile';

function AppRoutes() {
  const location = useLocation();
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Discover />} />
          <Route path="/library" element={<Library />} />
          <Route path="/log" element={<LogBook />} />
          <Route path="/badges" element={<Badges />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </AnimatePresence>
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1e1b4b',
              color: '#fff',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 700,
              borderRadius: '14px',
              padding: '12px 20px',
              fontSize: '14px',
            },
          }}
        />
      </div>
    </BrowserRouter>
  );
}
