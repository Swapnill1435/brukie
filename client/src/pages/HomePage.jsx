import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Star, Truck, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const CATEGORIES = [
  {
    name: 'Marvel',
    color: '#ed1d24',
    desc: 'Avengers Assemble',
  },
  {
    name: 'DC',
    color: '#4f8ef7',
    desc: "World's Finest",
  },
  {
    name: 'Anime',
    color: '#9b5de5',
    desc: 'Beyond Limits',
  },
  {
    name: '3D Art',
    color: '#ffd60a',
    desc: 'Wall Sculptures',
  },
  {
    name: 'Gaming',
    color: '#00f5ff',
    desc: 'Game On',
  },
  {
    name: 'Sci-Fi',
    color: '#f72585',
    desc: 'Future Worlds',
  },
];

const STATS = [
  { value: '10K+', label: 'Happy Collectors' },
  { value: '500+', label: 'Unique Artworks' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '48h', label: 'Fast Shipping' },
];

const FEATURES = [
  { icon: <Shield size={24}/>, title: 'Premium Quality', desc: 'Hand-picked materials, UV-resistant inks, durable frames.' },
  { icon: <Truck size={24}/>, title: 'Free Shipping', desc: 'On orders above ₹999. Pan India delivery in 3-5 days.' },
  { icon: <Star size={24}/>, title: 'Gen-Z Approved', desc: 'Curated for the culture. Not your average wall art.' },
  { icon: <RefreshCw size={24}/>, title: '7-Day Returns', desc: 'Not happy? Easy no-questions-asked return policy.' },
];

