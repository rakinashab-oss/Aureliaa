/**
 * Cart Service
 * Abstracts cart persistence (currently localStorage, prepared for future Firebase user syncing)
 */

const STORAGE_KEY = 'aureliaa_cart_v1';

export async function getStoredCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('Could not read cart from localStorage', err);
    return [];
  }
}

export async function saveStoredCart(cartItems) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    return true;
  } catch (err) {
    console.warn('Could not save cart to localStorage', err);
    return false;
  }
}

export async function clearStoredCart() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.warn('Could not clear cart', err);
    return false;
  }
}
