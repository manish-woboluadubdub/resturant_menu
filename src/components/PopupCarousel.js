'use client';

import React, { useState, useEffect, useCallback } from 'react';

const LIKED_KEY = 'dishcraft_liked_dishes';

function getLikedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function saveLikedSet(set) {
  try {
    localStorage.setItem(LIKED_KEY, JSON.stringify([...set]));
  } catch { /* ignore */ }
}

// Determine food-type keyword from dish name (not image URL)
function getDishType(name) {
  const n = name.toLowerCase();
  if (n.includes('pizza') || n.includes('margherita') || n.includes('pepperoni')) return 'pizza';
  if (n.includes('burger') || n.includes('smash') || n.includes('patty')) return 'burger';
  if (n.includes('pasta') || n.includes('fettuccine') || n.includes('spaghetti') || n.includes('risotto')) return 'pasta';
  if (n.includes('salad') || n.includes('bowl') || n.includes('vegan') || n.includes('acai')) return 'salad';
  if (n.includes('coffee') || n.includes('latte') || n.includes('cappuccino') || n.includes('matcha')) return 'coffee';
  if (n.includes('cake') || n.includes('dessert') || n.includes('tiramisu') || n.includes('chocolate')) return 'dessert';
  if (n.includes('taco') || n.includes('burrito') || n.includes('mexican')) return 'taco';
  if (n.includes('sushi') || n.includes('roll') || n.includes('maki')) return 'sushi';
  if (n.includes('steak') || n.includes('grill') || n.includes('beef') || n.includes('osso')) return 'steak';
  if (n.includes('soup') || n.includes('broth') || n.includes('ramen')) return 'soup';
  if (n.includes('croissant') || n.includes('pastry') || n.includes('bread') || n.includes('toast')) return 'bread';
  if (n.includes('seafood') || n.includes('calamari') || n.includes('fish') || n.includes('shrimp')) return 'seafood';
  return 'general';
}

