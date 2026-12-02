import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCards, fetchCardsByCategory, fetchCategories } from '../api/api';
import SearchBar from '../components/SearchBar';
import GreetingCardItem from '../components/GreetingCardItem';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './CategoriesPage.css';

function CategoriesPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [cardsState, setCardsState] = useState({
    slug: null,
    cards: [],
    error: '',
  });
  const [reloadCount, setReloadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const activeSlug = slug || 'all';

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories(controller.signal)
      .then((data) => {
        setCategories(data);
        setCategoriesLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setCategoriesLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadCount]);

  useEffect(() => {
    const controller = new AbortController();

    const request =
      activeSlug === 'all'
        ? fetchCards({ signal: controller.signal }).then((cards) => ({ cards }))
        : fetchCardsByCategory(activeSlug, controller.signal);

    request
      .then((result) => {
        setCardsState({
          slug: activeSlug,
          cards: result.cards || [],
          error: '',
        });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setCardsState({
            slug: activeSlug,
            cards: [],
            error: err.message || 'Failed to load greeting cards.',
          });
        }
      });

    return () => controller.abort();
  }, [activeSlug, reloadCount]);

  const cardsLoading = cardsState.slug !== activeSlug;
  const error = cardsState.slug === activeSlug ? cardsState.error : '';

  const activeCategory = useMemo(
    () => categories.find((cat) => cat.slug === activeSlug) || null,
    [categories, activeSlug]
  );

  const filteredCards = useMemo(() => {
    const currentCards = cardsState.slug === activeSlug ? cardsState.cards : [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) return currentCards;

    return currentCards.filter(
      (card) =>
        card.title.toLowerCase().includes(query) ||
        (card.subtitle || '').toLowerCase().includes(query) ||
        card.defaultMessage.toLowerCase().includes(query) ||
        (card.category?.name || '').toLowerCase().includes(query)
    );
  }, [cardsState, activeSlug, searchQuery]);

  const handleSelectCategory = (nextSlug) => {
    if (nextSlug === 'all') {
      navigate('/categories');
    } else {
      navigate(`/categories/${nextSlug}`);
    }
  };

  const handleRetry = () => {
    setCardsState({ slug: null, cards: [], error: '' });
    setReloadCount((prev) => prev + 1);
  };

  return (
    <div className="categories-page">
      {/* Header */}
      <section className="categories-hero">
        <div className="container categories-hero-inner">
          <span className="section-eyebrow">Greeting Gallery</span>
          <h1 className="categories-title">
            {activeCategory
              ? `${activeCategory.emoji} ${activeCategory.name} Greetings`
              : 'All Greeting Categories'}
          </h1>
          <p className="categories-subtitle">
            {activeCategory
              ? activeCategory.description
              : 'Choose a category below to filter cards by occasion, or search across every design.'}
          </p>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Filter cards in this collection..."
          />
        </div>
      </section>

      {/* Category Selector & Cards Grid */}
      <section className="section">
        <div className="container">
          {!categoriesLoading && (
            <div className="category-pills-row" role="tablist" aria-label="Greeting categories">
              <button
                type="button"
                role="tab"
                aria-selected={activeSlug === 'all'}
                className={`category-pill-btn ${activeSlug === 'all' ? 'active' : ''}`}
                onClick={() => handleSelectCategory('all')}
              >
                ✨ All Occasions
              </button>

              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  role="tab"
                  aria-selected={activeSlug === category.slug}
                  className={`category-pill-btn ${activeSlug === category.slug ? 'active' : ''}`}
                  onClick={() => handleSelectCategory(category.slug)}
                >
                  <span>{category.emoji}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          )}

          <div className="categories-results-bar">
            <p>
              {cardsLoading ? (
                'Loading greeting cards...'
              ) : (
                <>
                  Showing <strong>{filteredCards.length}</strong>{' '}
                  {filteredCards.length === 1 ? 'greeting card' : 'greeting cards'}
                  {activeCategory ? ` in ${activeCategory.name}` : ''}
                </>
              )}
            </p>
            {(activeSlug !== 'all' || searchQuery) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSearchQuery('');
                  handleSelectCategory('all');
                }}
              >
                Reset filters
              </button>
            )}
          </div>

          {cardsLoading ? (
            <LoadingSpinner message="Fetching greeting cards..." />
          ) : error ? (
            <ErrorMessage
              title="Could not load greeting cards"
              message={error}
              onRetry={handleRetry}
            />
          ) : filteredCards.length > 0 ? (
            <div className="grid-3">
              {filteredCards.map((card) => (
                <GreetingCardItem key={card._id} card={card} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-emoji">💌</div>
              <h3>No greeting cards match your filter</h3>
              <p>Try clearing your search or choosing a different category above.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CategoriesPage;
