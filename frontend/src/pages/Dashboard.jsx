import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Package, Users, ShoppingCart, IndianRupee, AlertTriangle, ArrowRight } from 'lucide-react';

export default function Dashboard({ setPage, showToast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/dashboard/stats');
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val);
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-blue-950/40 text-blue-400 border border-blue-800/60',
      confirmed: 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/60',
      shipped: 'bg-purple-950/40 text-purple-400 border border-purple-800/60',
      delivered: 'bg-slate-950/40 text-slate-400 border border-slate-800/60',
      cancelled: 'bg-rose-950/40 text-rose-400 border border-rose-800/60',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="h-8 w-48 bg-slate-800 rounded"></div>
            <div className="h-4 w-64 bg-slate-800 rounded mt-2"></div>
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 border border-slate-800 rounded-xl p-6"></div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-slate-900 border border-slate-800 rounded-xl p-6"></div>
          <div className="h-96 bg-slate-900 border border-slate-800 rounded-xl p-6"></div>
        </div>
      </div>
    );
  }

  const kpis = [
    { title: 'Total Products', value: stats?.total_products || 0, icon: Package, color: 'text-indigo-400 bg-indigo-950/50 border-indigo-800/50' },
    { title: 'Total Customers', value: stats?.total_customers || 0, icon: Users, color: 'text-sky-400 bg-sky-950/50 border-sky-800/50' },
    { title: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'text-emerald-400 bg-emerald-950/50 border-emerald-800/50' },
    { title: 'Total Revenue', value: formatCurrency(stats?.total_revenue || 0), icon: IndianRupee, color: 'text-amber-400 bg-amber-950/50 border-amber-800/50' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Real-time overview of your operations and inventory levels.</p>
        </div>
        {stats?.low_stock_count > 0 && (
          <div className="flex items-center gap-2 bg-amber-950/40 text-amber-400 px-4 py-2 rounded-lg border border-amber-800/50 text-sm font-medium">
            <AlertTriangle className="h-4 w-4" />
            <span>{stats.low_stock_count} products require immediate restock!</span>
          </div>
        )}
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const glowClasses = ['glow-card-indigo', 'glow-card-sky', 'glow-card-emerald', 'glow-card-amber'];
          return (
            <div key={idx} className={`glass-panel rounded-2xl p-6 relative overflow-hidden group ${glowClasses[idx] || 'glow-card-indigo'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.title}</p>
                  <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">{kpi.value}</h3>
                </div>
                <div className={`p-3 rounded-xl border ${kpi.color} transition duration-300 group-hover:scale-110 shadow-lg`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alerts */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                Low Stock Alerts
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Products running below safety thresholds.</p>
            </div>
            <button 
              onClick={() => setPage('inventory')} 
              className="text-xs text-indigo-400 hover:text-indigo-350 font-bold flex items-center gap-1 transition"
            >
              Manage Stock <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {stats?.low_stock_count === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <div className="p-3 bg-emerald-950/40 rounded-full border border-emerald-900/50 text-emerald-400 mb-3">
                  <Package className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-medium text-slate-200">Stock Levels Healthy</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-[280px]">No products are currently running below their threshold.</p>
              </div>
            ) : (
              <div className="border border-slate-800/40 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-950/40 border-b border-slate-800/60 text-slate-450 font-semibold">
                      <th className="p-3">Product</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3 text-center">Stock</th>
                      <th className="p-3 text-center">Threshold</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 bg-[#0d1224]/35">
                    {/* We need to fetch low stock list from dashboard/stats or /inventory/low-stock.
                        Wait, we can fetch low-stock list using a parallel API call or we can get it from stats.
                        Let's verify if dashboard stats has it. The backend router for /dashboard/stats calculates stats but doesn't return the list of low stock items directly, only recent orders.
                        Wait! Let's check backend router dashboard.py: it returns stats. Let's verify:
                        Ah! The low stock alerts section on Dashboard needs "table of products with stock < threshold, highlighted in red".
                        If stats doesn't return the list, we can easily fetch it from `/api/inventory` (filtering low stock items) or `/api/inventory/low-stock`!
                        Yes, we have an endpoint GET `/api/inventory/low-stock` which returns exactly the products below threshold!
                        Let's fetch that list on mount as well so we can display the products here. That is extremely clean and utilizes the endpoints perfectly.
                     */}
                    <LowStockList showToast={showToast} />
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-indigo-400" />
                Recent Orders
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 5 orders created in the system.</p>
            </div>
            <button 
              onClick={() => setPage('orders')} 
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition"
            >
              All Orders <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {!stats?.recent_orders || stats.recent_orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <div className="p-3 bg-slate-800/40 rounded-full border border-slate-700/50 text-slate-400 mb-3">
                  <ShoppingCart className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-medium text-slate-200">No Orders Found</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-[280px]">Create an order in the Orders tab to populate this list.</p>
              </div>
            ) : (
              <div className="border border-slate-800/40 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-950/40 border-b border-slate-800/60 text-slate-450 font-semibold">
                      <th className="p-3">Customer</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 bg-[#0d1224]/35">
                    {stats.recent_orders.map((o) => (
                      <tr key={o.id} className="hover:bg-indigo-950/10 transition text-slate-300">
                        <td className="p-3 font-semibold text-white">{o.customer_name}</td>
                        <td className="p-3 text-center">{getStatusBadge(o.status)}</td>
                        <td className="p-3 text-right font-mono text-white">{formatCurrency(o.total_amount)}</td>
                        <td className="p-3 text-right text-xs text-slate-400 font-medium">
                          {new Date(o.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Low Stock List Helper component that fetches `/api/inventory/low-stock`
function LowStockList({ showToast }) {
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLowStock = async () => {
      try {
        const res = await apiClient.get('/inventory/low-stock');
        if (res.success) {
          setLowStock(res.data);
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchLowStock();
  }, []);

  if (loading) {
    return (
      <tr>
        <td colSpan="4" className="p-8 text-center text-xs text-slate-500">Loading alerts...</td>
      </tr>
    );
  }

  if (lowStock.length === 0) {
    return (
      <tr>
        <td colSpan="4" className="p-8 text-center text-xs text-slate-500">No low stock items</td>
      </tr>
    );
  }

  return (
    <>
      {lowStock.map((p) => (
        <tr key={p.id} className="hover:bg-rose-950/10 transition border-l-2 border-l-rose-500 text-slate-300">
          <td className="p-3 font-medium text-white">{p.name}</td>
          <td className="p-3 text-xs font-mono">{p.sku}</td>
          <td className="p-3 text-center text-rose-400 font-bold bg-rose-950/20">{p.quantity}</td>
          <td className="p-3 text-center text-slate-400">{p.low_stock_threshold}</td>
        </tr>
      ))}
    </>
  );
}
