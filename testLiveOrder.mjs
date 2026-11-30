import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testOrder() {
  const testOrderId = `AUR-TEST-${Date.now().toString().slice(-4)}`;
  const testOrder = {
    orderId: testOrderId,
    customerName: 'Test Customer (Aureliaa)',
    phone: '+880 1700-000000',
    address: 'Gulshan 2, Dhaka',
    district: 'Dhaka',
    paymentMethod: 'Cash on Delivery',
    totalAmount: 1850,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
    items: [
      { id: 'aur-001', name: 'Hydrating Facial Cleanser 236ml', quantity: 1, price: 1850 }
    ]
  };

  console.log(`Testing order creation with ID: ${testOrderId}...`);
  await setDoc(doc(db, 'orders', testOrderId), testOrder);
  const snap = await getDoc(doc(db, 'orders', testOrderId));
  if (snap.exists()) {
    console.log(`✓ Order successfully verified in Firestore! Customer: ${snap.data().customerName}, Total: ৳${snap.data().totalAmount}`);
  }
  process.exit(0);
}

testOrder();
