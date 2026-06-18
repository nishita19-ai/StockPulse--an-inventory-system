import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Plus, Search, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';

export default function Products({ showToast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    price: '',
    category: '',
    initial_quantity: 0,
    low_stock_threshold: 10
  });

  // Delete Confirm State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/products');
      if (res.success) {
        setProducts(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setModalMode('add');
    setFormData({
      name: '',
      sku: '',
      description: '',
      price: '',
      category: '',
      initial_quantity: 0,
      low_stock_threshold: 10
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setModalMode('edit');
    setSelectedProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      description: p.description || '',
      price: p.price,
      category: p.category || '',
      initial_quantity: p.quantity,
      low_stock_threshold: p.low_stock_threshold
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'add') {
        const res = await apiClient.post('/products', {
          name: formData.name,
          sku: formData.sku,
          description: formData.description || null,
          price: parseFloat(formData.price),
          category: formData.category || null,
          initial_quantity: parseInt(formData.initial_quantity),
          low_stock_threshold: parseInt(formData.low_stock_threshold)
        });
        if (res.success) {
          showToast('Product created successfully', 'success');
          setIsModalOpen(false);
          fetchProducts();
        }
      } else {
        const res = await apiClient.put(`/products/${selectedProduct.id}`, {
          name: formData.name,
          sku: formData.sku,
          description: formData.description || null,
          price: parseFloat(formData.price),
          category: formData.category || null
        });
        if (res.success) {
          showToast('Product updated successfully', 'success');
          setIsModalOpen(false);
          fetchProducts();
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const triggerDeleteConfirm = (p) => {
    setProductToDelete(p);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    try {
      const res = await apiClient.delete(`/products/${productToDelete.id}`);
      if (res.success) {
        showToast('Product deleted successfully', 'success');
        setDeleteConfirmOpen(false);
        fetchProducts();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  const getStockBadge = (qty, threshold) => {
    if (qty === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950/50 text-rose-400 border border-rose-800/40">
          Out of Stock
        </span>
      );
    } else if (qty <= threshold) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/50 text-amber-400 border border-amber-800/40">
          Low Stock
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/50 text-emerald-400 border border-emerald-800/40">
          In Stock
        </span>
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Products</h1>
          <p className="text-slate-400 mt-1">Manage your inventory products catalog.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 bg-white text-slate-950 font-semibold px-4 py-2.5 rounded-lg text-sm hover:bg-slate-200 transition shadow-lg self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 shadow-md w-full max-w-md focus-within:border-slate-700 transition">
        <Search className="h-5 w-5 text-slate-500 mr-2.5" />
        <input
          type="text"
          placeholder="Search by name or SKU..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent border-0 outline-0 p-0 text-sm text-slate-200 w-full placeholder-slate-500 focus:ring-0"
        />
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-16 space-y-4 animate-pulse">
            <div className="h-6 bg-slate-800 rounded w-1/4"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
            <div className="h-10 bg-slate-800 rounded"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="p-4 bg-slate-850 rounded-full border border-slate-800 text-slate-500 mb-4">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200">No Products Found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              {searchQuery ? `No products match "${searchQuery}". Try a different keyword.` : "Your product catalog is empty. Click 'Add Product' to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium select-none">
                  <th className="p-4">Name</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Price</th>
                  <th className="p-4 text-center">Stock</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/20 transition text-slate-300">
                    <td className="p-4 font-semibold text-white max-w-[200px] truncate" title={p.name}>
                      {p.name}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-400">{p.sku}</td>
                    <td className="p-4">
                      {p.category ? (
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-xs">
                          {p.category}
                        </span>
                      ) : (
                        <span className="text-slate-600 text-xs italic">N/A</span>
                      )}
                    </td>
                    <td className="p-4 text-right font-mono text-white">{formatCurrency(p.price)}</td>
                    <td className={`p-4 text-center font-semibold font-mono ${p.quantity <= p.low_stock_threshold ? 'text-amber-400' : 'text-slate-200'}`}>
                      {p.quantity}
                    </td>
                    <td className="p-4 text-center">
                      {getStockBadge(p.quantity, p.low_stock_threshold)}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                          title="Edit Product"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => triggerDeleteConfirm(p)}
                          className="p-1.5 hover:bg-rose-950/30 rounded text-slate-400 hover:text-rose-400 transition"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6">
              <h2 className="text-xl font-bold text-white">
                {modalMode === 'add' ? 'Add New Product' : 'Edit Product'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {modalMode === 'add' ? 'Create a new catalog item with starting inventory levels.' : 'Modify catalog item properties.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Product Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                      placeholder="e.g. Mechanical Keyboard"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">SKU (Unique)</label>
                    <input
                      type="text"
                      name="sku"
                      required
                      value={formData.sku}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition uppercase"
                      placeholder="e.g. KEY-MECH-02"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Category</label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                      placeholder="e.g. Peripherals"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Price (₹ INR)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      name="price"
                      required
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                      placeholder="89.99"
                    />
                  </div>

                  {modalMode === 'add' ? (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Initial Quantity</label>
                      <input
                        type="number"
                        min="0"
                        name="initial_quantity"
                        value={formData.initial_quantity}
                        onChange={handleInputChange}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Stock Quantity</label>
                      <input
                        type="number"
                        disabled
                        value={formData.initial_quantity}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-500 cursor-not-allowed outline-none"
                        title="Adjust quantity in the Inventory panel"
                      />
                    </div>
                  )}

                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Low Stock Threshold Alert</label>
                    <input
                      type="number"
                      min="1"
                      name="low_stock_threshold"
                      required
                      value={formData.low_stock_threshold}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
                    <textarea
                      name="description"
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition resize-none"
                      placeholder="Product details, specs..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-slate-950 hover:bg-slate-200 transition"
                  >
                    {modalMode === 'add' ? 'Create Product' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl p-6">
            <div className="flex items-center gap-3 text-rose-500">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-lg font-bold text-white">Confirm Product Deletion</h3>
            </div>
            <p className="text-sm text-slate-400 mt-3">
              Are you sure you want to delete <span className="font-semibold text-white">"{productToDelete?.name}"</span> (SKU: {productToDelete?.sku})?
              This will remove the product and its stock history forever. This action is irreversible.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-500 transition shadow-lg shadow-rose-950/40"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
