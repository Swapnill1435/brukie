import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Star, ChevronLeft, ChevronRight, Package, Truck, Shield } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUrl';
import './ProductPage.css';

const CATEGORY_BADGE_MAP = {
  Marvel: 'badge-marvel', DC: 'badge-dc', Anime: 'badge-anime',
  Gaming: 'badge-gaming', '3D Art': 'badge-3d',
};

const IMG_FALLBACK = 'https://placehold.co/600x700/111122/9b5de5?text=BRUKIE';

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);
      } catch {
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/auth'); return; }
    setAdding(true);
    const result = await addToCart(product._id, quantity);
    if (result.success) {
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 2500);
    }
    setAdding(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/auth'); return; }
    setSubmittingReview(true);
    setReviewError('');
    try {
      const { data } = await api.post(`/products/${id}/reviews`, reviewForm);
      setProduct((prev) => ({ ...prev, reviews: data.data }));
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="product-page container">
      <div className="product-detail-grid" style={{ marginTop: '7rem' }}>
        <div className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 'var(--radius-lg)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 32, borderRadius: 8 }} />)}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const images = product.images?.length > 0
    ? product.images.map((img) => getImageUrl(img, product.category))
    : [IMG_FALLBACK];

  const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount = product.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const alreadyReviewed = product.reviews?.some(
    (r) => (r.user?._id || r.user) === user?._id
  );

  return (
    <div className="product-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={18} /> Back
        </button>

        <div className="product-detail-grid">
          {/* Images */}
          <div className="product-images">
            <div className="main-image-wrap">
              <img
                src={images[selectedImg]}
                alt={product.name}
                className="main-image"
                onError={(e) => { e.target.src = IMG_FALLBACK; }}
              />
              {images.length > 1 && (
                <>
                  <button className="img-nav prev" onClick={() => setSelectedImg((prev) => (prev - 1 + images.length) % images.length)}>
                    <ChevronLeft size={20} />
                  </button>
                  <button className="img-nav next" onClick={() => setSelectedImg((prev) => (prev + 1) % images.length)}>
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="thumb-strip">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`thumb ${selectedImg === i ? 'active' : ''}`}
                    onClick={() => setSelectedImg(i)}
                  >
                    <img src={img} alt={`View ${i + 1}`} onError={(e) => { e.target.src = IMG_FALLBACK; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-info">
            <div className="product-info-top">
              <span className={`badge ${CATEGORY_BADGE_MAP[product.category] || 'badge-gaming'}`}>
                {product.category}
              </span>
              <span className="badge" style={{ background: 'var(--bg-glass)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                {product.frameType}
              </span>
            </div>

            <h1 className="product-detail-name">{product.name}</h1>

            <div className="product-rating-row">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <span key={i} style={{ color: i < Math.round(product.rating) ? 'var(--accent-gold)' : 'var(--border-subtle)', fontSize: '1.1rem' }}>★</span>
                ))}
              </div>
              <span className="text-muted text-sm">{product.rating} ({product.numReviews} reviews)</span>
            </div>

            <div className="product-detail-price">
              <span className="price-current" style={{ fontSize: '2rem' }}>₹{effectivePrice.toLocaleString('en-IN')}</span>
              {discount > 0 && (
                <>
                  <span className="price-original" style={{ fontSize: '1.1rem' }}>₹{product.price.toLocaleString('en-IN')}</span>
                  <span className="price-discount">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="product-detail-desc">{product.description}</p>

            {/* Meta */}
            <div className="product-specs">
              {product.dimensions && (
                <div className="spec-row">
                  <span>Size</span>
                  <span>{product.dimensions}</span>
                </div>
              )}
              {product.material && (
                <div className="spec-row">
                  <span>Material</span>
                  <span>{product.material}</span>
                </div>
              )}
              <div className="spec-row">
                <span>Stock</span>
                <span style={{ color: product.stock > 5 ? '#22c55e' : 'var(--accent-red)' }}>
                  {product.stock > 5 ? `In Stock (${product.stock} left)` : product.stock === 0 ? 'Out of Stock' : `Only ${product.stock} left!`}
                </span>
              </div>
            </div>

            {/* Quantity + Add */}
            <div className="add-to-cart-section">
              <div className="qty-control" style={{ width: 'fit-content' }}>
                <button className="qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>
                  —
                </button>
                <span className="qty-display" style={{ width: 40, textAlign: 'center' }}>{quantity}</span>
                <button className="qty-btn" onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} disabled={quantity >= product.stock}>
                  +
                </button>
              </div>
              <button
                className={`btn btn-primary btn-lg add-btn ${addSuccess ? 'success' : ''}`}
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
              >
                {adding ? <span className="loader" style={{ width: 18, height: 18, borderWidth: 2 }} /> :
                 addSuccess ? '✓ Added to Cart!' :
                 product.stock === 0 ? 'Out of Stock' :
                 <><ShoppingBag size={20} /> Add to Cart</>}
              </button>
              <button
                className={`btn btn-ghost wishlist-toggle ${wishlisted ? 'wishlisted' : ''}`}
                onClick={() => setWishlisted(!wishlisted)}
              >
                <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Trust badges */}
            <div className="trust-badges">
              <div className="trust-badge"><Truck size={16} /> Free shipping on ₹999+</div>
              <div className="trust-badge"><Shield size={16} /> Secure checkout</div>
              <div className="trust-badge"><Package size={16} /> 7-day returns</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="product-tabs">
          <div className="tab-header">
            {['details', 'reviews'].map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'details' ? 'Product Details' : `Reviews (${product.numReviews})`}
              </button>
            ))}
          </div>

          <div className="tab-content">
            {activeTab === 'details' && (
              <div className="details-tab">
                <p>{product.description}</p>
                {product.tags?.length > 0 && (
                  <div className="tags-section">
                    <div className="filter-label">Tags</div>
                    <div className="filter-chips">
                      {product.tags.map((tag) => (
                        <span key={tag} className="filter-chip">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="reviews-tab">
                {/* Write Review */}
                {user && !alreadyReviewed && (
                  <form className="review-form glass-card" onSubmit={handleReviewSubmit}>
                    <h4>Write a Review</h4>
                    <div className="rating-picker">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button
                          type="button"
                          key={r}
                          className="star-pick"
                          onClick={() => setReviewForm((prev) => ({ ...prev, rating: r }))}
                          style={{ color: r <= reviewForm.rating ? 'var(--accent-gold)' : 'var(--border-subtle)', fontSize: '1.5rem' }}
                        >★</button>
                      ))}
                    </div>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Tell others what you think..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                      required
                    />
                    {reviewError && <p className="error-msg">{reviewError}</p>}
                    <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                      {submittingReview ? <span className="loader" style={{ width: 14, height: 14, borderWidth: 2 }} /> : 'Submit Review'}
                    </button>
                  </form>
                )}

                {/* Reviews List */}
                <div className="reviews-list">
                  {product.reviews?.length === 0 ? (
                    <p className="text-muted">No reviews yet. Be the first!</p>
                  ) : (
                    product.reviews.map((r) => (
                      <div key={r._id} className="review-card glass-card">
                        <div className="review-header">
                          <div className="avatar-circle" style={{ width: 36, height: 36, fontSize: '0.875rem' }}>
                            {r.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold" style={{ fontSize: '0.9rem' }}>{r.name}</div>
                            <div className="stars" style={{ fontSize: '0.85rem' }}>
                              {[...Array(5)].map((_, i) => (
                                <span key={i} style={{ color: i < r.rating ? 'var(--accent-gold)' : 'var(--border-subtle)' }}>★</span>
                              ))}
                            </div>
                          </div>
                          <span className="text-muted text-xs" style={{ marginLeft: 'auto' }}>
                            {new Date(r.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{r.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
