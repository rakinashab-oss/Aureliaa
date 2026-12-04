import React, { useEffect, useState } from 'react';
import { useInView } from '../hooks/useInView';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Check, Sparkles, Droplets, Sun, Sparkle, Heart } from 'lucide-react';
import { ProductCard } from '../components/product/ProductCard';
import { getBestsellers, getNewArrivals, getCategories } from '../services/productService';


export function Home() {
  const [heroRef, heroInView] = useInView({ once: true });
  const [brandRef, brandInView] = useInView({ once: true });
  const [newArrivalsRef, newArrivalsInView] = useInView({ once: true });
  const [newsletterRef, newsletterInView] = useInView({ once: true });
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  useEffect(() => {
    async function loadData() {
      const [best, arrivals, cats] = await Promise.all([
        getBestsellers(6),
        getNewArrivals(6),
        getCategories()
      ]);
      setBestsellers(best);
      setNewArrivals(arrivals);
      setCategories(cats);
    }
    loadData();
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubmitted(true);
      setNewsletterEmail('');
    }
  };

  const brandWordmarks = [
    'CeraVe',
    'COSRX',
    'Beauty of Joseon',
    'La Roche-Posay',
    'The Ordinary',
    'Cetaphil',
    'Neutrogena',
    'Maybelline'
  ];

  return (
    <div className="bg-[#FAF8F5] font-sans">
      
      {/* 1. Editorial Hero Section (Asymmetric, calm, premium) */}
      <section ref={heroRef} className={`relative overflow-hidden border-b border-[#EAE3D9] pt-6 pb-10 sm:py-20 lg:py-24 ${heroInView ? 'animate-fade-up' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
            
            {/* Left Narrative */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <h1 className="font-serif text-[32px] sm:text-5xl lg:text-6xl text-[#1E1D1B] font-normal leading-[1.12] tracking-tight">
                Authentic, clinical beauty formulas. Sourced with integrity.
              </h1>
              
              <p className="text-xs sm:text-base text-[#5C554E] max-w-xl font-light leading-relaxed">
                Counterfeits have no place on your skin. Aureliaa delivers original, factory-sealed skincare directly from authorized distributors in the UK, US, and Korea to your doorstep across Bangladesh.
              </p>

              <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium px-6 sm:px-7 py-3.5 rounded-[2px] transition-colors"
                >
                  Explore Catalog <ArrowRight size={14} />
                </Link>
                <Link
                  to="/authenticity"
                  className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-[#F2ECE5] text-[#1E1D1B] border border-[#D5CCC0] text-xs uppercase tracking-widest font-sans font-medium px-6 py-3.5 rounded-[2px] transition-colors"
                >
                  Our Authenticity Pledge
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-5 sm:pt-6 grid grid-cols-3 gap-2 sm:gap-4 border-t border-[#EAE3D9] text-xs text-[#5C554E]">
                <div>
                  <span className="font-serif text-lg sm:text-2xl text-[#1E1D1B] block">100%</span>
                  <span className="text-[10px] sm:text-[11px] text-[#7A736B] leading-tight block">Direct Overseas Import</span>
                </div>
                <div>
                  <span className="font-serif text-lg sm:text-2xl text-[#1E1D1B] block">64</span>
                  <span className="text-[10px] sm:text-[11px] text-[#7A736B] leading-tight block">Districts Delivered</span>
                </div>
                <div>
                  <span className="font-serif text-lg sm:text-2xl text-[#1E1D1B] block">24/7</span>
                  <span className="text-[10px] sm:text-[11px] text-[#7A736B] leading-tight block">Batch Verifiable</span>
                </div>
              </div>
            </div>

            {/* Right Editorial Showcase Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="bg-[#F3ECE4] border border-[#E5DDD2] p-4 sm:p-8 rounded-[2px] relative shadow-sm">
                  <div className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-semibold mb-2">
                    Boutique Spotlight
                  </div>
                  <h3 className="font-serif text-2xl text-[#1E1D1B] mb-2 font-normal">
                    Beauty of Joseon &bull; Relief Sun
                  </h3>
                  <p className="text-xs text-[#6B645C] leading-relaxed mb-6">
                    A staple Korean daily sunscreen featuring 30% fermented rice extract and probiotic complex. Non-nano SPF 50+ protection without white casts or grease in humid weather.
                  </p>
                  
                  {/* Real Product Image Showcase */}
                  <Link
                    to="/product/beauty-of-joseon-relief-sun-rice-probiotics"
                    className="block aspect-[4/3] bg-[#FAF8F5] border border-[#DDD3C6] rounded-[2px] overflow-hidden relative group"
                  >
                    <img
                      src="/images/products/boj-relief-sun.svg"
                      alt="Beauty of Joseon Relief Sun"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 bg-[#1E1D1B] text-[#FAF8F5] text-[10px] uppercase font-sans tracking-wider px-2.5 py-1 rounded-[2px]">
                      Featured Formula
                    </div>
                    <div className="absolute bottom-3 right-3 bg-[#FAF8F5]/90 backdrop-blur-xs text-[#1E1D1B] font-sans font-medium text-xs px-2.5 py-1 border border-[#E0D8CE] rounded-[2px]">
                      ৳1,700
                    </div>
                  </Link>

                  <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#5C554E] font-medium flex items-center gap-1">
                      <ShieldCheck size={14} className="text-[#9E6D65]" />
                      Authentic Korean Batch
                    </span>
                    <Link
                      to="/product/beauty-of-joseon-relief-sun-rice-probiotics"
                      className="text-xs uppercase font-sans tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] font-medium inline-flex items-center gap-1 underline underline-offset-4"
                    >
                      View Formula <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Category Row (Clean, minimal cards) */}
      <section className="py-10 sm:py-16 lg:py-20 border-b border-[#EAE3D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
                Shop By Need
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal">
                Curated Skin Categories
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] font-sans font-medium mt-3 sm:mt-0 inline-flex items-center gap-1.5"
            >
              View Full Index <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group p-3.5 sm:p-5 bg-[#FAF8F5] border border-[#EAE3D9] hover:border-[#D5CCC0] hover:bg-[#F6F1EB] transition-all rounded-[2px] flex flex-col justify-between min-h-[115px] sm:min-h-[140px]"
              >
                <div>
                  <span className="font-serif text-base sm:text-lg text-[#1E1D1B] group-hover:text-[#9E6D65] transition-colors block mb-1">
                    {cat.name}
                  </span>
                  <p className="text-[11px] text-[#7A736B] leading-snug line-clamp-2 font-sans font-light">
                    {cat.description}
                  </p>
                </div>
                <div className="pt-3 sm:pt-4 flex items-center text-[10px] uppercase tracking-wider text-[#9E6D65] font-medium group-hover:translate-x-1 transition-transform">
                  Explore &rarr;
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bestsellers Section */}
      <section className="py-10 sm:py-16 lg:py-20 border-b border-[#EAE3D9] bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
                Customer Favorites
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal">
                Bestselling Skincare
              </h2>
            </div>
            <Link
              to="/shop?sort=bestseller"
              className="text-xs uppercase tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] font-sans font-medium mt-3 sm:mt-0 inline-flex items-center gap-1.5"
            >
              All Bestsellers <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. "Why Aureliaa" Authenticity Feature Grid */}
      <section className="py-10 sm:py-16 lg:py-20 border-b border-[#EAE3D9] bg-[#F5EFE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-16">
            <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-2">
              Our Standard of Care
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#1E1D1B] font-normal mb-3 sm:mb-4">
              Why Bangladesh Chooses Aureliaa
            </h2>
            <p className="text-xs sm:text-sm text-[#635B53] font-light leading-relaxed">
              We started Aureliaa because the Dhaka beauty market is plagued by imitation products, counterfeit serums, and unverified parallel stock. We offer total transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="bg-[#FAF8F5] border border-[#E5DDD2] p-6 rounded-[2px] space-y-3">
              <span className="font-serif text-xl text-[#9E6D65] block">01</span>
              <h3 className="font-serif text-lg text-[#1E1D1B]">Authentic Sourcing</h3>
              <p className="text-xs text-[#635B53] leading-relaxed">
                Direct procurement from licensed global distributors in London, New York, and Seoul. No unverified middle-men or grey-market bazaar lots.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E5DDD2] p-6 rounded-[2px] space-y-3">
              <span className="font-serif text-xl text-[#9E6D65] block">02</span>
              <h3 className="font-serif text-lg text-[#1E1D1B]">Original Batch Codes</h3>
              <p className="text-xs text-[#635B53] leading-relaxed">
                Every carton, bottle, and seal carries its original manufacturer batch stamping. Customers are encouraged to verify them upon delivery.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E5DDD2] p-6 rounded-[2px] space-y-3">
              <span className="font-serif text-xl text-[#9E6D65] block">03</span>
              <h3 className="font-serif text-lg text-[#1E1D1B]">Climate-Safe Transit</h3>
              <p className="text-xs text-[#635B53] leading-relaxed">
                Active skincare like Vitamin C, Niacinamide, and Sunscreen degrades in heat. We maintain temperature-monitored storage in Dhaka.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E5DDD2] p-6 rounded-[2px] space-y-3">
              <span className="font-serif text-xl text-[#9E6D65] block">04</span>
              <h3 className="font-serif text-lg text-[#1E1D1B]">Honest Guarantees</h3>
              <p className="text-xs text-[#635B53] leading-relaxed">
                If an item ever fails your verification, we provide an immediate 100% money-back refund. We stand unconditionally behind our catalogue.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Brand Strip (Text Wordmarks Only - No AI logos) */}
      <section className="py-8 sm:py-12 border-b border-[#EAE3D9] bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#8C847A] font-sans font-medium mb-5 sm:mb-6">
            Original Products From Authorized Brands
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:gap-12 lg:gap-16">
            {brandWordmarks.map((brand) => (
              <Link
                key={brand}
                to={`/shop?brand=${encodeURIComponent(brand)}`}
                className="font-serif text-base sm:text-xl text-[#59524A] hover:text-[#9E6D65] transition-colors"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. New Arrivals Section */}
      <section className="py-10 sm:py-16 lg:py-20 border-b border-[#EAE3D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
                Recently Imported
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/shop?sort=newest"
              className="text-xs uppercase tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] font-sans font-medium mt-3 sm:mt-0 inline-flex items-center gap-1.5"
            >
              View All New <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Simple Newsletter / Care Notes Signup */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#FAF8F5]">
        <div className="max-w-xl mx-auto px-4 text-center">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-2">
            The Skincare Dispatch
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal mb-3">
            Honest formulations in your inbox
          </h2>
          <p className="text-xs sm:text-sm text-[#635B53] font-light leading-relaxed mb-6">
            Receive arrival notices when fresh shipments land in Dhaka, plus gentle ingredient guides without sales hype.
          </p>

          {newsletterSubmitted ? (
            <div className="p-4 bg-[#F2ECE5] border border-[#E5DDD2] rounded-[2px] text-xs text-[#3E5240] font-medium">
              Thank you for subscribing to Aureliaa Skincare Notes.
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 bg-[#FCFAF7] border border-[#D5CCC0] rounded-[2px] text-xs font-sans text-[#1E1D1B] placeholder-[#8C847A] focus:outline-none focus:border-[#9E6D65]"
              />
              <button
                type="submit"
                className="bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-wider font-sans font-medium px-6 py-3 rounded-[2px] transition-colors"
              >
                Join Notes
              </button>
            </form>
          )}
          <p className="text-[11px] text-[#8C847A] mt-3">
            No spam. We write once or twice a month at most. Unsubscribe anytime.
          </p>
        </div>
      </section>

    </div>
  );
}
