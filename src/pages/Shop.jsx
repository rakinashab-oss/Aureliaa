import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, SlidersHorizontal, ChevronDown, RotateCcw } from 'lucide-react';
import { ProductCard } from '../components/product/ProductCard';
import { getProducts, getCategories, getBrands, getSkinTypes } from '../services/productService';

export function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [skinTypes, setSkinTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Read current filters from URL params or default
  const selectedCategory = searchParams.get('category') || 'all';
  const selectedBrand = searchParams.get('brand') || 'all';
  const selectedSkinType = searchParams.get('skinType') || 'all';
  const selectedSort = searchParams.get('sort') || 'recommended';
  const searchQuery = searchParams.get('search') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const onSaleOnly = searchParams.get('sale') === 'true';
  const maxPriceParam = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 6500;

  // Load filter metadata
  useEffect(() => {
    async function initMeta() {
      const [cats, brs, skins] = await Promise.all([
        getCategories(),
        getBrands(),
        getSkinTypes()
      ]);
      setCategories(cats);
      setBrands(brs);
      setSkinTypes(skins);
    }
    initMeta();
  }, []);

  // Fetch products based on active filters
  useEffect(() => {
    async function loadFilteredProducts() {
      setIsLoading(true);
      const data = await getProducts({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        brand: selectedBrand !== 'all' ? selectedBrand : undefined,
        skinType: selectedSkinType !== 'all' ? selectedSkinType : undefined,
        maxPrice: maxPriceParam,
        search: searchQuery,
        inStockOnly,
        onSaleOnly,
        sort: selectedSort
      });
      setProducts(data);
      setIsLoading(false);
    }
    loadFilteredProducts();
  }, [
    selectedCategory,
    selectedBrand,
    selectedSkinType,
    maxPriceParam,
    searchQuery,
    inStockOnly,
    onSaleOnly,
    selectedSort
  ]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    selectedSkinType !== 'all' ||
    inStockOnly ||
    onSaleOnly ||
    maxPriceParam < 6500 ||
    Boolean(searchQuery);

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 sm:py-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title & Breadcrumb Header */}
        <div className="border-b border-[#EAE3D9] pb-6 mb-8">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
            Curated Formulations
          </p>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1D1B] font-normal">
              {searchQuery ? `Search Results for "${searchQuery}"` : 'Skincare &amp; Beauty Catalog'}
            </h1>
            <span className="text-xs text-[#7A736B] font-sans">
              Showing {products.length} {products.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {/* Filter Bar: Mobile Trigger & Desktop Sort */}
        <div className="grid grid-cols-2 lg:flex items-center justify-between pb-5 sm:pb-6 mb-5 sm:mb-6 border-b border-[#EAE3D9] gap-2.5 sm:gap-4">
          {/* Mobile Filter Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center justify-center gap-2 text-xs uppercase tracking-wider font-sans font-medium text-[#1E1D1B] bg-[#F2ECE5] px-3 py-2.5 rounded-[2px] border border-[#E0D8CE] w-full"
          >
            <SlidersHorizontal size={14} />
            Filters {hasActiveFilters && '• Active'}
          </button>

          {/* Active Filter Pills (Desktop) */}
          <div className="hidden lg:flex flex-wrap items-center gap-2 flex-1">
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#F2ECE5] text-[#1E1D1B] px-3 py-1 rounded-[2px] border border-[#E2DAD0]">
                Category: {selectedCategory}
                <button type="button" onClick={() => updateParam('category', 'all')}><X size={12} /></button>
              </span>
            )}
            {selectedBrand !== 'all' && (
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#F2ECE5] text-[#1E1D1B] px-3 py-1 rounded-[2px] border border-[#E2DAD0]">
                Brand: {selectedBrand}
                <button type="button" onClick={() => updateParam('brand', 'all')}><X size={12} /></button>
              </span>
            )}
            {selectedSkinType !== 'all' && (
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#F2ECE5] text-[#1E1D1B] px-3 py-1 rounded-[2px] border border-[#E2DAD0]">
                Skin: {selectedSkinType}
                <button type="button" onClick={() => updateParam('skinType', 'all')}><X size={12} /></button>
              </span>
            )}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#F2ECE5] text-[#1E1D1B] px-3 py-1 rounded-[2px] border border-[#E2DAD0]">
                In Stock Only
                <button type="button" onClick={() => updateParam('inStock', false)}><X size={12} /></button>
              </span>
            )}
            {onSaleOnly && (
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#F2ECE5] text-[#1E1D1B] px-3 py-1 rounded-[2px] border border-[#E2DAD0]">
                On Sale
                <button type="button" onClick={() => updateParam('sale', false)}><X size={12} /></button>
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-[#9E6D65] hover:underline underline-offset-2 ml-2"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
            <label htmlFor="shop-sort" className="text-xs text-[#7A736B] hidden sm:inline">Sort by:</label>
            <div className="relative w-full lg:w-auto">
              <select
                id="shop-sort"
                value={selectedSort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="w-full lg:w-auto appearance-none bg-[#FAF8F5] border border-[#D5CCC0] text-xs font-sans text-[#1E1D1B] py-2.5 lg:py-2 pl-3 pr-8 rounded-[2px] focus:outline-none focus:border-[#9E6D65] cursor-pointer"
              >
                <option value="recommended">Featured / Curated</option>
                <option value="bestseller">Bestsellers</option>
                <option value="newest">New Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name-asc">Alphabetical (A - Z)</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#7A736B]" />
            </div>
          </div>
        </div>

        {/* Layout: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-1 space-y-6">
            
            {/* Category Filter */}
            <div className="pb-5 border-b border-[#EAE3D9]">
              <h3 className="font-serif text-base text-[#1E1D1B] mb-3">Category</h3>
              <div className="space-y-1.5 text-xs text-[#59524A]">
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  className={`w-full text-left py-1 transition-colors ${
                    selectedCategory === 'all' ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateParam('category', c.slug)}
                    className={`w-full text-left py-1 transition-colors ${
                      selectedCategory === c.slug ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="pb-5 border-b border-[#EAE3D9]">
              <h3 className="font-serif text-base text-[#1E1D1B] mb-3">Brand</h3>
              <div className="space-y-1.5 text-xs text-[#59524A]">
                <button
                  type="button"
                  onClick={() => updateParam('brand', 'all')}
                  className={`w-full text-left py-1 transition-colors ${
                    selectedBrand === 'all' ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                  }`}
                >
                  All Brands
                </button>
                {brands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => updateParam('brand', b)}
                    className={`w-full text-left py-1 transition-colors ${
                      selectedBrand === b ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Type Filter */}
            <div className="pb-5 border-b border-[#EAE3D9]">
              <h3 className="font-serif text-base text-[#1E1D1B] mb-3">Skin Type</h3>
              <div className="space-y-1.5 text-xs text-[#59524A]">
                <button
                  type="button"
                  onClick={() => updateParam('skinType', 'all')}
                  className={`w-full text-left py-1 transition-colors ${
                    selectedSkinType === 'all' ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                  }`}
                >
                  All Skin Types
                </button>
                {skinTypes.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateParam('skinType', st.id)}
                    className={`w-full text-left py-1 transition-colors ${
                      selectedSkinType === st.id ? 'text-[#9E6D65] font-semibold' : 'hover:text-[#1E1D1B]'
                    }`}
                  >
                    {st.label} Skin
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="pb-5 border-b border-[#EAE3D9]">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-serif text-base text-[#1E1D1B]">Max Price</h3>
                <span className="text-xs font-medium text-[#1E1D1B]">৳{maxPriceParam}</span>
              </div>
              <input
                type="range"
                min="600"
                max="6500"
                step="100"
                value={maxPriceParam}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full accent-[#9E6D65] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#8C847A] mt-1">
                <span>৳600</span>
                <span>৳6,500</span>
              </div>
            </div>

            {/* Availability Toggles */}
            <div className="space-y-2.5 text-xs text-[#3E3833]">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateParam('inStock', e.target.checked)}
                  className="rounded-[2px] accent-[#9E6D65]"
                />
                <span>In Stock Only</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => updateParam('sale', e.target.checked)}
                  className="rounded-[2px] accent-[#9E6D65]"
                />
                <span>Special Sale Offers</span>
              </label>
            </div>

          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-3">
            {isLoading ? (
              <div className="py-24 text-center text-xs text-[#8C847A]">
                Loading curated collection...
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center border border-dashed border-[#DDD3C6] p-8 rounded-[2px]">
                <h3 className="font-serif text-xl text-[#1E1D1B] mb-2 font-normal">
                  No matching formulas found
                </h3>
                <p className="text-xs text-[#6B645C] max-w-sm mx-auto mb-6">
                  We could not find products matching your exact filter combination. Try clearing some filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider bg-[#1E1D1B] text-[#FAF8F5] px-5 py-2.5 rounded-[2px] hover:bg-[#9E6D65] transition-colors"
                >
                  <RotateCcw size={13} /> Reset All Filters
                </button>
              </div>
            )}
          </main>

        </div>

      </div>

      {/* Mobile Filters Slide-over */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1E1D1B]/40 backdrop-blur-xs"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-4/5 max-w-sm bg-[#FAF8F5] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D9]">
                <span className="font-serif text-xl text-[#1E1D1B]">Filter Products</span>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 text-[#7A736B]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="py-4 space-y-6">
                {/* Mobile Categories */}
                <div>
                  <h4 className="font-serif text-sm text-[#1E1D1B] mb-2">Category</h4>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateParam('category', 'all')}
                      className={`text-xs px-2.5 py-1 rounded-[2px] border ${
                        selectedCategory === 'all'
                          ? 'bg-[#1E1D1B] text-white border-[#1E1D1B]'
                          : 'bg-[#F2ECE5] text-[#3E3833] border-[#E0D8CE]'
                      }`}
                    >
                      All
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateParam('category', c.slug)}
                        className={`text-xs px-2.5 py-1 rounded-[2px] border ${
                          selectedCategory === c.slug
                            ? 'bg-[#1E1D1B] text-white border-[#1E1D1B]'
                            : 'bg-[#F2ECE5] text-[#3E3833] border-[#E0D8CE]'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Brands */}
                <div>
                  <h4 className="font-serif text-sm text-[#1E1D1B] mb-2">Brand</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {brands.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => updateParam('brand', selectedBrand === b ? 'all' : b)}
                        className={`text-xs px-2.5 py-1 rounded-[2px] border ${
                          selectedBrand === b
                            ? 'bg-[#1E1D1B] text-white border-[#1E1D1B]'
                            : 'bg-[#F2ECE5] text-[#3E3833] border-[#E0D8CE]'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Skin Types */}
                <div>
                  <h4 className="font-serif text-sm text-[#1E1D1B] mb-2">Skin Type</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {skinTypes.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateParam('skinType', selectedSkinType === st.id ? 'all' : st.id)}
                        className={`text-xs px-2.5 py-1 rounded-[2px] border ${
                          selectedSkinType === st.id
                            ? 'bg-[#1E1D1B] text-white border-[#1E1D1B]'
                            : 'bg-[#F2ECE5] text-[#3E3833] border-[#E0D8CE]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE3D9] flex gap-2">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-2.5 text-xs uppercase tracking-wider text-[#1E1D1B] border border-[#D5CCC0] rounded-[2px]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 text-xs uppercase tracking-wider bg-[#1E1D1B] text-white rounded-[2px]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