const MARQUEE_ITEMS = ['Batman', 'Spider-Man', 'Gojo Satoru', 'Iron Man', 'Itachi', 'Thor', 'Joker', 'Luffy', 'Naruto', 'Deadpool', 'Levi Ackerman', 'Sukuna'];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featuredRes, newRes] = await Promise.all([
          api.get('/products?isFeatured=true&limit=4'),
          api.get('/products?isNewArrival=true&limit=4'),
        ]);
        setFeatured(featuredRes.data.data);
        setNewArrivals(newRes.data.data);
      } catch (err) {
        console.error('Failed to fetch products', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Particle canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = -Math.random() * 0.5 - 0.2;
        this.opacity = Math.random() * 0.6 + 0.1;
        const colors = ['#4f8ef7', '#9b5de5', '#f72585', '#00f5ff', '#ffd60a'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity -= 0.001;
        if (this.y < -10 || this.opacity <= 0) this.reset();
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="home-page">
      {/* ── HERO SECTION ── */}
      <section className="hero-section">
        <canvas ref={canvasRef} className="particle-canvas" />


        <div className="container hero-content">
          <div className="hero-badge animate-fade-up">
            <Zap size={14} />
            <span>Premium Gen-Z Wall Art — Powered by Culture</span>
          </div>

          <h1 className="hero-title animate-fade-up" style={{ animationDelay: '100ms' }}>
            Your Walls <br />
            <span className="gradient-text">Deserve Better.</span>
          </h1>

          <p className="hero-subtitle animate-fade-up" style={{ animationDelay: '200ms' }}>
            Cinematic wall art for Marvel, DC, Anime, and Gaming fans.
            3D sculptures, premium posters, and custom pieces that hit different.
          </p>

          <div className="hero-ctas animate-fade-up" style={{ animationDelay: '300ms' }}>
            <Link to="/shop" className="btn btn-primary btn-lg">
              Shop Now <ArrowRight size={20} />
            </Link>
            <Link to="/shop?category=3D Art" className="btn btn-outline btn-lg">
              3D Wall Art
            </Link>
          </div>

          {/* Stats */}
          <div className="hero-stats animate-fade-up" style={{ animationDelay: '400ms' }}>
            {STATS.map((s) => (
              <div key={s.label} className="stat-item">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator">
          <div className="scroll-dot" />
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="marquee-wrapper">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="marquee-item">
              {item} <span className="marquee-dot">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── CATEGORIES ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by <span className="gradient-text">Universe</span></h2>
            <p>Find art from every corner of pop culture</p>
          </div>
          <div className="categories-grid stagger-children">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="category-card"
                style={{ '--cat-color': cat.color }}
              >
                <div className="category-info">
                  <div className="category-name">{cat.name}</div>
                  <div className="category-desc">{cat.desc}</div>
                </div>
                <div className="category-arrow"><ArrowRight size={16} /></div>
                <div className="category-glow" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag"><Zap size={14} /> Featured Drops</div>
            <h2>Fan <span className="gradient-text">Favorites</span></h2>
            <p>Our most-loved pieces — rated by the community</p>
          </div>
          {loading ? (
            <div className="product-grid">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 420 }} />
              ))}
            </div>
          ) : (
            <div className="product-grid stagger-children">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
          <div className="text-center" style={{ marginTop: '2.5rem' }}>
            <Link to="/shop?isFeatured=true" className="btn btn-outline btn-lg">
              View All Featured <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3D ART BANNER ── */}
      <section className="threed-banner">
        <div className="container threed-banner-inner">
          <div className="threed-text">
            <span className="threed-tag">⭐ Exclusive Collection</span>
            <h2>3D Layered<br /><span className="gradient-text">Wall Sculptures</span></h2>
            <p>
              Not just a poster. Our signature 3D layered art pieces create stunning depth
              and dramatic shadow play. Precision-cut, hand-assembled. Like the Batman one
              you've seen — but yours.
            </p>
            <Link to="/shop?category=3D Art" className="btn btn-primary btn-lg">
              Explore 3D Art <ArrowRight size={20} />
            </Link>
          </div>
          <div className="threed-visual">
            <div className="threed-card-stack">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="threed-layer"
                  style={{
                    transform: `translateZ(${i * 12}px) translateY(${i * -4}px)`,
                    background: `rgba(79, 142, 247, ${0.05 + i * 0.04})`,
                    borderColor: `rgba(79, 142, 247, ${0.1 + i * 0.1})`,
                  }}
                />
              ))}
              <div className="threed-bat-icon">🦇</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── NEW ARRIVALS ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag"><Zap size={14} /> Just Dropped</div>
            <h2>New <span className="gradient-text">Arrivals</span></h2>
            <p>Fresh from the studio — get them before they sell out</p>
          </div>
          {loading ? (
            <div className="product-grid">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 420 }} />)}
            </div>
          ) : (
            <div className="product-grid stagger-children">
              {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
          <div className="text-center" style={{ marginTop: '2.5rem' }}>
            <Link to="/shop" className="btn btn-outline btn-lg">
              See All New Drops <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="section features-section">
        <div className="container">
          <div className="features-grid stagger-children">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card glass-card">
                <div className="feature-icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-section">
        <div className="container text-center">
          <div className="cta-content">
            <h2>Ready to Level Up <span className="gradient-text">Your Space?</span></h2>
            <p>Join 10,000+ Gen-Z collectors who already transformed their rooms.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              <Link to="/shop" className="btn btn-primary btn-lg">
                Start Shopping <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="home-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="logo-text" style={{ fontSize: '1.8rem', marginBottom: '0.5rem', fontFamily: "'Permanent Marker', cursive" }}>
              BRUKIE
            </div>
            <p>Premium wall art for the culture.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h5>Shop</h5>
              <Link to="/shop?category=Marvel">Marvel</Link>
              <Link to="/shop?category=DC">DC</Link>
              <Link to="/shop?category=Anime">Anime</Link>
              <Link to="/shop?category=3D Art">3D Art</Link>
            </div>
            <div className="footer-col">
              <h5>Account</h5>
              <Link to="/auth">Sign In</Link>
              <Link to="/orders">My Orders</Link>
              <Link to="/wishlist">Wishlist</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2024 BRUKIE. Made with 🔥 for Gen-Z.</span>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
