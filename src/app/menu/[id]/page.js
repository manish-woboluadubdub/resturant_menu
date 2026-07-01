'use client';

import React, { useState, useEffect, use, useCallback } from 'react';
import PopupCarousel from '@/components/PopupCarousel';
import FlipBook from '@/components/FlipBook';

const LIKED_KEY = 'dishcraft_liked_dishes';

function getLikedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export default function MenuPage({ params }) {
  const { id: menuId } = use(params);
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Carousel state
  const [selectedDish, setSelectedDish] = useState(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState('');

  // Share state
  const [copied, setCopied] = useState(false);

  // Back to top visibility
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Liked dish IDs (from localStorage)
  const [likedIds, setLikedIds] = useState(new Set());

  useEffect(() => {
    setLikedIds(getLikedSet());
  }, []);

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchMenu() {
      try {
        const res = await fetch(`/api/menu?id=${menuId}`);
        const data = await res.json();
        if (data.success && data.menu) {
          setMenu(data.menu);
        } else {
          setError(data.error || 'Menu not found');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to connect to the menu service');
      } finally {
        setLoading(false);
      }
    }
    if (menuId) fetchMenu();
  }, [menuId]);

  const handleLikeLocalSync = useCallback((dishId) => {
    if (!menu) return;
    const updatedCategories = menu.categories.map((cat) => ({
      ...cat,
      dishes: cat.dishes.map((dish) =>
        dish.id === dishId ? { ...dish, likes: (dish.likes || 0) + 1 } : dish
      ),
    }));
    setMenu({ ...menu, categories: updatedCategories });
    setLikedIds((prev) => new Set([...prev, dishId]));
  }, [menu]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('input');
      el.value = window.location.href;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // ── Loading ──
  if (loading) {
    return (
      <div style={loadingStyles.screen}>
        <div style={loadingStyles.spinner} />
        <p style={loadingStyles.text}>Preparing Culinary Experience…</p>
      </div>
    );
  }

  // ── Error ──
  if (error || !menu) {
    return (
      <div style={loadingStyles.errorScreen}>
        <div style={loadingStyles.errorIcon}>🍽️</div>
        <h2 style={loadingStyles.errorTitle}>Menu Not Found</h2>
        <p style={loadingStyles.errorMsg}>{error || 'This menu does not exist or may have been removed.'}</p>
        <a href="/" style={loadingStyles.backBtn}>← Back to Dashboard</a>
      </div>
    );
  }

  // ── Filter logic ──
  const filteredCategories = menu.categories
    .map((cat) => {
      if (activeCategory !== 'All' && cat.name !== activeCategory) return null;
      const matchedDishes = cat.dishes.filter((dish) => {
        const q = searchQuery.toLowerCase();
        return (
          dish.name.toLowerCase().includes(q) ||
          dish.description.toLowerCase().includes(q) ||
          (dish.tags || []).some((t) => t.toLowerCase().includes(q))
        );
      });
      if (matchedDishes.length === 0) return null;
      return { ...cat, dishes: matchedDishes };
    })
    .filter(Boolean);

  // Dishes for the active category (carousel navigation)
  const activeCategoryDishes = selectedCategoryName
    ? (menu.categories.find((c) => c.name === selectedCategoryName)?.dishes || [])
    : [];

  const isDemo = String(menu._id).startsWith('demo-') || String(menu._id) === 'temp';

  // ── Book Journal template = special full-page flip-book experience ──
  if ((menu.templateId || 'fine-dining') === 'book-journal') {
    return <FlipBook menu={menu} />;
  }

  return (
    <div className={`menu-wrapper theme-${menu.templateId || 'fine-dining'}`}>
      
      {/* ── Hero Header ── */}
      <header className="menu-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <h1 className="menu-title">{menu.restaurantName}</h1>
            {menu.tagline && <p className="menu-tagline">{menu.tagline}</p>}
          </div>
          <button
            className={`share-btn${copied ? ' copied' : ''}`}
            onClick={handleCopyLink}
            aria-label="Copy menu link"
          >
            {copied ? '✓ Copied!' : '🔗 Share Menu'}
          </button>
        </div>

        {/* Demo mode chip */}
        {isDemo && (
          <div style={chipStyles.demoChip}>
            <span>🔧</span> Demo Mode — Save to get a permanent link
          </div>
        )}
      </header>

      {/* ── Main Content ── */}
      <div className="menu-container">

        {/* ── Search & Filters ── */}
        <div className="filter-section">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search dishes, tags, or ingredients…"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search dishes"
            />
            {searchQuery && (
              <button
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="tabs-container" role="tablist">
            <button
              className={`tab-btn${activeCategory === 'All' ? ' active' : ''}`}
              style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-style)', color: 'var(--text-primary)' }}
              onClick={() => setActiveCategory('All')}
              role="tab"
              aria-selected={activeCategory === 'All'}
            >
              All Dishes
              <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '0.75em' }}>
                ({menu.categories.reduce((s, c) => s + c.dishes.length, 0)})
              </span>
            </button>
            {menu.categories.map((cat, idx) => (
              <button
                key={idx}
                className={`tab-btn${activeCategory === cat.name ? ' active' : ''}`}
                style={{ backgroundColor: 'var(--bg-card)', border: 'var(--border-style)', color: 'var(--text-primary)' }}
                onClick={() => setActiveCategory(cat.name)}
                role="tab"
                aria-selected={activeCategory === cat.name}
              >
                {cat.name}
                <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '0.75em' }}>
                  ({cat.dishes.length})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Category / Dish Listing ── */}
        {filteredCategories.length === 0 ? (
          <div className="no-results">
            <span className="no-results-emoji">🔍</span>
            <strong style={{ display: 'block', marginBottom: '8px' }}>No dishes found</strong>
            <span>Try a different search term or browse all categories.</span>
          </div>
        ) : (
          filteredCategories.map((cat, catIdx) => (
            <section key={catIdx} className="category-section">
              <h3 className="category-title">
                <span className="category-title-text">{cat.name}</span>
                <span className="category-dish-count">
                  {cat.dishes.length} {cat.dishes.length === 1 ? 'dish' : 'dishes'}
                </span>
              </h3>

              <div className="dishes-grid">
                {cat.dishes.map((dish, dishIdx) => {
                  const isLiked = likedIds.has(dish.id);
                  return (
                    <div
                      key={dishIdx}
                      className={`dish-card${isLiked ? ' liked' : ''}`}
                      onClick={() => {
                        setSelectedDish(dish);
                        setSelectedCategoryName(cat.name);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setSelectedDish(dish);
                          setSelectedCategoryName(cat.name);
                        }
                      }}
                      aria-label={`View ${dish.name} — $${dish.price.toFixed(2)}`}
                    >
                      <div className="dish-image-wrapper">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="dish-image"
                          loading="lazy"
                        />
                      </div>

                      <div className="dish-details">
                        <div>
                          <div className="dish-header-row">
                            <h4 className="dish-name">{dish.name}</h4>
                            <span className="dish-price">${dish.price.toFixed(2)}</span>
                          </div>
                          <p className="dish-description">{dish.description}</p>
                        </div>

                        <div className="dish-footer-row">
                          <div className="dish-tags">
                            {(dish.tags || []).slice(0, 2).map((tag, tIdx) => (
                              <span key={tIdx} className="dish-tag">{tag}</span>
                            ))}
                          </div>

                          <div
                            className={`dish-likes${isLiked ? ' is-liked' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isLiked) {
                                handleLikeLocalSync(dish.id);
                                fetch('/api/menu/like', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ menuId: menu._id, dishId: dish.id }),
                                }).catch(console.error);
                                // Persist
                                const liked = getLikedSet();
                                liked.add(dish.id);
                                try { localStorage.setItem(LIKED_KEY, JSON.stringify([...liked])); } catch { /**/ }
                              }
                            }}
                            role="button"
                            aria-label={isLiked ? 'Already liked' : 'Like this dish'}
                            tabIndex={0}
                            title={isLiked ? 'You already liked this!' : 'Like this dish'}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                            <span>{dish.likes || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}

        {/* ── Footer ── */}
        <footer className="menu-footer">
          Powered by <a href="/" target="_blank" rel="noopener noreferrer">DishCraft</a> · AI Menu Platform
        </footer>
      </div>

      {/* ── Back to Top ── */}
      <button
        className={`back-to-top${showBackToTop ? ' visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Scroll to top"
      >
        ↑
      </button>

      {/* ── Popup Carousel Modal ── */}
      {selectedDish && (
        <PopupCarousel
          dish={selectedDish}
          category={selectedCategoryName}
          allDishes={activeCategoryDishes}
          menuId={menu._id}
          onClose={() => {
            setSelectedDish(null);
            setSelectedCategoryName('');
          }}
          onLike={handleLikeLocalSync}
        />
      )}
    </div>
  );
}

// ── Minimal non-theme inline styles ─────────────────────────
const loadingStyles = {
  screen: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontFamily: 'system-ui, sans-serif',
    gap: '16px',
  },
  spinner: {
    width: '44px',
    height: '44px',
    border: '4px solid #334155',
    borderTopColor: '#10b981',
    borderRadius: '50%',
    animation: 'spin 0.85s linear infinite',
  },
  text: {
    color: '#94a3b8',
    fontSize: '0.92rem',
    letterSpacing: '0.3px',
  },
  errorScreen: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    fontFamily: 'system-ui, sans-serif',
    padding: '20px',
    textAlign: 'center',
    gap: '12px',
  },
  errorIcon: {
    fontSize: '4rem',
  },
  errorTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  errorMsg: {
    color: '#64748b',
    fontSize: '0.95rem',
    maxWidth: '400px',
    lineHeight: '1.5',
  },
  backBtn: {
    marginTop: '8px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    padding: '10px 22px',
    borderRadius: '10px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
};

const chipStyles = {
  demoChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '16px',
    backgroundColor: 'rgba(var(--accent-rgb), 0.08)',
    border: '1px solid rgba(var(--accent-rgb), 0.2)',
    color: 'var(--text-secondary)',
    fontSize: '0.75rem',
    fontWeight: '600',
    padding: '5px 12px',
    borderRadius: '20px',
    letterSpacing: '0.3px',
  },
};
