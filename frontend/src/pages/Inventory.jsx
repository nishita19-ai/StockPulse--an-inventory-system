import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Edit2, Check, X, Search, Filter, AlertTriangle } from 'lucide-react';

export default function Inventory({ showToast }) {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter tab State: 'all' | 'low' | 'oos'
  const [activeFilter, setActiveFilter] = useState('all');

  // Inline Editing State
  const [editingProductId, setEditingProductId] = useState(null);
  const [editQuantity, setEditQuantity] = useState(0);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/inventory');
      if (res.success) {
        setInventory(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStartEdit = (inv) => {
    setEditingProductId(inv.product_id);
    setEditQuantity(inv.quantity);
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
  };

  const handleSaveEdit = async (productId) => {
    try {
      if (editQuantity < 0) {
        showToast('Quantity cannot be negative', 'error');
        return;
      }
      const res = await apiClient.patch(`/inventory/${productId}`, {
        quantity: parseInt(editQuantity)
      });
      if (res.success) {
        showToast('Stock quantity updated successfully', 'success');
        setEditingProductId(null);
        fetchInventory();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Filter & Search Logic
  const filteredInventory = inventory.filter(inv => {
    // Search Filter
    const matchesSearch = 
      inv.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.product_sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // Status Filter
    if (activeFilter === 'low') {
      return inv.quantity <= inv.low_stock_threshold && inv.quantity > 0;
    }
    if (activeFilter === 'oos') {
      return inv.quantity === 0;
    }
    return true; // activeFilter === 'all'
  });

  const getProgressBarColor = (qty, threshold) => {
    if (qty === 0) return 'bg-rose-500';
    if (qty <= threshold) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getProgressBarBg = (qty, threshold) => {
    if (qty === 0) return 'bg-rose-950/20';
    if (qty <= threshold) return 'bg-amber-950/20';
    return 'bg-emerald-950/20';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Inventory Levels</h1>
          <p className="text-slate-400 mt-1">Monitor stock capacities and adjust quantities inline.</p>
        </div>
      </div>

      {/* Filter Options & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        {/* Tabs */}
        <div className="flex bg-slate-950/60 p-1 border border-slate-800 rounded-lg text-xs font-semibold select-none">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 rounded-md transition ${activeFilter === 'all' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            All Stock
          </button>
          <button
            onClick={() => setActiveFilter('low')}
            className={`px-4 py-2 rounded-md transition flex items-center gap-1.5 ${activeFilter === 'low' ? 'bg-amber-950/40 text-amber-400 border border-amber-800/40' : 'text-slate-400 hover:text-white'}`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Low Stock Alerts
          </button>
          <button
            onClick={() => setActiveFilter('oos')}
            className={`px-4 py-2 rounded-md transition flex items-center gap-1.5 ${activeFilter === 'oos' ? 'bg-rose-950/40 text-rose-400 border border-rose-800/40' : 'text-slate-400 hover:text-white'}`}
          >
            <X className="h-3.5 w-3.5" />
            Out of Stock
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 shadow-md w-full max-w-xs focus-within:border-slate-700 transition">
          <Search className="h-4.5 w-4.5 text-slate-500 mr-2" />
          <input
            type="text"
            placeholder="Filter by name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-0 p-0 text-xs text-slate-200 w-full placeholder-slate-500 focus:ring-0"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-16 space-y-4 animate-pulse">
            <div className="h-6 bg-slate-800 rounded w-1/4"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="p-4 bg-slate-850 rounded-full border border-slate-800 text-slate-500 mb-4">
              <Filter className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200">No Inventory Records</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              {searchQuery ? `No records match filters for "${searchQuery}".` : "No inventory levels found for this view."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium select-none">
                  <th className="p-4">Product</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4 text-center">Threshold</th>
                  <th className="p-4 text-center" style={{ width: '220px' }}>Quantity</th>
                  <th className="p-4">Stock Level Indicator</th>
                  <th className="p-4 text-center">Last Updated</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {filteredInventory.map((inv) => {
                  const isEditing = editingProductId === inv.product_id;
                  
                  // Progress bar percent. Let's base it out of a normal capacity of 100 for visual effect
                  const percent = Math.min((inv.quantity / 100) * 100, 100);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/20 transition text-slate-300">
                      <td className="p-4 font-semibold text-white truncate max-w-[200px]" title={inv.product_name}>
                        {inv.product_name}
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-400">{inv.product_sku}</td>
                      <td className="p-4 text-center font-mono text-slate-400">{inv.low_stock_threshold}</td>
                      
                      {/* Quantity Cell (Standard or Inline Edit Input) */}
                      <td className="p-4 text-center font-semibold font-mono">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="number"
                              min="0"
                              value={editQuantity}
                              onChange={(e) => setEditQuantity(e.target.value)}
                              className="w-20 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-center font-bold font-mono text-white focus:outline-none focus:border-slate-700"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEdit(inv.product_id)}
                              className="p-1 bg-emerald-950 border border-emerald-800/60 text-emerald-400 hover:bg-emerald-900 hover:text-white rounded transition"
                              title="Save stock"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1 bg-slate-950 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white rounded transition"
                              title="Cancel"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className={`${inv.quantity === 0 ? 'text-rose-500 font-bold' : inv.quantity <= inv.low_stock_threshold ? 'text-amber-400 font-bold' : 'text-slate-200'}`}>
                            {inv.quantity}
                          </span>
                        )}
                      </td>

                      {/* Visual progress bar */}
                      <td className="p-4">
                        <div className="flex items-center gap-3 w-full max-w-[200px]">
                          <div className={`h-2.5 rounded-full flex-1 overflow-hidden ${getProgressBarBg(inv.quantity, inv.low_stock_threshold)}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(inv.quantity, inv.low_stock_threshold)}`}
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500 min-w-[24px] text-right font-mono">
                            {inv.quantity === 0 ? 'OOS' : `${Math.round(percent)}%`}
                          </span>
                        </div>
                      </td>

                      <td className="p-4 text-center text-xs text-slate-400">
                        {new Date(inv.last_updated).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                      </td>

                      <td className="p-4 text-center">
                        {!isEditing && (
                          <button
                            onClick={() => handleStartEdit(inv)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white border border-slate-800 rounded px-2.5 py-1 hover:bg-slate-800 transition"
                          >
                            <Edit2 className="h-3 w-3" /> Adjust
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
