import React, { useEffect, useState, useRef } from 'react';
import { 
  collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, onSnapshot 
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { subscribeToAuthState, logoutAdmin, isAuthorizedAdmin } from '../services/authService';
import { invalidateProductsCache } from '../services/productService';
import { buildOrderTrackingPayload, syncOrderStockInTransaction } from '../services/orderService';
import { AdminLogin } from '../components/admin/AdminLogin';
import { downloadOrderInvoicePdf } from '../utils/invoicePdf';
import { 
  Package, ShoppingBag, CheckCircle2, Clock, Truck, RefreshCw, 
  Trash2, Edit3, Plus, X, Upload, Image as ImageIcon, Search, 
  Phone, MapPin, DollarSign, AlertCircle, ArrowUpRight, Sparkles, LogOut, Download,
  Bell, BellRing, Volume2, VolumeX 
} from 'lucide-react';
import { Link } from 'react-router-dom';

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Ignore autoplay restriction errors
  }
}

const DEFAULT_CATEGORIES = ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Makeup', 'Hair & Body'];
const POPULAR_BRANDS = ['CeraVe', 'COSRX', 'Beauty of Joseon', 'La Roche-Posay', 'The Ordinary', 'Cetaphil', 'Neutrogena', 'Maybelline'];
const ALL_SKIN_TYPES = ['dry', 'oily', 'combination', 'sensitive'];

