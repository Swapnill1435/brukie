import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUrl';
import './CartDrawer.css';

const IMG_FALLBACK = 'https://placehold.co/80x100/111122/9b5de5?text=Art';

const CartDrawer = () => {
  const { cart, cartOpen, setCartOpen, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)} />
      )}

      {/* Drawer */}
      <aside className={`cart-drawer ${cartOpen ? 'open' : ''}`} aria-label="Shopping cart">
        {/* Header */}
        <div className="drawer-header">
          <div className="flex items-center gap-sm">
            <ShoppingBag size={20} />
            <h3>Your Cart</h3>
            {cart.items?.length > 0 && (
              <span className="cart-count-pill">{cart.items.length}</span>
            )}
          </div>
          <button className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="drawer-items">
          {!cart.items?.length ? (
            <div className="drawer-empty">
              <div className="empty-icon">🛍️</div>
              <p>Your cart is empty</p>
              <button className="btn btn-primary btn-sm" onClick={() => { setCartOpen(false); navigate('/shop'); }}>
                Explore Art
              </button>
            </div>
          ) : (
            <div className="stagger-children">
              {cart.items.map((item) => {
                const imgSrc = getImageUrl(item.product?.images?.[0], item.product?.category);

                return (
                  <div key={item._id} className="cart-item">
                    <Link to={`/product/${item.product?._id}`} onClick={() => setCartOpen(false)}>
                      <img src={imgSrc} alt={item.product?.name} className="cart-item-img"
                        onError={(e) => { e.target.src = IMG_FALLBACK; }} />
                    </Link>
                    <div className="cart-item-info">
                      <Link to={`/product/${item.product?._id}`} className="cart-item-name" onClick={() => setCartOpen(false)}>
                        {item.product?.name || 'Product'}
                      </Link>
                      <div className="cart-item-price">₹{(item.price).toLocaleString('en-IN')}</div>
                      <div className="cart-item-controls">
                        <div className="qty-control">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="qty-btn"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="qty-display">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= (item.product?.stock || 99)}
                            className="qty-btn"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item._id)}
                          className="remove-btn"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-total">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.items?.length > 0 && (
          <div className="drawer-footer">
            <div className="shipping-note">
              {cart.totalPrice >= 999 ? (
                <span className="free-shipping">🎉 Free shipping applied!</span>
              ) : (
                <span>Add ₹{(999 - cart.totalPrice).toLocaleString('en-IN')} more for free shipping</span>
              )}
            </div>
            <div className="subtotal-row">
              <span>Subtotal</span>
              <span className="subtotal-price">₹{cart.totalPrice?.toLocaleString('en-IN')}</span>
            </div>
            <button className="btn btn-primary w-full" onClick={handleCheckout}>
              Checkout <ArrowRight size={18} />
            </button>
            <button className="btn btn-ghost w-full btn-sm" onClick={() => { setCartOpen(false); navigate('/shop'); }}>
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
