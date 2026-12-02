import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, LogOut, Mail, Sparkles, User } from 'lucide-react';
import { fetchCards, fetchCategories, fetchUserProfile } from '../api/api';
import { clearAuth, getAuth } from '../utils/auth';
import GreetingCardItem from '../components/GreetingCardItem';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './UserDashboardPage.css';

function UserDashboardPage() {
  const navigate = useNavigate();
  const auth = getAuth();
  const token = auth?.token || '';

  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [featuredCards, setFeaturedCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchUserProfile(token, controller.signal),
      fetchCategories(controller.signal),
      fetchCards({ featured: true, signal: controller.signal }),
    ])
      .then(([profileData, categoriesData, cardsData]) => {
        setProfile(profileData);
        setCategories(categoriesData);
        setFeaturedCards(cardsData.slice(0, 3));
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 401 || err.status === 403) {
          clearAuth();
          navigate('/login', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load your dashboard.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [token, reloadCount, navigate]);

  const handleLogout = () => {
    clearAuth();
    navigate('/login', { replace: true });
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadCount((prev) => prev + 1);
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <LoadingSpinner message="Preparing your personal greeting studio..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <ErrorMessage
            title="Could not load user dashboard"
            message={error}
            onRetry={handleRetry}
          />
        </div>
      </section>
    );
  }

  return (
    <div className="user-dashboard-page">
      <section className="user-dash-hero">
        <div className="container user-dash-hero-inner">
          <div>
            <span className="hero-pill">
              <Sparkles size={14} /> Personal Greeting Space
            </span>
            <h1 className="user-dash-title">
              Welcome, <span>{profile?.name || auth?.name}</span>!
            </h1>
            <p className="user-dash-subtitle">
              Choose an occasion below or pick a featured card to personalize, download, and share
              with someone special.
            </p>
          </div>

          <div className="user-dash-actions">
            <Link to="/categories" className="btn btn-primary">
              Create a Greeting <ArrowRight size={16} />
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              <LogOut size={16} /> Log Out
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container user-dash-grid">
          {/* Profile Summary Card */}
          <div className="user-profile-card">
            <div className="user-profile-header">
              <div className="user-profile-avatar">
                {(profile?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2>{profile?.name}</h2>
                <span className="user-role-tag">Member Account</span>
              </div>
            </div>

            <div className="user-profile-details">
              <div className="user-detail-row">
                <User size={16} />
                <span>{profile?.name}</span>
              </div>
              <div className="user-detail-row">
                <Mail size={16} />
                <span>{profile?.email}</span>
              </div>
              <div className="user-detail-row">
                <Calendar size={16} />
                <span>
                  Joined{' '}
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString()
                    : 'Recently'}
                </span>
              </div>
            </div>
          </div>

          {/* Occasion Shortcuts */}
          <div className="user-occasions-card">
            <h2>Quick Occasion Shortcuts</h2>
            <p>Jump straight into your favorite greeting card categories.</p>

            <div className="user-occasion-pills">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/categories/${cat.slug}`}
                  className="user-occasion-pill"
                  style={{ backgroundColor: cat.tintColor, color: cat.accentColor }}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Cards */}
      {featuredCards.length > 0 && (
        <section className="section section-subtle">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Picked For You</span>
                <h2 className="section-title">Start Customizing a Card</h2>
              </div>
              <Link to="/categories" className="btn btn-secondary">
                Browse All Cards
              </Link>
            </div>

            <div className="grid-3">
              {featuredCards.map((card) => (
                <GreetingCardItem key={card._id} card={card} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default UserDashboardPage;
