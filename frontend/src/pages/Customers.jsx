import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Plus, Search, Edit2, Trash2, X, AlertTriangle, Briefcase, Calendar, Info } from 'lucide-react';

export default function Customers({ showToast }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  // Delete Confirm State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  // Drawer Slide-out State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerCustomer, setDrawerCustomer] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/customers');
      if (res.success) {
        setCustomers(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleOpenAdd = () => {
    setModalMode('add');
    setFormData({ name: '', email: '', phone: '', address: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e, c) => {
    e.stopPropagation(); // prevent opening the drawer
    setModalMode('edit');
    setSelectedCustomer(c);
    setFormData({
      name: c.name,
      email: c.email,
      phone: c.phone || '',
      address: c.address || ''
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
        const res = await apiClient.post('/customers', formData);
        if (res.success) {
          showToast('Customer created successfully', 'success');
          setIsModalOpen(false);
          fetchCustomers();
        }
      } else {
        const res = await apiClient.put(`/customers/${selectedCustomer.id}`, formData);
        if (res.success) {
          showToast('Customer updated successfully', 'success');
          setIsModalOpen(false);
          fetchCustomers();
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const triggerDeleteConfirm = (e, c) => {
    e.stopPropagation(); // prevent opening the drawer
    setCustomerToDelete(c);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    try {
      const res = await apiClient.delete(`/customers/${customerToDelete.id}`);
      if (res.success) {
        showToast('Customer deleted successfully', 'success');
        setDeleteConfirmOpen(false);
        fetchCustomers();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openHistoryDrawer = async (c) => {
    setDrawerOpen(true);
    setDrawerCustomer(c);
    setDrawerLoading(true);
    try {
      const res = await apiClient.get(`/customers/${c.id}`);
      if (res.success) {
        setDrawerCustomer(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDrawerLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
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
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Customers</h1>
          <p className="text-slate-400 mt-1">Manage accounts and browse client history records.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 bg-white text-slate-950 font-semibold px-4 py-2.5 rounded-lg text-sm hover:bg-slate-200 transition shadow-lg self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 shadow-md w-full max-w-md focus-within:border-slate-700 transition">
        <Search className="h-5 w-5 text-slate-500 mr-2.5" />
        <input
          type="text"
          placeholder="Search by name or email..."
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
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="p-4 bg-slate-850 rounded-full border border-slate-800 text-slate-500 mb-4">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200">No Customers Found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              {searchQuery ? `No customers match "${searchQuery}".` : "No customers registered yet. Click 'Add Customer' to create one."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-medium select-none">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4 text-center">Total Orders</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {filteredCustomers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => openHistoryDrawer(c)}
                    className="hover:bg-slate-800/30 transition text-slate-300 cursor-pointer group"
                  >
                    <td className="p-4 font-semibold text-white group-hover:text-indigo-400 transition">
                      {c.name}
                    </td>
                    <td className="p-4">{c.email}</td>
                    <td className="p-4 text-slate-400">{c.phone || <span className="text-slate-600 italic">None</span>}</td>
                    <td className="p-4 text-center font-mono font-medium text-slate-200">{c.total_orders}</td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={(e) => handleOpenEdit(e, c)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                          title="Edit Customer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => triggerDeleteConfirm(e, c)}
                          className="p-1.5 hover:bg-rose-950/30 rounded text-slate-400 hover:text-rose-400 transition"
                          title="Delete Customer"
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

      {/* Slide-out Panel (Drawer) for Customer Details & Order History */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          {/* Backdrop Click */}
          <div className="absolute inset-0" onClick={() => setDrawerOpen(false)}></div>
          
          <div className="relative bg-slate-900 border-l border-slate-800 w-full max-w-lg h-full p-6 shadow-2xl flex flex-col z-50 animate-slide-in-right">
            <button
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mt-8 border-b border-slate-800 pb-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950/40 border border-indigo-900/50 px-2 py-0.5 rounded">
                Customer Profile
              </span>
              <h2 className="text-2xl font-bold text-white mt-3">{drawerCustomer?.name}</h2>
              <p className="text-sm text-slate-400 mt-1">{drawerCustomer?.email}</p>
              
              <div className="grid grid-cols-2 gap-4 mt-6 text-xs text-slate-300 bg-slate-950/50 p-4 border border-slate-850 rounded-lg">
                <div>
                  <span className="block text-slate-500 uppercase font-semibold mb-0.5">Phone</span>
                  <span>{drawerCustomer?.phone || 'None provided'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 uppercase font-semibold mb-0.5">Registered</span>
                  <span>
                    {drawerCustomer?.created_at 
                      ? new Date(drawerCustomer.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' }) 
                      : 'N/A'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-slate-500 uppercase font-semibold mb-0.5">Address</span>
                  <span className="block max-h-16 overflow-y-auto leading-relaxed">{drawerCustomer?.address || 'None provided'}</span>
                </div>
              </div>
            </div>

            {/* Order History List */}
            <div className="flex-1 flex flex-col min-h-0 pt-6">
              <h3 className="text-md font-semibold text-white mb-4 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-indigo-400" />
                Order History
                <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full ml-1">
                  {drawerCustomer?.orders?.length || 0}
                </span>
              </h3>

              <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pr-1">
                {drawerLoading ? (
                  <div className="space-y-3 animate-pulse p-2">
                    <div className="h-14 bg-slate-800 rounded-lg"></div>
                    <div className="h-14 bg-slate-800 rounded-lg"></div>
                  </div>
                ) : !drawerCustomer?.orders || drawerCustomer.orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Info className="h-6 w-6 text-slate-600 mb-2" />
                    <h4 className="text-sm font-semibold text-slate-400">No Orders Placed</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-[240px]">This customer has not placed any orders yet.</p>
                  </div>
                ) : (
                  drawerCustomer.orders.map((order) => (
                    <div key={order.id} className="bg-slate-950/40 border border-slate-800 hover:border-slate-700 p-4 rounded-xl flex justify-between items-center transition">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white select-all">
                            #{order.id.substring(0, 8)}
                          </span>
                          {getStatusBadge(order.status)}
                        </div>
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-sm font-bold font-mono text-white">
                          {formatCurrency(order.total_amount)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6">
              <h2 className="text-xl font-bold text-white">
                {modalMode === 'add' ? 'Register Customer' : 'Update Profile'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Fill out the fields to register or modify customer details.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                    placeholder="Alice Smith"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                    placeholder="alice@example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition"
                    placeholder="e.g. 555-0199"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Shipping Address</label>
                  <textarea
                    name="address"
                    rows="3"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-white focus:border-slate-700 outline-none transition resize-none"
                    placeholder="Address, city, zip code..."
                  />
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
                    {modalMode === 'add' ? 'Add Customer' : 'Save Changes'}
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
              <h3 className="text-lg font-bold text-white">Delete Customer Account</h3>
            </div>
            <p className="text-sm text-slate-400 mt-3">
              Are you sure you want to delete customer <span className="font-semibold text-white">"{customerToDelete?.name}"</span>?
              If this user has existing order records, deletion will fail at the database level to maintain referential integrity.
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
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
