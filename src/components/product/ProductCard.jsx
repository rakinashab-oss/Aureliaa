import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, ShieldCheck } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useCart } from '../../hooks/useCart';
import { getProductPlaceholderSvg } from '../../utils/productPlaceholder';
import { useInView } from '../../hooks/useInView';
import { Link } from 'react-router-dom';
import { Plus, Check, ShieldCheck } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useCart } from '../../hooks/useCart';
import { getProductPlaceholderSvg } from '../../utils/productPlaceholder';

export function ProductCard({ product }) {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock <= 0;
  const isSale = product.salePrice && product.salePrice < product.price;
  const displayPrice = product.salePrice || product.price;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, product.sizes && product.sizes[0]);
  };

  const primaryImage = (product.images && product.images[0]) || getProductPlaceholderSvg(product);

  return (
    <div ref={ref} className={`group flex flex-col h-full bg-[#FAF8F5] rounded-none transition-all duration-200 ${inView ? 'animate-fade-up' : ''}`} onMouseDown={e=>e.currentTarget.classList.add('animate-pop')} onMouseUp={e=>e.currentTarget.classList.remove('animate-pop')}>
      
      {/* Image Container with Badges */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/5] bg-[#F4EFEA] border border-[#EAE3D9] overflow-hidden group-hover:border-[#D6CCC0] transition-colors"
      >
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = getProductPlaceholderSvg(product);
          }}
        />

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {isOutOfStock ? (
            <Badge variant="soldout">Out of Stock</Badge>
          ) : (
            <>
              {isSale && <Badge variant="sale">Sale</Badge>}
              {product.isBestseller && !isSale && <Badge variant="bestseller">Bestseller</Badge>}
              {product.isNew && !isSale && !product.isBestseller && <Badge variant="new">New</Badge>}
            </>
          )}
        </div>

        {/* Quick Add Hover Pill (Mobile always shows or clean desktop hover) */}
        {!isOutOfStock && (
          <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:block">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full bg-[#1E1D1B]/90 backdrop-blur-xs hover:bg-[#9E6D65] text-[#FAF8F5] text-xs font-sans uppercase tracking-wider py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Plus size={14} /> Quick Add
            </button>
          </div>
        )}
      </Link>

      {/* Product Information */}
      <div className="pt-3 pb-2 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Authentic Indicator */}
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#9E6D65] font-sans font-medium mb-1">
            <span>{product.brand}</span>
            <span className="text-[#8C847A] text-[10px] lowercase tracking-normal">
              {product.category}
            </span>
          </div>

          {/* Name */}
          <Link
            to={`/product/${product.slug}`}
            className="font-serif text-base sm:text-[17px] text-[#1E1D1B] leading-snug hover:text-[#9E6D65] transition-colors line-clamp-2 block mb-1.5 font-normal"
          >
            {product.name}
          </Link>

          {/* Short description note */}
          <p className="text-xs text-[#7A736B] line-clamp-1 font-sans font-light mb-2">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Mobile Add */}
        <div className="pt-1 flex items-center justify-between">
          <div className="flex items-baseline gap-2 font-sans">
            <span className="text-sm sm:text-base font-medium text-[#1E1D1B]">
              ৳{displayPrice}
            </span>
            {isSale && (
              <span className="text-xs text-[#8C847A] line-through">
                ৳{product.price}
              </span>
            )}
          </div>

          {/* Mobile Direct Add Button */}
          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="sm:hidden p-1.5 text-[#1E1D1B] hover:text-[#9E6D65] border border-[#E0D8CE] rounded-[2px]"
              aria-label={`Add ${product.name} to bag`}
            >
              <Plus size={15} />
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
