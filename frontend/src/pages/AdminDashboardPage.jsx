import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  createCard,
  createCategory,
  deleteCard,
  deleteCategory,
  fetchAllUsers,
  fetchCards,
  fetchCategories,
  updateCard,
  updateCategory,
} from '../api/api';
import { BACKGROUND_OPTIONS } from '../constants/cardCustomizationOptions';
import { clearAdminAuth, getAdminAuth } from '../utils/adminAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import './AdminDashboardPage.css';

const EMPTY_CATEGORY_FORM = {
  name: '',
  description: '',
  emoji: '💌',
  tintColor: '#FDF0EC',
  accentColor: '#E07A5F',
  isPopular: true,
};

const EMPTY_CARD_FORM = {
  title: '',
  category: '',
  description: '',
  defaultMessage: '',
  imageUrl: '',
  themeBgId: 'warm-peach',
  emoji: '💌',
  ornament: '✨',
  isFeatured: false,
  isTrending: false,
};

function AdminDashboardPage() {
  const navigate = useNavigate();
  const adminAuth = getAdminAuth();
  const token = adminAuth?.token || '';

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [cards, setCards] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  const [notice, setNotice] = useState({ type: '', text: '' });

  // Category Form State
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
  const [savingCategory, setSavingCategory] = useState(false);

  // Greeting Card Form State
  const [showCardForm, setShowCardForm] = useState(false);
  const [editingCardId, setEditingCardId] = useState(null);
  const [cardForm, setCardForm] = useState(EMPTY_CARD_FORM);
  const [savingCard, setSavingCard] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchCategories(controller.signal),
      fetchCards({ signal: controller.signal }),
      fetchAllUsers(token, controller.signal),
    ])
      .then(([catData, cardData, userData]) => {
        setCategories(catData);
        setCards(cardData);
        setUsers(userData);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 401 || err.status === 403) {
          clearAdminAuth();
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(err.message || 'Failed to load admin dashboard data.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [token, reloadCount, navigate]);

  const showStatusNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev.text === text ? { type: '', text: '' } : prev));
    }, 4000);
  };

  const handleAuthFailure = (err) => {
    if (err.status === 401 || err.status === 403) {
      clearAdminAuth();
      navigate('/admin/login', { replace: true });
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    clearAdminAuth();
    navigate('/admin/login', { replace: true });
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadCount((prev) => prev + 1);
  };

  // --- Category Handlers ---
  const openCreateCategoryForm = () => {
    setEditingCategoryId(null);
    setCategoryForm(EMPTY_CATEGORY_FORM);
    setShowCategoryForm(true);
    setActiveTab('categories');
  };

  const openEditCategoryForm = (category) => {
    setEditingCategoryId(category._id);
    setCategoryForm({
      name: category.name || '',
      description: category.description || '',
      emoji: category.emoji || '💌',
      tintColor: category.tintColor || '#FDF0EC',
      accentColor: category.accentColor || '#E07A5F',
      isPopular: Boolean(category.isPopular),
    });
    setShowCategoryForm(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setSavingCategory(true);

    try {
      if (editingCategoryId) {
        const updated = await updateCategory(editingCategoryId, categoryForm, token);
        setCategories((prev) =>
          prev.map((cat) => (cat._id === editingCategoryId ? updated : cat))
        );
        setCards((prev) =>
          prev.map((item) =>
            item.category?._id === editingCategoryId ? { ...item, category: updated } : item
          )
        );
        showStatusNotice('success', `Category "${updated.name}" updated.`);
      } else {
        const created = await createCategory(categoryForm, token);
        setCategories((prev) => [...prev, created]);
        showStatusNotice('success', `Category "${created.name}" created.`);
      }

      setShowCategoryForm(false);
      setEditingCategoryId(null);
      setCategoryForm(EMPTY_CATEGORY_FORM);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        showStatusNotice('error', err.message || 'Could not save category.');
      }
    } finally {
      setSavingCategory(false);
    }
  };

  // --- Greeting Card Handlers ---
  const openCreateCardForm = () => {
    setEditingCardId(null);
    setCardForm({
      ...EMPTY_CARD_FORM,
      category: categories[0]?._id || '',
    });
    setShowCardForm(true);
    setActiveTab('cards');
  };

  const openEditCardForm = (card) => {
    const matchedBg =
      BACKGROUND_OPTIONS.find((bg) => bg.gradient === card.theme?.gradient)?.id ||
      'warm-peach';

    setEditingCardId(card._id);
    setCardForm({
      title: card.title || '',
      category: card.category?._id || '',
      description: card.description || card.subtitle || '',
      defaultMessage: card.defaultMessage || '',
      imageUrl: card.imageUrl || '',
      themeBgId: matchedBg,
      emoji: card.theme?.emoji || '💌',
      ornament: card.theme?.ornament || '✨',
      isFeatured: Boolean(card.isFeatured),
      isTrending: Boolean(card.isTrending),
    });
    setShowCardForm(true);
  };

  const handleCardSubmit = async (e) => {
    e.preventDefault();
    setSavingCard(true);

    const selectedBg =
      BACKGROUND_OPTIONS.find((bg) => bg.id === cardForm.themeBgId) ||
      BACKGROUND_OPTIONS[1];
    const existingCard = editingCardId
      ? cards.find((item) => item._id === editingCardId)
      : null;

    const payload = {
      title: cardForm.title,
      category: cardForm.category,
      description: cardForm.description,
      subtitle: cardForm.description,
      defaultMessage: cardForm.defaultMessage || cardForm.description,
      imageUrl: cardForm.imageUrl,
      isFeatured: cardForm.isFeatured,
      isTrending: cardForm.isTrending,
      theme: {
        gradient: selectedBg.gradient,
        borderColor: selectedBg.borderColor,
        accent: existingCard?.theme?.accent || '#D96B43',
        textColor: existingCard?.theme?.textColor || '#26232B',
        emoji: cardForm.emoji || '💌',
        ornament: cardForm.ornament || '✨',
      },
    };

    try {
      if (editingCardId) {
        const updated = await updateCard(editingCardId, payload, token);
        setCards((prev) =>
          prev.map((item) => (item._id === editingCardId ? updated : item))
        );
        showStatusNotice('success', `Greeting card "${updated.title}" updated.`);
      } else {
        const created = await createCard(payload, token);
        setCards((prev) => [created, ...prev]);
        showStatusNotice('success', `Greeting card "${created.title}" created.`);
      }

      setShowCardForm(false);
      setEditingCardId(null);
      setCardForm(EMPTY_CARD_FORM);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        showStatusNotice('error', err.message || 'Could not save greeting card.');
      }
    } finally {
      setSavingCard(false);
    }
  };

  // --- Delete Confirmation Handler ---
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      if (deleteTarget.type === 'Category') {
        await deleteCategory(deleteTarget.id, token);
        setCategories((prev) => prev.filter((item) => item._id !== deleteTarget.id));
        setCards((prev) =>
          prev.map((item) =>
            item.category?._id === deleteTarget.id ? { ...item, category: null } : item
          )
        );
        showStatusNotice('success', `Category "${deleteTarget.name}" deleted.`);
      } else {
        await deleteCard(deleteTarget.id, token);
        setCards((prev) => prev.filter((item) => item._id !== deleteTarget.id));
        showStatusNotice('success', `Greeting card "${deleteTarget.name}" deleted.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        showStatusNotice('error', err.message || 'Delete operation failed.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const getCategoryCardCount = (categoryId) =>
    cards.filter((card) => card.category?._id === categoryId).length;

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="admin-shell">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <Link to="/" className="admin-brand">
            <span className="admin-brand-icon">
              <Sparkles size={17} />
            </span>
            <div>
              <strong>WarmWishes</strong>
              <span>Admin Studio</span>
            </div>
          </Link>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => switchTab('overview')}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => switchTab('categories')}
          >
            <FolderKanban size={18} />
            <span>Categories</span>
            <span className="admin-nav-count">{categories.length}</span>
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'cards' ? 'active' : ''}`}
            onClick={() => switchTab('cards')}
          >
            <ImageIcon size={18} />
            <span>Greeting Cards</span>
            <span className="admin-nav-count">{cards.length}</span>
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => switchTab('users')}
          >
            <Users size={18} />
            <span>Registered Users</span>
            <span className="admin-nav-count">{users.length}</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-chip">
            <strong>{adminAuth?.name || 'Admin'}</strong>
            <span>{adminAuth?.email}</span>
          </div>

          <Link to="/" className="admin-footer-link">
            View Storefront <ArrowUpRight size={15} />
          </Link>

          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="admin-page-title">
                {activeTab === 'overview' && 'Dashboard Overview'}
                {activeTab === 'categories' && 'Manage Categories'}
                {activeTab === 'cards' && 'Manage Greeting Cards'}
                {activeTab === 'users' && 'Registered Users'}
              </h1>
              <p className="admin-page-subtitle">
                Welcome back, {adminAuth?.name || 'Admin'}. Manage your greetings catalog below.
              </p>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <button type="button" className="btn btn-secondary" onClick={openCreateCategoryForm}>
              <Plus size={16} /> New Category
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreateCardForm}>
              <Plus size={16} /> New Card
            </button>
          </div>
        </header>

        <div className="admin-content">
          {notice.text && (
            <div className={`admin-notice ${notice.type}`} role="status">
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice({ type: '', text: '' })}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {loading ? (
            <LoadingSpinner message="Loading admin dashboard..." />
          ) : error ? (
            <ErrorMessage
              title="Dashboard error"
              message={error}
              onRetry={handleRetry}
            />
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="admin-overview">
                  <div className="admin-stats-grid">
                    <div className="admin-stat-card">
                      <span className="admin-stat-label">Total Greeting Categories</span>
                      <strong className="admin-stat-value">{categories.length}</strong>
                      <button
                        type="button"
                        className="admin-stat-link"
                        onClick={() => setActiveTab('categories')}
                      >
                        Manage categories →
                      </button>
                    </div>

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">Total Greeting Cards</span>
                      <strong className="admin-stat-value">{cards.length}</strong>
                      <button
                        type="button"
                        className="admin-stat-link"
                        onClick={() => setActiveTab('cards')}
                      >
                        Manage cards →
                      </button>
                    </div>

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">Registered Users</span>
                      <strong className="admin-stat-value">{users.length}</strong>
                      <button
                        type="button"
                        className="admin-stat-link"
                        onClick={() => setActiveTab('users')}
                      >
                        View users →
                      </button>
                    </div>
                  </div>

                  <div className="admin-overview-panels">
                    <div className="admin-panel">
                      <div className="admin-panel-header">
                        <h2>Recent Greeting Cards</h2>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setActiveTab('cards')}
                        >
                          View all
                        </button>
                      </div>
                      <div className="admin-mini-list">
                        {cards.slice(0, 5).map((card) => (
                          <div key={card._id} className="admin-mini-row">
                            <span className="admin-mini-emoji">{card.theme?.emoji || '💌'}</span>
                            <div className="admin-mini-info">
                              <strong>{card.title}</strong>
                              <span>{card.category?.name || 'Uncategorized'}</span>
                            </div>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => {
                                setActiveTab('cards');
                                openEditCardForm(card);
                              }}
                              aria-label={`Edit ${card.title}`}
                            >
                              <Pencil size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="admin-panel">
                      <div className="admin-panel-header">
                        <h2>Recent Users</h2>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setActiveTab('users')}
                        >
                          View all
                        </button>
                      </div>
                      <div className="admin-mini-list">
                        {users.slice(0, 5).map((user) => (
                          <div key={user._id} className="admin-mini-row">
                            <span className="admin-user-avatar">
                              {user.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                            <div className="admin-mini-info">
                              <strong>{user.name}</strong>
                              <span>{user.email}</span>
                            </div>
                            <span className={`role-badge ${user.role}`}>{user.role}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORIES TAB */}
              {activeTab === 'categories' && (
                <div className="admin-section-stack">
                  {showCategoryForm && (
                    <div className="admin-panel">
                      <div className="admin-panel-header">
                        <h2>{editingCategoryId ? 'Edit Category' : 'Add New Category'}</h2>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => setShowCategoryForm(false)}
                          aria-label="Close category form"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <form className="admin-form" onSubmit={handleCategorySubmit}>
                        <div className="admin-form-grid">
                          <div className="form-group">
                            <label htmlFor="catName">Category Name *</label>
                            <input
                              id="catName"
                              type="text"
                              className="form-input"
                              placeholder="e.g., Friendship"
                              value={categoryForm.name}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({ ...prev, name: e.target.value }))
                              }
                              required
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="catEmoji">Emoji Icon</label>
                            <input
                              id="catEmoji"
                              type="text"
                              className="form-input"
                              placeholder="💌"
                              value={categoryForm.emoji}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({ ...prev, emoji: e.target.value }))
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="catTint">Tint Background Color</label>
                            <input
                              id="catTint"
                              type="color"
                              className="form-input admin-color-input"
                              value={categoryForm.tintColor}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({
                                  ...prev,
                                  tintColor: e.target.value,
                                }))
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="catAccent">Accent Color</label>
                            <input
                              id="catAccent"
                              type="color"
                              className="form-input admin-color-input"
                              value={categoryForm.accentColor}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({
                                  ...prev,
                                  accentColor: e.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label htmlFor="catDesc">Description</label>
                          <textarea
                            id="catDesc"
                            className="form-textarea"
                            rows={2}
                            placeholder="Short description shown on the category card..."
                            value={categoryForm.description}
                            onChange={(e) =>
                              setCategoryForm((prev) => ({
                                ...prev,
                                description: e.target.value,
                              }))
                            }
                          />
                        </div>

                        <label className="admin-checkbox-label">
                          <input
                            type="checkbox"
                            checked={categoryForm.isPopular}
                            onChange={(e) =>
                              setCategoryForm((prev) => ({
                                ...prev,
                                isPopular: e.target.checked,
                              }))
                            }
                          />
                          <span>Show in Popular Categories on Home Page</span>
                        </label>

                        <div className="admin-form-actions">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={savingCategory}
                          >
                            {savingCategory
                              ? 'Saving...'
                              : editingCategoryId
                                ? 'Update Category'
                                : 'Create Category'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setShowCategoryForm(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="admin-panel">
                    <div className="admin-panel-header">
                      <h2>All Greeting Categories ({categories.length})</h2>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openCreateCategoryForm}
                      >
                        <Plus size={16} /> Add Category
                      </button>
                    </div>

                    <div className="admin-table-wrapper">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>Slug</th>
                            <th>Description</th>
                            <th>Cards</th>
                            <th>Popular</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map((category) => (
                            <tr key={category._id}>
                              <td>
                                <div className="table-primary-cell">
                                  <span
                                    className="table-emoji-badge"
                                    style={{ backgroundColor: category.tintColor }}
                                  >
                                    {category.emoji}
                                  </span>
                                  <strong>{category.name}</strong>
                                </div>
                              </td>
                              <td>
                                <code>{category.slug}</code>
                              </td>
                              <td className="table-truncate">{category.description || '—'}</td>
                              <td>{getCategoryCardCount(category._id)}</td>
                              <td>
                                <span
                                  className={`status-pill ${category.isPopular ? 'yes' : 'no'}`}
                                >
                                  {category.isPopular ? 'Yes' : 'No'}
                                </span>
                              </td>
                              <td>
                                <div className="table-actions">
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    onClick={() => openEditCategoryForm(category)}
                                    aria-label={`Edit ${category.name}`}
                                  >
                                    <Pencil size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn danger"
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'Category',
                                        id: category._id,
                                        name: category.name,
                                      })
                                    }
                                    aria-label={`Delete ${category.name}`}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* GREETING CARDS TAB */}
              {activeTab === 'cards' && (
                <div className="admin-section-stack">
                  {showCardForm && (
                    <div className="admin-panel">
                      <div className="admin-panel-header">
                        <h2>{editingCardId ? 'Edit Greeting Card' : 'Add New Greeting Card'}</h2>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => setShowCardForm(false)}
                          aria-label="Close card form"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <form className="admin-form" onSubmit={handleCardSubmit}>
                        <div className="admin-form-grid">
                          <div className="form-group">
                            <label htmlFor="cardTitle">Card Title *</label>
                            <input
                              id="cardTitle"
                              type="text"
                              className="form-input"
                              placeholder="e.g., Golden Confetti Birthday"
                              value={cardForm.title}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, title: e.target.value }))
                              }
                              required
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="cardCategory">Category *</label>
                            <select
                              id="cardCategory"
                              className="form-input"
                              value={cardForm.category}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, category: e.target.value }))
                              }
                              required
                            >
                              <option value="">Select a category</option>
                              {categories.map((cat) => (
                                <option key={cat._id} value={cat._id}>
                                  {cat.emoji} {cat.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="form-group">
                            <label htmlFor="cardImageUrl">Image URL (Optional)</label>
                            <input
                              id="cardImageUrl"
                              type="url"
                              className="form-input"
                              placeholder="https://example.com/card-image.jpg"
                              value={cardForm.imageUrl}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="cardTheme">Card Color Theme</label>
                            <select
                              id="cardTheme"
                              className="form-input"
                              value={cardForm.themeBgId}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, themeBgId: e.target.value }))
                              }
                            >
                              {BACKGROUND_OPTIONS.filter((bg) => bg.id !== 'original').map(
                                (bg) => (
                                  <option key={bg.id} value={bg.id}>
                                    {bg.label}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          <div className="form-group">
                            <label htmlFor="cardEmoji">Center Emoji</label>
                            <input
                              id="cardEmoji"
                              type="text"
                              className="form-input"
                              value={cardForm.emoji}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, emoji: e.target.value }))
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor="cardOrnament">Corner Ornament</label>
                            <input
                              id="cardOrnament"
                              type="text"
                              className="form-input"
                              value={cardForm.ornament}
                              onChange={(e) =>
                                setCardForm((prev) => ({ ...prev, ornament: e.target.value }))
                              }
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label htmlFor="cardDesc">Description *</label>
                          <input
                            id="cardDesc"
                            type="text"
                            className="form-input"
                            placeholder="e.g., Warm floral design for milestone birthdays"
                            value={cardForm.description}
                            onChange={(e) =>
                              setCardForm((prev) => ({ ...prev, description: e.target.value }))
                            }
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="cardMessage">Default Greeting Message *</label>
                          <textarea
                            id="cardMessage"
                            className="form-textarea"
                            rows={3}
                            placeholder="Starter greeting message users can customize..."
                            value={cardForm.defaultMessage}
                            onChange={(e) =>
                              setCardForm((prev) => ({
                                ...prev,
                                defaultMessage: e.target.value,
                              }))
                            }
                            required
                          />
                        </div>

                        <div className="admin-checkbox-row">
                          <label className="admin-checkbox-label">
                            <input
                              type="checkbox"
                              checked={cardForm.isFeatured}
                              onChange={(e) =>
                                setCardForm((prev) => ({
                                  ...prev,
                                  isFeatured: e.target.checked,
                                }))
                              }
                            />
                            <span>Featured on Home Page</span>
                          </label>

                          <label className="admin-checkbox-label">
                            <input
                              type="checkbox"
                              checked={cardForm.isTrending}
                              onChange={(e) =>
                                setCardForm((prev) => ({
                                  ...prev,
                                  isTrending: e.target.checked,
                                }))
                              }
                            />
                            <span>Trending Greeting</span>
                          </label>
                        </div>

                        <div className="admin-form-actions">
                          <button type="submit" className="btn btn-primary" disabled={savingCard}>
                            {savingCard
                              ? 'Saving...'
                              : editingCardId
                                ? 'Update Card'
                                : 'Create Card'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setShowCardForm(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="admin-panel">
                    <div className="admin-panel-header">
                      <h2>All Greeting Cards ({cards.length})</h2>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openCreateCardForm}
                      >
                        <Plus size={16} /> Add Greeting Card
                      </button>
                    </div>

                    <div className="admin-table-wrapper">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Card</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Tags</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cards.map((card) => (
                            <tr key={card._id}>
                              <td>
                                <div className="table-primary-cell">
                                  {card.imageUrl ? (
                                    <img
                                      src={card.imageUrl}
                                      alt={card.title}
                                      className="table-thumb-img"
                                    />
                                  ) : (
                                    <span
                                      className="table-emoji-badge"
                                      style={{ background: card.theme?.gradient }}
                                    >
                                      {card.theme?.emoji || '💌'}
                                    </span>
                                  )}
                                  <strong>{card.title}</strong>
                                </div>
                              </td>
                              <td>
                                <span className="status-pill yes">
                                  {card.category?.name || 'Uncategorized'}
                                </span>
                              </td>
                              <td className="table-truncate">
                                {card.description || card.subtitle || card.defaultMessage}
                              </td>
                              <td>
                                <div className="table-tags">
                                  {card.isFeatured && (
                                    <span className="status-pill featured">Featured</span>
                                  )}
                                  {card.isTrending && (
                                    <span className="status-pill trending">Trending</span>
                                  )}
                                  {!card.isFeatured && !card.isTrending && <span>Standard</span>}
                                </div>
                              </td>
                              <td>
                                <div className="table-actions">
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    onClick={() => openEditCardForm(card)}
                                    aria-label={`Edit ${card.title}`}
                                  >
                                    <Pencil size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn danger"
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'Greeting Card',
                                        id: card._id,
                                        name: card.title,
                                      })
                                    }
                                    aria-label={`Delete ${card.title}`}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* REGISTERED USERS TAB */}
              {activeTab === 'users' && (
                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <h2>Registered Users ({users.length})</h2>
                  </div>

                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Joined Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id}>
                            <td>
                              <div className="table-primary-cell">
                                <span className="admin-user-avatar">
                                  {user.name?.charAt(0).toUpperCase() || 'U'}
                                </span>
                                <strong>{user.name}</strong>
                              </div>
                            </td>
                            <td>{user.email}</td>
                            <td>
                              <span className={`role-badge ${user.role}`}>{user.role}</span>
                            </td>
                            <td>
                              {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString()
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        itemType={deleteTarget?.type || 'Item'}
        itemName={deleteTarget?.name || ''}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminDashboardPage;
