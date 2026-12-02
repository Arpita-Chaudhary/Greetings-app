import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, LogIn } from 'lucide-react';
import { loginUser } from '../api/api';
import { getAuth, saveAuth } from '../utils/auth';
import './AuthPages.css';

function LoginPage() {
  const navigate = useNavigate();
  const existingAuth = getAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (existingAuth) {
    return (
      <Navigate
        to={existingAuth.role === 'admin' ? '/admin' : '/dashboard'}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const userData = await loginUser({ email, password });
      saveAuth(userData);

      // Open different pages depending on user role
      if (userData.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail, demoPassword = '') => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <section className="auth-section">
      <div className="container auth-container">
        <div className="auth-card">
          <div className="auth-badge">
            <LogIn size={24} />
          </div>
          <span className="section-eyebrow">Welcome Back</span>
          <h1 className="auth-title">Log in to WarmWishes</h1>
          <p className="auth-subtitle">
            Sign in to open your personalized user dashboard or the admin studio.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="loginEmail">Email Address</label>
              <input
                id="loginEmail"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <p className="auth-switch-text">
            New to WarmWishes?{' '}
            <Link to="/signup" className="auth-switch-link">
              Create an account
            </Link>
          </p>

          <div className="auth-demo-box">
            <span className="auth-demo-title">
              <Lock size={14} /> Demo Accounts (Click to Auto-Fill)
            </span>
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => fillDemoCredentials('amayra@gmail.com', '')}
            >
              <span>
                <strong>User:</strong> <code>amayra@gmail.com</code> → User Dashboard
              </span>
              <span className="auth-demo-fill-tag">Fill Email</span>
            </button>
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => fillDemoCredentials('admin@warmwishes.app', 'admin123')}
            >
              <span>
                <strong>Admin:</strong> <code>admin@warmwishes.app</code> / <code>admin123</code> →
                Admin Dashboard
              </span>
              <span className="auth-demo-fill-tag">Fill</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
