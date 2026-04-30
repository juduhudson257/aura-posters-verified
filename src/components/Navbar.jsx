import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { getCart, getUserInfo, logoutUser } from '../store';

export default function Navbar() {
  const navigate = useNavigate();
  const user = getUserInfo();
  const cartItems = getCart();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">AURA POSTERS</Link>

      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/custom" className="nav-link">Custom</Link>
        <Link to="/offers" className="nav-link">Offers</Link>

        {user?.role === 'admin' && (
          <Link to="/admin" className="nav-link">Admin</Link>
        )}

        <Link to="/cart" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShoppingCart size={18} />
          {cartItems.length > 0 && (
            <span className="cart-badge">{cartItems.length}</span>
          )}
        </Link>

        {user ? (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="btn btn-outline"
            style={{ padding: '0.45rem 1rem', fontSize: '0.75rem' }}
          >
            <LogOut size={13} /> Logout
          </motion.button>
        ) : (
          <Link to="/login">
            <motion.span
              whileTap={{ scale: 0.95 }}
              className="btn btn-outline"
              style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <UserCircle size={13} /> Login
            </motion.span>
          </Link>
        )}
      </div>
    </nav>
  );
}
