import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { getProducts, addToCart, getAdminContact, getCategories } from '../store';

/* Shooting star component */
function ShootingStar({ delay, top, left }) {
  return (
    <motion.div
      className="star-trail"
      style={{ top, left, position: 'absolute', zIndex: 0 }}
      initial={{ x: 0, y: 0, opacity: 0, rotate: -45 }}
      animate={{ x: -400, y: 400, opacity: [0, 0.9, 0] }}
      transition={{
        duration: 2.2,
        repeat: Infinity,
        delay,
        ease: 'linear',
        repeatDelay: 3 + delay,
      }}
    />
  );
}

/* Feature card */
function FeatureCard({ icon, title, desc, delay }) {
  return (
    <motion.div
      className="feature-card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ scale: 1.03 }}
    >
      <div className="feature-icon">{icon}</div>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-desc">{desc}</p>
    </motion.div>
  );
}

/* Product card */
function ProductCard({ product, currentSize, onSizeChange, onAddToCart, onBuyNow, index }) {
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  
  const isCustomSelected = currentSize === 'Custom';
  
  const calculatePrice = () => {
    if (isCustomSelected) {
      const w = parseFloat(customWidth) || 0;
      const h = parseFloat(customHeight) || 0;
      if (w > 0 && h > 0) {
        const area = w * h;
        const rate = 0.5; // ₹0.5 per cm²
        return Math.max(parseFloat(product.basePrice) || 80, Math.round(area * rate));
      }
      return parseFloat(product.basePrice) || 80;
    }
    return product.prices[currentSize] || '--';
  };

  const currentPrice = calculatePrice();
  
  // Define premium types with icons
  const types = [
    { id: 'A3', label: 'A3 Poster', icon: '🖼️' },
    { id: 'A4', label: 'A4 Poster', icon: '🖼️' },
    { id: 'A5', label: 'A5 Poster', icon: '📸' },
    { id: 'MiniPolaroid', label: 'Mini Polaroid', icon: '📷' },
    { id: 'ATM', label: 'ATM Size', icon: '💳' },
    { id: 'Custom', label: 'Custom', icon: '📏', allowed: product.isCustomSizeAllowed }
  ];

  const availableTypes = types.filter(t => 
    (product.prices?.[t.id] && product.prices?.[t.id] > 0) || 
    (t.id === 'Custom' && product.isCustomSizeAllowed)
  );

  return (
    <motion.div
      className="product-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.08 }}
    >
      <img src={product.image} alt={product.name} className="product-image" />
      <div className="product-info">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 className="product-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</h3>
            <span className="product-tag">{product.category}</span>
          </div>
          {product.offer && <span className="product-offer" style={{ whiteSpace: 'nowrap' }}>{product.offer}</span>}
        </div>

        <div style={{ marginTop: '0.75rem' }}>
          <p style={{ fontSize: '0.6rem', color: 'var(--text-faint)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Choose Type</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
            {availableTypes.map(type => (
              <button
                key={type.id}
                onClick={() => onSizeChange(product.id, type.id)}
                className={`size-btn ${currentSize === type.id ? 'active' : ''}`}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  gap: '0.2rem',
                  padding: '0.5rem 0.25rem',
                  height: 'auto',
                  borderRadius: '10px'
                }}
              >
                <span style={{ fontSize: '1rem' }}>{type.icon}</span>
                <span style={{ fontSize: '0.55rem', fontWeight: 700 }}>{type.id}</span>
              </button>
            ))}
          </div>
        </div>

        {isCustomSelected && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }}
            style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="number" 
                placeholder="Width" 
                className="input-field" 
                style={{ fontSize: '0.75rem', padding: '0.4rem', marginBottom: 0, textAlign: 'center' }} 
                value={customWidth} 
                onChange={e => setCustomWidth(e.target.value)} 
              />
              <input 
                type="number" 
                placeholder="Height" 
                className="input-field" 
                style={{ fontSize: '0.75rem', padding: '0.4rem', marginBottom: 0, textAlign: 'center' }} 
                value={customHeight} 
                onChange={e => setCustomHeight(e.target.value)} 
              />
            </div>
          </motion.div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.6rem', color: 'var(--text-faint)' }}>Price</p>
            <span className="product-price" style={{ fontSize: '1.25rem' }}>₹{currentPrice}</span>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="btn-icon"
            style={{ width: '42px', height: '42px' }}
            onClick={() => {
              if (isCustomSelected && (!customWidth || !customHeight)) {
                alert('Enter dimensions (cm)');
                return;
              }
              onAddToCart(product, currentSize, currentPrice, customWidth, customHeight);
            }}
            disabled={!currentSize}
          >
            <ShoppingCart size={18} />
          </motion.button>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          className="btn-buy"
          style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem' }}
          onClick={() => {
            if (isCustomSelected && (!customWidth || !customHeight)) {
              alert('Enter dimensions (cm)');
              return;
            }
            onBuyNow(product, currentSize, currentPrice, customWidth, customHeight);
          }}
          disabled={!currentSize}
        >
          Buy Now
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedSizes, setSelectedSizes] = useState({});

  useEffect(() => { 
    const fetchData = async () => {
      try {
        const [allProducts, allCategories] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(allProducts);
        setCategories(['All', ...allCategories.map(c => typeof c === 'string' ? c : c.name)]);
      } catch (err) {
        console.error("Home data fetch failed:", err);
        setProducts([]);
        setCategories(['All']);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  const handleSizeChange = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product, size, price, customWidth, customHeight) => {
    if (!size) { alert('Please select a size first.'); return; }
    addToCart(product, size, price, customWidth, customHeight);
    alert(`Added ${product.name} to cart! ✅`);
  };

  const handleBuyNow = async (product, size, price, customWidth, customHeight) => {
    if (!size) { alert('Please select a size first.'); return; }
    if (price < 80) {
      alert(`Minimum purchase is ₹80. Current price: ₹${price}.\nPlease select a larger size or a custom dimension.`);
      return;
    }
    const contact = await getAdminContact();
    const sizeLabel = size === 'Custom' ? `${customWidth}x${customHeight}cm` : size;
    const message = `Hello, I want to order:\n\nProduct: ${product.name}\nSize: ${sizeLabel}\nPrice: ₹${price}\nImage: ${product.image}`;
    window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div>
      {/* ===== HERO ===== */}
      <section className="hero">
        {/* Stars */}
        <ShootingStar delay={0}   top="15%" left="85%" />
        <ShootingStar delay={1.5} top="35%" left="65%" />
        <ShootingStar delay={3}   top="10%" left="50%" />
        <ShootingStar delay={4.5} top="60%" left="90%" />

        <motion.p
          className="section-label"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Premium Poster Studio
        </motion.p>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          Aura Posters
        </motion.h1>

        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
        >
          Turn your vibe into something cosmic. Premium, minimalist B&W designs.
        </motion.p>

        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
        >
          <motion.a
            href="#products"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="btn btn-primary"
            style={{ padding: '0.85rem 2.25rem', fontSize: '0.9rem' }}
          >
            Shop Posters
          </motion.a>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
            <Link to="/custom" className="btn btn-outline" style={{ padding: '0.85rem 2.25rem', fontSize: '0.9rem' }}>
              Create Custom
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="section">
        <div className="container">
          <motion.p
            className="section-label text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Why Aura
          </motion.p>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Designed for your vibe
          </motion.h2>
          <p className="section-subtitle">
            Every poster is a mood. Pick yours, size it right, make it yours.
          </p>

          <div className="features-grid">
            <FeatureCard delay={0}    icon="🎨" title="Premium Designs"     desc="Curated B&W art from Abstract to Anime. Every print is a statement." />
            <FeatureCard delay={0.12} icon="✨" title="Custom Posters"      desc="Upload any image and transform it into a cosmic, framed masterpiece." />
            <FeatureCard delay={0.24} icon="🚀" title="Instant WhatsApp"   desc="Order directly via WhatsApp. No friction, no accounts, just art." />
          </div>
        </div>
      </section>

      <div className="divider" style={{ margin: '0 2.5rem' }} />

      {/* ===== PRODUCTS ===== */}
      <section id="products" className="section">
        <div className="container">
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            The Collection
          </motion.h2>

          {/* Category Filter */}
          <div className="category-bar">
            {categories.map((cat, i) => (
              <motion.button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`btn ${activeCategory === cat ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '0.5rem 1.1rem', fontSize: '0.75rem' }}
                whileTap={{ scale: 0.94 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                {cat}
              </motion.button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-faint)' }}>
              <p style={{ fontSize: '1.1rem' }}>No posters in this category yet.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  currentSize={selectedSizes[product.id] || null}
                  onSizeChange={handleSizeChange}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section" style={{ textAlign: 'center' }}>
        <div className="container">
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Ready to create?
          </motion.h2>
          <motion.p
            className="section-subtitle"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Upload your image and we'll turn it into premium poster art.
          </motion.p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
            <Link to="/custom" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}>
              Create Custom Poster
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
