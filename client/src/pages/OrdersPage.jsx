import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import api from '../utils/api';
import { getImageUrl } from '../utils/imageUrl';
import './OrdersPage.css';

const STATUS_CONFIG = {
  Processing: { icon: <Clock size={16} />, color: '#ffd60a' },
  Confirmed: { icon: <CheckCircle size={16} />, color: '#4f8ef7' },
  Shipped: { icon: <Truck size={16} />, color: '#9b5de5' },
  'Out for Delivery': { icon: <Truck size={16} />, color: '#f72585' },
  Delivered: { icon: <CheckCircle size={16} />, color: '#22c55e' },
  Cancelled: { icon: <XCircle size={16} />, color: '#ff2d55' },
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/orders/mine');
        setOrders(data.data);
      } catch (err) {
        console.error('Failed to fetch orders', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleCancel = async (orderId) => {
    if (!confirm('Cancel this order?')) return;
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => o._id === orderId ? data.data : o));
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="page-title">My <span className="gradient-text">Orders</span></h1>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius-lg)' }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '4rem' }}>📦</div>
            <h3>No orders yet</h3>
            <p className="text-muted">Start shopping to see your orders here</p>
            <Link to="/shop" className="btn btn-primary">Browse Art</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const statusCfg = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.Processing;
              return (
                <div key={order._id} className="order-card">
                  <div className="order-card-header">
                    <div>
                      <div className="order-id">#{order._id.slice(-8).toUpperCase()}</div>
                      <div className="text-muted text-xs">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                    <div className="order-status-badge" style={{ color: statusCfg.color, borderColor: `${statusCfg.color}40`, background: `${statusCfg.color}15` }}>
                      {statusCfg.icon}
                      {order.orderStatus}
                    </div>
                  </div>

                  <div className="order-items-preview">
                    {order.items.slice(0, 3).map((item, i) => (
                      <div key={i} className="order-item-mini">
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          onError={(e) => { e.target.src = 'https://placehold.co/50x60/111122/9b5de5?text=Art'; }}
                        />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="more-items">+{order.items.length - 3}</div>
                    )}
                    <div className="order-items-summary">
                      <div className="font-bold" style={{ fontSize: '0.9rem' }}>
                        {order.items[0]?.name}
                        {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                      </div>
                      <div className="text-muted text-sm">{order.paymentMethod} · ₹{order.totalPrice.toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  <div className="order-card-footer">
                    <div className="order-total">
                      Total: <strong>₹{order.totalPrice.toLocaleString('en-IN')}</strong>
                      {order.shippingPrice === 0 && <span style={{ color: '#22c55e', fontSize: '0.8rem', marginLeft: '0.5rem' }}>(Free Shipping)</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {['Processing', 'Confirmed'].includes(order.orderStatus) && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>
                          Cancel
                        </button>
                      )}
                      <Link to={`/order/${order._id}`} className="btn btn-ghost btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
