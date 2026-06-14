import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Package, MapPin, CreditCard, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { getImageUrl } from '../utils/imageUrl';
import './CheckoutPage.css';

const STEPS = ['Address', 'Review', 'Confirm'];

const CheckoutPage = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleAddressChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      // Check if script is already loaded
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      if (paymentMethod === 'COD') {
        const { data } = await api.post('/orders', {
          shippingAddress: address,
          paymentMethod: 'COD',
        });
        setOrderId(data.data._id);
        clearCart();
        setStep(2);
      } else {
        // Load Razorpay Script
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          setError('Failed to load payment gateway SDK. Please check your internet connection.');
          setPlacing(false);
          return;
        }

        // Create Razorpay order
        const { data: orderRes } = await api.post('/orders/razorpay');
        const orderData = orderRes.data;

        // Open checkout options
        const options = {
          key: orderData.isMock ? 'rzp_test_mockkeyid123' : (import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_mockkeyid123'),
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Brukie',
          description: 'MERN Wall Art Store',
          order_id: orderData.id,
          handler: async (response) => {
            try {
              setPlacing(true);
              const verifyRes = await api.post('/orders/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                shippingAddress: address,
                isMock: orderData.isMock,
              });
              
              setOrderId(verifyRes.data.data._id);
              clearCart();
              setStep(2);
            } catch (err) {
              setError(err.response?.data?.message || 'Payment verification failed. Please contact support.');
            } finally {
              setPlacing(false);
            }
          },
          prefill: {
            name: address.fullName,
            contact: address.phone,
            email: user?.email || '',
          },
          theme: {
            color: '#9b5de5',
          },
          modal: {
            ondismiss: () => {
              setPlacing(false);
            }
          }
        };

        if (orderData.isMock) {
          // Mock order bypass for seamless local testing
          if (confirm('Simulate successful payment for local testing?')) {
            options.handler({
              razorpay_order_id: orderData.id,
              razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
              razorpay_signature: 'mock_signature',
            });
          } else {
            setPlacing(false);
          }
        } else {
          const rzp = new window.Razorpay(options);
          rzp.open();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setPlacing(false);
    }
  };


  const shippingPrice = cart.totalPrice >= 999 ? 0 : 79;
  const total = cart.totalPrice + shippingPrice;

  const IMG_FALLBACK = 'https://placehold.co/60x75/111122/9b5de5?text=Art';

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        {/* Progress */}
        <div className="checkout-progress">
          {STEPS.map((s, i) => (
            <div key={s} className={`progress-step ${i <= step ? 'done' : ''} ${i === step ? 'current' : ''}`}>
              <div className="step-circle">{i < step ? '✓' : i + 1}</div>
              <span className="step-label">{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        {/* Step 0: Address */}
        {step === 0 && (
          <div className="checkout-grid animate-fade-up">
            <div className="checkout-main">
              <div className="checkout-card">
                <div className="checkout-card-header">
                  <MapPin size={20} /> Delivery Address
                </div>
                <div className="address-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" name="fullName" placeholder="Full name" value={address.fullName} onChange={handleAddressChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone *</label>
                      <input className="form-input" name="phone" placeholder="10-digit mobile" value={address.phone} onChange={handleAddressChange} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input className="form-input" name="street" placeholder="House no., street, area" value={address.street} onChange={handleAddressChange} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input className="form-input" name="city" placeholder="City" value={address.city} onChange={handleAddressChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input className="form-input" name="state" placeholder="State" value={address.state} onChange={handleAddressChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pincode *</label>
                      <input className="form-input" name="pincode" placeholder="6-digit pincode" value={address.pincode} onChange={handleAddressChange} required />
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const { fullName, phone, street, city, state, pincode } = address;
                    if (!fullName || !phone || !street || !city || !state || !pincode) {
                      setError('Please fill all required fields'); return;
                    }
                    setError(''); setStep(1);
                  }}
                >
                  Continue <ChevronRight size={18} />
                </button>
                {error && <p className="error-msg">{error}</p>}
              </div>
            </div>
            <OrderSummaryCard cart={cart} shippingPrice={shippingPrice} total={total} />
          </div>
        )}

        {/* Step 1: Review */}
        {step === 1 && (
          <div className="checkout-grid animate-fade-up">
            <div className="checkout-main">
              <div className="checkout-card">
                <div className="checkout-card-header">
                  <Package size={20} /> Order Items
                </div>
                <div className="review-items">
                  {cart.items?.map((item) => (
                    <div key={item._id} className="review-item">
                      <img
                        src={getImageUrl(item.product?.images?.[0], item.product?.category)}
                        alt={item.product?.name}
                        className="review-item-img"
                        onError={(e) => { e.target.src = IMG_FALLBACK; }}
                      />
                      <div className="review-item-info">
                        <div className="font-bold" style={{ fontSize: '0.9rem' }}>{item.product?.name}</div>
                        <div className="text-muted text-sm">Qty: {item.quantity}</div>
                      </div>
                      <div className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="checkout-card">
                <div className="checkout-card-header">
                  <MapPin size={20} /> Shipping To
                </div>
                <div className="address-review">
                  <p className="font-bold">{address.fullName}</p>
                  <p className="text-muted text-sm">{address.street}</p>
                  <p className="text-muted text-sm">{address.city}, {address.state} — {address.pincode}</p>
                  <p className="text-muted text-sm">📞 {address.phone}</p>
                </div>
              </div>

              <div className="checkout-card">
                <div className="checkout-card-header">
                  <CreditCard size={20} /> Payment Method
                </div>
                <div className="payment-methods" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div 
                    className={`payment-option ${paymentMethod === 'COD' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('COD')}
                  >
                    <div className="payment-radio" />
                    <div>
                      <div className="font-bold">Cash on Delivery (COD)</div>
                      <div className="text-muted text-sm">Pay when your order arrives</div>
                    </div>
                  </div>
                  <div 
                    className={`payment-option ${paymentMethod === 'Online' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('Online')}
                  >
                    <div className="payment-radio" />
                    <div>
                      <div className="font-bold">Online Payment (Razorpay)</div>
                      <div className="text-muted text-sm">Pay securely via UPI, Card, or NetBanking</div>
                    </div>
                  </div>
                </div>
              </div>


              {error && <p className="error-msg">{error}</p>}

              <div className="checkout-actions">
                <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
                <button className="btn btn-primary btn-lg" onClick={handlePlaceOrder} disabled={placing}>
                  {placing ? <span className="loader" style={{ width: 18, height: 18, borderWidth: 2 }} /> : 'Place Order 🎉'}
                </button>
              </div>
            </div>
            <OrderSummaryCard cart={cart} shippingPrice={shippingPrice} total={total} />
          </div>
        )}

        {/* Step 2: Success */}
        {step === 2 && (
          <div className="order-success animate-fade-up">
            <div className="success-icon">
              <CheckCircle size={64} color="#22c55e" />
            </div>
            <h2>Order Placed! 🎉</h2>
            <p className="text-muted">Your BRUKIE order is confirmed. We'll get it shipped ASAP.</p>
            <div className="order-id-box">
              Order ID: <strong>{orderId}</strong>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => navigate('/orders')}>
                Track Order
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/shop')}>
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const OrderSummaryCard = ({ cart, shippingPrice, total }) => (
  <div className="order-summary-card">
    <h3>Order Summary</h3>
    <div className="summary-rows">
      <div className="summary-row">
        <span>Subtotal ({cart.items?.length} items)</span>
        <span>₹{cart.totalPrice?.toLocaleString('en-IN')}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span style={{ color: shippingPrice === 0 ? '#22c55e' : 'inherit' }}>
          {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}
        </span>
      </div>
      <div className="summary-divider" />
      <div className="summary-row summary-total">
        <span>Total</span>
        <span>₹{total?.toLocaleString('en-IN')}</span>
      </div>
    </div>
  </div>
);

export default CheckoutPage;
