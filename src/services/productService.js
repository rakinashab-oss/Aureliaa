import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { PRODUCTS, CATEGORIES, BRANDS, SKIN_TYPES } from '../data/products';

/**
 * Product Service
 * Reads directly from Cloud Firestore with seamless fallback to static inventory.
 */

// In-memory cache for fast snappy loads
let cachedProducts = null;

export function invalidateProductsCache() {
  cachedProducts = null;
}

async function fetchAllProducts() {
  if (cachedProducts && cachedProducts.length > 0) {
    return cachedProducts;
  }
  try {
    const querySnapshot = await getDocs(collection(db, 'products'));
    if (!querySnapshot.empty) {
      const items = [];
      querySnapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() });
      });
      cachedProducts = items;
      return items;
    }
  } catch (err) {
    console.warn('Firestore products fetch error or offline, using bundled inventory:', err.message);
  }
  return [...PRODUCTS];
}

export async function getProducts(filters = {}) {
  let list = await fetchAllProducts();

  const {
    category,
    brand,
    skinType,
    minPrice,
    maxPrice,
    search,
    isBestseller,
    isNew,
    inStockOnly,
    onSaleOnly,
    sort
  } = filters;

  // Search filter
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q)
    );
  }

  // Category filter
  if (category && category !== 'all') {
    list = list.filter((p) => p.category?.toLowerCase() === category.toLowerCase());
  }

  // Brand filter
  if (brand && brand !== 'all') {
    list = list.filter((p) => p.brand?.toLowerCase() === brand.toLowerCase());
  }

  // Skin type filter
  if (skinType && skinType !== 'all') {
    list = list.filter((p) => p.skinTypes && p.skinTypes.includes(skinType));
  }

  // Price range filter
  if (minPrice !== undefined && minPrice !== null) {
    list = list.filter((p) => (p.salePrice || p.price) >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== null) {
    list = list.filter((p) => (p.salePrice || p.price) <= Number(maxPrice));
  }

  // Stock filter
  if (inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }

  // Sale filter
  if (onSaleOnly) {
    list = list.filter((p) => p.salePrice !== null && p.salePrice < p.price);
  }

  // Bestsellers
  if (isBestseller) {
    list = list.filter((p) => p.isBestseller);
  }

  // New arrivals
  if (isNew) {
    list = list.filter((p) => p.isNew);
  }

  // Sorting
  if (sort) {
    switch (sort) {
      case 'price-low':
        list.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
        break;
      case 'price-high':
        list.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
        break;
      case 'newest':
        list.sort((a, b) => (b.isNew === a.isNew ? 0 : b.isNew ? 1 : -1));
        break;
      case 'bestseller':
        list.sort((a, b) => (b.isBestseller === a.isBestseller ? 0 : b.isBestseller ? 1 : -1));
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
  }

  return list;
}

export async function getProductById(id) {
  try {
    const docRef = doc(db, 'products', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
  } catch (err) {
    console.warn(`Firestore getProductById error for ${id}:`, err.message);
  }
  const all = await fetchAllProducts();
  return all.find((p) => p.id === id) || null;
}

export async function getProductBySlug(slug) {
  try {
    const q = query(collection(db, 'products'), where('slug', '==', slug));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const docSnap = snapshot.docs[0];
      return { id: docSnap.id, ...docSnap.data() };
    }
  } catch (err) {
    console.warn(`Firestore getProductBySlug error for ${slug}:`, err.message);
  }
  const all = await fetchAllProducts();
  return all.find((p) => p.slug === slug) || null;
}

export async function getCategories() {
  return CATEGORIES;
}

export async function getBrands() {
  return BRANDS;
}

export async function getSkinTypes() {
  return SKIN_TYPES;
}

export async function getRelatedProducts(currentId, category, limit = 4) {
  const all = await fetchAllProducts();
  return all.filter((p) => p.id !== currentId && p.category === category).slice(0, limit);
}

export async function getBestsellers(limit = 6) {
  const all = await fetchAllProducts();
  return all.filter((p) => p.isBestseller).slice(0, limit);
}

export async function getNewArrivals(limit = 6) {
  const all = await fetchAllProducts();
  return all.filter((p) => p.isNew).slice(0, limit);
}
