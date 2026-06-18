import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import Inventory from './pages/Inventory';

import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingBag, 
  Boxes, 
  Bell, 
  CheckCircle, 
  XCircle, 
  Info, 
  X,
  Menu
} from 'lucide-react';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global Toast State
  const [toast, setToast] = useState({
    message: '',
    type: 'success', // 'success' | 'error' | 'info'
    visible: false
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
    
    // Auto hide
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 4500);
  };

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Products', icon: Package },
    { id: 'customers', name: 'Customers', icon: Users },
    { id: 'orders', name: 'Orders', icon: ShoppingBag },
    { id: 'inventory', name: 'Inventory', icon: Boxes },
  ];

  const renderActivePage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard setPage={setPage} showToast={showToast} />;
      case 'products':
        return <Products showToast={showToast} />;
      case 'customers':
        return <Customers showToast={showToast} />;
      case 'orders':
        return <Orders showToast={showToast} />;
      case 'inventory':
        return <Inventory showToast={showToast} />;
      default:
        return <Dashboard setPage={setPage} showToast={showToast} />;
    }
  };

  return (
    <div className="min-h-screen flex text-slate-100 font-sans selection:bg-indigo-900/50 selection:text-indigo-200 relative overflow-hidden">
      
      {/* Base Background Color Layer with Grid Pattern */}
      <div className="absolute inset-0 bg-[#050811] bg-grid-pattern -z-20 pointer-events-none"></div>
      
      {/* Background Radial Glow Blobs (Floating & Animated) */}
      <div className="absolute top-[-100px] left-1/4 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[130px] pointer-events-none -z-10 animate-float-1"></div>
      <div className="absolute bottom-[-100px] right-1/4 w-[500px] h-[500px] bg-sky-600/12 rounded-full blur-[110px] pointer-events-none -z-10 animate-float-2"></div>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-pink-600/8 rounded-full blur-[100px] pointer-events-none -z-10 animate-pulse" style={{ animationDuration: '6s' }}></div>
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="w-64 border-r border-slate-900 bg-slate-950 flex-col justify-between hidden md:flex shrink-0">
        <div className="p-6">
          {/* Brand/Logo */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-lg text-slate-950 font-bold shadow-lg shadow-indigo-950/40">
              <Boxes className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white text-lg">StockPulse</span>
              <span className="block text-[10px] text-slate-500 font-bold tracking-wider uppercase">Inventory Suite</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 mt-10">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-semibold rounded-lg transition duration-200 ${isActive ? 'bg-indigo-950/40 text-indigo-400 border-l-2 border-l-indigo-500' : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'}`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile footer */}
        <div className="p-6 border-t border-slate-900 bg-[#0d1222]/20 flex items-center gap-3">
          <div className="h-9 w-9 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center font-bold text-slate-300">
            A
          </div>
          <div>
            <span className="text-xs font-semibold text-white block">Assessor Admin</span>
            <span className="text-[10px] text-slate-500 font-mono">active session</span>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & NAVIGATION */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-900 bg-slate-950/60 backdrop-blur-md flex items-center justify-between px-6 md:px-8 z-30 shrink-0">
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="p-1.5 hover:bg-slate-900 border border-slate-850 rounded-lg text-slate-400 hover:text-white transition"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-extrabold tracking-tight text-white text-md">StockPulse</span>
          </div>
          <div className="hidden md:block"></div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 bg-slate-900/50 hover:bg-slate-900 border border-slate-850 rounded-lg text-slate-400 hover:text-white transition relative">
              <Bell className="h-4.5 w-4.5" />
              {/* Optional notifications bubble */}
            </button>
          </div>
        </header>

        {/* MOBILE SIDEBAR DROPDOWN */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div 
              className="bg-slate-950 border-r border-slate-900 w-64 h-full p-6 flex flex-col justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Boxes className="h-5 w-5 text-indigo-400" />
                    <span className="font-extrabold text-white text-lg">StockPulse</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)}>
                    <X className="h-5 w-5 text-slate-500 hover:text-white" />
                  </button>
                </div>
                <nav className="space-y-1 mt-10">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = page === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setPage(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-semibold rounded-lg transition duration-200 ${isActive ? 'bg-indigo-950/40 text-indigo-400 border-l-2 border-l-indigo-500' : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                        {item.name}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="pt-6 border-t border-slate-900 flex items-center gap-3">
                <div className="h-8 w-8 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-slate-300">A</div>
                <div>
                  <span className="text-xs font-semibold text-white block">Assessor Admin</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN BODY SCROLLABLE WINDOW */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderActivePage()}
          </div>
        </main>
      </div>

      {/* TOAST SYSTEM (Absolute bottom-right notification banner) */}
      {toast.visible && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-in-right max-w-sm w-full bg-slate-900 border border-slate-800 shadow-2xl rounded-xl p-4 flex items-start gap-3">
          {toast.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />}
          {toast.type === 'error' && <XCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />}
          
          <div className="flex-1">
            <h4 className="text-xs font-bold uppercase text-slate-400">
              {toast.type === 'success' && 'Operation Succeeded'}
              {toast.type === 'error' && 'Action Failed'}
              {toast.type === 'info' && 'Notification'}
            </h4>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">{toast.message}</p>
          </div>
          
          <button 
            onClick={() => setToast(prev => ({ ...prev, visible: false }))} 
            className="text-slate-500 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
