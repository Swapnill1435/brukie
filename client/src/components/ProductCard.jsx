import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, Heart, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { getImageUrl } from '../utils/imageUrl';
import './ProductCard.css';

const CATEGORY_BADGE_MAP = {
  Marvel: 'badge-marvel',
  DC: 'badge-dc',
  Anime: 'badge-anime',
  Gaming: 'badge-gaming',
  '3D Art': 'badge-3d',
  Custom: 'badge-gaming',
  'Sci-Fi': 'badge-3d',
};

const IMG_PLACEHOLDERS = {
  Marvel: 'https://placehold.co/400x500/1a0a0a/ff4d4d?text=Marvel+Art&font=oswald',
  DC: 'https://placehold.co/400x500/0a0a1a/4f8ef7?text=DC+Art&font=oswald',
  Anime: 'https://placehold.co/400x500/120a1a/c084fc?text=Anime+Art&font=oswald',
  Gaming: 'https://placehold.co/400x500/0a1a1a/00f5ff?text=Gaming+Art&font=oswald',
  '3D Art': 'https://placehold.co/400x500/1a1a0a/ffd60a?text=3D+Wall+Art&font=oswald',
  Custom: 'https://placehold.co/400x500/0a1a0a/22c55e?text=Custom+Art&font=oswald',
  default: 'https://placehold.co/400x500/111122/9b5de5?text=Wall+Art&font=oswald',
};

const ProductCard = ({ product }) => {
  const { addToCart, loading: cartLoading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wishlisted, setWishlisted] = useState(false);
  const [addingCart, setAddingCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const imgSrc = getImageUrl(product.images?.[0], product.category);

  const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount = product.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { navigate('/auth'); return; }
    setAddingCart(true);
    const result = await addToCart(product._id, 1);
    if (result.success) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
    setAddingCart(false);
  };

  return (
    <Link to={`/product/${product._id}`} className="product-card" aria-label={`View ${product.name}`}>
      {/* Image Container */}
      <div className="product-image-wrap">
        <img
          src={imgSrc}
          alt={product.name}
          className="product-image"
          loading="lazy"
          onError={(e) => {
            e.target.src = IMG_PLACEHOLDERS[product.category] || IMG_PLACEHOLDERS.default;
          }}
        />

        {/* Overlay Badges */}
        <div className="product-badges">
          {product.isNewArrival && (
            <span className="product-badge badge-new"><Zap size={10} /> New</span>
          )}
          {discount > 0 && (
            <span className="product-badge badge-discount">-{discount}%</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          className={`wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
          onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
          aria-label="Add to wishlist"
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add Overlay */}
        <div className="product-overlay">
          <button
            className={`quick-add-btn ${showSuccess ? 'success' : ''}`}
            onClick={handleAddToCart}
            disabled={addingCart || product.stock === 0}
          >
            {addingCart ? (
              <span className="loader" style={{ width: 16, height: 16, borderWidth: 2 }} />
            ) : showSuccess ? (
              '✓ Added!'
            ) : product.stock === 0 ? (
              'Out of Stock'
            ) : (
              <><ShoppingBag size={16} /> Quick Add</>
            )}
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="product-body">
        <span className={`badge ${CATEGORY_BADGE_MAP[product.category] || 'badge-gaming'}`}>
          {product.category}
        </span>

        <h3 className="product-name">{product.name}</h3>

        <div className="product-meta">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <span key={i} style={{ color: i < Math.round(product.rating) ? 'var(--accent-gold)' : 'var(--border-subtle)' }}>
                ★
              </span>
            ))}
            <span className="text-muted text-xs">({product.numReviews})</span>
          </div>
        </div>

        <div className="product-footer">
          <div className="price-display">
            <span className="price-current">₹{effectivePrice.toLocaleString('en-IN')}</span>
            {discount > 0 && (
              <span className="price-original">₹{product.price.toLocaleString('en-IN')}</span>
            )}
          </div>
          <div className="product-frame-tag">{product.frameType}</div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
