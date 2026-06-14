import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, LogOut, Package, LayoutDashboard, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import brukieLogo from '../assets/brukie-logo.png';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, setCartOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location]);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { label: 'Shop', href: '/shop' },
    { label: 'Marvel', href: '/shop?category=Marvel' },
    { label: 'DC', href: '/shop?category=DC' },
    { label: 'Anime', href: '/shop?category=Anime' },
    { label: '3D Art', href: '/shop?category=3D Art' },
    { label: 'Gaming', href: '/shop?category=Gaming' },
  ];

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner container">
          {/* Logo — CSS oval replication of BRUKIE logo, transparent background */}
          <Link to="/" className="navbar-logo">
            <div className="brukie-logo-wrap">
              <span className="brukie-logo-text">BRUKiE</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="navbar-links">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`nav-link ${location.pathname + location.search === link.href ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="navbar-actions">
            {/* Search */}
            <button className="nav-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={20} />
            </button>

            {/* Wishlist */}
            {user && (
              <Link to="/wishlist" className="nav-icon-btn" aria-label="Wishlist">
                <Heart size={20} />
              </Link>
            )}

            {/* Cart */}
            <button className="nav-icon-btn cart-btn" onClick={() => setCartOpen(true)} aria-label="Cart">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            {/* Auth */}
            {user ? (
              <div className="profile-menu" ref={profileRef}>
                <button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
                  <div className="avatar-circle">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                </button>
                {profileOpen && (
                  <div className="profile-dropdown animate-fade-in">
                    <div className="profile-header">
                      <div className="avatar-circle avatar-lg">{user.name?.[0]?.toUpperCase()}</div>
                      <div>
                        <div className="font-bold">{user.name}</div>
                        <div className="text-sm text-muted">{user.email}</div>
                      </div>
                    </div>
                    <hr className="dropdown-divider" />
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item">
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    )}
                    <Link to="/orders" className="dropdown-item">
                      <Package size={16} /> My Orders
                    </Link>
                    <button className="dropdown-item text-danger" onClick={logout}>
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-sm">
                <User size={16} /> Sign In
              </Link>
            )}

            {/* Hamburger */}
            <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="mobile-menu animate-fade-in">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.href} className="mobile-link">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="search-overlay animate-fade-in" onClick={() => setSearchOpen(false)}>
          <div className="search-modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSearch} className="search-form">
              <Search size={22} className="search-icon" />
              <input
                ref={searchRef}
                autoFocus
                type="text"
                placeholder="Search Batman, Gojo, Spider-Man..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="nav-icon-btn">
                <X size={20} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