const DISH_TYPE_IMAGES = {
  pizza: [
    'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80',
  ],
  burger: [
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
  ],
  pasta: [
    'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  ],
  salad: [
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80',
  ],
  coffee: [
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=800&q=80',
  ],
  dessert: [
    'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
  ],
  steak: [
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1585325701165-8f67f69bb926?auto=format&fit=crop&w=800&q=80',
  ],
  seafood: [
    'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80',
  ],
  bread: [
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541533848490-bc8115cd6522?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=800&q=80',
  ],
  general: [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
  ],
};

function getAlternativeImages(dish) {
  const dishType = getDishType(dish.name);
  const typeImages = DISH_TYPE_IMAGES[dishType] || DISH_TYPE_IMAGES.general;
  // Put the dish's own image first if it's different from the type defaults
  const baseImage = dish.image;
  const extras = typeImages.filter((url) => url !== baseImage);
  return [baseImage, ...extras].slice(0, 3);
}

function getIngredients(name) {
  const n = name.toLowerCase();
  if (n.includes('margherita') || n.includes('pizza')) {
    return ['San Marzano tomatoes', 'Fresh mozzarella', 'Basil leaves', 'Extra virgin olive oil', 'Sea salt'];
  } else if (n.includes('pasta') || n.includes('fettuccine') || n.includes('risotto')) {
    return ['Handmade egg pasta', 'Black truffle shavings', 'Cremini mushrooms', 'Parmigiano-Reggiano', 'Garlic infused cream'];
  } else if (n.includes('burger') || n.includes('smash')) {
    return ['Prime Angus beef patties', 'Toasted brioche bun', 'Melted cheddar', 'Secret sauce', 'Pickle chips', 'Caramelized onions'];
  } else if (n.includes('bruschetta')) {
    return ['Toasted sourdough', 'Vine-ripened tomatoes', 'Garlic cloves', 'Fresh basil', 'Balsamic glaze'];
  } else if (n.includes('calamari') || n.includes('squid')) {
    return ['Tender squid rings', 'Herbed flour crust', 'Spicy marinara sauce', 'Fresh lemon wedges'];
  } else if (n.includes('salad') || n.includes('bowl') || n.includes('buddha')) {
    return ['Organic quinoa', 'Avocado slices', 'Steamed broccoli', 'Sweet potato', 'Maple tahini dressing', 'Chia seeds'];
  } else if (n.includes('steak') || n.includes('osso') || n.includes('veal')) {
    return ['Prime cut of meat', 'Red wine reduction', 'Roasted seasonal vegetables', 'Fresh herbs', 'Sea salt & pepper'];
  } else if (n.includes('tiramisu') || n.includes('cake') || n.includes('dessert')) {
    return ['Mascarpone cream', 'Espresso-soaked ladyfingers', 'Cocoa powder', 'Eggs', 'Marsala wine'];
  } else if (n.includes('latte') || n.includes('coffee') || n.includes('matcha')) {
    return ['Premium espresso', 'Steamed oat milk', 'Organic sweetener', 'Artisan foam'];
  } else if (n.includes('croissant') || n.includes('pastry')) {
    return ['Laminated butter dough', 'Almond frangipane', 'Sliced almonds', 'Powdered sugar'];
  }
  return ["Chef's selection of fresh local produce", 'Imported extra virgin olive oil', 'Seasonal garden vegetables', 'House herb blend'];
}

export default function PopupCarousel({ dish, category, allDishes, onClose, onLike, menuId }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [likeCount, setLikeCount] = useState(dish.likes || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [currentDish, setCurrentDish] = useState(dish);
  const [hasLiked, setHasLiked] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Sync state if dish changes (e.g., when navigating prev/next)
  useEffect(() => {
    setCurrentDish(dish);
    setLikeCount(dish.likes || 0);
    setCurrentImageIndex(0);
    // Check if this dish was already liked in this session
    setHasLiked(getLikedSet().has(dish.id));
  }, [dish]);

  // Update liked state when current dish changes via navigation
  useEffect(() => {
    setHasLiked(getLikedSet().has(currentDish.id));
    setLikeCount(currentDish.likes || 0);
    setCurrentImageIndex(0);
  }, [currentDish.id]);

  // Escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrevDish(e);
      if (e.key === 'ArrowRight') handleNextDish(e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentDish]);

  const alternativeImages = getAlternativeImages(currentDish);
  const currentIndex = allDishes.findIndex((d) => d.id === currentDish.id);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => onClose(), 200);
  }, [onClose]);

  const handleNextImage = (e) => {
    e?.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % alternativeImages.length);
  };

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + alternativeImages.length) % alternativeImages.length);
  };

  const handleNextDish = (e) => {
    e?.stopPropagation?.();
    const next = currentIndex < allDishes.length - 1 ? allDishes[currentIndex + 1] : allDishes[0];
    setCurrentDish(next);
  };

  const handlePrevDish = (e) => {
    e?.stopPropagation?.();
    const prev = currentIndex > 0 ? allDishes[currentIndex - 1] : allDishes[allDishes.length - 1];
    setCurrentDish(prev);
  };

  const handleLikeClick = async (e) => {
    e.stopPropagation();
    if (isLiking || hasLiked) return;

    setIsLiking(true);
    setHeartBurst(true);
    setLikeCount((prev) => prev + 1);
    setHasLiked(true);

    // Persist to localStorage
    const liked = getLikedSet();
    liked.add(currentDish.id);
    saveLikedSet(liked);

    // Notify parent
    if (onLike) onLike(currentDish.id);

    try {
      await fetch('/api/menu/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menuId, dishId: currentDish.id }),
      });
    } catch (err) {
      console.error('Failed to register like:', err);
    } finally {
      setIsLiking(false);
      setTimeout(() => setHeartBurst(false), 900);
    }
  };

  return (
    <div
      className={`modal-backdrop${isClosing ? ' closing' : ''}`}
      onClick={handleClose}
    >
      <div
        className={`modal-card${isClosing ? ' closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={currentDish.name}
      >
        {/* Close Button */}
        <button style={styles.closeBtn} onClick={handleClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>

        {/* Prev/Next Dish Arrows */}
        <button style={{ ...styles.dishNavBtn, left: '14px' }} onClick={handlePrevDish} aria-label="Previous dish">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
        </button>
        <button style={{ ...styles.dishNavBtn, right: '14px' }} onClick={handleNextDish} aria-label="Next dish">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path fill="currentColor" d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
          </svg>
        </button>

        {/* Main Grid */}
        <div className="modal-grid">
          {/* Image Column */}
          <div className="modal-image-col">
            <div style={styles.imageContainer}>
              <img
                key={currentImageIndex}
                src={alternativeImages[currentImageIndex]}
                alt={currentDish.name}
                style={styles.mainImage}
              />

              {/* Carousel Arrows */}
              {alternativeImages.length > 1 && (
                <>
                  <button style={{ ...styles.carouselArrow, left: '10px' }} onClick={handlePrevImage}>&#10094;</button>
                  <button style={{ ...styles.carouselArrow, right: '10px' }} onClick={handleNextImage}>&#10095;</button>
                </>
              )}

              {/* Dot Indicators */}
              <div style={styles.dotsRow}>
                {alternativeImages.map((_, idx) => (
                  <span
                    key={idx}
                    style={{
                      ...styles.dot,
                      backgroundColor: idx === currentImageIndex ? '#ffffff' : 'rgba(255,255,255,0.45)',
                      transform: idx === currentImageIndex ? 'scale(1.3)' : 'scale(1)',
                    }}
                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                  />
                ))}
              </div>

              {/* Dish counter */}
              <div style={styles.dishCounter}>
                {currentIndex + 1} / {allDishes.length}
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="modal-details-col">
            <div style={styles.categoryBadge}>{category || 'House Special'}</div>

            <h2 style={styles.title}>{currentDish.name}</h2>

            <div style={styles.priceRow}>
              <span style={styles.price}>${(currentDish.price || 0).toFixed(2)}</span>

              {/* Like Button */}
              <button
                style={{
                  ...styles.likeBtn,
                  color: hasLiked ? '#e03a3a' : '#94a3b8',
                  borderColor: hasLiked ? 'rgba(224,58,58,0.25)' : 'rgba(0,0,0,0.08)',
                  backgroundColor: hasLiked ? 'rgba(224,58,58,0.06)' : '#f8fafc',
                  transform: heartBurst ? 'scale(1.2)' : 'scale(1)',
                  cursor: hasLiked ? 'default' : 'pointer',
                }}
                onClick={handleLikeClick}
                aria-label="Like this dish"
                disabled={hasLiked}
                title={hasLiked ? 'Already liked!' : 'Like this dish'}
              >
                <svg viewBox="0 0 24 24" width="15" height="15">
                  <path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span style={{ marginLeft: '5px' }}>
                  {hasLiked ? 'Liked ✓' : `${likeCount} likes`}
                </span>

                {/* Heart burst */}
                {heartBurst && <span className="heart-burst-particle">♥</span>}
              </button>
            </div>

            <hr style={styles.separator} />

            {/* Chef's Notes */}
            <div style={styles.block}>
              <h4 style={styles.subTitle}>Chef's Notes</h4>
              <p style={styles.description}>
                {currentDish.description || 'A masterfully crafted signature dish prepared by our culinary team.'}
              </p>
            </div>

            {/* Key Ingredients */}
            <div style={styles.block}>
              <h4 style={styles.subTitle}>Key Ingredients</h4>
              <div style={styles.tagsContainer}>
                {getIngredients(currentDish.name).map((ing, i) => (
                  <span key={i} style={styles.ingredientTag}>{ing}</span>
                ))}
              </div>
            </div>

            {/* Dietary Profile */}
            {currentDish.tags && currentDish.tags.length > 0 && (
              <div style={styles.block}>
                <h4 style={styles.subTitle}>Dietary Profile</h4>
                <div style={styles.tagsContainer}>
                  {currentDish.tags.map((tag, i) => (
                    <span key={i} style={styles.dietaryTag}>{tag}</span>
                  ))}
                  {currentDish.price > 18 && <span style={styles.dietaryTag}>Premium Reserve</span>}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={styles.mobileNavHelper}>
              <button style={styles.mobileNavBtn} onClick={handlePrevDish}>← Prev</button>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', alignSelf: 'center' }}>
                Use ← → keys to navigate
              </span>
              <button style={styles.mobileNavBtn} onClick={handleNextDish}>Next →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  closeBtn: {
    position: 'absolute',
    top: '14px',
    right: '14px',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: '#ffffff',
    border: 'none',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    zIndex: 100,
    transition: 'background-color 0.2s, transform 0.15s',
  },
  dishNavBtn: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: '#ffffff',
    border: 'none',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    zIndex: 90,
    transition: 'background-color 0.2s',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  mainImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  carouselArrow: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: '#ffffff',
    border: 'none',
    fontSize: '16px',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
    transition: 'background-color 0.2s',
  },
  dotsRow: {
    position: 'absolute',
    bottom: '14px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '7px',
    zIndex: 20,
  },
  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'background-color 0.2s, transform 0.2s',
  },
  dishCounter: {
    position: 'absolute',
    top: '14px',
    left: '14px',
    backgroundColor: 'rgba(0,0,0,0.55)',
    color: '#ffffff',
    fontSize: '0.72rem',
    fontWeight: '600',
    padding: '3px 9px',
    borderRadius: '12px',
    zIndex: 20,
    letterSpacing: '0.5px',
  },
  categoryBadge: {
    fontSize: '0.68rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#64748b',
    letterSpacing: '1.5px',
    marginBottom: '8px',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '10px',
    lineHeight: '1.2',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  price: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#10b981',
  },
  likeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    border: '1px solid',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '0.82rem',
    fontWeight: '600',
    transition: 'background-color 0.2s, transform 0.2s, color 0.2s, border-color 0.2s',
    position: 'relative',
    outline: 'none',
    lineHeight: 1,
  },
  separator: {
    border: 'none',
    borderBottom: '1px solid rgba(0,0,0,0.07)',
    marginBottom: '16px',
  },
  block: {
    marginBottom: '16px',
  },
  subTitle: {
    fontSize: '0.68rem',
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    color: '#94a3b8',
    fontWeight: '700',
    marginBottom: '8px',
  },
  description: {
    fontSize: '0.88rem',
    lineHeight: '1.55',
    color: '#334155',
  },
  tagsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  ingredientTag: {
    fontSize: '0.73rem',
    padding: '3px 9px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
  },
  dietaryTag: {
    fontSize: '0.7rem',
    padding: '3px 9px',
    backgroundColor: '#ecfdf5',
    color: '#047857',
    borderRadius: '6px',
    border: '1px solid #d1fae5',
    fontWeight: '700',
  },
  mobileNavHelper: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px',
    borderTop: '1px solid rgba(0,0,0,0.06)',
    paddingTop: '14px',
  },
  mobileNavBtn: {
    backgroundColor: 'transparent',
    border: '1px solid #e2e8f0',
    color: '#334155',
    cursor: 'pointer',
    fontSize: '0.82rem',
    fontWeight: '600',
    padding: '6px 12px',
    borderRadius: '8px',
    transition: 'background-color 0.15s',
  },
};
