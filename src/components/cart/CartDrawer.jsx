import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { getProductPlaceholderSvg } from '../../utils/productPlaceholder';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    subtotal,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    freeShippingProgress,
    isFreeShipping
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#1E1D1B]/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF8F5] shadow-2xl flex flex-col border-l border-[#EAE3D9]">
          
          {/* Header */}
          <div className="p-5 border-b border-[#EAE3D9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-serif text-xl text-[#1E1D1B]">Shopping Bag</span>
              <span className="text-xs text-[#8C847A] font-sans">({cart.length} items)</span>
            </div>
            <button
              type="button"
              onClick={closeCart}
              className="p-1 text-[#8C847A] hover:text-[#1E1D1B] transition-colors"
              aria-label="Close bag drawer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-[#F2ECE5] px-5 py-3 border-b border-[#E5DDD2] text-xs">
            {isFreeShipping ? (
              <p className="text-[#3E5240] font-medium flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#3E5240]" />
                You have unlocked free standard shipping across Bangladesh!
              </p>
            ) : (
              <p className="text-[#59524A]">
                Add <span className="font-medium text-[#1E1D1B]">৳{amountNeededForFreeShipping}</span> more to unlock free delivery nationwide.
              </p>
            )}
            <div className="w-full bg-[#E0D8CE] h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-[#9E6D65] h-full transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="font-serif text-lg text-[#524B44]">Your shopping bag is empty.</p>
                <p className="text-xs text-[#8C847A] max-w-xs mx-auto">
                  Browse our curated collection of verified imported skincare and restorative essentials.
                </p>
                <div className="pt-2">
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-[#1E1D1B] text-[#FAF8F5] px-5 py-2.5 rounded-[2px] hover:bg-[#9E6D65] transition-colors"
                  >
                    Explore Shop <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              cart.map((item) => {
                const itemImg = item.image || getProductPlaceholderSvg(item.product || item);
                return (
                  <div
                    key={item.cartItemId}
                    className="flex gap-4 pb-4 border-b border-[#EAE3D9] last:border-0"
                  >
                    {/* Item Image */}
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="w-18 h-22 bg-[#F3EFEA] border border-[#E8E1D7] shrink-0 rounded-[2px] overflow-hidden flex items-center justify-center"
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

                    {/* Item Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] uppercase font-sans tracking-wider text-[#9E6D65] block">
                              {item.brand}
                            </span>
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="font-serif text-sm text-[#1E1D1B] hover:text-[#9E6D65] transition-colors line-clamp-1"
                            >
                              {item.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-[#8C847A] hover:text-[#9E6D65] p-1 -mr-1"
                            aria-label={`Remove ${item.name} from bag`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[#7A736B]">
                          <span>Size: {item.size}</span>
                        </div>
                      </div>

                      {/* Quantity & Price */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center border border-[#DCD3C7] rounded-[2px] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                            className="p-1 px-2 text-[#59524A] hover:bg-[#F3ECE4]"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-xs px-2 font-medium text-[#1E1D1B]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                            className="p-1 px-2 text-[#59524A] hover:bg-[#F3ECE4]"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-sans font-medium text-[#1E1D1B]">
                            ৳{item.unitPrice * item.quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Subtotal & Action */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-[#EAE3D9] bg-[#F7F4EE] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#59524A]">Subtotal</span>
                <span className="font-serif text-lg font-medium text-[#1E1D1B]">৳{subtotal}</span>
              </div>
              <p className="text-[11px] text-[#8C847A]">
                Taxes included. Delivery calculated at checkout (Free above ৳3,000).
              </p>

              <div className="space-y-2 pt-1">
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="w-full flex items-center justify-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] py-3 text-xs uppercase tracking-widest font-sans font-medium transition-colors rounded-[2px]"
                >
                  Proceed to Checkout <ArrowRight size={14} />
                </Link>
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="w-full block text-center py-2 text-xs text-[#59524A] hover:text-[#1E1D1B] transition-colors underline-offset-4 hover:underline"
                >
                  View Full Bag &amp; Delivery Details
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
