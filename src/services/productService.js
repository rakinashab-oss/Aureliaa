import { PRODUCTS, CATEGORIES, BRANDS, SKIN_TYPES } from '../data/products';

/**
 * Product Service
 * Encapsulates all data access for products.
 * Structured with async contracts so this can be swapped with Firebase Firestore seamlessly later.
 */

// Simulated network delay for realistic async behavior (e.g. 50-120ms)
const delay = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getProducts(filters = {}) {
  await delay();
  let list = [...PRODUCTS];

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
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }

  // Category filter
  if (category && category !== 'all') {
    list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  // Brand filter
  if (brand && brand !== 'all') {
    list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }

  // Skin type filter
  if (skinType && skinType !== 'all') {
    list = list.filter((p) => p.skinTypes.includes(skinType));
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
        // default relevance / id
        break;
    }
  }

  return list;
}

export async function getProductById(id) {
  await delay();
  const product = PRODUCTS.find((p) => p.id === id);
  return product || null;
}

export async function getProductBySlug(slug) {
  await delay();
  const product = PRODUCTS.find((p) => p.slug === slug);
  return product || null;
}

export async function getCategories() {
  await delay();
  return CATEGORIES;
}

export async function getBrands() {
  await delay();
  return BRANDS;
}

export async function getSkinTypes() {
  await delay();
  return SKIN_TYPES;
}

export async function getRelatedProducts(currentId, category, limit = 4) {
  await delay();
  return PRODUCTS.filter((p) => p.id !== currentId && p.category === category).slice(0, limit);
}

export async function getBestsellers(limit = 6) {
  await delay();
  return PRODUCTS.filter((p) => p.isBestseller).slice(0, limit);
}

export async function getNewArrivals(limit = 6) {
  await delay();
  return PRODUCTS.filter((p) => p.isNew).slice(0, limit);
}
