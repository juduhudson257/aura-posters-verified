import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { getCart, removeFromCart, clearCart, getAdminContact, updateCartQuantity } from '../store';

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => { setCartItems(getCart()); }, []);

  const handleRemove = (cartId) => {
    removeFromCart(cartId);
    setCartItems(getCart());
  };

  const handleUpdateQuantity = (cartId, quantity) => {
    updateCartQuantity(cartId, quantity);
    setCartItems(getCart());
  };

  const handleBuyAll = async () => {
    if (!cartItems.length) return;

    const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    if (total < 80) {
      alert(`Minimum order is ₹80. Add ₹${80 - total} more.`);
      return;
    }

    const contact = await getAdminContact();
    let message = `Hello, I want to order:\n\n`;
    let totalItems = 0;
    cartItems.forEach((item, i) => {
      const sizeLabel = item.isCustom ? `${item.customWidth}x${item.customHeight}cm` : item.size;
      message += `${i + 1}. ${item.name}\nSize: ${sizeLabel}\nPrice: ₹${item.price}\nQty: ${item.quantity}\nImage: ${item.image}\n\n`;
      totalItems += item.quantity;
    });
    message += `Total Items: ${totalItems}`;
    window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
    clearCart();
    setCartItems([]);
  };

  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const MIN_PURCHASE = 80;
  const remaining = MIN_PURCHASE - total;

  if (!cartItems.length) {
    return (
      <motion.div
        style={{ textAlign: 'center', padding: '6rem 1.5rem' }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</p>
        <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 700, marginBottom: '0.75rem' }}>
          Your cart is empty
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Browse the collection and add something cosmic.
        </p>
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <Link to="/" className="btn btn-primary" style={{ padding: '0.85rem 2rem' }}>
            Browse Posters
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '5rem', paddingTop: '2rem' }}>
      <motion.h2
        style={{ fontSize: 'clamp(1.75rem, 5vw, 3rem)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '2.5rem' }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Your Cart
      </motion.h2>

      <AnimatePresence>
        {cartItems.map((item, index) => (
          <motion.div
            key={`${item.id}-${item.size}`}
            className="cart-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0, paddingBlock: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
          >
            <div className="cart-item-left">
              <img src={item.image} alt={item.name} className="cart-item-image" />
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.3rem' }}>{item.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  Size: {item.size}
                </p>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.75rem' }}>
                  ₹{item.price * item.quantity}
                </p>
                <div className="cart-qty">
                  <button onClick={() => handleUpdateQuantity(item.cartId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleUpdateQuantity(item.cartId, item.quantity + 1)}>+</button>
                </div>
              </div>
            </div>

            <motion.button
              className="cart-remove-btn"
              onClick={() => handleRemove(item.cartId)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Remove"
            >
              <Trash2 size={18} />
            </motion.button>
          </motion.div>
        ))}
      </AnimatePresence>

      <motion.div
        className="cart-footer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Order Total</p>
          <h3 style={{ fontWeight: 700, fontSize: '1.5rem' }}>₹{total}</h3>
          
          {remaining > 0 && (
            <p style={{ color: '#f87171', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>
              Add ₹{remaining} more to continue (Min. order ₹80)
            </p>
          )}
        </div>
        
        <motion.button
          className="btn btn-primary"
          style={{ padding: '0.9rem 2rem', fontSize: '0.9rem' }}
          onClick={handleBuyAll}
          disabled={remaining > 0}
          whileHover={remaining <= 0 ? { scale: 1.04 } : {}}
          whileTap={remaining <= 0 ? { scale: 0.96 } : {}}
        >
          {remaining > 0 ? `Minimum ₹${MIN_PURCHASE} Required` : 'Buy All via WhatsApp'}
        </motion.button>
      </motion.div>
    </div>
  );
}
