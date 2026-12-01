import { collection, doc, setDoc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Order Service
 * Handles live order submission directly to Cloud Firestore.
 */

const ORDERS_STORAGE_KEY = 'aureliaa_orders_v1';

export async function createOrder(orderPayload) {
  // Generate an authentic boutique order reference
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = `AUR-${dateStr}-${randomSuffix}`;

  const fullOrder = {
    orderId,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
    deliveryEstimate: orderPayload.district?.toLowerCase() === 'dhaka' 
      ? '2 - 3 business days' 
      : '3 - 5 business days across Bangladesh',
    ...orderPayload
  };

  // 1. Try to persist directly in Firestore
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    await setDoc(orderDocRef, fullOrder);

    // Decrement inventory for items in Firestore
    if (orderPayload.items && Array.isArray(orderPayload.items)) {
      for (const item of orderPayload.items) {
        const targetId = item.productId || item.id;
        if (!targetId) continue;
        try {
          const productRef = doc(db, 'products', targetId);
          const pSnap = await getDoc(productRef);
          if (pSnap.exists()) {
            await updateDoc(productRef, {
              stock: increment(-Number(item.quantity || 1))
            });
          }
        } catch (stockErr) {
          console.warn('Could not decrement stock for item:', targetId, stockErr.message);
        }
      }
    }
  } catch (err) {
    console.warn('Firestore order save error (fallback to local):', err.message);
  }

  // 2. Always persist locally for immediate session viewing
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    existing.unshift(fullOrder);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(existing));
  } catch (err) {
    console.warn('Failed to persist order locally', err);
  }

  return {
    success: true,
    orderId,
    order: fullOrder
  };
}

export async function getOrderById(orderId) {
  // 1. Try Firestore
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderDocRef);
    if (orderSnap.exists()) {
      return { id: orderSnap.id, ...orderSnap.data() };
    }
  } catch (err) {
    console.warn('Firestore lookup error:', err.message);
  }

  // 2. Fallback to localStorage
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const found = existing.find((o) => o.orderId === orderId);
    return found || null;
  } catch (err) {
    return null;
  }
}
