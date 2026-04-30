import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CustomPoster from './pages/CustomPoster';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Cart from './pages/Cart';

/* Fixed space background behind all pages */
function SpaceBackground() {
  return (
    <div className="space-bg" aria-hidden="true">
      <motion.div
        className="orb orb-1"
        animate={{ x: [0, 40, -40, 0], y: [0, 25, -25, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="orb orb-2"
        animate={{ x: [0, -35, 35, 0], y: [0, -20, 20, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* Simple fade wrapper — no AnimatePresence to avoid React 19 hook issue */
function PageFade({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/"       element={<PageFade><Home /></PageFade>} />
      <Route path="/custom" element={<PageFade><CustomPoster /></PageFade>} />
      <Route path="/offers" element={<PageFade><Home /></PageFade>} />
      <Route path="/admin"  element={<PageFade><AdminDashboard /></PageFade>} />
      <Route path="/login"  element={<PageFade><Login /></PageFade>} />
      <Route path="/cart"   element={<PageFade><Cart /></PageFade>} />
    </Routes>
  );
}

function App() {
  try {
    return (
      <BrowserRouter>
        <SpaceBackground />
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <AppRoutes />
          </main>
          <footer className="footer">
            © 2026 AURA POSTERS — Turn your vibe into something cosmic.
          </footer>
        </div>
      </BrowserRouter>
    );
  } catch (err) {
    return <div style={{ color: 'white', padding: '2rem' }}>Critical Error: {err.message}</div>;
  }
}

export default App;
