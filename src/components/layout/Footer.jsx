import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, PackageCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#1C1B1A] text-[#FAF8F5] pt-10 pb-8 sm:pt-16 sm:pb-12 border-t border-[#2B2927] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Core Aureliaa Standards Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8 pb-10 sm:pb-14 border-b border-[#2F2C29] text-xs">
          <div className="flex items-start gap-3">
            <ShieldCheck size={20} className="text-[#B8857D] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-sm text-[#FAF8F5] mb-1 font-medium">100% Authentic Sourcing</p>
              <p className="text-[#A4998E] leading-relaxed">Direct from authorized overseas distributors in UK, US, &amp; Korea with verified batch codes.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck size={20} className="text-[#B8857D] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-sm text-[#FAF8F5] mb-1 font-medium">Safe Nationwide Transit</p>
              <p className="text-[#A4998E] leading-relaxed">Temperature-monitored storage and secure delivery across all 64 districts of Bangladesh.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PackageCheck size={20} className="text-[#B8857D] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-sm text-[#FAF8F5] mb-1 font-medium">Original Factory Seals</p>
              <p className="text-[#A4998E] leading-relaxed">Every bottle, tube, and box arrives intact in original manufacturer packaging.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw size={20} className="text-[#B8857D] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-sm text-[#FAF8F5] mb-1 font-medium">Authenticity Guarantee</p>
              <p className="text-[#A4998E] leading-relaxed">Full refund guarantee if any item fails barcode or batch verification check.</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-8 sm:gap-10 py-10 sm:py-14 border-b border-[#2F2C29]">
          
          {/* Brand Philosophy */}
          <div className="col-span-2 md:col-span-2 space-y-4">
            <span className="font-serif text-3xl tracking-wide text-[#FAF8F5] block">Aureliaa</span>
            <p className="text-xs text-[#A4998E] leading-relaxed max-w-sm">
              A curated beauty apothecary founded to solve Bangladesh's counterfeit skincare crisis. We connect conscious skincare lovers with authentic formulas from CeraVe, COSRX, La Roche-Posay, and Beauty of Joseon.
            </p>
            <div className="pt-2 text-xs text-[#C7BCB0] space-y-1">
              <p><strong className="text-white">Concierge:</strong> +880 1711-002233</p>
              <p><strong className="text-white">Email:</strong> concierge@aureliaa.com</p>
              <p><strong className="text-white">Location:</strong> Road 11, Banani, Dhaka-1213, Bangladesh</p>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-sm tracking-wider uppercase text-[#E5DDD2] mb-4">Categories</h4>
            <ul className="space-y-2 text-xs text-[#A4998E]">
              <li><Link to="/shop?category=cleanser" className="hover:text-white transition-colors">Cleansers</Link></li>
              <li><Link to="/shop?category=serum" className="hover:text-white transition-colors">Serums &amp; Actives</Link></li>
              <li><Link to="/shop?category=moisturizer" className="hover:text-white transition-colors">Moisturizers</Link></li>
              <li><Link to="/shop?category=sunscreen" className="hover:text-white transition-colors">Sunscreens</Link></li>
              <li><Link to="/shop?category=makeup" className="hover:text-white transition-colors">Everyday Makeup</Link></li>
              <li><Link to="/shop?category=hair-body" className="hover:text-white transition-colors">Hair &amp; Body Care</Link></li>
            </ul>
          </div>

          {/* Trusted Brands */}
          <div>
            <h4 className="font-serif text-sm tracking-wider uppercase text-[#E5DDD2] mb-4">Imported Brands</h4>
            <ul className="space-y-2 text-xs text-[#A4998E]">
              <li><Link to="/shop?brand=CeraVe" className="hover:text-white transition-colors">CeraVe</Link></li>
              <li><Link to="/shop?brand=COSRX" className="hover:text-white transition-colors">COSRX</Link></li>
              <li><Link to="/shop?brand=Beauty+of+Joseon" className="hover:text-white transition-colors">Beauty of Joseon</Link></li>
              <li><Link to="/shop?brand=La+Roche-Posay" className="hover:text-white transition-colors">La Roche-Posay</Link></li>
              <li><Link to="/shop?brand=The+Ordinary" className="hover:text-white transition-colors">The Ordinary</Link></li>
              <li><Link to="/shop?brand=Cetaphil" className="hover:text-white transition-colors">Cetaphil</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif text-sm tracking-wider uppercase text-[#E5DDD2] mb-4">Aureliaa Care</h4>
            <ul className="space-y-2 text-xs text-[#A4998E]">
              <li><Link to="/authenticity" className="hover:text-white transition-colors">Authenticity Verification</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Our Sourcing Story</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact &amp; Delivery FAQs</Link></li>
              <li><Link to="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Your Bag</Link></li>
              <li><Link to="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              <li><Link to="/admin" className="text-[#B8857D] hover:text-white transition-colors">Staff Portal (Admin)</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Payments & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#857B72] gap-4">
          <p>© {new Date().getFullYear()} Aureliaa Skincare Bangladesh. All rights reserved. Registered importer &amp; distributor.</p>
          <div className="flex items-center gap-3 text-[11px] text-[#A4998E]">
            <span className="px-2 py-0.5 border border-[#3E3A36] rounded-[2px]">Cash on Delivery</span>
            <span className="px-2 py-0.5 border border-[#3E3A36] rounded-[2px]">bKash</span>
            <span className="px-2 py-0.5 border border-[#3E3A36] rounded-[2px]">Nagad</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
