'use client';

import { useState, useEffect } from 'react';
import { Package, ShoppingCart, Users, Settings, AlertTriangle, CheckCircle, Clock, XCircle, Search, Filter, Plus, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'
  // Types
  type Order = any; // Assuming type for now to avoid any lint, or replace with actual
  type Product = any;

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  
  // Product Form
  const [showProductForm, setShowProductForm] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', regularPrice: '', offerPrice: '', imageUrl: '/product.png' });

  const fetchOrders = async () => {
    let url = '/api/admin/orders?';
    if (statusFilter) url += `status=${statusFilter}&`;
    if (searchPhone) url += `phone=${searchPhone}`;
    const res = await fetch(url);
    if (res.ok) setOrders(await res.json());
  };

  const fetchProducts = async () => {
    const res = await fetch('/api/admin/products');
    if (res.ok) setProducts(await res.json());
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchPhone]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const updateOrderStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    if (res.ok) fetchOrders();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    });
    if (res.ok) {
      setShowProductForm(false);
      setNewProduct({ name: '', description: '', regularPrice: '', offerPrice: '', imageUrl: '/product.png' });
      fetchProducts();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to remove this product?')) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    if (res.ok) fetchProducts();
  };

  // Stats calculation
  const totalRevenue = orders.reduce((sum, order) => sum + (order.status === 'Completed' || order.status === 'Confirmed' ? order.total : 0), 0);
  const processingCount = orders.filter(o => o.status === 'Processing').length;
  const highRiskCount = orders.filter(o => o.fraudScore > 50).length;

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#111', color: '#fff' }}>
      {/* Sidebar */}
      <div style={{ width: '250px', backgroundColor: '#0a0a0a', borderRight: '1px solid #333', padding: '1.5rem 0' }}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>SHAKTI GHOR</h2>
          <div style={{ color: 'var(--primary-color)', fontSize: '0.8rem', marginTop: '0.2rem' }}>DIRECT RESPONSE PORTAL</div>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button 
            onClick={() => setActiveTab('dashboard')} 
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'dashboard' ? '#1a1a1a' : 'transparent', color: activeTab === 'dashboard' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'dashboard' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
          >
            <Clock size={20} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'orders' ? '#1a1a1a' : 'transparent', color: activeTab === 'orders' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'orders' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
          >
            <ShoppingCart size={20} /> Orders
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', backgroundColor: activeTab === 'products' ? '#1a1a1a' : 'transparent', color: activeTab === 'products' ? '#fff' : '#a0a0a0', border: 'none', borderLeft: activeTab === 'products' ? '4px solid var(--primary-color)' : '4px solid transparent', textAlign: 'left', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }}
          >
            <Package size={20} /> Inventory
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        
        {/* Top Stats */}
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

        {activeTab === 'orders' && (
          <div className="card" style={{ backgroundColor: '#1a1a1a', padding: '0' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Order Management</h3>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#666' }} />
                  <input 
                    type="text" 
                    placeholder="Search phone..." 
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    style={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '4px', padding: '0.5rem 1rem 0.5rem 2.2rem', color: '#fff' }}
                  />
                </div>
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '4px', padding: '0.5rem 1rem', color: '#fff' }}
                >
                  <option value="">All Statuses</option>
                  <option value="Processing">Processing</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Called">Called</option>
                  <option value="Phone Off">Phone Off</option>
                  <option value="Completed">Completed</option>
                  <option value="Returned">Returned</option>
                  <option value="Incomplete">Incomplete</option>
                </select>
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #333', color: 'var(--text-muted)', textAlign: 'left', fontSize: '0.9rem' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>ORDER ID</th>
                  <th style={{ padding: '1rem 1.5rem' }}>CUSTOMER</th>
                  <th style={{ padding: '1rem 1.5rem' }}>DATE / TIME</th>
                  <th style={{ padding: '1rem 1.5rem' }}>STATUS</th>
                  <th style={{ padding: '1rem 1.5rem' }}>FRAUD SCORE</th>
                  <th style={{ padding: '1rem 1.5rem' }}>AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #222', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold' }}>#{order.id.slice(-4).toUpperCase()}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ fontWeight: 'bold' }}>{order.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{order.phone}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{order.address}</div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        style={{ 
                          backgroundColor: order.status === 'Processing' ? '#422006' : 
                                         order.status === 'Confirmed' ? '#064e3b' : 
                                         order.status === 'Completed' ? '#14532d' : 
                                         order.status === 'Returned' || order.status === 'Incomplete' ? '#450a0a' : '#1e1e1e',
                          color: order.status === 'Processing' ? '#fde047' : 
                                 order.status === 'Confirmed' || order.status === 'Completed' ? '#86efac' : 
                                 order.status === 'Returned' || order.status === 'Incomplete' ? '#fca5a5' : '#fff',
                          border: '1px solid rgba(255,255,255,0.1)', 
                          borderRadius: '4px', 
                          padding: '0.25rem 0.5rem',
                          fontSize: '0.85rem',
                          fontWeight: 'bold'
                        }}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Called">Called</option>
                        <option value="Phone Off">Phone Off</option>
                        <option value="Completed">Completed</option>
                        <option value="Returned">Returned</option>
                        <option value="Incomplete">Incomplete</option>
                      </select>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: order.fraudScore > 50 ? '#ef4444' : order.fraudScore > 20 ? '#eab308' : '#22c55e' }}></div>
                        <span style={{ color: order.fraudScore > 50 ? '#ef4444' : '#fff' }}>
                          {order.fraudScore} ({order.fraudScore > 50 ? 'High Risk' : order.fraudScore > 20 ? 'Warning' : 'Safe'})
                        </span>
                      </div>
                      {order.fraudReason && <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem', maxWidth: '150px' }}>{order.fraudReason}</div>}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold' }}>৳{order.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Inventory Management</h2>
              <button 
                onClick={() => setShowProductForm(!showProductForm)}
                className="btn btn-primary" 
                style={{ padding: '0.5rem 1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Plus size={18} /> Add Product
              </button>
            </div>

            {showProductForm && (
              <div className="card mb-8" style={{ backgroundColor: '#1a1a1a', border: '1px solid var(--primary-color)' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Add New Product</h3>
                <form onSubmit={handleAddProduct} className="grid md:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Product Name</label>
                    <input type="text" className="form-control" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input type="text" className="form-control" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Regular Price (৳)</label>
                    <input type="number" className="form-control" value={newProduct.regularPrice} onChange={e => setNewProduct({...newProduct, regularPrice: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Offer Price (৳)</label>
                    <input type="number" className="form-control" value={newProduct.offerPrice} onChange={e => setNewProduct({...newProduct, offerPrice: e.target.value})} required />
                  </div>
                  <div className="col-span-2">
                    <button type="submit" className="btn btn-primary">Save Product</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              {products.map(product => (
                <div key={product.id} className="card" style={{ backgroundColor: '#1a1a1a', position: 'relative' }}>
                  <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '5px' }}
                    title="Remove Product"
                  >
                    <Trash2 size={20} />
                  </button>
                  <div style={{ height: '150px', backgroundColor: '#0a0a0a', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {/* Placeholder for image */}
                    <Package size={50} color="#333" />
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{product.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', height: '40px', overflow: 'hidden' }}>
                    {product.description || 'No description provided.'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.9rem' }}>৳{product.regularPrice}</div>
                      <div style={{ color: 'var(--primary-color)', fontWeight: 'bold', fontSize: '1.5rem' }}>৳{product.offerPrice}</div>
                    </div>
                    <span style={{ backgroundColor: product.isActive ? '#064e3b' : '#450a0a', color: product.isActive ? '#86efac' : '#fca5a5', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <div style={{ gridColumn: 'span 3', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No products found. Add your first product to manage inventory.
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
