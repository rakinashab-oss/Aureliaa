import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { createOrder } from '../services/orderService';
import { getProductPlaceholderSvg } from '../utils/productPlaceholder';

const BANGLADESH_DISTRICTS = [
  'Dhaka',
  'Chattogram (Chittagong)',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Cumilla (Comilla)',
  'Gazipur',
  'Narayanganj',
  'Bogura (Bogra)',
  'Cox\'s Bazar',
  'Jashore (Jessore)',
  'Feni',
  'Brahmanbaria',
  'Tangail',
  'Kushtia',
  'Pabna',
  'Dinajpur',
  'Noakhali',
  'Faridpur'
];

export function Checkout() {
  const { cart, subtotal, isFreeShipping, clearCart } = useCart();
  const navigate = useNavigate();

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    district: 'Dhaka',
    address: '',
    notes: '',
    paymentMethod: 'cod' // 'cod' | 'bkash' | 'nagad'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Shipping calculation
  const isDhaka = formData.district.toLowerCase().includes('dhaka');
  const baseShippingFee = isDhaka ? 70 : 130;
  const shippingFee = isFreeShipping ? 0 : baseShippingFee;
  const totalAmount = subtotal + shippingFee;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (cart.length === 0) {
      setErrorMessage('Your shopping bag is empty.');
      return;
    }

    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setErrorMessage('Please fill in your name, delivery address, and phone number.');
      return;
    }

    // Phone validation for Bangladesh
    const cleanPhone = formData.phone.replace(/[\s-]/g, '');
    if (cleanPhone.length < 11) {
      setErrorMessage('Please enter a valid 11-digit Bangladeshi contact number (e.g. 01711223344).');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        customer: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          district: formData.district,
          address: formData.address.trim(),
          notes: formData.notes.trim()
        },
        items: cart.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          name: i.name,
          brand: i.brand,
          size: i.size,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          total: i.unitPrice * i.quantity
        })),
        pricing: {
          subtotal,
          shippingFee,
          totalAmount
        },
        payment: {
          method: formData.paymentMethod,
          status: formData.paymentMethod === 'cod' ? 'Pending upon Delivery' : 'To be confirmed'
        }
      };

      const result = await createOrder(orderPayload);
      if (result.success) {
        await clearCart();
        navigate(`/order-success/${result.orderId}`, { state: { order: result.order } });
      } else {
        setErrorMessage(result.error || 'Failed to place order. Please try again or reach our hotline.');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('A network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] py-24 text-center px-4 font-sans">
        <h2 className="font-serif text-3xl text-[#1E1D1B] mb-3">No Items In Bag</h2>
        <p className="text-xs text-[#7A736B] mb-6">Please add skincare items before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-[#1E1D1B] text-white px-6 py-3 rounded-[2px]"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-6 sm:py-14 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Checkout Header */}
        <div className="border-b border-[#EAE3D9] pb-5 sm:pb-6 mb-6 sm:mb-8">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
            Express Checkout
          </p>
          <h1 className="font-serif text-2xl sm:text-4xl text-[#1E1D1B] font-normal">
            Delivery &amp; Payment Details
          </h1>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-[#F7ECE9] border border-[#E8D4D0] text-[#7D514A] text-xs rounded-[2px]">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          
          {/* Left Form: Delivery & Payment Options */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            
            {/* Step 1: Customer & Delivery Info */}
            <div className="bg-[#FAF8F5] border border-[#EAE3D9] p-4 sm:p-6 rounded-[2px] space-y-5">
              <h2 className="font-serif text-xl text-[#1E1D1B] font-normal pb-3 border-b border-[#EAE3D9]">
                1. Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="fullName" className="text-xs text-[#3E3833] font-medium block">
                    Full Name <span className="text-[#9E6D65]">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Nusrat Jahan"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="phone" className="text-xs text-[#3E3833] font-medium block">
                    Phone Number (BD) <span className="text-[#9E6D65]">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="01711223344"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="email" className="text-xs text-[#3E3833] font-medium block">
                    Email Address (For receipt)
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="district" className="text-xs text-[#3E3833] font-medium block">
                    District / Region <span className="text-[#9E6D65]">*</span>
                  </label>
                  <select
                    id="district"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65] cursor-pointer"
                  >
                    {BANGLADESH_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="address" className="text-xs text-[#3E3833] font-medium block">
                  Detailed Street Address <span className="text-[#9E6D65]">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  required
                  rows={2}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House / Apartment no., Road no., Sector or Area name"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="notes" className="text-xs text-[#7A736B] block">
                  Delivery Instructions (Optional)
                </label>
                <input
                  id="notes"
                  name="notes"
                  type="text"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="e.g. Leave with building security if unavailable"
                  className="w-full px-3.5 py-2 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                />
              </div>

            </div>

            {/* Step 2: Payment Method */}
            <div className="bg-[#FAF8F5] border border-[#EAE3D9] p-6 rounded-[2px] space-y-4">
              <h2 className="font-serif text-xl text-[#1E1D1B] font-normal pb-3 border-b border-[#EAE3D9]">
                2. Payment Method
              </h2>

              <div className="space-y-3">
                
                {/* Cash on Delivery */}
                <label className={`block p-4 border rounded-[2px] cursor-pointer transition-colors ${
                  formData.paymentMethod === 'cod'
                    ? 'border-[#9E6D65] bg-[#F7F2EC]'
                    : 'border-[#E0D8CE] bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleChange}
                      className="mt-1 accent-[#9E6D65]"
                    />
                    <div>
                      <span className="font-medium text-xs text-[#1E1D1B] block">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-[11px] text-[#7A736B] leading-relaxed block mt-0.5">
                        Inspect package upon courier arrival and pay cash. Available nationwide across all 64 districts.
                      </span>
                    </div>
                  </div>
                </label>

                {/* bKash */}
                <label className={`block p-4 border rounded-[2px] cursor-pointer transition-colors ${
                  formData.paymentMethod === 'bkash'
                    ? 'border-[#9E6D65] bg-[#F7F2EC]'
                    : 'border-[#E0D8CE] bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bkash"
                      checked={formData.paymentMethod === 'bkash'}
                      onChange={handleChange}
                      className="mt-1 accent-[#9E6D65]"
                    />
                    <div>
                      <span className="font-medium text-xs text-[#1E1D1B] block">
                        bKash Mobile Payment
                      </span>
                      <span className="text-[11px] text-[#7A736B] leading-relaxed block mt-0.5">
                        Pay securely using bKash Merchant / Send Money. Instructions will be shown upon confirmation.
                      </span>
                    </div>
                  </div>
                </label>

                {/* Nagad */}
                <label className={`block p-4 border rounded-[2px] cursor-pointer transition-colors ${
                  formData.paymentMethod === 'nagad'
                    ? 'border-[#9E6D65] bg-[#F7F2EC]'
                    : 'border-[#E0D8CE] bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="nagad"
                      checked={formData.paymentMethod === 'nagad'}
                      onChange={handleChange}
                      className="mt-1 accent-[#9E6D65]"
                    />
                    <div>
                      <span className="font-medium text-xs text-[#1E1D1B] block">
                        Nagad Mobile Payment
                      </span>
                      <span className="text-[11px] text-[#7A736B] leading-relaxed block mt-0.5">
                        Instant payment via Nagad mobile wallet. Verified within minutes.
                      </span>
                    </div>
                  </div>
                </label>

              </div>
            </div>

          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-[#F6F2EC] border border-[#E5DDD2] p-6 rounded-[2px] space-y-5 sticky top-28">
              <h3 className="font-serif text-xl text-[#1E1D1B] font-normal pb-3 border-b border-[#E0D8CE]">
                Order Items ({cart.length})
              </h3>

              {/* Items List */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="flex gap-3 text-xs">
                    <div className="w-12 h-16 bg-[#EDE7DF] border border-[#DDD3C6] shrink-0 rounded-[2px] overflow-hidden">
                      <img
                        src={item.image || getProductPlaceholderSvg(item.product || item)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = getProductPlaceholderSvg(item.product || item);
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <span className="text-[10px] uppercase font-sans tracking-wider text-[#9E6D65] block">
                        {item.brand}
                      </span>
                      <span className="font-serif text-sm text-[#1E1D1B] line-clamp-1 block">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[#7A736B]">
                        Size: {item.size} • Qty: {item.quantity}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-medium text-xs text-[#1E1D1B]">
                        ৳{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Financial Breakdown */}
              <div className="pt-4 border-t border-[#E0D8CE] space-y-2 text-xs text-[#59524A]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#1E1D1B]">৳{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>
                    Delivery ({isDhaka ? 'Inside Dhaka' : 'Outside Dhaka'})
                  </span>
                  <span>
                    {isFreeShipping ? (
                      <span className="text-[#3E5240] font-medium">FREE</span>
                    ) : (
                      `৳${shippingFee}`
                    )}
                  </span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="pt-3 border-t border-[#E0D8CE] flex justify-between items-baseline">
                <span className="font-serif text-xl text-[#1E1D1B]">Total Payable</span>
                <span className="font-sans text-2xl font-medium text-[#1E1D1B]">৳{totalAmount}</span>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1E1D1B] hover:bg-[#9E6D65] disabled:bg-[#CCC5BD] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium py-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {isSubmitting ? 'Confirming Order...' : `Confirm Order • ৳${totalAmount}`}
              </button>

              <div className="pt-2 text-[11px] text-[#7A736B] space-y-1">
                <p className="flex items-center gap-1.5 text-[#3E3833]">
                  <ShieldCheck size={14} className="text-[#9E6D65]" />
                  Aureliaa Guarantee: 100% Genuine Imported Products
                </p>
                <p>
                  No advance fee required for Cash on Delivery. Pay only when courier reaches your door.
                </p>
              </div>

            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
