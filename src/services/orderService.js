import { doc, setDoc, getDoc, updateDoc, increment, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Order Service
 * Handles live order submission and privacy-safe public order tracking via Cloud Firestore.
 */

const ORDERS_STORAGE_KEY = 'aureliaa_orders_v1';

function normalizePaymentMethod(rawMethod) {
  const m = String(rawMethod || 'cod').toLowerCase();
  if (m.includes('bkash')) return 'bkash';
  if (m.includes('nagad')) return 'nagad';
  return 'cod';
}

export function buildOrderTrackingPayload(order, overrideStatus) {
  const orderId = order.orderId || order.id;
  const district = order.customer?.district || order.district || 'Dhaka';
  const isDhaka = district.toLowerCase().includes('dhaka');
  const deliveryEstimate =
    order.deliveryEstimate ||
    (isDhaka ? '2 - 3 business days' : '3 - 5 business days across Bangladesh');

  const items = Array.isArray(order.items) ? order.items : [];
  const itemCount = Math.max(
    1,
    items.reduce((sum, it) => sum + Number(it.quantity || 1), 0)
  );
  const totalAmount = Number(
    order.pricing?.totalAmount ?? order.totalAmount ?? order.total ?? 1
  );

  const nowIso = new Date().toISOString();

  return {
    orderId,
    status: overrideStatus || order.status || 'Confirmed',
    district,
    deliveryEstimate,
    paymentMethod: normalizePaymentMethod(order.payment?.method || order.paymentMethod),
    itemCount,
    totalAmount: totalAmount > 0 ? totalAmount : 1,
    createdAt: order.createdAt || nowIso,
    updatedAt: nowIso
  };
}

export async function createOrder(orderPayload) {
  // Generate an authentic boutique order reference
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = `AUR-${dateStr}-${randomSuffix}`;

  const district = orderPayload.customer?.district || orderPayload.district || 'Dhaka';
  const isDhaka = district.toLowerCase().includes('dhaka');
  const createdAt = new Date().toISOString();

  const fullOrder = {
    orderId,
    status: 'Confirmed',
    createdAt,
    deliveryEstimate: isDhaka
      ? '2 - 3 business days'
      : '3 - 5 business days across Bangladesh',
    ...orderPayload
  };

  // 1. Persist private order and public non-PII tracking projection in Firestore
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    await setDoc(orderDocRef, fullOrder);

    try {
      const trackingPayload = buildOrderTrackingPayload(fullOrder, 'Confirmed');
      await setDoc(doc(db, 'orderTracking', orderId), trackingPayload);
    } catch (trackErr) {
      console.warn('Could not save order tracking projection:', trackErr.message);
    }

    // Decrement inventory for items in Firestore (requires admin/function rules if locked)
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

export async function trackOrderById(orderId) {
  const cleanId = String(orderId || '').trim().toUpperCase();
  if (!cleanId) return null;

  try {
    const trackSnap = await getDoc(doc(db, 'orderTracking', cleanId));
    if (trackSnap.exists()) {
      return trackSnap.data();
    }
  } catch (err) {
    console.warn('Firestore tracking lookup error:', err.message);
  }

  // Fallback to local session order if created offline/locally
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const found = existing.find((o) => (o.orderId || '').toUpperCase() === cleanId);
    if (found) {
      return buildOrderTrackingPayload(found);
    }
  } catch (err) {
    return null;
  }

  return null;
}

export function subscribeToOrderTracking(orderId, onUpdate, onError) {
  const cleanId = String(orderId || '').trim().toUpperCase();
  if (!cleanId) return () => {};

  const docRef = doc(db, 'orderTracking', cleanId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onUpdate(snapshot.data());
      }
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
