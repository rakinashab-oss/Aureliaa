import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Check, PackageCheck, AlertCircle, ArrowRight, Truck } from 'lucide-react';

export function About() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen py-12 sm:py-16 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Heading */}
        <div className="border-b border-[#EAE3D9] pb-8 mb-12">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-2">
            The Aureliaa Philosophy
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1E1D1B] font-normal leading-[1.15] max-w-3xl">
            Why Bangladesh Deserves Authentic Skincare Without Compromise.
          </h1>
        </div>

        {/* Story Section */}
        <div className="space-y-12 text-[#4A4540] leading-relaxed text-sm sm:text-base font-light">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 font-serif text-2xl text-[#1E1D1B] leading-snug">
              "We established Aureliaa out of pure frustration with Bangladesh's unchecked counterfeit beauty market."
            </div>
            <div className="md:col-span-7 space-y-4 text-xs sm:text-sm">
              <p>
                In Dhaka, Chittagong, and across local markets, an estimated 60% of imported branded cosmetics are unauthorized replicas, expired shelf-pulls, or diluted parallel stock. For active ingredients like Niacinamide, Retinol, Salicylic Acid, and UV filters, fake formulations cause real, irreversible damage to skin barriers.
              </p>
              <p>
                Aureliaa was founded to be the uncompromising benchmark: an authentic boutique apothecary where every single product is directly imported from authorized distributors in the UK, US, and South Korea.
              </p>
            </div>
          </div>

          {/* Sourcing Standards Cards */}
          <div className="pt-8 border-t border-[#EAE3D9]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal mb-8">
              Our Four Pillars of Authenticity
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="p-6 bg-[#FAF8F5] border border-[#E0D8CE] rounded-[2px] space-y-3">
                <div className="w-9 h-9 bg-[#F4ECE9] rounded-full flex items-center justify-center text-[#9E6D65]">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="font-serif text-xl text-[#1E1D1B]">1. Direct Authorized Sourcing</h3>
                <p className="text-xs text-[#635B53] leading-relaxed">
                  We maintain direct commercial procurement contracts with licensed beauty wholesalers in London, Seoul, and California. We never purchase from intermediary open-market traders or border consignment brokers.
                </p>
              </div>

              <div className="p-6 bg-[#FAF8F5] border border-[#E0D8CE] rounded-[2px] space-y-3">
                <div className="w-9 h-9 bg-[#F4ECE9] rounded-full flex items-center justify-center text-[#9E6D65]">
                  <PackageCheck size={20} />
                </div>
                <h3 className="font-serif text-xl text-[#1E1D1B]">2. Original Batch Code Verification</h3>
                <p className="text-xs text-[#635B53] leading-relaxed">
                  Every product carries its authentic manufacturing batch code laser-printed or stamped on the carton and bottle bottom. Shoppers can immediately cross-reference batch numbers against global production logs using CheckFresh.com.
                </p>
              </div>

              <div className="p-6 bg-[#FAF8F5] border border-[#E0D8CE] rounded-[2px] space-y-3">
                <div className="w-9 h-9 bg-[#F4ECE9] rounded-full flex items-center justify-center text-[#9E6D65]">
                  <Truck size={20} />
                </div>
                <h3 className="font-serif text-xl text-[#1E1D1B]">3. Temperature Controlled Logistics</h3>
                <p className="text-xs text-[#635B53] leading-relaxed">
                  Bangladesh's humid, high-temperature climate destroys unshielded active skincare during cargo transit. Our stock travels in climate-monitored air freight and is stored in a 22°C temperature-regulated facility in Dhaka.
                </p>
              </div>

              <div className="p-6 bg-[#FAF8F5] border border-[#E0D8CE] rounded-[2px] space-y-3">
                <div className="w-9 h-9 bg-[#F4ECE9] rounded-full flex items-center justify-center text-[#9E6D65]">
                  <Check size={20} />
                </div>
                <h3 className="font-serif text-xl text-[#1E1D1B]">4. 100% Money-Back Authenticity Guarantee</h3>
                <p className="text-xs text-[#635B53] leading-relaxed">
                  If any product purchased through Aureliaa is found to be non-genuine or inconsistent with brand specifications, we issue an unconditional 100% refund immediately. No hurdles, no excuses.
                </p>
              </div>

            </div>
          </div>

          {/* How to verify your product guide */}
          <div className="p-8 bg-[#F4EFEA] border border-[#E5DDD2] rounded-[2px] space-y-4">
            <h3 className="font-serif text-2xl text-[#1E1D1B]">How to Verify Your Aureliaa Product</h3>
            <p className="text-xs text-[#635B53] leading-relaxed">
              When you receive your order anywhere in Bangladesh, follow these simple steps to ensure complete peace of mind:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-xs text-[#524B44] pt-2">
              <li><strong className="text-[#1E1D1B]">Inspect the Batch Code:</strong> Check the 4 to 8-character code stamped on the outer box and bottle base (e.g. "20X401").</li>
              <li><strong className="text-[#1E1D1B]">Verify on CheckFresh or CheckCosmetic:</strong> Enter the brand name and batch code to confirm the genuine manufacture date and shelf validity.</li>
              <li><strong className="text-[#1E1D1B]">Examine the Texture and Scent:</strong> Authentic CeraVe, COSRX, and The Ordinary formulas use specific, unperfumed or cleanly formulated bases without artificial heavy perfumes.</li>
            </ol>
          </div>

          {/* CTA Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#EAE3D9]">
            <div>
              <h4 className="font-serif text-xl text-[#1E1D1B]">Ready to experience genuine skincare?</h4>
              <p className="text-xs text-[#7A736B]">Browse our curated collection of verified imported products.</p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium px-7 py-3 rounded-[2px] transition-colors"
            >
              Shop Curated Collection <ArrowRight size={14} />
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
