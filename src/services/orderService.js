import { doc, setDoc, getDoc, updateDoc, runTransaction, onSnapshot } from 'firebase/firestore';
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

  const rawCustomer = orderPayload.customer || {};
  const sanitizedOrderPayload = {
    ...orderPayload,
    customer: {
      fullName: String(rawCustomer.fullName || orderPayload.customerName || 'Customer').trim().slice(0, 100),
      phone: String(rawCustomer.phone || orderPayload.phone || '').trim().slice(0, 30),
      email: String(rawCustomer.email || '').trim().slice(0, 150),
      district: String(district).trim().slice(0, 80),
      address: String(rawCustomer.address || orderPayload.address || '').trim().slice(0, 500),
      notes: String(rawCustomer.notes || '').trim().slice(0, 500)
    },
    items: (Array.isArray(orderPayload.items) ? orderPayload.items : []).map((it) => ({
      productId: String(it.productId || it.id || 'item'),
      slug: String(it.slug || ''),
      name: String(it.name || 'Product').slice(0, 200),
      brand: String(it.brand || 'Aureliaa').slice(0, 100),
      size: String(it.size || 'Standard').slice(0, 50),
      quantity: Math.max(1, Number(it.quantity || 1)),
      unitPrice: Math.max(1, Number(it.unitPrice ?? it.price ?? 1)),
      total: Math.max(1, Number(it.total ?? (it.unitPrice || it.price || 1) * (it.quantity || 1)))
    }))
  };

  const fullOrder = {
    orderId,
    status: 'Confirmed',
    stockSynced: false,
    createdAt,
    deliveryEstimate: isDhaka
      ? '2 - 3 business days'
      : '3 - 5 business days across Bangladesh',
    ...sanitizedOrderPayload
  };

  // 1. Persist private order and public non-PII tracking projection in Firestore
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    await setDoc(orderDocRef, fullOrder);
  } catch (err) {
    console.error('Firestore order save failed:', err);
    return {
      success: false,
      error: 'Could not submit order to server. Please check your internet connection or details and try again.'
    };
  }

  try {
    const trackingPayload = buildOrderTrackingPayload(fullOrder, 'Confirmed');
    await setDoc(doc(db, 'orderTracking', orderId), trackingPayload);
  } catch (trackErr) {
    console.warn('Could not save order tracking projection:', trackErr.message);
  }

  // Fire-and-forget serverless notification (Telegram / Email if configured in Vercel)
  if (typeof fetch === 'function') {
    fetch('/api/notify-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullOrder)
    }).catch(() => {});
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

/**
 * Atomically deducts or restores product stock in Firestore for a given order
 * and marks `stockSynced` on `orders/{orderId}` (intended for authenticated admin).
 */
export async function syncOrderStockInTransaction(order, direction = 'deduct') {
  const orderId = order?.orderId || order?.id;
  if (!orderId) return false;

  const items = Array.isArray(order.items) ? order.items : [];
  const orderRef = doc(db, 'orders', orderId);

  return runTransaction(db, async (transaction) => {
    const orderSnap = await transaction.get(orderRef);
    if (!orderSnap.exists()) return false;

    const currentOrder = orderSnap.data();
    if (direction === 'deduct' && currentOrder.stockSynced === true) return false;
    if (direction === 'restore' && currentOrder.stockSynced !== true) return false;

    // Read all referenced product docs first (Firestore transaction requirement)
    const productUpdates = [];
    for (const item of items) {
      const targetId = item.productId || item.id;
      if (!targetId) continue;
      const productRef = doc(db, 'products', targetId);
      const pSnap = await transaction.get(productRef);
      if (!pSnap.exists()) continue;

      const qty = Math.max(1, Number(item.quantity || 1));
      const currentStock = Number(pSnap.data().stock || 0);
      const nextStock =
        direction === 'deduct'
          ? Math.max(0, currentStock - qty)
          : currentStock + qty;

      productUpdates.push({ productRef, nextStock });
    }

    // Apply all writes after reads
    for (const { productRef, nextStock } of productUpdates) {
      transaction.update(productRef, { stock: nextStock });
    }
    transaction.update(orderRef, { stockSynced: direction === 'deduct' });
    return true;
  });
}
