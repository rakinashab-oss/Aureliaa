/**
 * Order Service
 * Handles order submission and order lookup.
 * Designed with an async interface ready to connect to Firebase Firestore & Cloud Functions.
 */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const ORDERS_STORAGE_KEY = 'aureliaa_orders_v1';

export async function createOrder(orderPayload) {
  await delay(350);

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

  // Persist locally for the session/demo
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
  await delay(150);
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const found = existing.find((o) => o.orderId === orderId);
    return found || null;
  } catch (err) {
    console.warn('Failed to retrieve order', err);
    return null;
  }
}
