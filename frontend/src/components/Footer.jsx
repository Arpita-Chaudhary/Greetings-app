import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { fetchCategories } from '../api/api';
import './Footer.css';

function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories(controller.signal)
      .then((data) => setCategories(data))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setCategories([]);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand">
            <span className="footer-logo-badge">
              <Sparkles size={16} />
            </span>
            <span>WarmWishes</span>
          </Link>
          <p className="footer-tagline">
            Thoughtfully crafted greeting cards you can personalize in seconds and share with the
            people who matter most.
          </p>
        </div>

        <div>
          <h4 className="footer-heading">Explore</h4>
          <ul className="footer-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/categories">All Categories</Link>
            </li>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/signup">Sign Up</Link>
            </li>
            <li>
              <Link to="/admin">Admin Dashboard</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Occasions</h4>
          <ul className="footer-list">
            {categories.length > 0 ? (
              categories.map((category) => (
                <li key={category._id}>
                  <Link to={`/categories/${category.slug}`}>{category.name}</Link>
                </li>
              ))
            ) : (
              <li>
                <Link to="/categories">Browse All Occasions</Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
