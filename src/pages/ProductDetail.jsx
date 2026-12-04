import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Minus, ShieldCheck, Truck, RotateCcw, Check, ArrowRight } from 'lucide-react';
import { ProductGallery } from '../components/product/ProductGallery';
import { Accordion } from '../components/ui/Accordion';
import { Badge } from '../components/ui/Badge';
import { ProductCard } from '../components/product/ProductCard';
import { useCart } from '../hooks/useCart';
import { getProductBySlug, getRelatedProducts } from '../services/productService';

export function ProductDetail() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddedToast, setIsAddedToast] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setIsLoading(true);
      window.scrollTo(0, 0);
      const data = await getProductBySlug(slug);
      if (data) {
        setProduct(data);
        setSelectedSize(data.sizes && data.sizes[0] ? data.sizes[0] : 'Standard');
        const rel = await getRelatedProducts(data.id, data.category, 4);
        setRelated(rel);
      } else {
        setProduct(null);
      }
      setIsLoading(false);
    }
    loadProduct();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center py-20 text-xs text-[#8C847A]">
        Loading product formula...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center py-24 text-center px-4 font-sans">
        <h2 className="font-serif text-3xl text-[#1E1D1B] mb-2">Product Not Found</h2>
        <p className="text-xs text-[#6B645C] max-w-sm mb-6">
          The requested skincare product may be archived or relocated.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-[#1E1D1B] text-[#FAF8F5] px-6 py-3 rounded-[2px]"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isSale = product.salePrice && product.salePrice < product.price;
  const currentPrice = product.salePrice || product.price;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, quantity);
    setIsAddedToast(true);
    setTimeout(() => setIsAddedToast(false), 2500);
  };

  const accordionItems = [
    {
      title: 'Full Ingredients',
      content: product.ingredients
    },
    {
      title: 'How To Use in Routine',
      content: product.howToUse
    },
    {
      title: 'Authenticity Guarantee & Sourcing',
      content: `100% Genuine Imported Formulation. Directly imported from brand-authorized distributors in the UK, US, or Korea. Batch codes are printed on every carton and bottle for instant verification on CheckFresh or CheckCosmetic. We maintain a zero-tolerance counterfeit policy with full refund guarantees.`
    },
    {
      title: 'Shipping Across Bangladesh',
      content: `• Dhaka City: 2-3 business days (৳70 delivery)\n• Outside Dhaka: 3-5 business days across all 64 districts (৳130 delivery)\n• Free delivery on all orders over ৳3,000\n• Payment options: Cash on Delivery (COD), bKash, and Nagad.`
    }
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 sm:py-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="text-xs text-[#8C847A] mb-8 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-[#1E1D1B] transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#1E1D1B] transition-colors">Catalog</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category.toLowerCase()}`} className="hover:text-[#1E1D1B] transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#1E1D1B] truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Product Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 pb-10 sm:pb-16 border-b border-[#EAE3D9]">
          
          {/* Left Column: Gallery */}
          <div className="lg:col-span-6">
            <ProductGallery product={product} />
          </div>

          {/* Right Column: Details & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div className="space-y-4 sm:space-y-5">
              
              {/* Badges & Brand */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-widest text-[#9E6D65] font-sans font-semibold">
                  {product.brand}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="authentic">100% Authentic</Badge>
                  {isOutOfStock && <Badge variant="soldout">Out of Stock</Badge>}
                  {isSale && <Badge variant="sale">Special Price</Badge>}
                </div>
              </div>

              {/* Title */}
              <h1 className="font-serif text-2xl sm:text-4xl text-[#1E1D1B] font-normal leading-tight">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-sans text-2xl font-medium text-[#1E1D1B]">
                  ৳{currentPrice}
                </span>
                {isSale && (
                  <span className="font-sans text-sm text-[#8C847A] line-through">
                    ৳{product.price}
                  </span>
                )}
                <span className="text-[11px] text-[#7A736B] uppercase tracking-wider ml-1">
                  VAT included
                </span>
              </div>

              {/* Short honest description */}
              <p className="text-xs sm:text-sm text-[#5C554E] leading-relaxed font-light">
                {product.shortDescription}
              </p>

              {/* Suitable Skin Types */}
              {product.skinTypes && (
                <div className="pt-1">
                  <span className="text-[11px] uppercase tracking-wider text-[#8C847A] block mb-2 font-medium">
                    Suitable For:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.skinTypes.map((st) => (
                      <span
                        key={st}
                        className="text-xs bg-[#F2ECE5] text-[#3D3833] px-2.5 py-1 rounded-[2px] border border-[#E0D8CE] capitalize"
                      >
                        {st} Skin
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#8C847A] font-medium">
                      Select Size / Volume:
                    </span>
                    <span className="text-xs text-[#1E1D1B] font-medium">{selectedSize}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`text-xs px-4 py-2 rounded-[2px] border transition-all cursor-pointer ${
                          selectedSize === sz
                            ? 'bg-[#1E1D1B] text-[#FAF8F5] border-[#1E1D1B]'
                            : 'bg-[#FAF8F5] text-[#3E3833] border-[#D5CCC0] hover:border-[#1E1D1B]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status Note */}
              <div className="text-xs pt-1">
                {isOutOfStock ? (
                  <span className="text-[#8C847A] font-medium">Currently out of stock. Next shipment arriving soon.</span>
                ) : product.stock <= 5 ? (
                  <span className="text-[#9E6D65] font-medium">Low stock in Dhaka warehouse: Only {product.stock} units remaining</span>
                ) : (
                  <span className="text-[#3E5240] font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#3E5240]" />
                    In Stock at Dhaka Hub • Ready for dispatch
                  </span>
                )}
              </div>

              {/* Quantity & Add to Bag CTA */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-[#D5CCC0] rounded-[2px] bg-white h-12 w-32 shrink-0 justify-between px-3">
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="text-[#7A736B] hover:text-[#1E1D1B] disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="text-sm font-medium text-[#1E1D1B]">{quantity}</span>
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => q + 1)}
                    className="text-[#7A736B] hover:text-[#1E1D1B] disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {/* Submit button */}
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 h-12 bg-[#1E1D1B] hover:bg-[#9E6D65] disabled:bg-[#CCC5BD] disabled:cursor-not-allowed text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium transition-colors rounded-[2px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isOutOfStock ? 'Sold Out' : `Add to Bag • ৳${currentPrice * quantity}`}
                </button>
              </div>

              {/* Sourcing Trust Bar */}
              <div className="pt-4 grid grid-cols-2 gap-3 text-xs text-[#5C554E] border-t border-[#EAE3D9]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#9E6D65] shrink-0" />
                  <span>Original batch-coded container</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-[#9E6D65] shrink-0" />
                  <span>Climate-safe delivery in BD</span>
                </div>
              </div>

            </div>

            {/* Accordions for Description, Ingredients, How to Use */}
            <div className="pt-8">
              <Accordion items={accordionItems} defaultOpenIndex={0} />
            </div>

          </div>

        </div>

        {/* Related Products Section */}
        {related.length > 0 && (
          <section className="pt-16 sm:pt-20">
            <div className="flex items-baseline justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
                  Complementary Care
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal">
                  Related Formulas in {product.category}
                </h2>
              </div>
              <Link
                to={`/shop?category=${product.category.toLowerCase()}`}
                className="text-xs uppercase tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] font-sans font-medium inline-flex items-center gap-1"
              >
                View Category <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
