import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  MapPin,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { trackOrderById, subscribeToOrderTracking } from '../services/orderService';

const TRACKING_STEPS = [
  {
    key: 'Confirmed',
    title: 'Order Confirmed',
    description: 'Your order reference is registered with our Dhaka hub.',
    icon: Clock
  },
  {
    key: 'Processing',
    title: 'Quality Check & Packing',
    description: 'Batch verification and temperature-safe protective wrapping.',
    icon: Package
  },
  {
    key: 'Shipped',
    title: 'In Transit',
    description: 'Handed over to our courier partner for nationwide delivery.',
    icon: Truck
  },
  {
    key: 'Delivered',
    title: 'Delivered',
    description: 'Parcel arrived at your destination.',
    icon: CheckCircle2
  }
];

function getStepIndex(status) {
  const normalized = String(status || 'Confirmed').trim();
  const idx = TRACKING_STEPS.findIndex((s) => s.key.toLowerCase() === normalized.toLowerCase());
  return idx >= 0 ? idx : 0;
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Delivered':
      return 'bg-[#EBF5EE] border-[#B7E4C7] text-[#2D6A4F]';
    case 'Cancelled':
      return 'bg-[#FDF2F2] border-[#F1B5B5] text-[#9E2A2B]';
    case 'Shipped':
      return 'bg-[#EBF2F7] border-[#B4D3E6] text-[#2B5D7D]';
    case 'Processing':
      return 'bg-[#FAF2DE] border-[#E5D3A1] text-[#87651C]';
    default:
      return 'bg-[#F3ECE4] border-[#E2DAD0] text-[#9E6D65]';
  }
}

