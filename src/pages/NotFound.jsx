import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export function NotFound() {
  return (
    <div className="bg-[#FAF8F5] min-h-[75vh] flex items-center justify-center py-20 px-4 font-sans">
      <div className="max-w-md text-center space-y-4">
        <span className="font-serif text-6xl text-[#9E6D65] block font-normal">404</span>
        <h1 className="font-serif text-3xl text-[#1E1D1B] font-normal">
          Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-[#6B645C] font-light leading-relaxed">
          The page you are looking for may have been retired or moved. Return to our skincare catalog to explore genuine formulations.
        </p>

        <div className="pt-4 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-transparent text-[#1E1D1B] border border-[#D5CCC0] px-5 py-2.5 rounded-[2px] hover:bg-[#F2ECE5] transition-colors"
          >
            <ArrowLeft size={13} /> Home
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-[#1E1D1B] text-[#FAF8F5] px-6 py-2.5 rounded-[2px] hover:bg-[#9E6D65] transition-colors"
          >
            Shop Catalog <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
