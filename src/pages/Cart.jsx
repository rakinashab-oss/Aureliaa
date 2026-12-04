import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { getProductPlaceholderSvg } from '../utils/productPlaceholder';

export function Cart() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    freeShippingProgress,
    isFreeShipping
  } = useCart();

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-10 sm:py-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="border-b border-[#EAE3D9] pb-6 mb-8 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
              Your Selection
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1D1B] font-normal">
              Shopping Bag
            </h1>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-wider text-[#1E1D1B] hover:text-[#9E6D65] inline-flex items-center gap-1"
          >
            <ArrowLeft size={13} /> Continue Shopping
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#DDD3C6] p-8 rounded-[2px] max-w-lg mx-auto">
            <h3 className="font-serif text-2xl text-[#1E1D1B] mb-2 font-normal">
              Your bag is currently empty
            </h3>
            <p className="text-xs sm:text-sm text-[#6B645C] mb-6 font-light">
              Explore authentic imported formulas from CeraVe, COSRX, La Roche-Posay, and Beauty of Joseon.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest bg-[#1E1D1B] text-[#FAF8F5] px-7 py-3 rounded-[2px] hover:bg-[#9E6D65] transition-colors"
            >
              Explore Shop <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Bag Items Table */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Free Shipping Alert Banner */}
              <div className="bg-[#F2ECE5] p-4 border border-[#E5DDD2] rounded-[2px] text-xs">
                {isFreeShipping ? (
                  <p className="text-[#3E5240] font-medium flex items-center gap-2">
                    <ShieldCheck size={16} />
                    You qualify for free standard delivery across all 64 districts in Bangladesh!
                  </p>
                ) : (
                  <p className="text-[#59524A]">
                    Add items worth <strong className="text-[#1E1D1B]">৳{amountNeededForFreeShipping}</strong> more to get free nationwide shipping.
                  </p>
                )}
                <div className="w-full bg-[#E0D8CE] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-[#9E6D65] h-full transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="bg-[#FAF8F5] border border-[#EAE3D9] divide-y divide-[#EAE3D9]">
                {cart.map((item) => {
                  const itemImg = item.image || getProductPlaceholderSvg(item.product || item);
                  return (
                    <div key={item.cartItemId} className="p-4 sm:p-6 flex gap-3.5 sm:gap-5 items-start sm:items-center">
                      
                      {/* Thumbnail */}
                      <Link
                        to={`/product/${item.slug}`}
                        className="w-20 h-24 sm:w-20 sm:h-26 bg-[#F4EFEA] border border-[#E0D8CE] shrink-0 rounded-[2px] overflow-hidden"
                      >
                        <img
                          src={itemImg}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = getProductPlaceholderSvg(item.product || item);
                          }}
                        />
                      </Link>

                      {/* Info + Controls Wrapper */}
                      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5">
                        {/* Info */}
                        <div className="flex-1 space-y-1 min-w-0">
                          <span className="text-[10px] uppercase font-sans tracking-widest text-[#9E6D65] font-semibold">
                            {item.brand}
                          </span>
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-serif text-base sm:text-lg text-[#1E1D1B] hover:text-[#9E6D65] transition-colors block font-normal leading-snug"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-[#7A736B]">
                            Size: <span className="text-[#1E1D1B] font-medium">{item.size}</span> • ৳{item.unitPrice}
                          </p>
                        </div>

                        {/* Quantity + Total Row on Mobile */}
                        <div className="flex items-center justify-between sm:justify-end gap-4 pt-1 sm:pt-0">
                          {/* Quantity Selector */}
                          <div className="flex items-center border border-[#D5CCC0] rounded-[2px] bg-white h-9 px-1.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="p-1 text-[#7A736B] hover:text-[#1E1D1B]"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="text-xs font-medium px-2.5 text-[#1E1D1B]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="p-1 text-[#7A736B] hover:text-[#1E1D1B]"
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          {/* Total & Remove */}
                          <div className="text-right flex flex-col items-end gap-1">
                            <span className="font-sans font-medium text-sm sm:text-base text-[#1E1D1B]">
                              ৳{item.unitPrice * item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartItemId)}
                              className="text-[11px] sm:text-xs text-[#8C847A] hover:text-[#9E6D65] inline-flex items-center gap-1 transition-colors"
                            >
                              <Trash2 size={12} /> Remove
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Clear Cart Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-[#8C847A] hover:text-[#9E6D65] underline underline-offset-4"
                >
                  Empty entire bag
                </button>
              </div>

            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-[#F6F2EC] border border-[#E5DDD2] p-6 rounded-[2px] space-y-4">
                <h3 className="font-serif text-xl text-[#1E1D1B] font-normal pb-3 border-b border-[#E0D8CE]">
                  Summary
                </h3>

                <div className="space-y-2 text-xs text-[#59524A]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#1E1D1B]">৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span>{isFreeShipping ? 'Free (Threshold met)' : 'Calculated at checkout'}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E0D8CE] flex justify-between items-baseline">
                  <span className="font-serif text-lg text-[#1E1D1B]">Estimated Total</span>
                  <span className="font-sans text-xl font-medium text-[#1E1D1B]">৳{subtotal}</span>
                </div>

                <p className="text-[11px] text-[#8C847A] leading-relaxed">
                  Cash on Delivery, bKash, and Nagad payment options available on the checkout page.
                </p>

                <div className="pt-2">
                  <Link
                    to="/checkout"
                    className="w-full bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium py-3.5 rounded-[2px] flex items-center justify-center gap-2 transition-colors"
                  >
                    Proceed to Checkout <ArrowRight size={14} />
                  </Link>
                </div>

                {/* Sourcing Pledge Notice */}
                <div className="pt-4 border-t border-[#E0D8CE] text-[11px] text-[#7A736B] space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[#3E3833] font-medium">
                    <ShieldCheck size={14} className="text-[#9E6D65]" />
                    Aureliaa Authenticity Guarantee
                  </p>
                  <p>
                    All items are direct from authorized distributors in the UK, US, and Korea. Batch codes stamped on every product.
                  </p>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
