import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Sparkles, Star } from 'lucide-react';
import { fetchCards, fetchCategories } from '../api/api';
import SearchBar from '../components/SearchBar';
import CategoryCard from '../components/CategoryCard';
import GreetingCardItem from '../components/GreetingCardItem';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './HomePage.css';

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchState, setSearchState] = useState({
    query: '',
    results: [],
    error: '',
  });

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchCategories(controller.signal),
      fetchCards({ signal: controller.signal }),
    ])
      .then(([categoriesData, cardsData]) => {
        setCategories(categoriesData);
        setCards(cardsData);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load greeting categories and cards.');
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadCount]);

  const trimmedSearch = searchQuery.trim();

  // Backend search using GET /api/cards?search=...
  useEffect(() => {
    if (!trimmedSearch) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchCards({ search: trimmedSearch, signal: controller.signal })
        .then((matches) => {
          setSearchState({
            query: trimmedSearch,
            results: matches,
            error: '',
          });
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            setSearchState({
              query: trimmedSearch,
              results: [],
              error: err.message || 'Search failed. Please try again.',
            });
          }
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedSearch]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadCount((prev) => prev + 1);
  };

  const searchLoading = Boolean(trimmedSearch) && searchState.query !== trimmedSearch;
  const searchResults =
    trimmedSearch && searchState.query === trimmedSearch ? searchState.results : [];
  const searchError =
    trimmedSearch && searchState.query === trimmedSearch ? searchState.error : '';

  const popularCategories = useMemo(() => {
    const popular = categories.filter((cat) => cat.isPopular);
    return popular.length > 0 ? popular : categories;
  }, [categories]);

  const featuredCards = useMemo(
    () => cards.filter((card) => card.isFeatured),
    [cards]
  );

  const trendingCards = useMemo(
    () => cards.filter((card) => card.isTrending),
    [cards]
  );

  const getCategoryCardCount = (categoryId) =>
    cards.filter((card) => card.category?._id === categoryId).length;

  const sampleCardLink =
    featuredCards[0]?._id
      ? `/greeting/${featuredCards[0]._id}`
      : cards[0]?._id
        ? `/greeting/${cards[0]._id}`
        : '/categories';

  return (
    <div className="home-page">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="hero-pill">
              <Sparkles size={14} /> Handcrafted Digital Greetings
            </span>
            <h1 className="hero-title">
              Turn simple words into <span>unforgettable</span> moments.
            </h1>
            <p className="hero-subtitle">
              Explore thoughtfully designed greeting cards for birthdays, weddings, festivals, and
              everyday gratitude. Personalize with your own message in seconds.
            </p>

            <div className="hero-actions">
              <Link to="/categories" className="btn btn-primary">
                Browse Categories <ArrowRight size={17} />
              </Link>
              <Link to={sampleCardLink} className="btn btn-secondary">
                Try Customizing a Card
              </Link>
            </div>

            <div className="hero-trust-row">
              <div>
                <strong>{categories.length || '6'}</strong>
                <span>Occasions</span>
              </div>
              <div>
                <strong>{cards.length || '6+'}</strong>
                <span>Curated Designs</span>
              </div>
              <div>
                <strong>Instant</strong>
                <span>Live Preview</span>
              </div>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-floating-card hero-card-back">
              <span>💐</span>
              <p>Botanical Wedding</p>
            </div>
            <div className="hero-floating-card hero-card-front">
              <div className="hero-card-tag">Birthday</div>
              <div className="hero-card-emoji">🎂</div>
              <h3>Dear Arpita,</h3>
              <p>
                Wishing you a year filled with sunny mornings, big laughs, and every dream coming
                true!
              </p>
              <span className="hero-card-sign">— With love, Mokshita</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search Bar Section */}
      <section className="search-section">
        <div className="container search-section-inner">
          <div className="search-heading">
            <h2>Find the perfect card for any occasion</h2>
            <p>Search by card title, mood, or starter message</p>
          </div>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery('')}
          />

          {trimmedSearch && (
            <div className="search-results-block">
              <div className="search-results-header">
                <h3>
                  Search results for &ldquo;{trimmedSearch}&rdquo; (
                  {searchLoading ? '...' : searchResults.length})
                </h3>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setSearchQuery('')}
                >
                  Clear search
                </button>
              </div>

              {searchLoading ? (
                <LoadingSpinner message="Searching greeting cards..." />
              ) : searchError ? (
                <ErrorMessage title="Search error" message={searchError} />
              ) : searchResults.length > 0 ? (
                <div className="grid-3">
                  {searchResults.map((card) => (
                    <GreetingCardItem key={card._id} card={card} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-emoji">🔍</div>
                  <h3>No matching cards found</h3>
                  <p>
                    Try searching for &ldquo;Birthday&rdquo;, &ldquo;Wedding&rdquo;,
                    &ldquo;Thank&rdquo;, or browse all categories.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {loading ? (
        <section className="section">
          <div className="container">
            <LoadingSpinner message="Loading categories and greeting cards..." />
          </div>
        </section>
      ) : error ? (
        <section className="section">
          <div className="container">
            <ErrorMessage
              title="Could not load greetings"
              message={error}
              onRetry={handleRetry}
            />
          </div>
        </section>
      ) : (
        <>
          {/* 3. Popular Greeting Categories */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">Browse by Occasion</span>
                  <h2 className="section-title">Popular Greeting Categories</h2>
                  <p className="section-subtitle">
                    Pick an occasion to discover warm, ready-to-personalize designs.
                  </p>
                </div>
                <Link to="/categories" className="btn btn-secondary">
                  View All Categories
                </Link>
              </div>

              {popularCategories.length > 0 ? (
                <div className="grid-3">
                  {popularCategories.map((category) => (
                    <CategoryCard
                      key={category._id}
                      category={category}
                      cardCount={getCategoryCardCount(category._id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-emoji">📂</div>
                  <h3>No categories available yet</h3>
                  <p>Add categories in MongoDB or run the backend seed script.</p>
                </div>
              )}
            </div>
          </section>

          {/* 4. Featured Greeting Cards */}
          <section className="section section-subtle">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">
                    <Star size={13} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    Editor&apos;s Picks
                  </span>
                  <h2 className="section-title">Featured Greeting Cards</h2>
                  <p className="section-subtitle">
                    Our most loved designs, crafted with soft palettes and heartfelt starter
                    messages.
                  </p>
                </div>
                <Link to="/categories" className="btn btn-ghost">
                  Explore all designs <ArrowRight size={16} />
                </Link>
              </div>

              {featuredCards.length > 0 ? (
                <div className="grid-3">
                  {featuredCards.map((card) => (
                    <GreetingCardItem key={card._id} card={card} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-emoji">✨</div>
                  <h3>No featured cards yet</h3>
                  <p>Mark cards as featured to highlight them here.</p>
                </div>
              )}
            </div>
          </section>

          {/* 5. Trending Greetings */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">
                    <Flame size={13} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    Most Shared This Week
                  </span>
                  <h2 className="section-title">Trending Greetings</h2>
                  <p className="section-subtitle">
                    Cards people are customizing and sending right now.
                  </p>
                </div>
              </div>

              {trendingCards.length > 0 ? (
                <div className="grid-3">
                  {trendingCards.map((card) => (
                    <GreetingCardItem key={card._id} card={card} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-emoji">🔥</div>
                  <h3>No trending greetings right now</h3>
                  <p>Check back soon or browse all categories above.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default HomePage;
