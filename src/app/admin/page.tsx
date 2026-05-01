'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, ShoppingCart, Users, Settings, AlertTriangle, CheckCircle, Clock, XCircle, Search, Filter, Plus, Trash2, LogOut, ShieldAlert } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Types
  type Order = any; 
  type Product = any;
  type User = any;

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  
  // Form States
  const [showProductForm, setShowProductForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  
  // Dynamic Product Form
  const [newProduct, setNewProduct] = useState({ 
    name: '', 
    slug: '',
    description: '', 
    regularPrice: '', 
    offerPrice: '', 
    imageUrl: '/product.png',
    heroTitle: '',
    heroSubtitle: '',
    isActive: false,
    pricingTiers: [{ qty: 1, price: 699, label: '১ পিস' }, { qty: 2, price: 1200, label: '২ পিস' }],
    benefits: [{ title: '', desc: '' }],
    reviewsData: [{ name: '', location: '', rating: 5, date: '', text: '' }],
    honesty: [{ title: '', desc: '' }]
  });
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [newUser, setNewUser] = useState({ email: '', password: '', name: '', role: 'moderator' });
  const [newOrder, setNewOrder] = useState({ name: '', phone: '', address: '', quantity: 1, total: 699, status: 'Confirmed', source: '' });
  const [orderCounts, setOrderCounts] = useState<any>({});

  useEffect(() => {
    fetchSession();
  }, []);

  useEffect(() => {
    if (session) {
      if (['super_admin', 'admin', 'moderator'].includes(session.role)) fetchOrders();
      if (['super_admin', 'admin', 'editor'].includes(session.role)) fetchProducts();
      if (session.role === 'super_admin') fetchUsers();
    }
  }, [session, statusFilter, searchPhone]);

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setSession(data.user);
      } else {
        router.push('/login');
      }
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const fetchOrders = async () => {
    let url = '/api/admin/orders?counts=1&';
    if (statusFilter) url += `status=${statusFilter}&`;
    if (searchPhone) url += `phone=${searchPhone}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.orders) { setOrders(data.orders); setOrderCounts(data.counts || {}); }
      else setOrders(data);
    }
  };

  const fetchProducts = async () => {
    const res = await fetch('/api/admin/products');
    if (res.ok) {
      const data = await res.json();
      // Parse JSON strings back to arrays
      setProducts(data.map((p: any) => ({
        ...p,
        pricingTiers: p.pricingTiers ? JSON.parse(p.pricingTiers) : [],
        benefits: p.benefits ? JSON.parse(p.benefits) : [],
        reviewsData: p.reviewsData ? JSON.parse(p.reviewsData) : [],
        honesty: p.honesty ? JSON.parse(p.honesty) : []
      })));
    }
  };

  const fetchUsers = async () => {
    const res = await fetch('/api/admin/users');
    if (res.ok) setUsers(await res.json());
  };

  const updateOrderStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_status', id, status })
    });
    if (res.ok) fetchOrders();
  };

  const updateCourierStatus = async (id: string, courierStatus: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_courier', id, courierStatus })
    });
    if (res.ok) fetchOrders();
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id })
      });
      if (res.ok) fetchOrders();
      else { const d = await res.json(); alert(d.error || 'Failed'); }
    } catch { alert('Network error'); }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', ...newOrder })
      });
      if (res.ok) {
        setShowOrderForm(false);
        setNewOrder({ name: '', phone: '', address: '', quantity: 1, total: 699, status: 'Confirmed', source: '' });
        fetchOrders();
      } else { const d = await res.json(); alert(d.error || 'Failed'); }
    } catch { alert('Network error'); }
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setNewProduct({
      ...product,
      regularPrice: String(product.regularPrice),
      offerPrice: String(product.offerPrice),
      pricingTiers: product.pricingTiers?.length ? product.pricingTiers : [{ qty: 1, price: product.offerPrice, label: '১ পিস' }],
      benefits: product.benefits?.length ? product.benefits : [{ title: '', desc: '' }],
      reviewsData: product.reviewsData?.length ? product.reviewsData : [{ name: '', location: '', rating: 5, date: '', text: '' }],
      honesty: product.honesty?.length ? product.honesty : [{ title: '', desc: '' }],
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProduct, id: editingProduct.id })
      });
      if (res.ok) { setShowProductForm(false); setEditingProduct(null); fetchProducts(); }
    } else {
      await handleAddProduct(e);
    }
  };

  // Pricing tier handlers
  const handleTierChange = (index: number, key: string, value: any) => {
    const tiers = [...newProduct.pricingTiers];
    tiers[index] = { ...tiers[index], [key]: key === 'qty' || key === 'price' ? Number(value) : value };
    setNewProduct({ ...newProduct, pricingTiers: tiers });
  };
  const addTier = () => setNewProduct({ ...newProduct, pricingTiers: [...newProduct.pricingTiers, { qty: 1, price: 0, label: '' }] });
  const removeTier = (i: number) => setNewProduct({ ...newProduct, pricingTiers: newProduct.pricingTiers.filter((_, idx) => idx !== i) });

  const handleEditOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'edit', ...editingOrder })
      });
      if (res.ok) { setEditingOrder(null); fetchOrders(); }
      else { const d = await res.json(); alert(d.error || 'Failed'); }
    } catch { alert('Network error'); }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    });
    if (res.ok) { setShowProductForm(false); fetchProducts(); }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    if (res.ok) fetchProducts();
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', ...newUser })
    });
    if (res.ok) {
      setShowUserForm(false);
      setNewUser({ email: '', password: '', name: '', role: 'moderator' });
      fetchUsers();
    } else { const d = await res.json(); alert(d.error || 'Failed to add user'); }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === session.id) return alert('Cannot delete yourself');
    if (!confirm('Are you sure you want to remove this user?')) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id })
      });
      const data = await res.json();
      if (res.ok) fetchUsers();
      else alert(data.error || 'Failed to delete user');
    } catch { alert('Network error. Please try again.'); }
  };

  const handleUpdateRole = async (id: string, newRole: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_role', id, role: newRole })
      });
      const data = await res.json();
      if (res.ok) fetchUsers();
      else alert(data.error || 'Failed to update role');
    } catch { alert('Network error. Please try again.'); }
  };

  // Dynamic Array Handlers for Product Form
  const handleArrayChange = (field: 'benefits' | 'reviewsData' | 'honesty', index: number, key: string, value: any) => {
    const newArr = [...newProduct[field]];
    newArr[index] = { ...newArr[index], [key]: value };
    setNewProduct({ ...newProduct, [field]: newArr });
  };

  const addArrayItem = (field: 'benefits' | 'reviewsData' | 'honesty', defaultItem: any) => {
    setNewProduct({ ...newProduct, [field]: [...newProduct[field], defaultItem] });
  };

  const removeArrayItem = (field: 'benefits' | 'reviewsData' | 'honesty', index: number) => {
    const newArr = newProduct[field].filter((_, i) => i !== index);
    setNewProduct({ ...newProduct, [field]: newArr });
  };

  // Stats
  const totalRevenue = orders.reduce((sum, order) => sum + (order.status === 'Completed' || order.status === 'Confirmed' ? order.total : 0), 0);
  const processingCount = orders.filter(o => o.status === 'Processing').length;
  const highRiskCount = orders.filter(o => o.fraudScore > 50).length;

  // Helper: check if order is from last 24h
  const isLastDay = (date: string) => (Date.now() - new Date(date).getTime()) < 86400000;
  const getSourceColor = (src: string) => {
    if (!src) return { bg: '#333', color: '#aaa' };
    const s = src.toLowerCase();
    if (s.includes('facebook') || s.includes('fb')) return { bg: '#1877f2', color: '#fff' };
    if (s.includes('google')) return { bg: '#ea4335', color: '#fff' };
    if (s.includes('admin')) return { bg: '#7c3aed', color: '#fff' };
    if (s.includes('direct')) return { bg: '#059669', color: '#fff' };
    return { bg: '#444', color: '#fff' };
  };
  const getCourierColor = (c: string) => {
    if (!c) return null;
    if (c === 'Courier Entry Done') return { bg: '#ea580c', color: '#fff' };
    if (c === 'Delivered') return { bg: '#16a34a', color: '#fff' };
    if (c === 'Confirmed by Funds') return { bg: '#7c3aed', color: '#fff' };
    return { bg: '#555', color: '#fff' };
  };

  if (loading || !session) {
    return <div className="min-h-screen flex items-center justify-center bg-[#111] text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#111', color: '#fff' }}>
      {/* Sidebar */}
      <div style={{ width: '250px', backgroundColor: '#0a0a0a', borderRight: '1px solid #333', padding: '1.5rem 0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>SHAKTI GHOR</h2>
          <div style={{ color: 'var(--primary-color)', fontSize: '0.8rem', marginTop: '0.2rem' }}>ADMIN PORTAL</div>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <button 
            onClick={() => setActiveTab('dashboard')} 
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'dashboard' ? '#1a1a1a' : 'transparent', color: activeTab === 'dashboard' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'dashboard' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
          >
            <Clock size={20} /> Dashboard
          </button>
          
          {['super_admin', 'admin', 'moderator'].includes(session.role) && (
            <button 
              onClick={() => setActiveTab('orders')} 
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'orders' ? '#1a1a1a' : 'transparent', color: activeTab === 'orders' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'orders' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
            >
              <ShoppingCart size={20} /> Orders
            </button>
          )}

          {['super_admin', 'admin', 'editor'].includes(session.role) && (
            <button 
              onClick={() => setActiveTab('products')} 
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'products' ? '#1a1a1a' : 'transparent', color: activeTab === 'products' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'products' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
            >
              <Package size={20} /> Inventory
            </button>
          )}

          {session.role === 'super_admin' && (
            <button 
              onClick={() => setActiveTab('users')} 
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'users' ? '#1a1a1a' : 'transparent', color: activeTab === 'users' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'users' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
            >
              <Users size={20} /> Staff Users
            </button>
          )}
        </nav>

        <div style={{ padding: '1.5rem', borderTop: '1px solid #333' }}>
          <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>{session.name}</div>
          <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem', textTransform: 'capitalize' }}>{session.role.replace('_', ' ')}</div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        
        {activeTab === 'dashboard' && (
          <>
            <h2 className="text-2xl font-bold mb-6">Overview</h2>
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="card" style={{ padding: '1.5rem', backgroundColor: '#1a1a1a' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Total Orders</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{orders.length}</div>
              </div>
              <div className="card" style={{ padding: '1.5rem', backgroundColor: '#1a1a1a' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Revenue (Confirmed)</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fff' }}>৳{totalRevenue}</div>
              </div>
              <div className="card" style={{ padding: '1.5rem', backgroundColor: '#1a1a1a' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Processing</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#eab308' }}>{processingCount} Active</div>
              </div>
              <div className="card" style={{ padding: '1.5rem', backgroundColor: highRiskCount > 0 ? '#450a0a' : '#1a1a1a', border: highRiskCount > 0 ? '1px solid #dc2626' : '' }}>
                <div style={{ color: highRiskCount > 0 ? '#fca5a5' : 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>High Risk Orders</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: highRiskCount > 0 ? '#ef4444' : '#fff' }}>{highRiskCount}</div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'orders' && ['super_admin', 'admin', 'moderator'].includes(session.role) && (
          <div>
            {/* Edit Order Modal */}
            {editingOrder && (
              <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                <div className="card" style={{ backgroundColor: '#1a1a1a', border: '1px solid #2bdc3f', maxWidth: '500px', width: '100%' }}>
                  <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 'bold' }}>Edit Order #{editingOrder.id?.slice(-4).toUpperCase()}</h3>
                  <form onSubmit={handleEditOrder} className="space-y-4">
                    <div className="form-group"><label className="form-label">Name</label><input type="text" className="form-control" value={editingOrder.name} onChange={e => setEditingOrder({...editingOrder, name: e.target.value})} required /></div>
                    <div className="form-group"><label className="form-label">Phone</label><input type="text" className="form-control" value={editingOrder.phone} onChange={e => setEditingOrder({...editingOrder, phone: e.target.value})} required /></div>
                    <div className="form-group"><label className="form-label">Address</label><textarea className="form-control" value={editingOrder.address} onChange={e => setEditingOrder({...editingOrder, address: e.target.value})} rows={2} required /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="form-group"><label className="form-label">Quantity</label><input type="number" className="form-control" value={editingOrder.quantity} onChange={e => setEditingOrder({...editingOrder, quantity: Number(e.target.value)})} /></div>
                      <div className="form-group"><label className="form-label">Total (৳)</label><input type="number" className="form-control" value={editingOrder.total} onChange={e => setEditingOrder({...editingOrder, total: Number(e.target.value)})} /></div>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" className="btn btn-primary flex-1">Save Changes</button>
                      <button type="button" onClick={() => setEditingOrder(null)} style={{ padding: '0.5rem 1rem', backgroundColor: '#333', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', flex: 1 }}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Create Order Form */}
            {showOrderForm && (
              <div className="card mb-6" style={{ backgroundColor: '#1a1a1a', border: '1px solid var(--primary-color)' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 'bold' }}>Create Custom Order</h3>
                <form onSubmit={handleCreateOrder} className="grid md:grid-cols-2 gap-4">
                  <div className="form-group"><label className="form-label">Customer Name</label><input type="text" className="form-control" value={newOrder.name} onChange={e => setNewOrder({...newOrder, name: e.target.value})} required /></div>
                  <div className="form-group"><label className="form-label">Phone Number</label><input type="text" className="form-control" value={newOrder.phone} onChange={e => setNewOrder({...newOrder, phone: e.target.value})} required /></div>
                  <div className="form-group col-span-2"><label className="form-label">Address</label><textarea className="form-control" value={newOrder.address} onChange={e => setNewOrder({...newOrder, address: e.target.value})} rows={2} required /></div>
                  <div className="form-group"><label className="form-label">Quantity</label><input type="number" className="form-control" value={newOrder.quantity} onChange={e => setNewOrder({...newOrder, quantity: Number(e.target.value), total: Number(e.target.value) === 1 ? 699 : Number(e.target.value) === 2 ? 1200 : Number(e.target.value) * 699})} /></div>
                  <div className="form-group"><label className="form-label">Total (৳)</label><input type="number" className="form-control" value={newOrder.total} onChange={e => setNewOrder({...newOrder, total: Number(e.target.value)})} /></div>
                  <div className="form-group"><label className="form-label">Status</label>
                    <select className="form-control" value={newOrder.status} onChange={e => setNewOrder({...newOrder, status: e.target.value})}>
                      <option value="Confirmed">Confirmed</option><option value="Processing">Processing</option><option value="Called">Called</option><option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex items-end"><button type="submit" className="btn btn-primary w-full">Create Order</button></div>
                </form>
              </div>
            )}

            {/* Status Count Tabs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.8rem' }}>
              {[
                { label: 'All', value: '', count: orderCounts.total },
                { label: 'Processing', value: 'Processing', count: orderCounts.processing, color: '#eab308' },
                { label: 'Confirmed', value: 'Confirmed', count: orderCounts.confirmed, color: '#22c55e' },
                { label: 'Called', value: 'Called', count: orderCounts.called, color: '#3b82f6' },
                { label: 'Completed', value: 'Completed', count: orderCounts.completed, color: '#16a34a' },
                { label: 'Incomplete', value: 'Incomplete', count: orderCounts.incomplete, color: '#ef4444' },
                { label: 'Cancelled', value: 'Cancelled', count: orderCounts.cancelled, color: '#888' },
                { label: 'Returned', value: 'Returned', count: orderCounts.returned, color: '#f97316' },
              ].map(tab => (
                <button key={tab.value} onClick={() => setStatusFilter(tab.value)} style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: statusFilter === tab.value ? '1px solid #2bdc3f' : '1px solid #333', backgroundColor: statusFilter === tab.value ? 'rgba(43,220,63,0.15)' : '#1a1a1a', color: statusFilter === tab.value ? '#2bdc3f' : '#aaa', cursor: 'pointer', fontWeight: statusFilter === tab.value ? 'bold' : 'normal', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {tab.color && <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: tab.color, display: 'inline-block' }} />}
                  {tab.label} {tab.count != null ? `(${tab.count})` : ''}
                </button>
              ))}
            </div>

            <div className="card" style={{ backgroundColor: '#1a1a1a', padding: '0' }}>
              <div style={{ padding: '1.5rem', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Order Management</h3>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button onClick={() => setShowOrderForm(!showOrderForm)} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Plus size={16} /> Add Order
                  </button>
                  <div style={{ position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#666' }} />
                    <input type="text" placeholder="Search phone..." value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} style={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '4px', padding: '0.5rem 1rem 0.5rem 2.2rem', color: '#fff' }} />
                  </div>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #333', color: 'var(--text-muted)', textAlign: 'left', fontSize: '0.8rem' }}>
                    <th style={{ padding: '0.8rem 0.6rem' }}>ORDER ID</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>CUSTOMER</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>DATE</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>STATUS</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>LABELS</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>AMOUNT</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>COURIER</th>
                    <th style={{ padding: '0.8rem 0.6rem' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => {
                    const srcColor = getSourceColor(order.source);
                    const courColor = getCourierColor(order.courierStatus);
                    return (
                    <tr key={order.id} style={{ borderBottom: '1px solid #222' }}>
                      <td style={{ padding: '0.6rem', fontWeight: 'bold', fontSize: '0.85rem' }}>#{order.id?.slice(-4).toUpperCase()}</td>
                      <td style={{ padding: '0.6rem' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{order.name}</div>
                        <div style={{ color: '#888', fontSize: '0.8rem' }}>{order.phone}</div>
                        <div style={{ color: '#666', fontSize: '0.7rem', maxWidth: '160px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{order.address}</div>
                      </td>
                      <td style={{ padding: '0.6rem', color: '#888', fontSize: '0.8rem' }}>{new Date(order.createdAt).toLocaleString()}</td>
                      <td style={{ padding: '0.6rem' }}>
                        <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} style={{ backgroundColor: order.status === 'Processing' ? '#422006' : order.status === 'Confirmed' ? '#064e3b' : order.status === 'Completed' ? '#14532d' : order.status === 'Returned' || order.status === 'Incomplete' || order.status === 'Cancelled' ? '#450a0a' : '#1e1e1e', color: order.status === 'Processing' ? '#fde047' : order.status === 'Confirmed' || order.status === 'Completed' ? '#86efac' : order.status === 'Returned' || order.status === 'Incomplete' || order.status === 'Cancelled' ? '#fca5a5' : '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', padding: '0.2rem 0.4rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                          <option value="Processing">Processing</option><option value="Confirmed">Confirmed</option><option value="Called">Called</option><option value="Phone Off">Phone Off</option><option value="Completed">Completed</option><option value="Returned">Returned</option><option value="Incomplete">Incomplete</option><option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.6rem' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', maxWidth: '180px' }}>
                          {/* Source label */}
                          {order.source && <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 'bold', backgroundColor: srcColor.bg, color: srcColor.color }}>Source: {order.source}</span>}
                          {/* Customer name badge */}
                          <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 'bold', backgroundColor: '#374151', color: '#d1d5db' }}>{order.name?.split(' ')[0]}</span>
                          {/* Last day label */}
                          {isLastDay(order.createdAt) && <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 'bold', backgroundColor: '#7c2d12', color: '#fdba74' }}>🕐 Last Day</span>}
                          {/* Incomplete info label */}
                          {order.status === 'Incomplete' && <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 'bold', backgroundColor: '#7f1d1d', color: '#fca5a5' }}>⚠ Incomplete</span>}
                          {/* Fraud warning */}
                          {order.fraudScore > 20 && <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 'bold', backgroundColor: order.fraudScore > 50 ? '#7f1d1d' : '#78350f', color: order.fraudScore > 50 ? '#fca5a5' : '#fde047' }}>⚡ {order.fraudScore > 50 ? 'High Risk' : 'Suspect'}</span>}
                          {/* Product name */}
                          {order.productName && <span style={{ padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.65rem', backgroundColor: '#1e3a5f', color: '#93c5fd' }}>{order.productName}</span>}
                        </div>
                      </td>
                      <td style={{ padding: '0.6rem', fontWeight: 'bold', fontSize: '0.9rem' }}>৳{order.total}</td>
                      <td style={{ padding: '0.6rem' }}>
                        <select value={order.courierStatus || ''} onChange={(e) => updateCourierStatus(order.id, e.target.value)} style={{ backgroundColor: courColor?.bg || '#1e1e1e', color: courColor?.color || '#888', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', padding: '0.2rem 0.3rem', fontSize: '0.7rem', fontWeight: 'bold' }}>
                          <option value="">— None —</option>
                          <option value="Courier Entry Done">Courier Entry</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Confirmed by Funds">Confirmed Funds</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.6rem' }}>
                        <div style={{ display: 'flex', gap: '0.3rem' }}>
                          <button onClick={() => setEditingOrder({...order})} title="Edit" style={{ background: 'none', border: '1px solid #444', borderRadius: '4px', color: '#eab308', cursor: 'pointer', padding: '0.25rem' }}>✏️</button>
                          <button onClick={() => handleDeleteOrder(order.id)} title="Delete" style={{ background: 'none', border: '1px solid #444', borderRadius: '4px', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && ['super_admin', 'admin', 'editor'].includes(session.role) && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Inventory & Landing Page Control</h2>
              <button 
                onClick={() => setShowProductForm(!showProductForm)}
                className="btn btn-primary" 
                style={{ padding: '0.5rem 1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Plus size={18} /> Create New Product Flow
              </button>
            </div>

            {showProductForm && (
              <div className="card mb-8" style={{ backgroundColor: '#1a1a1a', border: '1px solid var(--primary-color)' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <ShieldAlert className="text-yellow-500"/> {editingProduct ? 'Edit Product' : 'Saving as "Active" replaces the landing page!'}
                </h3>
                <form onSubmit={handleSaveProduct} className="space-y-8">
                  
                  {/* Basic Info */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <h4 className="text-lg font-bold text-white border-b border-[#333] pb-2">1. Basic Info & Pricing</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label">Product Name</label>
                        <input type="text" className="form-control" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Image URL (e.g. from Imgur or your host)</label>
                        <input type="text" className="form-control" placeholder="https://example.com/image.jpg" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Regular Price (৳)</label>
                        <input type="number" className="form-control" value={newProduct.regularPrice} onChange={e => setNewProduct({...newProduct, regularPrice: e.target.value})} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Offer Price (৳)</label>
                        <input type="number" className="form-control" value={newProduct.offerPrice} onChange={e => setNewProduct({...newProduct, offerPrice: e.target.value})} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">URL Slug (auto-generated)</label>
                        <input type="text" className="form-control" placeholder="e.g. xxxl-essential-oil" value={newProduct.slug} onChange={e => setNewProduct({...newProduct, slug: e.target.value})} />
                      </div>
                    </div>
                  </div>

                  {/* Pricing Tiers */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <div className="flex justify-between items-center border-b border-[#333] pb-2">
                      <h4 className="text-lg font-bold text-white">1.5 Pricing Tiers (Package Offers)</h4>
                      <button type="button" onClick={addTier} className="text-sm bg-[#333] hover:bg-[#444] px-3 py-1 rounded text-white">+ Add Tier</button>
                    </div>
                    <p className="text-xs text-gray-500">Each tier is a package deal. E.g. 1 piece = ৳699, 2 pieces = ৳1200 (total price, not per-unit).</p>
                    {newProduct.pricingTiers.map((tier, i) => (
                      <div key={i} className="flex gap-3 items-center bg-[#0a0a0a] p-3 rounded border border-[#222]">
                        <div className="form-group flex-1" style={{marginBottom:0}}>
                          <input type="text" placeholder="Label (e.g. ১ পিস)" className="form-control text-sm" value={tier.label} onChange={e => handleTierChange(i, 'label', e.target.value)} required />
                        </div>
                        <div className="form-group" style={{marginBottom:0, width:'80px'}}>
                          <input type="number" placeholder="Qty" className="form-control text-sm" value={tier.qty} onChange={e => handleTierChange(i, 'qty', e.target.value)} required />
                        </div>
                        <div className="form-group" style={{marginBottom:0, width:'120px'}}>
                          <input type="number" placeholder="Total ৳" className="form-control text-sm" value={tier.price} onChange={e => handleTierChange(i, 'price', e.target.value)} required />
                        </div>
                        {newProduct.pricingTiers.length > 1 && (
                          <button type="button" onClick={() => removeTier(i)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Landing Page Hero Text */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <h4 className="text-lg font-bold text-white border-b border-[#333] pb-2">2. Landing Page Hero Banner</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label">Hero Title (Main large text)</label>
                        <input type="text" className="form-control" value={newProduct.heroTitle} onChange={e => setNewProduct({...newProduct, heroTitle: e.target.value})} placeholder="🔥 অরিজিনাল লং লাস্টিং অয়েল" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Hero Subtitle (Description text)</label>
                        <input type="text" className="form-control" value={newProduct.heroSubtitle} onChange={e => setNewProduct({...newProduct, heroSubtitle: e.target.value})} placeholder="প্রাকৃতিক উপাদানে তৈরি ১০০% কার্যকরী এসেনশিয়াল অয়েল..." required />
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Benefits */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <div className="flex justify-between items-center border-b border-[#333] pb-2">
                      <h4 className="text-lg font-bold text-white">3. Benefits Section</h4>
                      <button type="button" onClick={() => addArrayItem('benefits', {title: '', desc: ''})} className="text-sm bg-[#333] hover:bg-[#444] px-3 py-1 rounded text-white">+ Add Benefit</button>
                    </div>
                    {newProduct.benefits.map((benefit, i) => (
                      <div key={i} className="flex gap-4 items-start bg-[#0a0a0a] p-4 rounded border border-[#222]">
                        <div className="flex-1 space-y-2">
                          <input type="text" placeholder="Title (e.g. লং লাস্টিং পারফরম্যান্স)" className="form-control text-sm" value={benefit.title} onChange={e => handleArrayChange('benefits', i, 'title', e.target.value)} required />
                          <textarea placeholder="Description" className="form-control text-sm h-20" value={benefit.desc} onChange={e => handleArrayChange('benefits', i, 'desc', e.target.value)} required />
                        </div>
                        {newProduct.benefits.length > 1 && (
                          <button type="button" onClick={() => removeArrayItem('benefits', i)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Dynamic Reviews */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <div className="flex justify-between items-center border-b border-[#333] pb-2">
                      <h4 className="text-lg font-bold text-white">4. Customer Reviews</h4>
                      <button type="button" onClick={() => addArrayItem('reviewsData', {name: '', location: '', rating: 5, date: '', text: ''})} className="text-sm bg-[#333] hover:bg-[#444] px-3 py-1 rounded text-white">+ Add Review</button>
                    </div>
                    {newProduct.reviewsData.map((review, i) => (
                      <div key={i} className="grid grid-cols-2 gap-4 items-start bg-[#0a0a0a] p-4 rounded border border-[#222] relative">
                        <input type="text" placeholder="Customer Name" className="form-control text-sm" value={review.name} onChange={e => handleArrayChange('reviewsData', i, 'name', e.target.value)} required />
                        <input type="text" placeholder="Location (e.g. ঢাকা)" className="form-control text-sm" value={review.location} onChange={e => handleArrayChange('reviewsData', i, 'location', e.target.value)} required />
                        <input type="text" placeholder="Date/Time (e.g. ২ দিন আগে)" className="form-control text-sm" value={review.date} onChange={e => handleArrayChange('reviewsData', i, 'date', e.target.value)} required />
                        <input type="number" min="1" max="5" placeholder="Rating (1-5)" className="form-control text-sm" value={review.rating} onChange={e => handleArrayChange('reviewsData', i, 'rating', Number(e.target.value))} required />
                        <textarea placeholder="Review Text" className="form-control text-sm h-20 col-span-2" value={review.text} onChange={e => handleArrayChange('reviewsData', i, 'text', e.target.value)} required />
                        
                        {newProduct.reviewsData.length > 1 && (
                          <button type="button" onClick={() => removeArrayItem('reviewsData', i)} className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 text-white hover:bg-red-600"><XCircle size={16}/></button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Dynamic Honesty / Guarantees */}
                  <div className="bg-[#111] p-6 rounded-xl border border-[#333] space-y-4">
                    <div className="flex justify-between items-center border-b border-[#333] pb-2">
                      <h4 className="text-lg font-bold text-white">5. Guarantees / Features</h4>
                      <button type="button" onClick={() => addArrayItem('honesty', {title: '', desc: ''})} className="text-sm bg-[#333] hover:bg-[#444] px-3 py-1 rounded text-white">+ Add Feature</button>
                    </div>
                    {newProduct.honesty.map((item, i) => (
                      <div key={i} className="flex gap-4 items-start bg-[#0a0a0a] p-4 rounded border border-[#222]">
                        <div className="flex-1 space-y-2">
                          <input type="text" placeholder="Title (e.g. ১০০% অরিজিনাল প্রোডাক্ট)" className="form-control text-sm" value={item.title} onChange={e => handleArrayChange('honesty', i, 'title', e.target.value)} required />
                          <textarea placeholder="Description" className="form-control text-sm h-20" value={item.desc} onChange={e => handleArrayChange('honesty', i, 'desc', e.target.value)} required />
                        </div>
                        {newProduct.honesty.length > 1 && (
                          <button type="button" onClick={() => removeArrayItem('honesty', i)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 bg-[#1a1a1a] p-6 rounded-xl border border-[#2bdc3f]">
                    <input type="checkbox" id="isActive" checked={newProduct.isActive} onChange={e => setNewProduct({...newProduct, isActive: e.target.checked})} className="w-6 h-6 accent-[#2bdc3f]" />
                    <label htmlFor="isActive" className="text-lg font-bold text-white cursor-pointer">
                      Make this the ACTIVE Product (Replaces Landing Page content instantly)
                    </label>
                  </div>

                  <div className="flex gap-4">
                    <button type="submit" className="btn btn-primary flex-1 text-lg py-4">{editingProduct ? 'Update Product' : 'Save New Product'}</button>
                    {editingProduct && <button type="button" onClick={() => { setEditingProduct(null); setShowProductForm(false); }} style={{ padding: '1rem 2rem', backgroundColor: '#333', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>}
                  </div>
                </form>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {products.map(product => (
                <div key={product.id} className="card relative overflow-hidden" style={{ backgroundColor: '#1a1a1a', border: product.isActive ? '2px solid #2bdc3f' : '1px solid #333' }}>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => handleEditProduct(product)} className="text-yellow-500 hover:text-yellow-400 bg-[#111] p-2 rounded-full border border-yellow-500/20" title="Edit">✏️</button>
                    <button onClick={() => handleDeleteProduct(product.id)} className="text-red-500 hover:text-red-400 bg-[#111] p-2 rounded-full border border-red-500/20" title="Delete"><Trash2 size={18} /></button>
                  </div>
                  
                  {product.isActive && (
                    <div className="absolute top-4 left-4 bg-[#2bdc3f] text-black px-3 py-1 rounded-full text-xs font-bold tracking-wide animate-pulse">
                      LIVE ON LANDING PAGE
                    </div>
                  )}

                  <div className="flex gap-6 mt-10">
                    <div className="w-32 h-32 bg-[#0a0a0a] rounded-xl overflow-hidden border border-[#333] flex-shrink-0">
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = '/product.png')} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
                      <div className="text-sm text-gray-400 mb-4 line-clamp-2">{product.heroSubtitle}</div>
                      
                      <div className="flex items-end gap-4 mb-4">
                        <div>
                          <div className="text-xs text-gray-500 uppercase">Offer Price</div>
                          <div className="text-2xl font-bold text-[#2bdc3f]">৳{product.offerPrice}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 uppercase">Regular Price</div>
                          <div className="text-lg text-gray-400 line-through">৳{product.regularPrice}</div>
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap text-xs text-gray-400 mb-3">
                        <span className="bg-[#222] px-2 py-1 rounded">{product.benefits?.length || 0} Benefits</span>
                        <span className="bg-[#222] px-2 py-1 rounded">{product.reviewsData?.length || 0} Reviews</span>
                        <span className="bg-[#222] px-2 py-1 rounded">{product.honesty?.length || 0} Features</span>
                        <span className="bg-[#222] px-2 py-1 rounded">{product.pricingTiers?.length || 0} Tiers</span>
                      </div>
                      {product.pricingTiers?.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {product.pricingTiers.map((t: any, ti: number) => (
                            <span key={ti} style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', backgroundColor: '#1e3a5f', color: '#93c5fd' }}>{t.label}: ৳{t.price}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <div style={{ gridColumn: 'span 2', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No product flows found. Create your first flow to populate the landing page.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'users' && session.role === 'super_admin' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Staff User Management</h2>
              <button 
                onClick={() => setShowUserForm(!showUserForm)}
                className="btn btn-primary" 
                style={{ padding: '0.5rem 1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Plus size={18} /> Add User
              </button>
            </div>

            {showUserForm && (
              <div className="card mb-8" style={{ backgroundColor: '#1a1a1a', border: '1px solid var(--primary-color)' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Add New Staff Member</h3>
                <form onSubmit={handleAddUser} className="grid md:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input type="text" className="form-control" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role</label>
                    <select className="form-control" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} required>
                      <option value="super_admin">Super Admin (Full Access + Add Users)</option>
                      <option value="admin">Admin (Orders + Products)</option>
                      <option value="editor">Editor (Products Only)</option>
                      <option value="moderator">Moderator (Orders Only)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <button type="submit" className="btn btn-primary">Create User</button>
                  </div>
                </form>
              </div>
            )}

            <div className="card" style={{ backgroundColor: '#1a1a1a', padding: 0 }}>
               <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #333', color: 'var(--text-muted)', textAlign: 'left', fontSize: '0.9rem' }}>
                    <th style={{ padding: '1rem 1.5rem' }}>NAME</th>
                    <th style={{ padding: '1rem 1.5rem' }}>EMAIL</th>
                    <th style={{ padding: '1rem 1.5rem' }}>ROLE</th>
                    <th style={{ padding: '1rem 1.5rem' }}>CREATED</th>
                    <th style={{ padding: '1rem 1.5rem' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid #222' }}>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold' }}>{user.name}</td>
                      <td style={{ padding: '1rem 1.5rem', color: '#a0a0a0' }}>{user.email}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {user.id !== session.id ? (
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                            style={{
                              backgroundColor: user.role === 'super_admin' ? '#4c1d95' : user.role === 'admin' ? '#065f46' : user.role === 'editor' ? '#1e3a5f' : '#450a0a',
                              color: '#fff',
                              padding: '0.3rem 0.5rem',
                              borderRadius: '4px',
                              fontSize: '0.8rem',
                              border: '1px solid rgba(255,255,255,0.2)',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="super_admin">Super Admin</option>
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                            <option value="moderator">Moderator</option>
                          </select>
                        ) : (
                          <span style={{
                            backgroundColor: '#4c1d95',
                            color: '#fff',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.8rem'
                          }}>
                            Super Admin
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', color: '#666' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {user.id !== session.id && (
                          <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 hover:text-red-400 hover:bg-red-500/10 p-2 rounded" title="Delete User">
                            <Trash2 size={18} />
                          </button>
                        )}
                        {user.id === session.id && (
                          <span className="text-gray-500 text-xs">(You)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
