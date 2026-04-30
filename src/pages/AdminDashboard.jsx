import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Trash2, Edit, Plus, X, Check } from 'lucide-react';
import { CLOUDINARY_CONFIG, SUPABASE_CONFIG } from '../config';
import { 
  saveProduct, 
  getProducts, 
  deleteProduct, 
  getUserInfo, 
  getAdminContact, 
  saveAdminContact,
  getCategories,
  saveCategory,
  deleteCategory
} from '../store';

export default function AdminDashboard() {
  const navigate = useNavigate();

  // --- STATE ---
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  
  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [basePrice, setBasePrice] = useState(80);
  const [prices, setPrices] = useState({});
  const [offer, setOffer] = useState('');
  const [isCustomSizeAllowed, setIsCustomSizeAllowed] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [newCategory, setNewCategory] = useState('');
  const [contact, setContact] = useState('');

  // --- CONFIG CHECK ---
  const isCloudinaryReady = CLOUDINARY_CONFIG.cloudName !== "" && CLOUDINARY_CONFIG.uploadPreset !== "";
  const isSupabaseReady = SUPABASE_CONFIG.url !== "YOUR_SUPABASE_URL";

  useEffect(() => {
    const user = getUserInfo();
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    refreshData();
  }, [navigate]);

  const refreshData = async () => {
    try {
      const [allProducts, cats, savedContact] = await Promise.all([
        getProducts(),
        getCategories(),
        getAdminContact()
      ]);
      setProducts(allProducts || []);
      setCategories(cats || []);
      if (savedContact) setContact(savedContact.whatsapp || savedContact);
    } catch (err) {
      console.warn("Refresh failed, staying in Offline Mode.");
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`, { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
    return data.secure_url;
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('🚀 Initializing...');
    try {
      let imageUrl = editingProduct?.image || '';
      if (imageFile) {
        setStatusMsg('☁️ Uploading Image...');
        imageUrl = await uploadToCloudinary(imageFile);
      }
      
      setStatusMsg('💾 Saving to Supabase...');
      await saveProduct({
        id: editingProduct?.id,
        name, category, prices, basePrice, isCustomSizeAllowed, offer, image: imageUrl
      });

      alert('Success! ✅');
      setShowModal(false);
      refreshData();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
      setStatusMsg('');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this poster?')) return;
    try {
      await deleteProduct(id);
      refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!newCategory) return;
    try {
      await saveCategory(newCategory);
      setNewCategory('');
      refreshData();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="admin-layout" style={{ background: '#000', minHeight: '100vh', color: '#fff', padding: '2rem' }}>
      <div className="container">
        <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-faint)' }}>Manage your cosmic collection</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => setActiveTab('products')} className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-outline'}`}>Posters</button>
            <button onClick={() => setActiveTab('categories')} className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-outline'}`}>Categories</button>
            <button onClick={() => setActiveTab('settings')} className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-outline'}`}>Settings</button>
          </div>
        </header>

        {(!isCloudinaryReady || !isSupabaseReady) && (
          <div className="panel" style={{ borderColor: '#facc15', background: 'rgba(250, 204, 21, 0.05)', marginBottom: '2rem' }}>
            <strong style={{ color: '#facc15' }}>💡 Configuration Mode:</strong>
            <ul style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: '#aaa' }}>
              {!isCloudinaryReady && <li>Images will be local-only until Cloudinary is set.</li>}
              {!isSupabaseReady && <li>Database is in 'Offline Mode' (LocalStorage).</li>}
            </ul>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="admin-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Active Posters ({products?.length || 0})</h2>
              <button onClick={() => { setEditingProduct(null); setName(''); setCategory(categories[0]?.name || ''); setPrices({}); setShowModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={18} /> Add Poster
              </button>
            </div>

            <div className="product-grid">
              {products?.map((p) => (
                <div key={p.id} className="product-card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
                  <img src={p.image} alt="" style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>{p.name || p.title}</h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => { 
                      setEditingProduct(p); 
                      setName(p.name || p.title); 
                      setCategory(p.category); 
                      setPrices(p.prices || p.pricing || {}); 
                      setBasePrice(p.basePrice); 
                      setIsCustomSizeAllowed(p.isCustomSizeAllowed || false);
                      setShowModal(true); 
                    }} className="btn btn-outline" style={{ flex: 1, padding: '0.5rem' }}><Edit size={14} /></button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-outline" style={{ flex: 1, padding: '0.5rem', borderColor: '#ff4444', color: '#ff4444' }}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="panel">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>Categories</h2>
            <form onSubmit={handleSaveCategory} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <input type="text" value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="New category name..." className="input-field" style={{ marginBottom: 0 }} />
              <button type="submit" className="btn btn-primary">Add</button>
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {categories?.map((cat) => (
                <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', border: '1px solid var(--border)' }}>
                  <span>{cat.name || cat}</span>
                  <button onClick={() => deleteCategory(cat.id || cat)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer' }}><X size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="panel">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>General Settings</h2>
            <div style={{ maxWidth: '400px' }}>
              <label className="section-label">Admin WhatsApp Number</label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input type="text" value={contact} onChange={e => setContact(e.target.value)} className="input-field" style={{ marginBottom: 0 }} />
                <button onClick={() => { saveAdminContact(contact); alert('Saved! ✅'); }} className="btn btn-primary">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="modal-content" style={{ background: '#111', padding: '2rem', borderRadius: '20px', width: '100%', maxWidth: '500px', border: '1px solid var(--border)' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>{editingProduct ? 'Edit Poster' : 'Add New Poster'}</h2>
            <form onSubmit={handleSaveProduct}>
              <input type="text" placeholder="Poster Name" className="input-field" value={name} onChange={e => setName(e.target.value)} required />
              <select className="input-field" value={category} onChange={e => setCategory(e.target.value)}>
                {categories?.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <input type="number" placeholder="A3 Price" className="input-field" value={prices.A3 || ''} onChange={e => setPrices({...prices, A3: parseInt(e.target.value)})} />
                <input type="number" placeholder="A4 Price" className="input-field" value={prices.A4 || ''} onChange={e => setPrices({...prices, A4: parseInt(e.target.value)})} />
                <input type="number" placeholder="A5 Price" className="input-field" value={prices.A5 || ''} onChange={e => setPrices({...prices, A5: parseInt(e.target.value)})} />
                <input type="number" placeholder="Mini Polaroid" className="input-field" value={prices.MiniPolaroid || ''} onChange={e => setPrices({...prices, MiniPolaroid: parseInt(e.target.value)})} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '10px' }}>
                <input type="checkbox" id="allowCustom" checked={isCustomSizeAllowed} onChange={e => setIsCustomSizeAllowed(e.target.checked)} />
                <label htmlFor="allowCustom" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>Allow Custom Size (Auto-calculate based on ₹0.5/sq cm)</label>
              </div>
              <input type="file" className="input-field" onChange={e => setImageFile(e.target.files[0])} />
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{statusMsg || 'Save Poster'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
