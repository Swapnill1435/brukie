import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

const AuthPage = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) { setError('Name is required'); return; }
      if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
      result = await register(form.name, form.email, form.password);
    }

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-page">
      {/* Background */}
      <div className="auth-bg">
        <div className="glow-orb" style={{ width: 600, height: 600, background: 'rgba(79,142,247,0.08)', top: '10%', left: '10%' }} />
        <div className="glow-orb" style={{ width: 400, height: 400, background: 'rgba(155,93,229,0.08)', bottom: '10%', right: '10%' }} />
      </div>

      <div className="auth-container">
        <div className="auth-card glass-card animate-fade-up">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-logo">
              Bru<span className="gradient-text">kie</span>
            </div>
            <h1 className="auth-title">
              {mode === 'login' ? 'Welcome back' : 'Join the culture'}
            </h1>
            <p className="auth-subtitle text-muted">
              {mode === 'login'
                ? 'Sign in to your BRUKIE account'
                : 'Create your account and start collecting'}
            </p>
          </div>

          {/* Tab Toggle */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    name="name"
                    className="form-input"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPwd ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder={mode === 'register' ? 'Min. 6 characters' : 'Your password'}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPwd(!showPwd)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? (
                <span className="loader" style={{ width: 18, height: 18, borderWidth: 2 }} />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Demo Hint */}
          <div className="auth-demo-hint">
            <p className="text-xs text-muted" style={{ textAlign: 'center' }}>
              Demo: <strong>user@brukie.com</strong> / <strong>user123456</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
