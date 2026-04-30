/* ===========================
   AURA STORE — Zero-Failure Data Management
   Shared Database using Supabase with Local Fallback
   =========================== */
import { supabase } from "./supabase";
import { ADMIN_CREDENTIALS } from "./config";

// Helper to check if Supabase is actually connected/ready
const isDBReady = async () => {
  try {
    const { error } = await supabase.from('posters').select('id').limit(1);
    return !error;
  } catch { return false; }
};

// --- POSTERS ---
export const getProducts = async () => {
  try {
    const { data, error } = await supabase.from('posters').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(p => ({ ...p, name: p.title, prices: p.pricing }));
  } catch (err) {
    console.warn("DB not ready, using local memory.");
    const local = localStorage.getItem('aura_posters_fallback');
    return local ? JSON.parse(local) : [];
  }
};

export const saveProduct = async (product) => {
  try {
    const { id, name, prices, ...rest } = product;
    const posterData = { ...rest, title: name, pricing: prices };

    if (id) {
      const { data, error } = await supabase.from('posters').update(posterData).eq('id', id).select();
      if (error) throw error;
      return data[0];
    } else {
      const { data, error } = await supabase.from('posters').insert([posterData]).select();
      if (error) throw error;
      return data[0];
    }
  } catch (err) {
    // Fallback to LocalStorage
    const local = JSON.parse(localStorage.getItem('aura_posters_fallback') || '[]');
    const { id, name, prices, ...rest } = product;
    const newPoster = { ...rest, id: id || Date.now().toString(), title: name, name, pricing: prices, prices };
    
    let updated;
    if (id) {
      updated = local.map(p => p.id === id ? newPoster : p);
    } else {
      updated = [newPoster, ...local];
    }
    localStorage.setItem('aura_posters_fallback', JSON.stringify(updated));
    return newPoster;
  }
};

export const deleteProduct = async (id) => {
  try {
    const { error } = await supabase.from('posters').delete().eq('id', id);
    if (error) throw error;
  } catch (err) {
    const local = JSON.parse(localStorage.getItem('aura_posters_fallback') || '[]');
    const updated = local.filter(p => p.id !== id);
    localStorage.setItem('aura_posters_fallback', JSON.stringify(updated));
  }
};

// --- CATEGORIES ---
export const getCategories = async () => {
  try {
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw error;
    return data || [];
  } catch {
    return ['Abstract', 'Anime', 'Minimal', 'Movies', 'Quotes'].map(n => ({ id: n, name: n }));
  }
};

export const saveCategory = async (name) => {
  try {
    const { data, error } = await supabase.from('categories').insert([{ name }]).select();
    if (error) throw error;
    return data[0];
  } catch { return { id: name, name }; }
};

export const deleteCategory = async (id) => {
  try {
    await supabase.from('categories').delete().eq('id', id);
  } catch { /* Ignore */ }
};

// --- AUTH & MISC ---
export const loginUser = async (username, password) => {
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    const user = { username, role: 'admin' };
    localStorage.setItem('aura_user', JSON.stringify(user));
    return { success: true, user };
  }
  return { success: false, message: 'Invalid username or password.' };
};

export const getUserInfo = () => JSON.parse(localStorage.getItem('aura_user') || 'null');
export const logoutUser = () => localStorage.removeItem('aura_user');

export const getAdminContact = async () => {
  try {
    const { data, error } = await supabase.from('settings').select('*').eq('key', 'admin_contact').single();
    return { whatsapp: data?.value || "919057885444" };
  } catch { return { whatsapp: "919057885444" }; }
};

export const saveAdminContact = async (val) => {
  try {
    await supabase.from('settings').upsert({ key: 'admin_contact', value: val });
  } catch { /* Ignore */ }
};

export const getCart = () => JSON.parse(localStorage.getItem('aura_cart') || '[]');
export const addToCart = (product, size, price, customWidth, customHeight) => {
  const cart = getCart();
  cart.push({ ...product, size, price, customWidth, customHeight, quantity: 1, cartId: Date.now() });
  localStorage.setItem('aura_cart', JSON.stringify(cart));
};
export const removeFromCart = (cartId) => {
  const updated = getCart().filter(i => i.cartId !== cartId);
  localStorage.setItem('aura_cart', JSON.stringify(updated));
};
export const updateCartQuantity = (cartId, qty) => {
  const updated = getCart().map(i => i.cartId === cartId ? { ...i, quantity: Math.max(1, qty) } : i);
  localStorage.setItem('aura_cart', JSON.stringify(updated));
};
export const clearCart = () => localStorage.removeItem('aura_cart');