export function Admin() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'inventory', 'add-product'
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState(null);
  const [newOrderAlert, setNewOrderAlert] = useState(null);
  const [unreadNewOrders, setUnreadNewOrders] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopAlertsEnabled, setDesktopAlertsEnabled] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );

  const knownOrderIdsRef = useRef(new Set());
  const initialOrdersLoadedRef = useRef(false);
  const syncingOrderIdsRef = useRef(new Set());
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState(null);

  // Form State for Adding / Editing Product
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'Cleanser',
    customCategory: '',
    price: '',
    salePrice: '',
    stock: 20,
    sizes: '50ml',
    skinTypes: ['dry', 'combination'],
    shortDescription: '',
    description: '',
    ingredients: '',
    howToUse: '',
    imageUrl: '',
    isBestseller: false,
    isNew: true
  });

  const showNotification = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Orders
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const ordersList = [];
      ordersSnap.forEach((d) => ordersList.push({ id: d.id, ...d.data() }));
      ordersList.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setOrders(ordersList);

      // Sync any legacy orders that don't yet have an orderTracking doc
      try {
        const trackingSnap = await getDocs(collection(db, 'orderTracking'));
        const existingTrackingIds = new Set();
        trackingSnap.forEach((d) => existingTrackingIds.add(d.id));
        const missingOrders = ordersList.filter((o) => {
          const refId = o.orderId || o.id;
          return refId && !existingTrackingIds.has(refId);
        });
        await Promise.all(
          missingOrders.map((o) => {
            const refId = o.orderId || o.id;
            return setDoc(doc(db, 'orderTracking', refId), buildOrderTrackingPayload(o));
          })
        );
      } catch (syncErr) {
        console.warn('Order tracking backfill skipped:', syncErr.message);
      }

      // 2. Fetch Products
      const productsSnap = await getDocs(collection(db, 'products'));
      const productsList = [];
      productsSnap.forEach((d) => productsList.push({ id: d.id, ...d.data() }));
      productsList.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      setProducts(productsList);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      showNotification('Failed to fetch data: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((currentUser) => {
      if (currentUser && isAuthorizedAdmin(currentUser)) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      initialOrdersLoadedRef.current = false;
      knownOrderIdsRef.current = new Set();
      return;
    }

    setLoading(true);
    let backfilledOnce = false;

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      async (ordersSnap) => {
        const ordersList = [];
        ordersSnap.forEach((d) => ordersList.push({ id: d.id, ...d.data() }));
        ordersList.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(ordersList);
        setLoading(false);

        // Detect newly arriving orders after initial dashboard load
        const currentIds = new Set();
        const newlyArrived = [];
        ordersList.forEach((o) => {
          const refId = o.orderId || o.id;
          currentIds.add(refId);
          if (initialOrdersLoadedRef.current && !knownOrderIdsRef.current.has(refId)) {
            newlyArrived.push(o);
          }
        });
        knownOrderIdsRef.current = currentIds;

        if (!initialOrdersLoadedRef.current) {
          initialOrdersLoadedRef.current = true;
        } else if (newlyArrived.length > 0) {
          const latest = newlyArrived[0];
          const latestId = latest.orderId || latest.id;
          const customerName =
            latest.customer?.fullName || latest.customerName || 'Customer';
          const totalAmount = Number(
            latest.pricing?.totalAmount ?? latest.totalAmount ?? latest.total ?? 0
          );

          setUnreadNewOrders((c) => c + newlyArrived.length);
          setNewOrderAlert({
            orderId: latestId,
            customerName,
            totalAmount
          });

          if (soundEnabledRef.current) {
            playNewOrderChime();
          }

          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification(`New Aureliaa Order: ${latestId}`, {
                body: `${customerName} placed an order for ৳${totalAmount.toLocaleString()}`
              });
            } catch {
              // Ignore notification errors on restricted environments
            }
          }
        }

        // Auto-sync stock for new orders marked stockSynced === false
        const ordersNeedingStockSync = ordersList.filter((o) => {
          const refId = o.orderId || o.id;
          return (
            o.stockSynced === false &&
            o.status !== 'Cancelled' &&
            !syncingOrderIdsRef.current.has(refId)
          );
        });

        for (const order of ordersNeedingStockSync) {
          const refId = order.orderId || order.id;
          syncingOrderIdsRef.current.add(refId);
          syncOrderStockInTransaction(order, 'deduct')
            .then((didSync) => {
              if (didSync) {
                invalidateProductsCache();
              }
            })
            .catch((syncErr) => {
              console.warn('Auto stock deduction failed for', refId, syncErr.message);
            })
            .finally(() => {
              syncingOrderIdsRef.current.delete(refId);
            });
        }

        // Backfill missing orderTracking records once per session
        if (!backfilledOnce && ordersList.length > 0) {
          backfilledOnce = true;
          try {
            const trackingSnap = await getDocs(collection(db, 'orderTracking'));
            const existingTrackingIds = new Set();
            trackingSnap.forEach((d) => existingTrackingIds.add(d.id));
            const missingOrders = ordersList.filter((o) => {
              const refId = o.orderId || o.id;
              return refId && !existingTrackingIds.has(refId);
            });
            await Promise.all(
              missingOrders.map((o) => {
                const refId = o.orderId || o.id;
                return setDoc(doc(db, 'orderTracking', refId), buildOrderTrackingPayload(o));
              })
            );
          } catch (syncErr) {
            console.warn('Order tracking backfill skipped:', syncErr.message);
          }
        }
      },
      (err) => {
        console.error('Realtime orders listener error:', err);
        showNotification('Failed to listen for live orders: ' + err.message, 'error');
        setLoading(false);
      }
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (productsSnap) => {
        const productsList = [];
        productsSnap.forEach((d) => productsList.push({ id: d.id, ...d.data() }));
        productsList.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setProducts(productsList);
      },
      (err) => {
        console.warn('Realtime products listener error:', err.message);
      }
    );

    return () => {
      unsubOrders();
      unsubProducts();
    };
  }, [user]);

  const handleToggleDesktopAlerts = async () => {
    if (typeof Notification === 'undefined') {
      showNotification('Desktop notifications are not supported in this browser.', 'error');
      return;
    }
    if (Notification.permission === 'granted') {
      setDesktopAlertsEnabled((prev) => !prev);
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setDesktopAlertsEnabled(true);
      showNotification('Desktop alerts enabled! You will be notified when new orders arrive.');
    } else {
      showNotification('Notification permission was declined by the browser.', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (err) {
      showNotification('Failed to sign out: ' + err.message, 'error');
    }
  };

  // Update Order Status
  const handleUpdateStatus = async (orderId, newStatus) => {
    setStatusUpdating(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });

      const targetOrder = orders.find((o) => o.orderId === orderId || o.id === orderId) || { orderId };
      try {
        const trackingRef = doc(db, 'orderTracking', orderId);
        const trackingSnap = await getDoc(trackingRef);
        if (trackingSnap.exists()) {
          await updateDoc(trackingRef, {
            status: newStatus,
            updatedAt: new Date().toISOString()
          });
        } else {
          await setDoc(trackingRef, buildOrderTrackingPayload(targetOrder, newStatus));
        }
      } catch (trackErr) {
        console.warn('Failed to sync public tracking status:', trackErr.message);
      }

      // Restore stock automatically if cancelled; re-deduct if re-activated
      let stockNote = '';
      try {
        if (newStatus === 'Cancelled' && targetOrder.stockSynced === true) {
          const restored = await syncOrderStockInTransaction(targetOrder, 'restore');
          if (restored) {
            invalidateProductsCache();
            stockNote = ' (stock restored)';
          }
        } else if (newStatus !== 'Cancelled' && targetOrder.stockSynced === false) {
          const deducted = await syncOrderStockInTransaction(targetOrder, 'deduct');
          if (deducted) {
            invalidateProductsCache();
            stockNote = ' (stock deducted)';
          }
        }
      } catch (stockErr) {
        console.warn('Stock adjustment on status change skipped:', stockErr.message);
      }

      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId || o.id === orderId ? { ...o, status: newStatus } : o))
      );
      showNotification(`Order ${orderId} status changed to ${newStatus}${stockNote}`);
    } catch (err) {
      showNotification('Failed to update status: ' + err.message, 'error');
    } finally {
      setStatusUpdating(null);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to permanently delete order ${orderId}?`)) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      try {
        await deleteDoc(doc(db, 'orderTracking', orderId));
      } catch (trackErr) {
        console.warn('Could not delete orderTracking record:', trackErr.message);
      }
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId && o.id !== orderId));
      showNotification(`Order ${orderId} deleted permanently.`);
    } catch (err) {
      showNotification('Error deleting order: ' + err.message, 'error');
    }
  };

  // Handle Image File Upload (converts to lightweight base64 so it works without extra storage setup)
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 700 * 1024) {
      alert('Please upload an image smaller than 700KB (or paste an image URL instead).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imageUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      brand: '',
      category: 'Cleanser',
      customCategory: '',
      price: '',
      salePrice: '',
      stock: 20,
      sizes: '50ml',
      skinTypes: ['dry', 'combination'],
      shortDescription: '',
      description: '',
      ingredients: '',
      howToUse: '',
      imageUrl: '',
      isBestseller: false,
      isNew: true
    });
    setEditingProduct(null);
  };

  // Submit New Product or Update Existing Product
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert('Please provide product name and price.');
      return;
    }

    const slug = formData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const finalCategory = formData.category === 'Custom' 
      ? (formData.customCategory.trim() || 'General') 
      : formData.category;

    const productId = editingProduct ? editingProduct.id : `aur-${Date.now().toString().slice(-6)}`;

    const productPayload = {
      id: productId,
      name: formData.name.trim(),
      slug: editingProduct ? editingProduct.slug : slug,
      brand: formData.brand.trim() || 'Aureliaa Boutique',
      category: finalCategory,
      price: Number(formData.price),
      salePrice: formData.salePrice ? Number(formData.salePrice) : null,
      stock: Number(formData.stock),
      sizes: typeof formData.sizes === 'string' 
        ? formData.sizes.split(',').map((s) => s.trim()).filter(Boolean)
        : formData.sizes,
      skinTypes: formData.skinTypes,
      shortDescription: formData.shortDescription.trim() || formData.name,
      description: formData.description.trim() || formData.shortDescription,
      ingredients: formData.ingredients.trim() || 'Authentic formulation. Dermatologically verified.',
      howToUse: formData.howToUse.trim() || 'Apply to clean skin as directed.',
      images: formData.imageUrl ? [formData.imageUrl] : (editingProduct?.images || ['/images/products/cerave-hydrating-cleanser.svg']),
      isBestseller: Boolean(formData.isBestseller),
      isNew: Boolean(formData.isNew),
      isAuthentic: true,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'products', productId), productPayload, { merge: true });
      invalidateProductsCache();
      showNotification(editingProduct ? 'Product updated successfully!' : 'New product published to store!');
      resetForm();
      setActiveTab('inventory');
      fetchDashboardData();
    } catch (err) {
      showNotification('Error saving product: ' + err.message, 'error');
    }
  };

  // Open Edit Modal for a Product
  const startEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      brand: product.brand || '',
      category: DEFAULT_CATEGORIES.includes(product.category) ? product.category : 'Custom',
      customCategory: DEFAULT_CATEGORIES.includes(product.category) ? '' : (product.category || ''),
      price: product.price || '',
      salePrice: product.salePrice || '',
      stock: product.stock !== undefined ? product.stock : 20,
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '50ml',
      skinTypes: product.skinTypes || ['dry'],
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      ingredients: product.ingredients || '',
      howToUse: product.howToUse || '',
      imageUrl: (product.images && product.images[0]) || '',
      isBestseller: Boolean(product.isBestseller),
      isNew: Boolean(product.isNew)
    });
    setActiveTab('add-product');
  };

  // Delete Product from Firestore
  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete "${productName}" from your store?`)) return;
    try {
      await deleteDoc(doc(db, 'products', productId));
      invalidateProductsCache();
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showNotification(`"${productName}" was removed from the store.`);
    } catch (err) {
      showNotification('Error deleting product: ' + err.message, 'error');
    }
  };

  // Metrics
  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.pricing?.totalAmount ?? o.totalAmount ?? o.total ?? 0),
    0
  );
  const pendingOrders = orders.filter((o) => o.status === 'Confirmed' || o.status === 'Pending').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  });

  if (authLoading) {
    return (
      <div className="bg-[#FAF8F5] min-h-[75vh] flex items-center justify-center font-sans text-xs uppercase tracking-widest text-[#8C847A]">
        Checking admin session...
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* New Order Live Alert Banner */}
        {newOrderAlert && (
          <div className="p-4 bg-[#1E1D1B] text-[#FAF8F5] border border-[#9E6D65] rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-full bg-[#9E6D65] text-white flex items-center justify-center shrink-0">
                <BellRing size={15} />
              </div>
              <div>
                <p className="font-medium text-sm font-serif tracking-wide">
                  New Order Received: <span className="font-mono">{newOrderAlert.orderId}</span>
                </p>
                <p className="text-[#C9BFB5] text-[11px]">
                  {newOrderAlert.customerName} • Total ৳{newOrderAlert.totalAmount.toLocaleString()} • Stock auto-updated
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('orders');
                  setUnreadNewOrders(0);
                  setNewOrderAlert(null);
                }}
                className="px-3 py-1.5 bg-[#9E6D65] hover:bg-[#B8857D] text-white text-[11px] uppercase tracking-wider font-medium rounded-[2px] cursor-pointer"
              >
                View Order
              </button>
              <button
                type="button"
                onClick={() => setNewOrderAlert(null)}
                className="p-1.5 text-[#A89B8D] hover:text-white cursor-pointer"
                aria-label="Dismiss alert"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Notification Toast */}
        {message && (
          <div className={`p-4 rounded-[2px] text-xs font-medium flex items-center justify-between border transition-all ${
            message.type === 'error' 
              ? 'bg-[#FDF2F2] border-[#E8A5A5] text-[#9E2A2B]' 
              : 'bg-[#F2F8F3] border-[#A8D5B0] text-[#2D6A4F]'
          }`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)}><X size={14} /></button>
          </div>
        )}

        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE3D9] pb-6">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-semibold mb-1 flex items-center gap-1.5">
              <Sparkles size={13} /> Aureliaa Master Control
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-[#EBF5EE] text-[#2D6A4F] rounded-[2px] text-[10px] font-medium normal-case tracking-normal">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]" /> Live Sync
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1D1B]">Merchant Administration</h1>
            <p className="text-xs text-[#7A736B] mt-1">
              Signed in as <span className="font-medium text-[#1E1D1B]">{user.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleDesktopAlerts}
              title="Toggle desktop order alerts"
              className={`inline-flex items-center gap-1.5 px-3 py-2 border text-xs uppercase tracking-wider font-medium transition-colors rounded-[2px] cursor-pointer ${
                desktopAlertsEnabled
                  ? 'border-[#B7E4C7] bg-[#EBF5EE] text-[#2D6A4F]'
                  : 'border-[#D5CCC0] text-[#5C554E] hover:bg-[#F2ECE5]'
              }`}
            >
              {desktopAlertsEnabled ? <BellRing size={13} /> : <Bell size={13} />}
              {desktopAlertsEnabled ? 'Alerts On' : 'Enable Alerts'}
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? 'Mute new order sound' : 'Enable new order sound'}
              className="p-2 border border-[#D5CCC0] text-[#5C554E] hover:bg-[#F2ECE5] transition-colors rounded-[2px] cursor-pointer"
              aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D5CCC0] text-xs uppercase tracking-wider font-medium text-[#1E1D1B] hover:bg-[#F2ECE5] transition-colors rounded-[2px] cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <Link
              to="/shop"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E1D1B] text-[#FAF8F5] text-xs uppercase tracking-wider font-medium hover:bg-[#9E6D65] transition-colors rounded-[2px]"
            >
              View Live Store <ArrowUpRight size={13} />
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E8A5A5] text-xs uppercase tracking-wider font-medium text-[#9E2A2B] hover:bg-[#FDF2F2] transition-colors rounded-[2px] cursor-pointer"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-4 sm:p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-xs uppercase tracking-wider">Total Orders</span>
              <ShoppingBag size={16} className="text-[#9E6D65]" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-[#1E1D1B]">{orders.length}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-4 sm:p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-xs uppercase tracking-wider">Pending</span>
              <Clock size={16} className="text-[#C28E5C]" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-[#1E1D1B]">{pendingOrders}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-4 sm:p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-xs uppercase tracking-wider">Delivered</span>
              <CheckCircle2 size={16} className="text-[#4E7D59]" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-[#1E1D1B]">{deliveredOrders}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-4 sm:p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-xs uppercase tracking-wider">Total Sales</span>
              <span className="text-sm font-serif font-bold text-[#9E6D65]">৳</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-[#1E1D1B]">৳{totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-3 sm:gap-6 border-b border-[#EAE3D9] pb-px">
          <button
            onClick={() => {
              setActiveTab('orders');
              setUnreadNewOrders(0);
            }}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-wider font-medium border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#1E1D1B] text-[#1E1D1B]'
                : 'border-transparent text-[#8C847A] hover:text-[#1E1D1B]'
            }`}
          >
            <span>Customer Orders ({orders.length})</span>
            {unreadNewOrders > 0 && (
              <span className="px-1.5 py-0.5 bg-[#9E6D65] text-white text-[10px] rounded-full leading-none">
                {unreadNewOrders} new
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-wider font-medium border-b-2 transition-colors ${
              activeTab === 'inventory'
                ? 'border-[#1E1D1B] text-[#1E1D1B]'
                : 'border-transparent text-[#8C847A] hover:text-[#1E1D1B]'
            }`}
          >
            Store Inventory ({products.length})
          </button>

          <button
            onClick={() => {
              resetForm();
              setActiveTab('add-product');
            }}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-wider font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'add-product'
                ? 'border-[#9E6D65] text-[#9E6D65]'
                : 'border-transparent text-[#8C847A] hover:text-[#9E6D65]'
            }`}
          >
            <Plus size={15} /> {editingProduct ? 'Edit Product' : 'Add New Product'}
          </button>
        </div>

        {/* ================= TAB 1: ORDERS ================= */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center text-sm text-[#8C847A]">Loading orders from Firestore...</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#8C847A] bg-[#FCFAF7] border border-[#EAE3D9]">
                No customer orders received yet.
              </div>
            ) : (
              <>
                {/* Mobile Orders Card View */}
                <div className="md:hidden space-y-3">
                  {orders.map((order) => {
                    const orderRefId = order.orderId || order.id;
                    const customerName =
                      order.customer?.fullName || order.customerName || `${order.firstName || ''} ${order.lastName || ''}`.trim() || 'Guest';
                    const phone = order.customer?.phone || order.phone || 'N/A';
                    const address = order.customer?.address || order.address || '';
                    const district = order.customer?.district || order.district || '';
                    const totalVal = Number(order.pricing?.totalAmount ?? order.totalAmount ?? order.total ?? 0);
                    return (
                      <div key={orderRefId} className="bg-[#FCFAF7] border border-[#EAE3D9] p-4 rounded-[2px] space-y-3 text-xs">
                        <div className="flex items-start justify-between gap-2 border-b border-[#EAE3D9] pb-2.5">
                          <div>
                            <div className="font-mono font-medium text-[#1E1D1B]">{orderRefId}</div>
                            <div className="text-[10px] text-[#8C847A]">
                              {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-serif text-base font-medium text-[#1E1D1B]">৳{totalVal.toLocaleString()}</div>
                            <span className="inline-block px-1.5 py-0.5 bg-[#EAE3D9] text-[#1E1D1B] rounded-[2px] text-[9px] uppercase font-mono">
                              {order.payment?.method || order.paymentMethod || 'COD'}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1 text-[11px]">
                          <div className="font-medium text-[#1E1D1B]">{customerName}</div>
                          <div className="text-[#6B635A] flex items-center gap-1"><Phone size={11} /> {phone}</div>
                          <div className="text-[#8C847A] flex items-start gap-1"><MapPin size={11} className="shrink-0 mt-0.5" /> <span>{address}, {district}</span></div>
                        </div>

                        <div className="bg-[#FAF8F5] border border-[#EAE3D9] p-2.5 rounded-[2px] space-y-1">
                          {order.items && order.items.map((it, idx) => (
                            <div key={idx} className="text-[#383431] text-[11px]">
                              • {it.name} <span className="text-[#8C847A]">(x{it.quantity || 1})</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            value={order.status || 'Confirmed'}
                            onChange={(e) => handleUpdateStatus(orderRefId, e.target.value)}
                            disabled={statusUpdating === orderRefId}
                            className="flex-1 text-[11px] py-1.5 px-2.5 rounded-[2px] border border-[#D5CCC0] bg-[#FAF8F5] text-[#1E1D1B] font-medium focus:outline-none"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          <button
                            onClick={() => downloadOrderInvoicePdf(order)}
                            title="Download PDF Invoice"
                            className="p-2 border border-[#D5CCC0] text-[#5C554E] hover:text-[#1E1D1B] rounded-[2px]"
                          >
                            <Download size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(orderRefId)}
                            title="Delete Order"
                            className="p-2 border border-[#E8A5A5] text-[#9E2A2B] rounded-[2px]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Orders Table */}
                <div className="hidden md:block overflow-x-auto border border-[#EAE3D9] bg-[#FCFAF7]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F2ECE5] text-[#5C554E] uppercase tracking-wider text-[10px] border-b border-[#EAE3D9]">
                    <tr>
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-4">Customer Details</th>
                      <th className="py-3 px-4">Purchased Items</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3D9]">
                    {orders.map((order) => {
                      const orderRefId = order.orderId || order.id;
                      return (
                        <tr key={orderRefId} className="hover:bg-[#FAF8F5] transition-colors">
                          <td className="py-3 px-4 font-mono font-medium text-[#1E1D1B]">
                            <div>{orderRefId}</div>
                            <div className="text-[10px] text-[#8C847A] font-sans">
                              {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                            </div>
                            {order.stockSynced === true && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 bg-[#EBF5EE] text-[#2D6A4F] text-[9px] font-sans uppercase tracking-wider rounded-[2px]">
                                Stock Synced
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 space-y-0.5">
                            <div className="font-medium text-[#1E1D1B]">
                              {order.customer?.fullName || order.customerName || `${order.firstName || ''} ${order.lastName || ''}`.trim() || 'Guest'}
                            </div>
                            <div className="text-[#6B635A] flex items-center gap-1 text-[11px]">
                              <Phone size={11} /> {order.customer?.phone || order.phone || 'N/A'}
                            </div>
                            <div className="text-[#8C847A] flex items-center gap-1 text-[10px]">
                              <MapPin size={11} /> {order.customer?.address || order.address || ''}, {order.customer?.district || order.district || ''}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="space-y-1">
                              {order.items && order.items.map((it, idx) => (
                                <div key={idx} className="text-[#383431] text-[11px]">
                                  • {it.name} <span className="text-[#8C847A]">(x{it.quantity || 1})</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-block px-2 py-0.5 bg-[#EAE3D9] text-[#1E1D1B] rounded-[2px] text-[10px] uppercase tracking-wider font-mono">
                              {order.payment?.method || order.paymentMethod || 'COD'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-[#1E1D1B] font-serif text-sm">
                            ৳{Number(order.pricing?.totalAmount ?? order.totalAmount ?? order.total ?? 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={order.status || 'Confirmed'}
                              onChange={(e) => handleUpdateStatus(orderRefId, e.target.value)}
                              disabled={statusUpdating === orderRefId}
                              className={`text-[11px] py-1 px-2 rounded-[2px] border font-medium focus:outline-none ${
                                order.status === 'Delivered'
                                  ? 'bg-[#EBF5EE] border-[#B7E4C7] text-[#2D6A4F]'
                                  : order.status === 'Cancelled'
                                  ? 'bg-[#FDF2F2] border-[#F1B5B5] text-[#9E2A2B]'
                                  : order.status === 'Shipped'
                                  ? 'bg-[#EBF2F7] border-[#B4D3E6] text-[#2B5D7D]'
                                  : 'bg-[#FAF8F5] border-[#D5CCC0] text-[#1E1D1B]'
                              }`}
                            >
                              <option value="Confirmed">Confirmed</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => downloadOrderInvoicePdf(order)}
                                title="Download PDF Invoice"
                                className="p-1.5 text-[#5C554E] hover:text-[#1E1D1B] hover:bg-[#EAE3D9] rounded-[2px] transition-colors cursor-pointer"
                              >
                                <Download size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteOrder(orderRefId)}
                                title="Delete Order"
                                className="p-1.5 text-[#8C847A] hover:text-[#9E2A2B] hover:bg-[#FDF2F2] rounded-[2px] transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 2: INVENTORY & PRODUCTS ================= */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            
            {/* Search Bar & Add Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FCFAF7] p-3 border border-[#EAE3D9]">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C847A]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by title, brand, or category..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] placeholder-[#8C847A] focus:outline-none focus:border-[#9E6D65]"
                />
              </div>
              <button
                onClick={() => {
                  resetForm();
                  setActiveTab('add-product');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#9E6D65] hover:bg-[#7D514A] text-white text-xs uppercase tracking-wider font-medium rounded-[2px] transition-colors"
              >
                <Plus size={14} /> Add New Product
              </button>
            </div>

            {/* Mobile Products Card View */}
            <div className="md:hidden space-y-3">
              {filteredProducts.map((p) => {
                const imgUrl = (p.images && p.images[0]) || '/images/products/cerave-hydrating-cleanser.svg';
                return (
                  <div key={p.id} className="bg-[#FCFAF7] border border-[#EAE3D9] p-3.5 rounded-[2px] flex gap-3 items-start">
                    <img
                      src={imgUrl}
                      alt={p.name}
                      className="w-14 h-16 object-cover border border-[#EAE3D9] bg-[#F4EFEA] rounded-[2px] shrink-0"
                      onError={(e) => {
                        e.target.src = '/images/products/cerave-hydrating-cleanser.svg';
                      }}
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-[#9E6D65] font-medium truncate">{p.brand}</span>
                        <span className="text-[10px] text-[#6B635A]">{p.category}</span>
                      </div>
                      <div className="font-serif text-sm text-[#1E1D1B] line-clamp-1">{p.name}</div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="text-xs font-serif text-[#1E1D1B]">
                          {p.salePrice ? (
                            <>
                              <span className="font-semibold">৳{p.salePrice}</span>{' '}
                              <span className="line-through text-[#8C847A] text-[10px]">৳{p.price}</span>
                            </>
                          ) : (
                            <span className="font-semibold">৳{p.price}</span>
                          )}
                        </div>
                        <span
                          className={`px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold ${
                            p.stock > 5
                              ? 'bg-[#E5ECE3] text-[#345237]'
                              : p.stock > 0
                              ? 'bg-[#F7EFE4] text-[#8C5D23]'
                              : 'bg-[#F7E5E5] text-[#8C2323]'
                          }`}
                        >
                          {p.stock} left
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1.5">
                        <button
                          onClick={() => startEditProduct(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5CCC0] text-[11px] text-[#1E1D1B] rounded-[2px]"
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E8A5A5] text-[11px] text-[#9E2A2B] rounded-[2px]"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Products Table */}
            <div className="hidden md:block overflow-x-auto border border-[#EAE3D9] bg-[#FCFAF7]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F2ECE5] text-[#5C554E] uppercase tracking-wider text-[10px] border-b border-[#EAE3D9]">
                  <tr>
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Brand & Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Badges</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3D9]">
                  {filteredProducts.map((p) => {
                    const imgUrl = (p.images && p.images[0]) || '/images/products/cerave-hydrating-cleanser.svg';
                    return (
                      <tr key={p.id} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="py-3 px-4">
                          <img
                            src={imgUrl}
                            alt={p.name}
                            className="w-10 h-12 object-cover border border-[#EAE3D9] bg-[#F4EFEA] rounded-[2px]"
                            onError={(e) => {
                              e.target.src = '/images/products/cerave-hydrating-cleanser.svg';
                            }}
                          />
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <div className="text-[10px] uppercase tracking-wider text-[#9E6D65] font-medium">{p.brand}</div>
                          <div className="font-serif text-[#1E1D1B] text-sm line-clamp-1">{p.name}</div>
                          <div className="text-[10px] text-[#8C847A] font-mono">{p.id}</div>
                        </td>
                        <td className="py-3 px-4 text-[#6B635A] font-medium">{p.category}</td>
                        <td className="py-3 px-4 font-serif text-[#1E1D1B]">
                          {p.salePrice ? (
                            <div>
                              <span className="font-semibold">৳{p.salePrice}</span>
                              <span className="ml-1 line-through text-[#8C847A] text-[11px]">৳{p.price}</span>
                            </div>
                          ) : (
                            <span className="font-semibold">৳{p.price}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-[2px] font-mono text-[11px] font-semibold ${
                              p.stock > 5
                                ? 'bg-[#E5ECE3] text-[#345237]'
                                : p.stock > 0
                                ? 'bg-[#F7EFE4] text-[#8C5D23]'
                                : 'bg-[#F7E5E5] text-[#8C2323]'
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                        </td>
                        <td className="py-3 px-4 space-x-1">
                          {p.isBestseller && (
                            <span className="inline-block px-1.5 py-0.5 bg-[#FAF2DE] text-[#87651C] text-[9px] uppercase tracking-wider rounded-[2px]">
                              Bestseller
                            </span>
                          )}
                          {p.isNew && (
                            <span className="inline-block px-1.5 py-0.5 bg-[#EBF2F7] text-[#2B5D7D] text-[9px] uppercase tracking-wider rounded-[2px]">
                              New
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => startEditProduct(p)}
                              title="Edit Product"
                              className="p-1.5 text-[#5C554E] hover:text-[#1E1D1B] hover:bg-[#EAE3D9] rounded-[2px] transition-colors"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              title="Delete Product"
                              className="p-1.5 text-[#8C847A] hover:text-[#9E2A2B] hover:bg-[#FDF2F2] rounded-[2px] transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ================= TAB 3: ADD / EDIT PRODUCT FORM ================= */}
        {activeTab === 'add-product' && (
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-6 sm:p-8 rounded-[2px] max-w-4xl mx-auto">
            <div className="flex items-center justify-between border-b border-[#EAE3D9] pb-4 mb-6">
              <div>
                <h2 className="font-serif text-2xl text-[#1E1D1B]">
                  {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Skincare / Beauty Product'}
                </h2>
                <p className="text-xs text-[#7A736B] mt-0.5">
                  Save directly to Firestore. Changes will appear live on your storefront instantly.
                </p>
              </div>
              {editingProduct && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setActiveTab('inventory');
                  }}
                  className="text-xs text-[#8C847A] hover:text-[#1E1D1B] underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              
              {/* Row 1: Name & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Daily Moisture Barrier Cream 100ml"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="e.g. CeraVe, COSRX, or your custom brand"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>
              </div>

              {/* Row 2: Category & Custom Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  >
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="Custom">+ Custom Category</option>
                  </select>
                </div>

                {formData.category === 'Custom' && (
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                      Enter Custom Category Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.customCategory}
                      onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                      placeholder="e.g. Lip Care, Eye Care, Perfume..."
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                    />
                  </div>
                )}
              </div>

              {/* Row 3: Prices & Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Regular Price (৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 2100"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Sale Price (৳) <span className="text-[#8C847A]">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                    placeholder="Leave empty if not on sale"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Inventory Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="e.g. 25"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>
              </div>

              {/* Row 4: Product Image (Upload File OR Image URL) */}
              <div className="p-4 bg-[#FAF8F5] border border-[#EAE3D9] rounded-[2px] space-y-3">
                <label className="block text-xs uppercase tracking-wider text-[#1E1D1B] font-medium">
                  Product Image (File Upload or Direct Link)
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#EAE3D9] hover:bg-[#D5CCC0] text-[#1E1D1B] text-xs uppercase tracking-wider font-medium rounded-[2px] cursor-pointer transition-colors">
                      <Upload size={14} /> Upload Image from Computer
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-[#8C847A] mt-1.5">
                      Supports JPG, PNG, WebP, SVG (Max 700KB).
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] text-[#8C847A] uppercase tracking-wider block mb-1">
                      Or Paste Image URL:
                    </span>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://example.com/product-image.jpg"
                      className="w-full px-3 py-2 bg-[#FCFAF7] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                    />
                  </div>
                </div>

                {/* Preview Image */}
                {formData.imageUrl && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-xs text-[#5C554E]">Image Preview:</span>
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-16 h-20 object-cover border border-[#D5CCC0] bg-white rounded-[2px]"
                      onError={(e) => {
                        e.target.src = '/images/products/cerave-hydrating-cleanser.svg';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Row 5: Sizes & Skin Types */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Available Sizes (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.sizes}
                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                    placeholder="e.g. 50ml, 100ml, 236ml"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Suitable Skin Types
                  </label>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {ALL_SKIN_TYPES.map((st) => (
                      <label key={st} className="flex items-center gap-1.5 text-xs text-[#1E1D1B] capitalize cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.skinTypes.includes(st)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({ ...formData, skinTypes: [...formData.skinTypes, st] });
                            } else {
                              setFormData({ ...formData, skinTypes: formData.skinTypes.filter((x) => x !== st) });
                            }
                          }}
                          className="rounded-[2px] text-[#9E6D65] focus:ring-0"
                        />
                        {st}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 6: Short & Full Description */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Short Description (1 sentence for cards)
                  </label>
                  <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="e.g. Gentle barrier-restoring lotion wash with 3 essential ceramides."
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Full Editorial Description
                  </label>
                  <textarea
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed explanation of clinical benefits, formula philosophy, and texture..."
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  ></textarea>
                </div>
              </div>

              {/* Row 7: Ingredients & How to use */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    Ingredients List
                  </label>
                  <textarea
                    rows="2"
                    value={formData.ingredients}
                    onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                    placeholder="Aqua, Glycerin, Niacinamide, Sodium Hyaluronate..."
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                    How To Use Instructions
                  </label>
                  <textarea
                    rows="2"
                    value={formData.howToUse}
                    onChange={(e) => setFormData({ ...formData, howToUse: e.target.value })}
                    placeholder="Dispense 2-3 drops onto damp skin every morning and night..."
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                  ></textarea>
                </div>
              </div>

              {/* Row 8: Badges toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#1E1D1B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBestseller}
                    onChange={(e) => setFormData({ ...formData, isBestseller: e.target.checked })}
                    className="rounded-[2px] text-[#9E6D65] focus:ring-0"
                  />
                  Mark as Bestseller
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-[#1E1D1B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isNew}
                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                    className="rounded-[2px] text-[#9E6D65] focus:ring-0"
                  />
                  Mark as New Arrival
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#EAE3D9]">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setActiveTab('inventory');
                  }}
                  className="px-5 py-2.5 border border-[#D5CCC0] text-xs uppercase tracking-wider font-medium text-[#5C554E] hover:bg-[#F2ECE5] rounded-[2px] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-wider font-medium rounded-[2px] transition-colors shadow-sm"
                >
                  {editingProduct ? 'Save Product Changes' : 'Publish Product to Store'}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}
