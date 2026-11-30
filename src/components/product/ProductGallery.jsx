import React, { useState } from 'react';
import { getProductPlaceholderSvg } from '../../utils/productPlaceholder';

export function ProductGallery({ product }) {
  const images = (product.images && product.images.length > 0)
    ? product.images
    : [getProductPlaceholderSvg(product)];

  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = images[activeIndex] || getProductPlaceholderSvg(product);

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:w-20 shrink-0 py-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-16 h-20 md:w-full md:h-24 bg-[#F4EFEA] border rounded-[2px] overflow-hidden p-1 transition-all shrink-0 cursor-pointer ${
                activeIndex === idx
                  ? 'border-[#9E6D65] ring-1 ring-[#9E6D65]'
                  : 'border-[#EAE3D9] opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`${product.name} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getProductPlaceholderSvg(product);
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Focus View */}
      <div className="flex-1 aspect-[4/5] bg-[#F4EFEA] border border-[#EAE3D9] rounded-[2px] overflow-hidden relative">
        <img
          src={currentImage}
          alt={product.name}
          className="w-full h-full object-cover select-none"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = getProductPlaceholderSvg(product);
          }}
        />
        <div className="absolute bottom-3 right-3 bg-[#FAF8F5]/85 backdrop-blur-xs text-[10px] uppercase font-sans tracking-wider px-2 py-1 text-[#5E5750] border border-[#E5DDD2]">
          Authentic Import
        </div>
      </div>
    </div>
  );
}
