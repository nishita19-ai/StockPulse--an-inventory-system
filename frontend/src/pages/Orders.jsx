import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Plus, Search, Eye, X, ChevronRight, ChevronLeft, ShoppingBag, Trash2, Calendar, User, FileText, AlertTriangle } from 'lucide-react';

export default function Orders({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Order Detail Modal State
  const [detailOrder, setDetailOrder] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Multi-step Creation Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [step, setStep] = useState(1); // 1 | 2 | 3

  // Builder Form State
  const [orderCustomer, setOrderCustomer] = useState(null);
  const [orderItems, setOrderItems] = useState([]); // [{product_id, name, sku, quantity, price, available, low_threshold}]
  const [orderNotes, setOrderNotes] = useState('');

  // Builder Search Filters
  const [custSearch, setCustSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordRes, custRes, prodRes] = await Promise.all([
        apiClient.get('/orders'),
        apiClient.get('/customers'),
        apiClient.get('/products')
      ]);
      if (ordRes.success) setOrders(ordRes.data);
      if (custRes.success) setCustomers(custRes.data);
      if (prodRes.success) setProducts(prodRes.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setStep(1);
    setOrderCustomer(null);
    setOrderItems([]);
    setOrderNotes('');
    setCustSearch('');
    setProdSearch('');
    setCreateModalOpen(true);
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await apiClient.patch(`/orders/${orderId}/status`, { status: newStatus });
      if (res.success) {
        showToast(`Order status updated to ${newStatus}`, 'success');
        fetchData();
        if (detailOrder && detailOrder.id === orderId) {
          setDetailOrder(res.data);
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await apiClient.delete(`/orders/${orderId}`);
      if (res.success) {
        showToast('Order cancelled and stock restored to inventory', 'success');
        fetchData();
        if (detailOrder && detailOrder.id === orderId) {
          setDetailOrder(res.data);
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Builder Helpers
  const addProductToOrder = (prod) => {
    // Check if already in order items
    const existing = orderItems.find(item => item.product_id === prod.id);
    if (existing) {
      showToast(`${prod.name} is already added. Adjust quantity inside the list.`, 'info');
      return;
    }

    if (prod.quantity === 0) {
      showToast(`${prod.name} is out of stock!`, 'error');
      return;
    }

    setOrderItems(prev => [
      ...prev,
      {
        product_id: prod.id,
        name: prod.name,
        sku: prod.sku,
        quantity: 1,
        price: parseFloat(prod.price),
        available: prod.quantity,
        low_threshold: prod.low_stock_threshold
      }
    ]);
  };

  const updateItemQty = (prodId, qty) => {
    setOrderItems(prev =>
      prev.map(item =>
        item.product_id === prodId
          ? { ...item, quantity: Math.max(1, parseInt(qty) || 1) }
          : item
      )
    );
  };

  const removeItem = (prodId) => {
    setOrderItems(prev => prev.filter(item => item.product_id !== prodId));
  };

  const calculateOrderTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
  };

  const submitOrder = async () => {
    try {
      const payload = {
        customer_id: orderCustomer.id,
        items: orderItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        notes: orderNotes || null
      };

      const res = await apiClient.post('/orders', payload);
      if (res.success) {
        showToast('Order created successfully!', 'success');
        setCreateModalOpen(false);
        fetchData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const hasInsufficientStock = orderItems.some(item => item.quantity > item.available);

  // Filters
  const filteredOrders = orders.filter(o =>
    o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(custSearch.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(prodSearch.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-blue-950/40 text-blue-400 border border-blue-800/60',
      confirmed: 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/60',
      shipped: 'bg-purple-950/40 text-purple-400 border border-purple-800/60',
      delivered: 'bg-slate-950/40 text-slate-400 border border-slate-800/60',
      cancelled: 'bg-rose-950/40 text-rose-400 border border-rose-800/60',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Orders</h1>
          <p className="text-slate-400 mt-1">Create, review, and track customer transactions.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-white text-slate-950 font-semibold px-4 py-2.5 rounded-lg text-sm hover:bg-slate-200 transition shadow-lg self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Create Order
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 shadow-md w-full max-w-md focus-within:border-slate-700 transition">
        <Search className="h-5 w-5 text-slate-500 mr-2.5" />
        <input
          type="text"
          placeholder="Search by ID or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent border-0 outline-0 p-0 text-sm text-slate-200 w-full placeholder-slate-500 focus:ring-0"
        />
      </div>

      {/* Main Orders Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-16 space-y-4 animate-pulse">
            <div className="h-6 bg-slate-800 rounded w-1/4"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="p-4 bg-slate-850 rounded-full border border-slate-800 text-slate-500 mb-4">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200">No Orders Found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              {searchQuery ? `No orders match "${searchQuery}".` : "There are no orders in the system. Click 'Create Order' to start."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium select-none">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4 text-center">Items</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Quick Update</th>
                  <th className="p-4 text-center">Date</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {filteredOrders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => {
                      setDetailOrder(o);
                      setDetailModalOpen(true);
                    }}
                    className="hover:bg-slate-800/20 transition text-slate-300 cursor-pointer"
                  >
                    <td className="p-4 font-mono text-xs font-bold text-white select-all">
                      #{o.id.substring(0, 8)}
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-white">{o.customer_name}</div>
                      <div className="text-xs text-slate-400">{o.customer_email}</div>
                    </td>
                    <td className="p-4 text-center font-mono">{o.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="p-4 text-right font-mono font-bold text-white">{formatCurrency(o.total_amount)}</td>
                    <td className="p-4 text-center">{getStatusBadge(o.status)}</td>
                    <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                      {o.status === 'cancelled' ? (
                        <span className="text-xs text-rose-500 italic">Restored</span>
                      ) : (
                        <select
                          value={o.status}
                          onChange={(e) => {
                            if (e.target.value === 'cancelled') {
                              handleCancelOrder(o.id);
                            } else {
                              handleUpdateStatus(o.id, e.target.value);
                            }
                          }}
                          className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-slate-700 cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancel Order</option>
                        </select>
                      )}
                    </td>
                    <td className="p-4 text-center text-xs text-slate-400">
                      {new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailOrder(o);
                          setDetailModalOpen(true);
                        }}
                        className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {detailModalOpen && detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setDetailModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500">ORDER DETAILS</span>
                {getStatusBadge(detailOrder.status)}
              </div>
              <h2 className="text-xl font-bold text-white mt-2 font-mono">#{detailOrder.id}</h2>
              <p className="text-xs text-slate-400 mt-1">Placed on {new Date(detailOrder.created_at).toLocaleString()}</p>
            </div>

            {/* Scrollable details contents */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1 bg-slate-950/50 p-4 border border-slate-850 rounded-lg">
                  <div className="text-xs text-slate-500 font-bold uppercase flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-indigo-400" />
                    Customer Details
                  </div>
                  <div className="text-sm font-semibold text-white mt-2">{detailOrder.customer_name}</div>
                  <div className="text-xs text-slate-400">{detailOrder.customer_email}</div>
                </div>

                <div className="space-y-1 bg-slate-950/50 p-4 border border-slate-850 rounded-lg">
                  <div className="text-xs text-slate-500 font-bold uppercase flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    Status Updates
                  </div>
                  <div className="mt-2 text-xs">
                    {detailOrder.status === 'cancelled' ? (
                      <span className="text-rose-400 font-semibold block py-1">Order was cancelled. Quantities returned to stock.</span>
                    ) : (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-slate-400">Change status:</span>
                        <select
                          value={detailOrder.status}
                          onChange={(e) => {
                            if (e.target.value === 'cancelled') {
                              handleCancelOrder(detailOrder.id);
                            } else {
                              handleUpdateStatus(detailOrder.id, e.target.value);
                            }
                          }}
                          className="bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-300 focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancel Order</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider">Line Items</h3>
                <div className="border border-slate-800 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium">
                        <th className="p-3">Product</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3 text-center">Qty</th>
                        <th className="p-3 text-right">Unit Price</th>
                        <th className="p-3 text-right">Total Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900/20 text-slate-300">
                      {detailOrder.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-850/30">
                          <td className="p-3 font-medium text-white">{item.product_name}</td>
                          <td className="p-3 font-mono text-slate-400">{item.product_sku}</td>
                          <td className="p-3 text-center font-mono font-medium text-white">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">{formatCurrency(item.unit_price)}</td>
                          <td className="p-3 text-right font-mono text-white">{formatCurrency(item.quantity * item.unit_price)}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-950/80 font-bold border-t border-slate-800">
                        <td colSpan="3" className="p-3 text-slate-400 text-right">Order Total:</td>
                        <td colSpan="2" className="p-3 text-right font-mono text-lg text-white">
                          {formatCurrency(detailOrder.total_amount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {detailOrder.notes && (
                <div className="bg-slate-950/30 border border-slate-800 p-4 rounded-lg space-y-1">
                  <div className="text-xs text-slate-500 font-bold uppercase flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    Notes / Comments
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2 italic">"{detailOrder.notes}"</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setDetailModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-slate-950 hover:bg-slate-200 transition"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-step Order Creator Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
              <div>
                <h2 className="text-xl font-bold text-white">New Transaction</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`h-2 w-2 rounded-full ${step >= 1 ? 'bg-indigo-500' : 'bg-slate-800'}`}></span>
                  <span className="text-[10px] uppercase font-semibold text-slate-500">Step 1: Customer</span>
                  <ChevronRight className="h-3 w-3 text-slate-700" />
                  <span className={`h-2 w-2 rounded-full ${step >= 2 ? 'bg-indigo-500' : 'bg-slate-800'}`}></span>
                  <span className="text-[10px] uppercase font-semibold text-slate-500">Step 2: Items</span>
                  <ChevronRight className="h-3 w-3 text-slate-700" />
                  <span className={`h-2 w-2 rounded-full ${step >= 3 ? 'bg-indigo-500' : 'bg-slate-800'}`}></span>
                  <span className="text-[10px] uppercase font-semibold text-slate-500">Step 3: Review</span>
                </div>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 min-h-[350px]">
              {/* STEP 1: SELECT CUSTOMER */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-sm text-slate-400">Select a registered customer account for this transaction.</div>
                  
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 w-full focus-within:border-slate-700 transition">
                    <Search className="h-4 w-4 text-slate-500 mr-2" />
                    <input
                      type="text"
                      placeholder="Filter customers by name or email..."
                      value={custSearch}
                      onChange={(e) => setCustSearch(e.target.value)}
                      className="bg-transparent border-0 outline-0 p-0 text-sm text-slate-200 w-full placeholder-slate-500 focus:ring-0"
                    />
                  </div>

                  <div className="border border-slate-800 rounded-lg divide-y divide-slate-800/60 max-h-60 overflow-y-auto">
                    {filteredCustomers.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-xs italic">No customers found matching filters.</div>
                    ) : (
                      filteredCustomers.map(c => (
                        <div
                          key={c.id}
                          onClick={() => setOrderCustomer(c)}
                          className={`p-3 text-xs flex justify-between items-center cursor-pointer transition ${orderCustomer?.id === c.id ? 'bg-indigo-950/30 border-l-2 border-l-indigo-500 text-white' : 'hover:bg-slate-800/30 text-slate-300'}`}
                        >
                          <div>
                            <div className="font-semibold text-white">{c.name}</div>
                            <div className="text-[10px] text-slate-500">{c.email}</div>
                          </div>
                          {orderCustomer?.id === c.id && (
                            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900/50">Selected</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: ADD PRODUCTS + LIVE STOCK CHECK */}
              {step === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                  {/* Left Side: Product Picker */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Browse Catalog</div>
                    <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 w-full text-xs">
                      <Search className="h-3.5 w-3.5 text-slate-500 mr-2" />
                      <input
                        type="text"
                        placeholder="Search SKU or name..."
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                        className="bg-transparent border-0 outline-0 p-0 text-xs text-slate-200 w-full placeholder-slate-500 focus:ring-0"
                      />
                    </div>

                    <div className="border border-slate-800 rounded-lg divide-y divide-slate-800/60 max-h-[260px] overflow-y-auto text-xs">
                      {filteredProducts.length === 0 ? (
                        <div className="p-6 text-center text-slate-500 italic">No products found.</div>
                      ) : (
                        filteredProducts.map(p => (
                          <div
                            key={p.id}
                            onClick={() => addProductToOrder(p)}
                            className="p-2.5 flex justify-between items-center hover:bg-slate-800/40 cursor-pointer text-slate-300 group"
                          >
                            <div className="pr-2 truncate">
                              <div className="font-semibold text-white group-hover:text-indigo-400 transition truncate">{p.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">{p.sku} | Available: {p.quantity}</div>
                            </div>
                            <div className="text-right flex items-center gap-2 shrink-0">
                              <span className="font-mono font-bold text-white">{formatCurrency(p.price)}</span>
                              {p.quantity === 0 && (
                                <span className="bg-rose-950/40 border border-rose-900/40 text-rose-500 text-[9px] px-1 rounded font-bold">OOS</span>
                              )}
                              {p.quantity > 0 && p.quantity <= p.low_stock_threshold && (
                                <span className="bg-amber-950/40 border border-amber-900/40 text-amber-500 text-[9px] px-1 rounded font-bold">LOW</span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Right Side: Selected Items & Live Check */}
                  <div className="space-y-3 flex flex-col h-full">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                      <span>Order Items</span>
                      <span className="text-xs font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded-full">{orderItems.length}</span>
                    </div>

                    <div className="border border-slate-800 rounded-lg divide-y divide-slate-800/60 flex-1 overflow-y-auto max-h-[290px] bg-slate-950/20 text-xs">
                      {orderItems.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 italic flex flex-col justify-center items-center h-full">
                          <span>Click products on the left list to add to order.</span>
                        </div>
                      ) : (
                        orderItems.map(item => {
                          const isLowRemaining = (item.available - item.quantity) <= item.low_threshold && (item.available >= item.quantity);
                          const isOverdrawn = item.quantity > item.available;

                          return (
                            <div key={item.product_id} className="p-3 space-y-2">
                              <div className="flex justify-between items-start">
                                <div className="truncate pr-2">
                                  <div className="font-semibold text-white truncate">{item.name}</div>
                                  <span className="text-[10px] text-slate-500">Price: {formatCurrency(item.price)} | In Stock: {item.available}</span>
                                </div>
                                <button
                                  onClick={() => removeItem(item.product_id)}
                                  className="text-slate-500 hover:text-rose-400 transition"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-slate-400 text-[10px]">Qty:</span>
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => updateItemQty(item.product_id, e.target.value)}
                                    className={`w-16 bg-slate-950 border rounded text-xs p-1 text-center font-bold font-mono focus:outline-none ${isOverdrawn ? 'border-rose-500 text-rose-400' : 'border-slate-800 text-white'}`}
                                  />
                                </div>
                                <span className="font-mono font-bold text-white text-sm">
                                  {formatCurrency(item.quantity * item.price)}
                                </span>
                              </div>

                              {/* Alert Indicators */}
                              {isOverdrawn && (
                                <div className="text-[10px] text-rose-400 font-bold bg-rose-950/20 px-2 py-0.5 rounded border border-rose-900/40 flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3 shrink-0" />
                                  Exceeds available stock ({item.available})!
                                </div>
                              )}
                              {!isOverdrawn && isLowRemaining && (
                                <div className="text-[10px] text-amber-400 font-bold bg-amber-950/20 px-2 py-0.5 rounded border border-amber-900/40 flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3 shrink-0" />
                                  Low stock remaining after deduction ({item.available - item.quantity})
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW AND CONFIRM */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="text-sm text-slate-400">Review customer details, items breakdown, and add notes before confirming.</div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-lg text-xs space-y-1">
                      <span className="text-slate-500 font-semibold block uppercase">Customer</span>
                      <div className="font-bold text-white text-sm mt-1">{orderCustomer?.name}</div>
                      <div className="text-slate-400">{orderCustomer?.email}</div>
                      <div className="text-slate-500 mt-1 max-w-[240px] truncate">{orderCustomer?.address}</div>
                    </div>
                    
                    <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-lg text-xs space-y-1 flex flex-col justify-center">
                      <span className="text-slate-500 font-semibold block uppercase">Calculations Summary</span>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-slate-400">Items Count:</span>
                        <span className="font-mono text-white font-bold">{orderItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-slate-800 pt-1.5 mt-1.5">
                        <span className="text-slate-300 font-bold">Total Amount:</span>
                        <span className="font-mono text-indigo-400 text-base font-bold">{formatCurrency(calculateOrderTotal())}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Items Breakdown</span>
                    <div className="border border-slate-800 rounded-lg overflow-hidden text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium">
                            <th className="p-2.5">Product</th>
                            <th className="p-2.5 text-center">Qty</th>
                            <th className="p-2.5 text-right">Unit Price</th>
                            <th className="p-2.5 text-right">Line Price</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 bg-slate-900/20 text-slate-300">
                          {orderItems.map(item => (
                            <tr key={item.product_id}>
                              <td className="p-2.5 font-semibold text-white">{item.name}</td>
                              <td className="p-2.5 text-center font-mono">{item.quantity}</td>
                              <td className="p-2.5 text-right font-mono">{formatCurrency(item.price)}</td>
                              <td className="p-2.5 text-right font-mono text-white">{formatCurrency(item.quantity * item.price)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Order Notes (Optional)</label>
                    <textarea
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      rows="2"
                      placeholder="e.g. Leave package on porch, ship immediately..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-slate-700 outline-none transition resize-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="p-6 border-t border-slate-800 flex justify-between bg-slate-950/20">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(prev => prev - 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-white transition"
                >
                  <ChevronLeft className="h-4 w-4" /> Back
                </button>
              ) : (
                <div></div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-white transition"
                >
                  Cancel
                </button>

                {step === 1 && (
                  <button
                    type="button"
                    disabled={!orderCustomer}
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 bg-white text-slate-950 hover:bg-slate-200 px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Select Items <ChevronRight className="h-4 w-4" />
                  </button>
                )}

                {step === 2 && (
                  <button
                    type="button"
                    disabled={orderItems.length === 0 || hasInsufficientStock}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 bg-white text-slate-950 hover:bg-slate-200 px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Review Order <ChevronRight className="h-4 w-4" />
                  </button>
                )}

                {step === 3 && (
                  <button
                    type="button"
                    onClick={submitOrder}
                    className="bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-950/50 px-6 py-2 rounded-lg text-sm font-semibold transition"
                  >
                    Confirm & Submit
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
