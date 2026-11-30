// Script to upload the 24 products into Firebase Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { PRODUCTS } from './src/data/products.js';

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

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

async function seed() {
  console.log(`Starting to seed ${PRODUCTS.length} products to Firestore database...`);
  let count = 0;
  for (const product of PRODUCTS) {
    try {
      await setDoc(doc(db, 'products', product.id), product);
      count++;
      console.log(`[${count}/${PRODUCTS.length}] ✓ Uploaded: ${product.name}`);
      await delay(200);
    } catch (err) {
      console.error(`✗ Error uploading ${product.name}:`, err.message);
    }
  }
  console.log(`Finished! Successfully uploaded: ${count} of ${PRODUCTS.length} products.`);
  process.exit(0);
}

seed();
