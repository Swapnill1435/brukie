import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3,
  DollarSign, Clock, CheckCircle, TrendingUp, TrendingDown,
  Search, Plus, Edit, Trash2, RefreshCw, Shield, UserCheck,
  ChevronLeft, ChevronRight, LogOut, X, Star, AlertCircle,
  ArrowUpRight, Tag, Layers,
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUrl';
import './AdminPage.css';

// ─── Tiny toast system ────────────────────────────────────────────────────────
let _toastId = 0;
const ToastContainer = ({ toasts, remove }) => (
  <div className="toast-container">
    {toasts.map((t) => (
      <div key={t.id} className={`toast toast-${t.type}`}>
        <span>{t.msg}</span>
        <button onClick={() => remove(t.id)}><X size={14} /></button>
      </div>
    ))}
  </div>
);

// ─── SVG Bar Chart ─────────────────────────────────────────────────────────────
const BarChart = ({ data = [], color = '#9b5de5', secondColor = '#4f8ef7' }) => {
  if (!data.length) return <div className="chart-empty">No data yet</div>;
  const max = Math.max(...data.map((d) => d.value), 1);
  const W = 600; const H = 180; const pad = 8;
  const bw = (W - pad * (data.length - 1)) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + 28}`} className="bar-chart-svg">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={secondColor} stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {data.map((d, i) => {
        const bh = Math.max(4, (d.value / max) * H);
        const x = i * (bw + pad);
        const y = H - bh;
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={bh} fill="url(#barGrad)" rx={4} opacity={0.9} />
            <text x={x + bw / 2} y={H + 20} textAnchor="middle" fill="#666" fontSize={11}>
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── SVG Donut Chart ───────────────────────────────────────────────────────────
const DONUT_COLORS = { Processing: '#ffd60a', Confirmed: '#4f8ef7', Shipped: '#9b5de5', 'Out for Delivery': '#f72585', Delivered: '#22c55e', Cancelled: '#ff2d55' };
const DonutChart = ({ data = [] }) => {
  if (!data.length) return <div className="chart-empty">No data yet</div>;
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const size = 180; const cx = 90; const cy = 90; const r = 65; const circ = 2 * Math.PI * r;
  let offset = 0;
  const segs = data.map((d) => {
    const pct = d.count / total;
    const seg = { ...d, dash: `${pct * circ} ${circ}`, rot: -90 + offset * 360, color: DONUT_COLORS[d._id] || '#555' };
    offset += pct;
    return seg;
  });
  return (
    <div className="donut-wrap">
      <svg width={size} height={size} className="donut-svg">
        {segs.map((s, i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={22}
            strokeDasharray={s.dash} transform={`rotate(${s.rot} ${cx} ${cy})`} />
        ))}
        <circle cx={cx} cy={cy} r={r - 11} fill="var(--admin-card-bg, #0d0d1e)" />
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#fff" fontSize={22} fontWeight={700}>{total}</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill="#888" fontSize={11}>Orders</text>
      </svg>
      <div className="donut-legend">
        {segs.map((s) => (
          <div key={s._id} className="donut-legend-item">
            <span className="legend-dot" style={{ background: s.color }} />
            <span>{s._id}</span>
            <span className="legend-count">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Pagination ────────────────────────────────────────────────────────────────
const Pagination = ({ page, pages, onPage }) => {
  if (pages <= 1) return null;
  return (
    <div className="admin-pagination">
      <button className="pag-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={16} /></button>
      <span className="pag-info">Page {page} / {pages}</span>
      <button className="pag-btn" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={16} /></button>
    </div>
  );
};

// ─── Status badge helper ───────────────────────────────────────────────────────
const STATUS_COLOR = { Processing: '#ffd60a', Confirmed: '#4f8ef7', Shipped: '#9b5de5', 'Out for Delivery': '#f72585', Delivered: '#22c55e', Cancelled: '#ff2d55' };
const StatusBadge = ({ status }) => {
  const c = STATUS_COLOR[status] || '#888';
  return <span className="status-badge" style={{ color: c, background: `${c}18`, border: `1px solid ${c}40` }}>{status}</span>;
};

// ─── MONTH HELPER ─────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fillMonths = (rawTrend = []) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const match = rawTrend.find((t) => t._id.year === d.getFullYear() && t._id.month === d.getMonth() + 1);
    return { label: MONTHS[d.getMonth()], value: match?.revenue || 0, orders: match?.orders || 0 };
  });
};

// ─── BLANK FORM ────────────────────────────────────────────────────────────────
const BLANK_FORM = { name: '', description: '', price: '', discountPrice: '', category: 'Marvel', stock: 10, frameType: 'Poster', dimensions: '', material: '', isFeatured: false, isNewArrival: false, tags: '' };
const CATEGORIES = ['Marvel', 'DC', 'Anime', '3D Art', 'Gaming', 'Sci-Fi', 'Custom'];
const FRAME_TYPES = ['Poster', 'Framed', 'Unframed', 'Canvas', '3D Layered'];
const ORDER_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

// ─────────────────────────────────────────────────────────────────────────────
const AdminPage = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  // Toasts
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type = 'success') => {
    const id = ++_toastId;
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  const removeToast = useCallback((id) => setToasts((p) => p.filter((t) => t.id !== id)), []);

  // Active section
  const [section, setSection] = useState('dashboard');

  // ── Dashboard ───────────────────────────────────────────────────────────────
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // ── Products ────────────────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);
  const [prodPage, setProdPage] = useState(1);
  const [prodPages, setProdPages] = useState(1);
  const [prodTotal, setProdTotal] = useState(0);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodLoading, setProdLoading] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(BLANK_FORM);
  const [productImages, setProductImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // ── Orders ──────────────────────────────────────────────────────────────────
  const [orders, setOrders] = useState([]);
  const [ordPage, setOrdPage] = useState(1);
  const [ordPages, setOrdPages] = useState(1);
  const [ordTotal, setOrdTotal] = useState(0);
  const [ordSearch, setOrdSearch] = useState('');
  const [ordStatus, setOrdStatus] = useState('');
  const [ordLoading, setOrdLoading] = useState(false);

  // ── Users ───────────────────────────────────────────────────────────────────
  const [users, setUsers] = useState([]);
  const [usrPage, setUsrPage] = useState(1);
  const [usrPages, setUsrPages] = useState(1);
  const [usrTotal, setUsrTotal] = useState(0);
  const [usrSearch, setUsrSearch] = useState('');
  const [usrLoading, setUsrLoading] = useState(false);

  // ── Analytics ───────────────────────────────────────────────────────────────
  const [analytics, setAnalytics] = useState(null);
  const [anlLoading, setAnlLoading] = useState(false);

  // Guard
  useEffect(() => {
    if (!isAdmin) navigate('/');
  }, [isAdmin, navigate]);

  // ── Fetch functions ──────────────────────────────────────────────────────────
  const fetchDashboard = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get('/orders/admin/stats');
      setStats(data.data);
    } catch { addToast('Failed to load dashboard stats', 'error'); }
    finally { setStatsLoading(false); }
  }, [addToast]);

  const fetchProducts = useCallback(async (page = 1, search = '', category = '') => {
    setProdLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data);
      setProdPage(data.pagination?.page || 1);
      setProdPages(data.pagination?.pages || 1);
      setProdTotal(data.pagination?.total || 0);
    } catch { addToast('Failed to load products', 'error'); }
    finally { setProdLoading(false); }
  }, [addToast]);

  const fetchOrders = useCallback(async (page = 1, search = '', status = '') => {
    setOrdLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (status) params.set('status', status);
      const { data } = await api.get(`/orders?${params}`);
      let list = data.data || [];
      if (search) {
        const q = search.toLowerCase();
        list = list.filter((o) =>
          o._id.toLowerCase().includes(q) || o.user?.name?.toLowerCase().includes(q)
        );
      }
      setOrders(list);
      setOrdPage(data.pagination?.page || 1);
      setOrdPages(data.pagination?.pages || 1);
      setOrdTotal(data.pagination?.total || 0);
    } catch { addToast('Failed to load orders', 'error'); }
    finally { setOrdLoading(false); }
  }, [addToast]);

  const fetchUsers = useCallback(async (page = 1, search = '') => {
    setUsrLoading(true);
    try {
      const params = new URLSearchParams({ page });
      if (search) params.set('search', search);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.data);
      setUsrPage(data.pagination?.page || 1);
      setUsrPages(data.pagination?.pages || 1);
      setUsrTotal(data.pagination?.total || 0);
    } catch { addToast('Failed to load users', 'error'); }
    finally { setUsrLoading(false); }
  }, [addToast]);

  const fetchAnalytics = useCallback(async () => {
    setAnlLoading(true);
    try {
      const { data } = await api.get('/admin/analytics');
      setAnalytics(data.data);
    } catch { addToast('Failed to load analytics', 'error'); }
    finally { setAnlLoading(false); }
  }, [addToast]);

  // Section routing
  useEffect(() => {
    if (!isAdmin) return;
    if (section === 'dashboard') fetchDashboard();
    if (section === 'products') fetchProducts(1, prodSearch, prodCategory);
    if (section === 'orders') fetchOrders(1, ordSearch, ordStatus);
    if (section === 'users') fetchUsers(1, usrSearch);
    if (section === 'analytics') fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, isAdmin]);

  // ── Product actions ──────────────────────────────────────────────────────────
  const resetProductForm = () => {
    setEditingProductId(null);
    setProductForm(BLANK_FORM);
    setProductImages([]);
    setShowProductForm(false);
  };

  const handleEditProductClick = (p) => {
    setEditingProductId(p._id);
    setProductForm({
      name: p.name || '', description: p.description || '', price: p.price || '',
      discountPrice: p.discountPrice || '0', category: p.category || 'Marvel',
      stock: p.stock || 10, frameType: p.frameType || 'Poster', dimensions: p.dimensions || '',
      material: p.material || '', isFeatured: p.isFeatured || false,
      isNewArrival: p.isNewArrival || false, tags: p.tags ? p.tags.join(', ') : '',
    });
    setShowProductForm(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => {
        if (k === 'tags') fd.append(k, JSON.stringify(v.split(',').map((t) => t.trim()).filter(Boolean)));
        else if (k === 'discountPrice' && v === '') fd.append(k, 0);
        else fd.append(k, v);
      });
      productImages.forEach((f) => fd.append('images', f));
      const headers = { 'Content-Type': 'multipart/form-data' };
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, fd, { headers });
        addToast('Product updated successfully!');
      } else {
        await api.post('/products', fd, { headers });
        addToast('Product created successfully!');
      }
      resetProductForm();
      fetchProducts(prodPage, prodSearch, prodCategory);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently? This cannot be undone.')) return;
    try {
      await api.delete(`/products/${id}`);
      addToast('Product deleted');
      setProducts((p) => p.filter((x) => x._id !== id));
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete product', 'error');
    }
  };

  // ── Order actions ────────────────────────────────────────────────────────────
  const handleOrderStatusUpdate = async (orderId, status) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus: status });
      setOrders((p) => p.map((o) => (o._id === orderId ? data.data : o)));
      addToast(`Order status updated to ${status}`);
    } catch {
      addToast('Failed to update order status', 'error');
    }
  };

  // ── User actions ─────────────────────────────────────────────────────────────
  const handleUserRole = async (userId, newRole) => {
    const label = newRole === 'admin' ? 'promote to Admin' : 'demote to User';
    if (!window.confirm(`Are you sure you want to ${label}?`)) return;
    try {
      const { data } = await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((p) => p.map((u) => (u._id === userId ? data.data : u)));
      addToast(`User role updated to ${newRole}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Delete user "${userName}"? All their data will be removed.`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      addToast(`User "${userName}" deleted`);
      setUsers((p) => p.filter((u) => u._id !== userId));
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  // ─── Sidebar nav items ─────────────────────────────────────────────────────
  const NAV = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'products', icon: Package, label: 'Products' },
    { id: 'orders', icon: ShoppingCart, label: 'Orders' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  ];

  // ─── KPI Cards ─────────────────────────────────────────────────────────────
  const KPI = stats ? [
    { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString('en-IN') || 0}`, icon: DollarSign, color: '#22c55e', sub: `${stats.totalOrders} orders` },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingCart, color: '#4f8ef7', sub: `${stats.pendingOrders} pending` },
    { label: 'Delivered', value: stats.deliveredOrders || 0, icon: CheckCircle, color: '#22c55e', sub: 'successful deliveries' },
    { label: 'Products', value: stats.productCount || 0, icon: Package, color: '#9b5de5', sub: `in catalogue` },
  ] : [];

  if (!isAdmin) return null;

  return (
    <div className="admin-layout">
      <ToastContainer toasts={toasts} remove={removeToast} />

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <span className="logo-mark">B</span>
          <div>
            <div className="logo-name">BRUKIE</div>
            <div className="logo-tag">Admin Panel</div>
          </div>
        </div>

        <nav className="admin-nav">
          {NAV.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              className={`admin-nav-item ${section === id ? 'active' : ''}`}
              onClick={() => setSection(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === 'orders' && stats?.pendingOrders > 0 && (
                <span className="nav-badge">{stats.pendingOrders}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase() || 'A'}</div>
            <div>
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">Administrator</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={() => { logout(); navigate('/'); }} title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main className="admin-main">

        {/* ─────────────── DASHBOARD ─────────────────────────────────────── */}
        {section === 'dashboard' && (
          <div className="admin-section animate-fade-up">
            <div className="section-header">
              <div>
                <h2 className="section-title">Dashboard</h2>
                <p className="section-sub">Welcome back, {user?.name?.split(' ')[0]}! Here's what's happening.</p>
              </div>
              <button className="btn-icon" onClick={fetchDashboard} title="Refresh">
                <RefreshCw size={16} className={statsLoading ? 'spin' : ''} />
              </button>
            </div>

            {statsLoading ? (
              <div className="kpi-grid">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton kpi-skeleton" />)}
              </div>
            ) : (
              <div className="kpi-grid">
                {KPI.map((k) => (
                  <div key={k.label} className="kpi-card" style={{ '--kpi-color': k.color }}>
                    <div className="kpi-icon-wrap"><k.icon size={22} /></div>
                    <div className="kpi-body">
                      <div className="kpi-value">{k.value}</div>
                      <div className="kpi-label">{k.label}</div>
                      <div className="kpi-sub">{k.sub}</div>
                    </div>
                    <ArrowUpRight size={16} className="kpi-arrow" />
                  </div>
                ))}
              </div>
            )}

            {/* Recent Orders */}
            {stats?.recentOrders?.length > 0 && (
              <div className="admin-card mt-lg">
                <div className="card-header">
                  <h3>Recent Orders</h3>
                  <button className="text-btn" onClick={() => setSection('orders')}>View all →</button>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentOrders.map((o) => (
                        <tr key={o._id}>
                          <td className="mono">#{o._id.slice(-8).toUpperCase()}</td>
                          <td>{o.user?.name || '—'}</td>
                          <td className="font-medium">₹{o.totalPrice?.toLocaleString('en-IN')}</td>
                          <td><StatusBadge status={o.orderStatus} /></td>
                          <td className="text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────── PRODUCTS ──────────────────────────────────────── */}
        {section === 'products' && (
          <div className="admin-section animate-fade-up">
            <div className="section-header">
              <div>
                <h2 className="section-title">Products</h2>
                <p className="section-sub">{prodTotal} products in catalogue</p>
              </div>
              <button className="btn-primary-sm" onClick={() => { resetProductForm(); setShowProductForm((v) => !v); }}>
                <Plus size={16} /> {showProductForm && !editingProductId ? 'Cancel' : 'Add Product'}
              </button>
            </div>

            {/* Toolbar */}
            <div className="admin-toolbar">
              <div className="search-box">
                <Search size={15} />
                <input
                  placeholder="Search products…"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchProducts(1, prodSearch, prodCategory)}
                />
                {prodSearch && <button className="clear-btn" onClick={() => { setProdSearch(''); fetchProducts(1, '', prodCategory); }}><X size={13} /></button>}
              </div>
              <div className="filter-pills">
                {['', ...CATEGORIES].map((c) => (
                  <button key={c} className={`filter-pill ${prodCategory === c ? 'active' : ''}`}
                    onClick={() => { setProdCategory(c); fetchProducts(1, prodSearch, c); }}>
                    {c || 'All'}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Form */}
            {showProductForm && (
              <div className="admin-card product-form-card animate-slide-down">
                <div className="card-header">
                  <h3>{editingProductId ? 'Edit Product' : 'Add New Product'}</h3>
                  <button className="btn-icon" onClick={resetProductForm}><X size={16} /></button>
                </div>
                <form onSubmit={handleProductSubmit} className="product-form-grid">
                  <div className="form-group">
                    <label className="form-label">Product Name *</label>
                    <input className="form-input" placeholder="e.g. Batman 3D Layered Wall Art" value={productForm.name}
                      onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="form-group span2">
                    <label className="form-label">Description *</label>
                    <textarea className="form-input" rows={3} placeholder="Describe the artwork..."
                      value={productForm.description}
                      onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input className="form-input" type="number" min={1} placeholder="1999" value={productForm.price}
                      onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Discount Price (₹)</label>
                    <input className="form-input" type="number" min={0} placeholder="0 = no discount" value={productForm.discountPrice}
                      onChange={(e) => setProductForm((p) => ({ ...p, discountPrice: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-input" value={productForm.category}
                      onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Frame Type *</label>
                    <select className="form-input" value={productForm.frameType}
                      onChange={(e) => setProductForm((p) => ({ ...p, frameType: e.target.value }))}>
                      {FRAME_TYPES.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock *</label>
                    <input className="form-input" type="number" min={0} value={productForm.stock}
                      onChange={(e) => setProductForm((p) => ({ ...p, stock: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dimensions</label>
                    <input className="form-input" placeholder='18" x 24"' value={productForm.dimensions}
                      onChange={(e) => setProductForm((p) => ({ ...p, dimensions: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Material</label>
                    <input className="form-input" placeholder="e.g. Premium MDF Wood" value={productForm.material}
                      onChange={(e) => setProductForm((p) => ({ ...p, material: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tags (comma-separated)</label>
                    <input className="form-input" placeholder="batman, dc, 3d art" value={productForm.tags}
                      onChange={(e) => setProductForm((p) => ({ ...p, tags: e.target.value }))} />
                  </div>
                  <div className="form-group span2">
                    <label className="form-label">Product Images</label>
                    <input type="file" multiple accept="image/*" className="form-input file-input"
                      onChange={(e) => setProductImages(Array.from(e.target.files))} />
                    {productImages.length > 0 && (
                      <div className="image-preview-row">
                        {productImages.map((f, i) => <img key={i} src={URL.createObjectURL(f)} alt="" className="image-preview-thumb" />)}
                      </div>
                    )}
                  </div>
                  <div className="form-group span2 checkbox-row">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={productForm.isFeatured}
                        onChange={(e) => setProductForm((p) => ({ ...p, isFeatured: e.target.checked }))} />
                      Featured
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={productForm.isNewArrival}
                        onChange={(e) => setProductForm((p) => ({ ...p, isNewArrival: e.target.checked }))} />
                      New Arrival
                    </label>
                  </div>
                  <div className="form-actions span2">
                    <button type="submit" className="btn-primary-sm" disabled={submitting}>
                      {submitting ? <span className="loader sm-loader" /> : editingProductId ? 'Update Product' : <><Plus size={15} /> Add Product</>}
                    </button>
                    <button type="button" className="btn-ghost-sm" onClick={resetProductForm}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Product Table */}
            <div className="admin-card">
              {prodLoading ? (
                <div className="table-loading">{[...Array(5)].map((_, i) => <div key={i} className="skeleton row-skeleton" />)}</div>
              ) : products.length === 0 ? (
                <div className="empty-state-sm"><AlertCircle size={32} /><p>No products found</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <img src={getImageUrl(p.images?.[0], p.category)} alt={p.name}
                              className="table-thumb" onError={(e) => { e.target.src = 'https://placehold.co/50x60/111122/9b5de5?text=Art'; }} />
                          </td>
                          <td>
                            <div className="product-cell-name"><Link to={`/product/${p._id}`} target="_blank">{p.name}</Link></div>
                            <div className="product-cell-sub">{p.frameType}{p.isFeatured && ' · ⭐ Featured'}{p.isNewArrival && ' · 🆕 New'}</div>
                          </td>
                          <td><span className={`cat-badge cat-${p.category.toLowerCase().replace(/\s+/g, '-').replace('3d-', '3d')}`}>{p.category}</span></td>
                          <td>
                            <span className="price-primary">₹{(p.discountPrice > 0 ? p.discountPrice : p.price)?.toLocaleString('en-IN')}</span>
                            {p.discountPrice > 0 && <span className="price-strike">₹{p.price?.toLocaleString('en-IN')}</span>}
                          </td>
                          <td><span className={`stock-badge ${p.stock < 5 ? 'low' : p.stock < 20 ? 'mid' : 'ok'}`}>{p.stock}</span></td>
                          <td className="text-muted">⭐ {p.rating?.toFixed(1)} ({p.numReviews})</td>
                          <td>
                            <div className="action-row">
                              <button className="act-btn edit" onClick={() => handleEditProductClick(p)} title="Edit"><Edit size={14} /></button>
                              <button className="act-btn del" onClick={() => handleDeleteProduct(p._id)} title="Delete"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <Pagination page={prodPage} pages={prodPages} onPage={(p) => { setProdPage(p); fetchProducts(p, prodSearch, prodCategory); }} />
          </div>
        )}

        {/* ─────────────── ORDERS ────────────────────────────────────────── */}
        {section === 'orders' && (
          <div className="admin-section animate-fade-up">
            <div className="section-header">
              <div>
                <h2 className="section-title">Orders</h2>
                <p className="section-sub">{ordTotal} total orders</p>
              </div>
              <button className="btn-icon" onClick={() => fetchOrders(ordPage, ordSearch, ordStatus)} title="Refresh">
                <RefreshCw size={16} className={ordLoading ? 'spin' : ''} />
              </button>
            </div>

            <div className="admin-toolbar">
              <div className="search-box">
                <Search size={15} />
                <input placeholder="Search by order ID or customer…" value={ordSearch}
                  onChange={(e) => setOrdSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchOrders(1, ordSearch, ordStatus)} />
                {ordSearch && <button className="clear-btn" onClick={() => { setOrdSearch(''); fetchOrders(1, '', ordStatus); }}><X size={13} /></button>}
              </div>
              <select className="filter-select" value={ordStatus}
                onChange={(e) => { setOrdStatus(e.target.value); fetchOrders(1, ordSearch, e.target.value); }}>
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div className="admin-card">
              {ordLoading ? (
                <div className="table-loading">{[...Array(5)].map((_, i) => <div key={i} className="skeleton row-skeleton" />)}</div>
              ) : orders.length === 0 ? (
                <div className="empty-state-sm"><AlertCircle size={32} /><p>No orders found</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="admin-table orders-table">
                    <thead>
                      <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Update</th></tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o._id}>
                          <td className="mono">#{o._id.slice(-8).toUpperCase()}</td>
                          <td>
                            <div className="user-cell-name">{o.user?.name || '—'}</div>
                            <div className="user-cell-email">{o.user?.email}</div>
                          </td>
                          <td className="text-muted">{o.items?.length} items</td>
                          <td className="font-medium">₹{o.totalPrice?.toLocaleString('en-IN')}</td>
                          <td>
                            <span className={`pay-badge ${o.paymentMethod === 'COD' ? 'cod' : 'online'}`}>{o.paymentMethod}</span>
                          </td>
                          <td><StatusBadge status={o.orderStatus} /></td>
                          <td className="text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                          <td>
                            <select className="status-select" value={o.orderStatus}
                              onChange={(e) => handleOrderStatusUpdate(o._id, e.target.value)}>
                              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <Pagination page={ordPage} pages={ordPages} onPage={(p) => { setOrdPage(p); fetchOrders(p, ordSearch, ordStatus); }} />
          </div>
        )}

        {/* ─────────────── USERS ─────────────────────────────────────────── */}
        {section === 'users' && (
          <div className="admin-section animate-fade-up">
            <div className="section-header">
              <div>
                <h2 className="section-title">Users</h2>
                <p className="section-sub">{usrTotal} registered users</p>
              </div>
              <button className="btn-icon" onClick={() => fetchUsers(usrPage, usrSearch)} title="Refresh">
                <RefreshCw size={16} className={usrLoading ? 'spin' : ''} />
              </button>
            </div>

            <div className="admin-toolbar">
              <div className="search-box">
                <Search size={15} />
                <input placeholder="Search by name or email…" value={usrSearch}
                  onChange={(e) => setUsrSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchUsers(1, usrSearch)} />
                {usrSearch && <button className="clear-btn" onClick={() => { setUsrSearch(''); fetchUsers(1, ''); }}><X size={13} /></button>}
              </div>
            </div>

            <div className="admin-card">
              {usrLoading ? (
                <div className="table-loading">{[...Array(5)].map((_, i) => <div key={i} className="skeleton row-skeleton" />)}</div>
              ) : users.length === 0 ? (
                <div className="empty-state-sm"><AlertCircle size={32} /><p>No users found</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>User</th><th>Email</th><th>Role</th><th>Orders</th><th>Spent</th><th>Joined</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar-sm" style={{ background: u.role === 'admin' ? 'linear-gradient(135deg,#9b5de5,#4f8ef7)' : 'rgba(255,255,255,0.08)' }}>
                                {u.name?.[0]?.toUpperCase()}
                              </div>
                              <span>{u.name}</span>
                            </div>
                          </td>
                          <td className="text-muted">{u.email}</td>
                          <td>
                            <span className={`role-badge ${u.role}`}>
                              {u.role === 'admin' ? <><Shield size={12} /> Admin</> : <><UserCheck size={12} /> User</>}
                            </span>
                          </td>
                          <td>{u.orderCount}</td>
                          <td>₹{u.totalSpent?.toLocaleString('en-IN') || 0}</td>
                          <td className="text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</td>
                          <td>
                            <div className="action-row">
                              {u._id !== user?._id && (
                                <>
                                  <button className={`act-btn ${u.role === 'admin' ? 'warn' : 'info'}`}
                                    title={u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                                    onClick={() => handleUserRole(u._id, u.role === 'admin' ? 'user' : 'admin')}>
                                    {u.role === 'admin' ? <UserCheck size={14} /> : <Shield size={14} />}
                                  </button>
                                  <button className="act-btn del" title="Delete user" onClick={() => handleDeleteUser(u._id, u.name)}>
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                              {u._id === user?._id && <span className="text-muted" style={{ fontSize: '0.75rem' }}>You</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <Pagination page={usrPage} pages={usrPages} onPage={(p) => { setUsrPage(p); fetchUsers(p, usrSearch); }} />
          </div>
        )}

        {/* ─────────────── ANALYTICS ─────────────────────────────────────── */}
        {section === 'analytics' && (
          <div className="admin-section animate-fade-up">
            <div className="section-header">
              <div>
                <h2 className="section-title">Analytics</h2>
                <p className="section-sub">Sales insights and performance metrics</p>
              </div>
              <button className="btn-icon" onClick={fetchAnalytics} title="Refresh">
                <RefreshCw size={16} className={anlLoading ? 'spin' : ''} />
              </button>
            </div>

            {anlLoading ? (
              <div className="analytics-grid">{[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 16 }} />)}</div>
            ) : !analytics ? (
              <div className="empty-state-sm"><AlertCircle size={32} /><p>No analytics data available</p></div>
            ) : (
              <div className="analytics-grid">

                {/* Monthly Revenue Chart */}
                <div className="admin-card chart-card wide">
                  <div className="card-header">
                    <h3><TrendingUp size={16} /> Monthly Revenue (Last 6 Months)</h3>
                  </div>
                  <BarChart data={fillMonths(analytics.monthlyTrend).map((m) => ({ label: m.label, value: m.value }))} />
                  <div className="chart-meta">
                    {fillMonths(analytics.monthlyTrend).map((m) => (
                      <div key={m.label} className="chart-meta-item">
                        <div className="chart-meta-label">{m.label}</div>
                        <div className="chart-meta-value">₹{m.value.toLocaleString('en-IN')}</div>
                        <div className="chart-meta-sub">{m.orders} orders</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Status Donut */}
                <div className="admin-card chart-card">
                  <div className="card-header">
                    <h3><Layers size={16} /> Order Status Breakdown</h3>
                  </div>
                  <DonutChart data={analytics.statusBreakdown} />
                </div>

                {/* Category Revenue */}
                <div className="admin-card chart-card">
                  <div className="card-header">
                    <h3><Tag size={16} /> Revenue by Category</h3>
                  </div>
                  {analytics.categoryRevenue?.length > 0 ? (
                    <div className="hbar-list">
                      {analytics.categoryRevenue.map((c) => {
                        const max = analytics.categoryRevenue[0]?.revenue || 1;
                        return (
                          <div key={c._id} className="hbar-item">
                            <div className="hbar-label">{c._id}</div>
                            <div className="hbar-track">
                              <div className="hbar-fill" style={{ width: `${(c.revenue / max) * 100}%` }} />
                            </div>
                            <div className="hbar-value">₹{c.revenue.toLocaleString('en-IN')}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : <div className="chart-empty">No sales data yet</div>}
                </div>

                {/* Top Products */}
                <div className="admin-card chart-card">
                  <div className="card-header">
                    <h3><Star size={16} /> Top 5 Products</h3>
                  </div>
                  {analytics.topProducts?.length > 0 ? (
                    <div className="top-products-list">
                      {analytics.topProducts.map((p, i) => {
                        const maxSold = analytics.topProducts[0]?.sold || 1;
                        return (
                          <div key={p._id} className="top-prod-item">
                            <div className="top-prod-rank">#{i + 1}</div>
                            <img src={getImageUrl(p.images?.[0], p.category)} alt={p.name} className="top-prod-thumb"
                              onError={(e) => { e.target.src = 'https://placehold.co/40x50/111122/9b5de5?text=Art'; }} />
                            <div className="top-prod-info">
                              <div className="top-prod-name">{p.name}</div>
                              <div className="hbar-track">
                                <div className="hbar-fill" style={{ width: `${((p.sold || 0) / maxSold) * 100}%`, background: 'linear-gradient(90deg,#9b5de5,#4f8ef7)' }} />
                              </div>
                            </div>
                            <div className="top-prod-sold">{p.sold || 0} sold</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : <div className="chart-empty">No sales yet</div>}
                </div>

              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