export function TrackOrder() {
  const { orderId: routeOrderId } = useParams();
  const navigate = useNavigate();

  const [inputId, setInputId] = useState(routeOrderId || '');
  const [activeOrderId, setActiveOrderId] = useState(routeOrderId ? routeOrderId.toUpperCase() : '');
  const [tracking, setTracking] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(routeOrderId));
  const [notFound, setNotFound] = useState(false);
  const [recentLocalIds, setRecentLocalIds] = useState([]);

  // Load recent order IDs placed on this browser for convenience
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aureliaa_orders_v1') || '[]');
      if (Array.isArray(saved)) {
        setRecentLocalIds(saved.slice(0, 3).map((o) => o.orderId).filter(Boolean));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Fetch initial tracking record and subscribe to real-time updates
  useEffect(() => {
    if (!activeOrderId) {
      setTracking(null);
      setNotFound(false);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setNotFound(false);

    trackOrderById(activeOrderId).then((data) => {
      if (!isMounted) return;
      if (data) {
        setTracking(data);
        setNotFound(false);
      } else {
        setTracking(null);
        setNotFound(true);
      }
      setIsLoading(false);
    });

    const unsubscribe = subscribeToOrderTracking(activeOrderId, (liveData) => {
      if (!isMounted) return;
      setTracking(liveData);
      setNotFound(false);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [activeOrderId]);

  // Sync if route param changes
  useEffect(() => {
    if (routeOrderId) {
      const normalized = routeOrderId.trim().toUpperCase();
      setInputId(normalized);
      setActiveOrderId(normalized);
    }
  }, [routeOrderId]);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = inputId.trim().toUpperCase();
    if (!cleaned) return;
    setActiveOrderId(cleaned);
    navigate(`/track-order/${encodeURIComponent(cleaned)}`);
  };

  const handleQuickSelect = (id) => {
    setInputId(id);
    setActiveOrderId(id);
    navigate(`/track-order/${encodeURIComponent(id)}`);
  };

  const handleManualRefresh = async () => {
    if (!activeOrderId) return;
    setIsLoading(true);
    const fresh = await trackOrderById(activeOrderId);
    if (fresh) {
      setTracking(fresh);
      setNotFound(false);
    }
    setIsLoading(false);
  };

  const currentStepIndex = tracking ? getStepIndex(tracking.status) : 0;
  const isCancelled = tracking?.status === 'Cancelled';

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-12 sm:py-16 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-medium">
            Live Order Concierge
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1E1D1B] font-normal">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-[#5C554E] max-w-md mx-auto font-light leading-relaxed">
            Enter your Aureliaa order reference number (for example, <span className="font-mono text-[#1E1D1B]">AUR-261201-4821</span>) to view live dispatch progress.
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-5 sm:p-6 rounded-[2px]">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C847A]" />
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder="Enter Order Reference (e.g. AUR-261201-4821)"
                className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs font-mono uppercase text-[#1E1D1B] placeholder-[#A89B8D] placeholder:font-sans placeholder:normal-case focus:outline-none focus:border-[#9E6D65]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-medium px-7 py-3 rounded-[2px] transition-colors cursor-pointer"
            >
              Track Status
            </button>
          </form>

          {recentLocalIds.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#EAE3D9] flex flex-wrap items-center gap-2 text-[11px] text-[#7A736B]">
              <span>Recent orders on this device:</span>
              {recentLocalIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleQuickSelect(id)}
                  className="px-2.5 py-1 bg-[#F3ECE4] hover:bg-[#E8DED2] text-[#1E1D1B] font-mono rounded-[2px] transition-colors cursor-pointer"
                >
                  {id}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-12 text-center text-xs uppercase tracking-widest text-[#8C847A] rounded-[2px]">
            Fetching live order status...
          </div>
        )}

        {/* Not Found State */}
        {!isLoading && notFound && activeOrderId && (
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-8 sm:p-10 text-center space-y-3 rounded-[2px]">
            <div className="w-11 h-11 mx-auto rounded-full bg-[#F3ECE4] flex items-center justify-center text-[#9E6D65]">
              <Package size={20} />
            </div>
            <h2 className="font-serif text-2xl text-[#1E1D1B]">Order Not Found</h2>
            <p className="text-xs text-[#6B635A] max-w-md mx-auto leading-relaxed">
              We could not locate an order matching <span className="font-mono text-[#1E1D1B]">{activeOrderId}</span>. Please double-check the reference code from your order confirmation or PDF invoice.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#9E6D65] hover:text-[#1E1D1B] font-medium"
              >
                Contact Concierge Support <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}

        {/* Live Tracking Card */}
        {!isLoading && tracking && (
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-6 sm:p-8 rounded-[2px] space-y-8">
            
            {/* Summary Top Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE3D9] pb-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#8C847A] block mb-1">
                  Order Reference
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="font-mono text-lg sm:text-xl font-medium text-[#1E1D1B]">
                    {tracking.orderId}
                  </h2>
                  <span className={`px-2.5 py-0.5 border rounded-[2px] text-[11px] font-medium ${getStatusBadgeClass(tracking.status)}`}>
                    {tracking.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#7A736B] mt-1.5">
                  Last updated:{' '}
                  {tracking.updatedAt
                    ? new Date(tracking.updatedAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'Recently'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleManualRefresh}
                className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 border border-[#D5CCC0] text-xs uppercase tracking-wider font-medium text-[#1E1D1B] hover:bg-[#F2ECE5] transition-colors rounded-[2px] cursor-pointer"
              >
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {/* Cancelled Banner OR 4-Stage Progress Timeline */}
            {isCancelled ? (
              <div className="p-5 bg-[#FDF2F2] border border-[#F1B5B5] rounded-[2px] flex items-start gap-3">
                <XCircle size={20} className="text-[#9E2A2B] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-lg text-[#9E2A2B]">Order Cancelled</h3>
                  <p className="text-xs text-[#6B3A3A] mt-1 leading-relaxed">
                    This order has been marked as cancelled. If you believe this is a mistake or already made a payment, please contact our concierge team at +880 1711-002233.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-[#1E1D1B]">Shipment Progress</h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {TRACKING_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div
                        key={step.key}
                        className={`p-4 border rounded-[2px] transition-colors ${
                          isCurrent
                            ? 'bg-[#F3ECE4] border-[#9E6D65]'
                            : isCompleted
                            ? 'bg-[#FAF8F5] border-[#D5CCC0]'
                            : 'bg-[#FAF8F5]/60 border-[#EAE3D9] opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? 'bg-[#1E1D1B] text-[#FAF8F5]'
                                : 'bg-[#EAE3D9] text-[#8C847A]'
                            }`}
                          >
                            <Icon size={15} />
                          </div>
                          <span className="text-[10px] font-mono text-[#8C847A]">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="font-serif text-base text-[#1E1D1B] mb-1">
                          {step.title}
                        </p>
                        <p className="text-[11px] text-[#6B635A] leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Order Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EAE3D9] text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C847A] block mb-1">
                  Destination
                </span>
                <p className="text-[#1E1D1B] font-medium flex items-center gap-1">
                  <MapPin size={12} className="text-[#9E6D65]" /> {tracking.district}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C847A] block mb-1">
                  Estimated Window
                </span>
                <p className="text-[#1E1D1B] font-medium">{tracking.deliveryEstimate}</p>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C847A] block mb-1">
                  Payment &amp; Items
                </span>
                <p className="text-[#1E1D1B] font-medium uppercase">
                  {tracking.paymentMethod} • {tracking.itemCount} {tracking.itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C847A] block mb-1">
                  Total Amount
                </span>
                <p className="font-serif text-base text-[#1E1D1B]">
                  ৳{Number(tracking.totalAmount || 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Authenticity Notice */}
            <div className="p-4 bg-[#F2ECE5] border border-[#E2DAD0] rounded-[2px] text-xs text-[#59524A] flex items-start gap-3">
              <ShieldCheck size={18} className="text-[#9E6D65] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                This tracking view protects your personal phone number and street address while keeping shipment updates synced live from our Dhaka dispatch desk.
              </p>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
