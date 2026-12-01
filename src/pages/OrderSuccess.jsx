import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ArrowRight, Download, Truck } from 'lucide-react';
import { getOrderById } from '../services/orderService';
import { downloadOrderInvoicePdf } from '../utils/invoicePdf';

export function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [isLoading, setIsLoading] = useState(!order);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    if (!order && orderId) {
      async function loadOrder() {
        const found = await getOrderById(orderId);
        setOrder(found);
        setIsLoading(false);
      }
      loadOrder();
    }
  }, [orderId, order]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center py-20 text-xs text-[#8C847A]">
        Retrieving order status...
      </div>
    );
  }

  const customer = order?.customer || {
    fullName: 'Valued Customer',
    phone: '',
    address: 'Your delivery address',
    district: 'Dhaka'
  };

  const pricing = order?.pricing || { totalAmount: 0 };
  const items = order?.items || [];
  const paymentMethod = order?.payment?.method || 'cod';

  const handleDownloadInvoice = async () => {
    setPdfError('');
    setIsDownloadingPdf(true);
    try {
      const invoiceOrder = order || {
        orderId,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
        customer,
        items,
        pricing,
        payment: { method: paymentMethod }
      };
      await downloadOrderInvoicePdf(invoiceOrder);
    } catch (err) {
      console.error('Invoice generation failed:', err);
      setPdfError('Could not generate PDF invoice. Please try again.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-12 sm:py-16 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Card */}
        <div className="bg-[#FAF8F5] border border-[#EAE3D9] p-6 sm:p-10 rounded-[2px] shadow-sm text-center">
          
          <div className="w-14 h-14 bg-[#EBF0EB] border border-[#D4E0D5] text-[#3E5240] rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={30} strokeWidth={1.5} />
          </div>

          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
            Order Confirmed
          </p>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1D1B] font-normal mb-3">
            Thank you, {customer.fullName.split(' ')[0]}
          </h1>

          <p className="text-xs sm:text-sm text-[#5C554E] max-w-md mx-auto leading-relaxed mb-6 font-light">
            Your authentic skincare selection has been booked with our Dhaka distribution hub. A concierge dispatch agent will verify your shipment before handover to courier.
          </p>

          {/* Reference Pill & PDF Invoice Download */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <div className="inline-block bg-[#F3ECE4] border border-[#E2DAD0] px-5 py-2.5 rounded-[2px] text-xs font-sans text-[#1E1D1B]">
              Order Reference: <strong className="font-medium text-[#9E6D65]">{orderId}</strong>
            </div>
            <button
              type="button"
              onClick={handleDownloadInvoice}
              disabled={isDownloadingPdf}
              className="inline-flex items-center justify-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] disabled:opacity-60 text-[#FAF8F5] text-xs uppercase tracking-wider font-sans font-medium px-5 py-2.5 rounded-[2px] transition-colors cursor-pointer"
            >
              <Download size={14} />
              {isDownloadingPdf ? 'Preparing Invoice...' : 'Download PDF Invoice'}
            </button>
          </div>
          {pdfError && (
            <p className="text-xs text-[#9E2A2B] -mt-5 mb-6">{pdfError}</p>
          )}

          {/* Logistics & Delivery timeframe */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left p-5 bg-[#F8F5F0] border border-[#EAE3D9] rounded-[2px] mb-8 text-xs">
            <div>
              <span className="text-[10px] uppercase font-sans tracking-wider text-[#8C847A] block mb-1">
                Estimated Delivery
              </span>
              <p className="font-serif text-base text-[#1E1D1B]">
                {order?.deliveryEstimate || '2 - 3 business days in Dhaka, 3 - 5 nationwide'}
              </p>
              <p className="text-[11px] text-[#7A736B] mt-1">
                Shipped in temperature-monitored packaging.
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-sans tracking-wider text-[#8C847A] block mb-1">
                Payment Status
              </span>
              <p className="font-serif text-base text-[#1E1D1B] capitalize">
                {paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : `${paymentMethod} Mobile Payment`}
              </p>
              <p className="text-[11px] text-[#7A736B] mt-1">
                {paymentMethod === 'cod'
                  ? 'Pay exact cash upon inspection.'
                  : 'Our team will call to confirm the transaction ID.'}
              </p>
            </div>
          </div>

          {/* Summary Breakdown */}
          <div className="text-left border-t border-[#EAE3D9] pt-6 mb-8">
            <h3 className="font-serif text-lg text-[#1E1D1B] mb-4">Delivery Overview</h3>
            <div className="text-xs text-[#5C554E] space-y-1.5 mb-6">
              <p><strong className="text-[#1E1D1B]">Recipient:</strong> {customer.fullName}</p>
              <p><strong className="text-[#1E1D1B]">Phone:</strong> {customer.phone}</p>
              <p><strong className="text-[#1E1D1B]">Address:</strong> {customer.address}, {customer.district}</p>
              {customer.notes && <p><strong className="text-[#1E1D1B]">Notes:</strong> {customer.notes}</p>}
            </div>

            {items.length > 0 && (
              <div className="border border-[#EAE3D9] divide-y divide-[#EAE3D9] rounded-[2px]">
                {items.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase text-[#9E6D65] block">{item.brand}</span>
                      <span className="font-serif text-sm text-[#1E1D1B]">{item.name}</span>
                      <span className="text-[11px] text-[#7A736B] block">Size: {item.size} • Qty: {item.quantity}</span>
                    </div>
                    <div className="font-medium text-xs text-[#1E1D1B] self-center">
                      ৳{item.total}
                    </div>
                  </div>
                ))}
                {pricing.subtotal !== undefined && (
                  <div className="p-3 bg-[#FAF8F5] space-y-1.5 text-xs text-[#5C554E]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>৳{pricing.subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping Fee</span>
                      <span>{pricing.shippingFee === 0 ? 'Free' : `৳${pricing.shippingFee}`}</span>
                    </div>
                  </div>
                )}
                <div className="p-3 bg-[#FAF8F5] flex justify-between text-xs font-medium text-[#1E1D1B]">
                  <span>Total Amount</span>
                  <span>৳{pricing.totalAmount}</span>
                </div>
              </div>
            )}
          </div>

          {/* Sourcing Pledge Notice */}
          <div className="p-4 bg-[#F2ECE5] border border-[#E2DAD0] rounded-[2px] text-xs text-[#59524A] text-left flex items-start gap-3 mb-8">
            <ShieldCheck size={20} className="text-[#9E6D65] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#1E1D1B] mb-0.5">Authenticity Inspection Reminder</p>
              <p className="leading-relaxed">
                When your parcel arrives, you may inspect the original manufacturer batch codes stamped on the bottle base before accepting.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={`/track-order/${encodeURIComponent(orderId)}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium px-7 py-3.5 rounded-[2px] transition-colors"
            >
              <Truck size={14} /> Track Order Status
            </Link>
            <Link
              to="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-transparent text-[#1E1D1B] border border-[#D5CCC0] text-xs uppercase tracking-widest font-sans font-medium px-7 py-3.5 rounded-[2px] hover:bg-[#F2ECE5] transition-colors"
            >
              Continue Shopping <ArrowRight size={14} />
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-transparent text-[#5C554E] border border-[#EAE3D9] text-xs uppercase tracking-widest font-sans font-medium px-6 py-3.5 rounded-[2px] hover:bg-[#F2ECE5] transition-colors"
            >
              Need Assistance?
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
