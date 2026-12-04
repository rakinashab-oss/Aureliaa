import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { getProducts } from '../../services/productService';

export function Navbar() {
  const { totalCount, openCart } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close menus on page navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setSearchQuery('');
  }, [location.pathname]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Debounced search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await getProducts({ search: searchQuery });
      setSearchResults(results.slice(0, 5));
      setIsSearching(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { label: 'Shop All', href: '/shop' },
    { label: 'Cleansers', href: '/shop?category=cleanser' },
    { label: 'Serums', href: '/shop?category=serum' },
    { label: 'Moisturizers', href: '/shop?category=moisturizer' },
    { label: 'Sunscreens', href: '/shop?category=sunscreen' },
    { label: 'Authenticity', href: '/authenticity' },
    { label: 'Track Order', href: '/track-order' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' }
  ];

  return (
    <>
      {/* 1. Slim Announcement Bar */}
      <div className="bg-[#1E1D1B] text-[#FAF8F5] text-[10px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 border-b border-[#2D2A27] font-sans">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center justify-center gap-1.5 mx-auto sm:mx-0 text-center">
            <ShieldCheck size={12} className="text-[#B8857D] shrink-0" />
            <span>Guaranteed 100% authentic imported skincare &amp; cosmetics</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[#C9BFB5]">
            <span>Free delivery across Bangladesh on orders over ৳3,000</span>
            <span className="w-1 h-1 rounded-full bg-[#524B44]" />
            <Link to="/track-order" className="hover:text-white transition-colors underline-offset-2 hover:underline">
              Track Order
            </Link>
            <span className="w-1 h-1 rounded-full bg-[#524B44]" />
            <Link to="/contact" className="hover:text-white transition-colors underline-offset-2 hover:underline">
              Help Desk
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Minimal Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#EAE3D9] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-2 text-[#1E1D1B] hover:text-[#9E6D65] focus:outline-none"
                aria-label="Open navigation menu"
              >
                <Menu size={22} strokeWidth={1.75} />
              </button>
            </div>

            {/* Brand Wordmark */}
            <div className="flex-1 lg:flex-none text-center lg:text-left">
              <Link to="/" className="inline-block group">
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.06em] text-[#1E1D1B] font-normal group-hover:text-[#9E6D65] transition-colors">
                  Aureliaa
                </span>
                <span className="block text-[9px] uppercase tracking-[0.22em] text-[#8C847A] -mt-1 font-sans">
                  Authentic Beauty
                </span>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.12em] text-[#3A3632]">
              {navLinks.slice(0, 6).map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="hover:text-[#9E6D65] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-[#9E6D65] hover:after:w-full after:transition-all after:duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions: Search & Cart */}
            <div className="flex items-center gap-1 sm:gap-4">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-[#1E1D1B] hover:text-[#9E6D65] transition-colors flex items-center gap-1.5 cursor-pointer"
                aria-label="Search skincare products"
              >
                <Search size={20} strokeWidth={1.75} />
                <span className="hidden md:inline text-xs font-sans text-[#7A736B]">Search</span>
              </button>

              <button
                type="button"
                onClick={openCart}
                className="p-2 text-[#1E1D1B] hover:text-[#9E6D65] transition-colors relative flex items-center gap-1 cursor-pointer"
                aria-label={`Shopping bag containing ${totalCount} items`}
              >
                <ShoppingBag size={20} strokeWidth={1.75} />
                {totalCount > 0 && (
                  <span className="absolute top-1 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#1E1D1B] text-[#FAF8F5] text-[10px] font-sans font-medium rounded-full flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* 3. Search Overlay Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-[#1E1D1B]/50 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-150">
          <div className="bg-[#FAF8F5] border border-[#E0D8CE] w-full max-w-2xl rounded-sm shadow-xl overflow-hidden">
            <form onSubmit={handleSearchSubmit} className="p-4 sm:p-5 border-b border-[#EAE3D9] flex items-center gap-3">
              <Search size={20} className="text-[#8C847A] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CeraVe, COSRX, Niacinamide, Sunscreen..."
                className="w-full bg-transparent text-sm sm:text-base font-sans text-[#1E1D1B] placeholder-[#8C847A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-1 text-[#8C847A] hover:text-[#1E1D1B]"
                aria-label="Close search modal"
              >
                <X size={20} />
              </button>
            </form>

            {/* Live Search Results */}
            <div className="p-4 max-h-[60vh] overflow-y-auto">
              {isSearching ? (
                <div className="py-8 text-center text-xs text-[#8C847A] font-sans">
                  Searching authentic products...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase font-sans tracking-wider text-[#8C847A] mb-2">
                    Products
                  </p>
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center justify-between p-2.5 rounded hover:bg-[#F3ECE4] transition-colors group"
                    >
                      <div>
                        <span className="text-[11px] font-sans uppercase tracking-wider text-[#9E6D65] block">
                          {product.brand}
                        </span>
                        <span className="text-sm font-serif text-[#1E1D1B] group-hover:text-[#9E6D65] transition-colors">
                          {product.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-sans font-medium text-[#1E1D1B]">
                          ৳{product.salePrice || product.price}
                        </span>
                        {product.salePrice && (
                          <span className="block text-[11px] line-through text-[#8C847A]">
                            ৳{product.price}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                  <div className="pt-3 border-t border-[#EAE3D9] text-center">
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="text-xs font-sans text-[#9E6D65] hover:underline inline-flex items-center gap-1"
                    >
                      View all results for "{searchQuery}" <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ) : searchQuery.trim() ? (
                <div className="py-8 text-center text-xs text-[#8C847A]">
                  No products matched "{searchQuery}". Try searching for brands like "CeraVe" or categories like "Cleanser".
                </div>
              ) : (
                <div className="py-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#8C847A] mb-3">Popular Searches</p>
                  <div className="flex flex-wrap gap-2">
                    {['CeraVe Hydrating', 'COSRX Snail', 'Joseon Sunscreen', 'Effaclar Gel', 'Niacinamide'].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="text-xs bg-[#F2EDE7] hover:bg-[#EAE2D8] text-[#3E3833] px-3 py-1.5 rounded-[2px] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E1D1B]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-[#FAF8F5] h-full shadow-2xl flex flex-col justify-between p-6 z-10 border-r border-[#EAE3D9]">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#EAE3D9]">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>
                  <span className="font-serif text-2xl tracking-wide text-[#1E1D1B]">Aureliaa</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 text-[#8C847A] hover:text-[#1E1D1B]"
                  aria-label="Close menu"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="py-6 space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-base font-serif text-[#1E1D1B] hover:text-[#9E6D65] transition-colors py-1"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#EAE3D9] text-xs text-[#7A736B] space-y-2 font-sans">
              <p>Hotline: <a href="tel:+8801711002233" className="text-[#1E1D1B] font-medium">+880 1711-002233</a></p>
              <p>Banani, Dhaka • Authentic Imports</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
