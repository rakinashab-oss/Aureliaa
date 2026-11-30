import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Package, ShoppingBag, CheckCircle2, Clock, Truck, RefreshCw, AlertCircle, Phone, MapPin, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Admin() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'inventory'
  const [statusUpdating, setStatusUpdating] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Orders
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const ordersList = [];
      ordersSnap.forEach((doc) => {
        ordersList.push({ id: doc.id, ...doc.data() });
      });
      // Sort newest first
      ordersList.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setOrders(ordersList);

      // 2. Fetch Products
      const productsSnap = await getDocs(collection(db, 'products'));
      const productsList = [];
      productsSnap.forEach((doc) => {
        productsList.push({ id: doc.id, ...doc.data() });
      });
      productsList.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      setProducts(productsList);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    setStatusUpdating(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId || o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setStatusUpdating(null);
    }
  };

  // Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === 'Confirmed' || o.status === 'Pending').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE3D9] pb-6">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-semibold mb-1">
              Store Management
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1D1B]">Aureliaa Concierge Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D5CCC0] text-xs uppercase tracking-wider font-medium text-[#1E1D1B] hover:bg-[#F2ECE5] transition-colors rounded-[2px]"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E1D1B] text-[#FAF8F5] text-xs uppercase tracking-wider font-medium hover:bg-[#9E6D65] transition-colors rounded-[2px]"
            >
              View Storefront
            </Link>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-2">
              <span className="text-xs uppercase tracking-wider">Total Orders</span>
              <ShoppingBag size={18} className="text-[#9E6D65]" />
            </div>
            <div className="font-serif text-3xl text-[#1E1D1B]">{orders.length}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-2">
              <span className="text-xs uppercase tracking-wider">Pending Orders</span>
              <Clock size={18} className="text-[#C28E5C]" />
            </div>
            <div className="font-serif text-3xl text-[#1E1D1B]">{pendingOrders}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-2">
              <span className="text-xs uppercase tracking-wider">Completed</span>
              <CheckCircle2 size={18} className="text-[#4E7D59]" />
            </div>
            <div className="font-serif text-3xl text-[#1E1D1B]">{deliveredOrders}</div>
          </div>

          <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-5 rounded-[2px]">
            <div className="flex items-center justify-between text-[#8C847A] mb-2">
              <span className="text-xs uppercase tracking-wider">Total Revenue</span>
              <span className="text-sm font-serif font-bold text-[#9E6D65]">৳</span>
            </div>
            <div className="font-serif text-3xl text-[#1E1D1B]">৳{totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-4 border-b border-[#EAE3D9]">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm uppercase tracking-wider font-medium border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-[#1E1D1B] text-[#1E1D1B]'
                : 'border-transparent text-[#8C847A] hover:text-[#1E1D1B]'
            }`}
          >
            Customer Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 text-sm uppercase tracking-wider font-medium border-b-2 transition-colors ${
              activeTab === 'inventory'
                ? 'border-[#1E1D1B] text-[#1E1D1B]'
                : 'border-transparent text-[#8C847A] hover:text-[#1E1D1B]'
            }`}
          >
            Live Inventory ({products.length})
          </button>
        </div>

        {/* Tab 1: Orders Table */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center text-sm text-[#8C847A]">Loading orders from Firestore...</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#8C847A] bg-[#FCFAF7] border border-[#EAE3D9]">
                No customer orders received yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#EAE3D9] bg-[#FCFAF7]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F2ECE5] text-[#5C554E] uppercase tracking-wider text-[10px] border-b border-[#EAE3D9]">
                    <tr>
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-4">Customer Info</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status & Action</th>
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
                          </td>
                          <td className="py-3 px-4 space-y-0.5">
                            <div className="font-medium text-[#1E1D1B]">
                              {order.customerName || `${order.firstName || ''} ${order.lastName || ''}`.trim() || 'Guest'}
                            </div>
                            <div className="text-[#6B635A] flex items-center gap-1 text-[11px]">
                              <Phone size={11} /> {order.phone || 'N/A'}
                            </div>
                            <div className="text-[#8C847A] flex items-center gap-1 text-[10px]">
                              <MapPin size={11} /> {order.address || ''}, {order.district || ''}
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
                            <span className="inline-block px-2 py-0.5 bg-[#EAE3D9] text-[#1E1D1B] rounded-[2px] text-[10px] uppercase tracking-wider">
                              {order.paymentMethod || 'COD'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-[#1E1D1B] font-serif text-sm">
                            ৳{Number(order.totalAmount || order.total || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={order.status || 'Confirmed'}
                                onChange={(e) => handleUpdateStatus(orderRefId, e.target.value)}
                                disabled={statusUpdating === orderRefId}
                                className="bg-[#FAF8F5] border border-[#D5CCC0] text-[11px] py-1 px-2 rounded-[2px] text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                              >
                                <option value="Confirmed">Confirmed</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Inventory Table */}
        {activeTab === 'inventory' && (
          <div className="overflow-x-auto border border-[#EAE3D9] bg-[#FCFAF7]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2ECE5] text-[#5C554E] uppercase tracking-wider text-[10px] border-b border-[#EAE3D9]">
                <tr>
                  <th className="py-3 px-4">Product ID</th>
                  <th className="py-3 px-4">Brand & Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock In Database</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D9]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-3 px-4 font-mono text-[#8C847A]">{p.id}</td>
                    <td className="py-3 px-4">
                      <div className="text-[10px] uppercase tracking-wider text-[#9E6D65] font-medium">{p.brand}</div>
                      <div className="font-serif text-[#1E1D1B] text-sm">{p.name}</div>
                    </td>
                    <td className="py-3 px-4 text-[#6B635A]">{p.category}</td>
                    <td className="py-3 px-4 font-serif text-[#1E1D1B]">
                      {p.salePrice ? (
                        <span>
                          ৳{p.salePrice} <span className="line-through text-[#8C847A] text-xs">৳{p.price}</span>
                        </span>
                      ) : (
                        <span>৳{p.price}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-[2px] font-mono text-[11px] ${
                          p.stock > 5
                            ? 'bg-[#E5ECE3] text-[#345237]'
                            : p.stock > 0
                            ? 'bg-[#F7EFE4] text-[#8C5D23]'
                            : 'bg-[#F7E5E5] text-[#8C2323]'
                        }`}
                      >
                        {p.stock} units
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
