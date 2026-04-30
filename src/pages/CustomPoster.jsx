import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload } from 'lucide-react';
import { CLOUDINARY_CONFIG } from '../config';
import { getAdminContact } from '../store';

export default function CustomPoster() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [size, setSize] = useState('A4');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImageFile(file); setPreview(URL.createObjectURL(file)); }
  };

  const calculatePrice = () => {
    if (size === 'A5' || size === 'MiniPolaroid') return 80;
    if (size === 'A3') return 180;
    if (size === 'A4') return 120;
    if (size === 'ATM') return 50;
    if (size === 'Custom') {
      const w = parseFloat(width) || 0;
      const h = parseFloat(height) || 0;
      if (w > 0 && h > 0) return Math.max(80, Math.round(w * h * 0.5));
      return 80;
    }
    return 120;
  };

  const currentPrice = calculatePrice();

  const types = [
    { id: 'A3', icon: '🖼️', label: 'A3 Poster' },
    { id: 'A4', icon: '🖼️', label: 'A4 Poster' },
    { id: 'A5', icon: '📸', label: 'A5 Poster' },
    { id: 'MiniPolaroid', icon: '📷', label: 'Mini Polaroid' },
    { id: 'ATM', icon: '💳', label: 'ATM Size' },
    { id: 'Custom', icon: '📏', label: 'Custom' }
  ];

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`, { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) {
      console.error('Cloudinary Error Details:', data);
      throw new Error(data.error?.message || 'Cloudinary API Error');
    }
    return data.secure_url;
  };

  const handleBuy = async (platform) => {
    if (!imageFile) { alert('Please upload an image first.'); return; }
    if (size === 'Custom' && (!width || !height)) { alert('Please enter dimensions.'); return; }
    
    if (imageFile.size > 2 * 1024 * 1024) {
      alert("Image is too large! Max size is 2MB for faster ordering.");
      return;
    }

    if (currentPrice < 80) {
      alert(`Minimum order value is ₹80. Please increase your custom size dimensions.`);
      return;
    }
    setUploading(true);
    try {
      const imageUrl = await uploadToCloudinary(imageFile);
      const contact = await getAdminContact();
      const sizeLabel = size === 'Custom' ? `${width}x${height}cm` : size;
      const message = `Hello, I want to order a Custom Poster:\n\nType: ${sizeLabel}\nPrice: ₹${currentPrice}\nImage: ${imageUrl}`;
      
      if (platform === 'whatsapp') {
        window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
      } else {
        window.open(`https://instagram.com/${contact.instagram}`, '_blank');
      }
    } catch (err) {
      alert(`Failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '5rem', paddingTop: '2rem' }}>
      <motion.p
        className="section-label"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
      >
        Make it yours
      </motion.p>
      <motion.h2
        style={{ fontSize: 'clamp(1.75rem, 5vw, 3rem)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '2.5rem' }}
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
      >
        Custom Poster
      </motion.h2>

      <div className="two-col-grid">

        {/* Preview Panel */}
        <motion.div
          className="panel"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', background: 'rgba(255,255,255,0.03)' }}
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
        >
          {preview ? (
            <motion.img
              src={preview}
              alt="Preview"
              style={{ maxWidth: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: '10px' }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            />
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-faint)' }}>
              <Upload size={48} style={{ margin: '0 auto 1rem' }} />
              <p style={{ fontSize: '0.9rem' }}>Your poster preview appears here</p>
            </div>
          )}
        </motion.div>

        {/* Controls Panel */}
        <motion.div
          className="panel"
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
        >
          <label className="section-label" style={{ display: 'block', fontSize: '0.65rem' }}>Select Product Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
            {types.map(t => (
              <button
                key={t.id}
                onClick={() => setSize(t.id)}
                className={`size-btn ${size === t.id ? 'active' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', padding: '0.75rem 0.25rem', height: 'auto' }}
              >
                <span style={{ fontSize: '1.25rem' }}>{t.icon}</span>
                <span style={{ fontSize: '0.6rem', fontWeight: 700 }}>{t.label}</span>
              </button>
            ))}
          </div>

          {size === 'Custom' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <input type="number" placeholder="Width (cm)" className="input-field" style={{ marginBottom: 0 }} value={width} onChange={e => setWidth(e.target.value)} />
                <input type="number" placeholder="Height (cm)" className="input-field" style={{ marginBottom: 0 }} value={height} onChange={e => setHeight(e.target.value)} />
              </div>
            </motion.div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <p className="section-label">Estimated Price</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>₹{currentPrice}</p>
          </div>

          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Upload Your Image</label>
          <input type="file" accept="image/*" onChange={handleFileChange} className="input-field" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            <motion.button
              className="btn btn-primary btn-full"
              style={{ padding: '0.9rem' }}
              onClick={() => handleBuy('whatsapp')}
              disabled={uploading || !imageFile}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              {uploading ? 'Processing...' : 'Order via WhatsApp'}
            </motion.button>
            <motion.button
              className="btn btn-outline btn-full"
              style={{ padding: '0.9rem' }}
              onClick={() => handleBuy('instagram')}
              disabled={uploading || !imageFile}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              Order via Instagram
            </motion.button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
