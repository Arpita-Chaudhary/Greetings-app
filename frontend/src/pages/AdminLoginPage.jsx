import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { loginUser } from '../api/api';
import { getAdminAuth, saveAdminAuth } from '../utils/adminAuth';
import './AdminLoginPage.css';

function AdminLoginPage() {
  const navigate = useNavigate();
  const existingAdmin = getAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (existingAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const userData = await loginUser({ email, password });

      if (userData.role !== 'admin') {
        setError('Access denied. Only administrator accounts can open the Admin Dashboard.');
        setSubmitting(false);
        return;
      }

      saveAdminAuth(userData);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="admin-login-section">
      <div className="container admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-badge">
            <ShieldCheck size={24} />
          </div>
          <span className="section-eyebrow">Admin Portal</span>
          <h1 className="admin-login-title">Sign in to WarmWishes</h1>
          <p className="admin-login-subtitle">
            Manage greeting categories, card designs, and registered users.
          </p>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="adminEmail">Admin Email</label>
              <input
                id="adminEmail"
                type="email"
                className="form-input"
                placeholder="admin@warmwishes.app"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="adminPassword">Password</label>
              <input
                id="adminPassword"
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
              className="btn btn-primary admin-login-submit"
              disabled={submitting}
            >
              <LogIn size={17} />
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="admin-login-hint">
            <Lock size={14} />
            <span>
              Seeded demo admin: <code>admin@warmwishes.app</code> / <code>admin123</code>
            </span>
          </div>

          <Link to="/" className="admin-back-home">
            ← Return to Greeting Storefront
          </Link>
        </div>
      </div>
    </section>
  );
}

export default AdminLoginPage;
