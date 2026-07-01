'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

const LIKED_KEY = 'dishcraft_liked_dishes';
function getLikedSet() {
  try { return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]')); }
  catch { return new Set(); }
}
function saveLikedSet(set) {
  try { localStorage.setItem(LIKED_KEY, JSON.stringify([...set])); } catch { /**/ }
}

const PARCHMENT    = '#fdf8ee';
const PARCHMENT_D  = '#f5eedb';
const PARCHMENT_DD = '#ede0c4';
const BROWN        = '#8b4513';
const BROWN_D      = '#5a3219';
const BROWN_L      = '#c4a882';
const COVER_BG     = '#3a2210';
const SPINE_W      = 26; // px

// ─────────────────────────────────────────────────────────────────────────────
// Top-level export
// ─────────────────────────────────────────────────────────────────────────────
export default function FlipBook({ menu }) {
  const [spread, setSpread]   = useState(0);     // 0 = cover
  const [flipping, setFlipping] = useState(null); // null | 'forward' | 'backward'
  const [likedIds, setLikedIds] = useState(new Set());
  const [isMobile, setIsMobile] = useState(false);

  // Mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 680);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Liked state from localStorage
  useEffect(() => { setLikedIds(getLikedSet()); }, []);

  const categories   = menu.categories || [];
  // spreads: 0 = cover, 1..N = content (2 cats per spread)
  const totalSpreads = 1 + Math.ceil(categories.length / 2);

  const getCat = useCallback((s, side) => {
    if (s === 0) return null;
    const idx = (s - 1) * 2 + (side === 'right' ? 1 : 0);
    return categories[idx] ?? null;
  }, [categories]);

  const goForward = useCallback(() => {
    if (flipping || spread >= totalSpreads - 1) return;
    setFlipping('forward');
    setTimeout(() => { setSpread(s => s + 1); setFlipping(null); }, 750);
  }, [flipping, spread, totalSpreads]);

  const goBackward = useCallback(() => {
    if (flipping || spread <= 0) return;
    setFlipping('backward');
    setTimeout(() => { setSpread(s => s - 1); setFlipping(null); }, 750);
  }, [flipping, spread]);

  // Keyboard navigation
  useEffect(() => {
    const h = (e) => {
      if (e.key === 'ArrowRight') goForward();
      if (e.key === 'ArrowLeft')  goBackward();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [goForward, goBackward]);

  const handleLike = useCallback((dishId) => {
    setLikedIds(prev => {
      if (prev.has(dishId)) return prev;
      const next = new Set([...prev, dishId]);
      saveLikedSet(next);
      // Fire-and-forget API call
      fetch('/api/menu/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menuId: menu._id, dishId }),
      }).catch(() => {});
      return next;
    });
  }, [menu._id]);

  const isCover    = spread === 0;
  const isLast     = spread === totalSpreads - 1;
  const leftCat    = getCat(spread, 'left');
  const rightCat   = getCat(spread, 'right');
  const leftPN     = spread === 0 ? null : (spread - 1) * 2 + 1;
  const rightPN    = spread === 0 ? null : (spread - 1) * 2 + 2;

  // Flipping overlay content
  const flipFrontCat  = flipping === 'forward' ? rightCat      : leftCat;
  const flipFrontSide = flipping === 'forward' ? 'right'       : 'left';
  const flipFrontPN   = flipping === 'forward' ? rightPN       : leftPN;
  const flipBackCat   = flipping === 'forward' ? getCat(spread + 1, 'left') : getCat(spread - 1, 'right');
  const flipBackSide  = flipping === 'forward' ? 'left'        : 'right';
  const flipBackPN    = flipping === 'forward' ? (spread) * 2 + 1 : (spread - 2) * 2 + 2;

  if (isMobile) {
    return (
      <MobileBook
        spread={spread}
        totalSpreads={totalSpreads}
        leftCat={leftCat}
        rightCat={rightCat}
        leftPN={leftPN}
        rightPN={rightPN}
        isCover={isCover}
        isLast={isLast}
        menu={menu}
        likedIds={likedIds}
        onLike={handleLike}
        onForward={goForward}
        onBackward={goBackward}
        flipping={flipping}
      />
    );
  }

  return (
    <div style={S.scene}>
      <div style={S.bookWrapper}>
        {/* Drop shadow */}
        <div style={S.bookShadow} />

        {/* ── The Book ── */}
        <div style={S.book}>

          {/* LEFT PAGE */}
          <div style={S.leftPage}>
            {isCover
              ? <CoverLeft menu={menu} />
              : <PageContent cat={leftCat} pageNum={leftPN} side="left" likedIds={likedIds} onLike={handleLike} />
            }
            <div style={S.leftSpineShadow} />
            {/* Back-page corner trigger */}
            {!flipping && spread > 0 && (
              <div style={S.cornerTriggerLeft} onClick={goBackward} title="Previous page">
                <div style={S.cornerFoldLeft} />
                <span style={S.cornerArrowLeft}>‹</span>
              </div>
            )}
          </div>

          {/* SPINE */}
          <div style={S.spine}>
            <div style={S.spineRibs} />
            <div style={S.spineLabel}>
              {menu.restaurantName?.split('').slice(0, 14).join('\n')}
            </div>
          </div>

          {/* RIGHT PAGE */}
          <div style={S.rightPage}>
            {isCover
              ? <CoverRight menu={menu} onOpen={goForward} />
              : <PageContent cat={rightCat} pageNum={rightPN} side="right" likedIds={likedIds} onLike={handleLike} />
            }
            <div style={S.rightSpineShadow} />
            {/* Forward-page corner trigger */}
            {!flipping && !isLast && (
              <div style={S.cornerTriggerRight} onClick={goForward} title="Next page">
                <div style={S.cornerFoldRight} />
                <span style={S.cornerArrowRight}>›</span>
              </div>
            )}
          </div>

          {/* ── FLIP OVERLAY (3D page-turn) ── */}
          {flipping && (
            <div
              key={`${spread}-${flipping}`}
              style={{
                ...S.flipOverlay,
                ...(flipping === 'forward' ? S.flipForwardPos : S.flipBackwardPos),
                animation: flipping === 'forward'
                  ? 'bookFlipForward 0.75s cubic-bezier(0.645,0.045,0.355,1) forwards'
                  : 'bookFlipBackward 0.75s cubic-bezier(0.645,0.045,0.355,1) forwards',
              }}
            >
              {/* FRONT face — what was there before */}
              <div style={S.flipFront}>
                <PageContent cat={flipFrontCat} pageNum={flipFrontPN} side={flipFrontSide} likedIds={likedIds} onLike={handleLike} />
                {/* Edge gradient to simulate page thickness */}
                <div style={flipping === 'forward' ? S.flipEdgeLeft : S.flipEdgeRight} />
              </div>
              {/* BACK face — revealed after flip */}
              <div style={S.flipBack}>
                <PageContent cat={flipBackCat} pageNum={flipBackPN} side={flipBackSide} likedIds={likedIds} onLike={handleLike} />
              </div>
            </div>
          )}
        </div>

        {/* ── Navigation ── */}
        <div style={S.navRow}>
          <button
            style={{ ...S.navBtn, opacity: spread === 0 ? 0.3 : 1, cursor: spread === 0 ? 'default' : 'pointer' }}
            onClick={goBackward}
            disabled={spread === 0 || !!flipping}
          >
            ◄ Back
          </button>

          <div style={S.spreadMeta}>
            <span style={S.spreadLabel}>
              {spread === 0 ? '📖 Cover' : `Pages ${leftPN} – ${rightPN}`}
            </span>
            <div style={S.dotRow}>
              {Array.from({ length: totalSpreads }, (_, i) => (
                <span
                  key={i}
                  onClick={() => { if (!flipping && i !== spread) setSpread(i); }}
                  style={{
                    ...S.dot,
                    backgroundColor: i === spread ? BROWN : BROWN_L,
                    transform: i === spread ? 'scale(1.5)' : 'scale(1)',
                  }}
                  title={i === 0 ? 'Cover' : `Spread ${i}`}
                />
              ))}
            </div>
          </div>

          <button
            style={{ ...S.navBtn, opacity: isLast ? 0.3 : 1, cursor: isLast ? 'default' : 'pointer' }}
            onClick={goForward}
            disabled={isLast || !!flipping}
          >
            Next ►
          </button>
        </div>

        <p style={S.hint}>Click page corners · ← → arrow keys to turn pages</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Mobile single-page view (stacked, swipeable)
// ─────────────────────────────────────────────────────────────────────────────
function MobileBook({ spread, totalSpreads, leftCat, rightCat, leftPN, rightPN, isCover, isLast, menu, likedIds, onLike, onForward, onBackward, flipping }) {
  const [mobilePage, setMobilePage] = useState('left'); // 'left' | 'right'
  const cat    = isCover ? null : (mobilePage === 'left' ? leftCat : rightCat);
  const pageNum = mobilePage === 'left' ? leftPN : rightPN;

  return (
    <div style={MS.scene}>
      <div style={MS.page}>
        {isCover ? (
          <div style={MS.coverPage}>
            <CoverLeft menu={menu} mobile />
          </div>
        ) : (
          <PageContent cat={cat} pageNum={pageNum} side={mobilePage} likedIds={likedIds} onLike={onLike} mobile />
        )}
      </div>
      <div style={MS.navRow}>
        <button style={MS.btn} onClick={() => { if (mobilePage === 'right') { setMobilePage('left'); } else { onBackward(); setMobilePage('right'); } }} disabled={spread === 0 && mobilePage === 'left' || !!flipping}>← Back</button>
        <span style={MS.label}>{isCover ? 'Cover' : `p.${pageNum}`}</span>
        <button style={MS.btn} onClick={() => { if (mobilePage === 'left' && rightCat) { setMobilePage('right'); } else { onForward(); setMobilePage('left'); } }} disabled={isLast && mobilePage === 'right' || !!flipping}>Next →</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Cover Pages
// ─────────────────────────────────────────────────────────────────────────────
function CoverLeft({ menu, mobile }) {
  return (
    <div style={{ ...S.pageContent, backgroundColor: COVER_BG, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Leather texture */}
      <div style={S.leatherTexture} />
      {/* Gold corner ornaments */}
      <div style={{ ...S.goldCorner, top: '10px', left: '10px', borderWidth: '40px 0 0 40px' }} />
      <div style={{ ...S.goldCorner, top: '10px', right: '10px', borderWidth: '40px 40px 0 0' }} />
      <div style={{ ...S.goldCorner, bottom: '10px', left: '10px', borderWidth: '0 0 40px 40px' }} />
      <div style={{ ...S.goldCorner, bottom: '10px', right: '10px', borderWidth: '0 40px 40px 0' }} />
      {/* Content frame */}
      <div style={S.coverFrame}>
        <div style={S.coverGoldBorderOuter}>
          <div style={S.coverGoldBorderInner}>
            <div style={S.coverOrnTop}>✦ ✦ ✦</div>
            <div style={S.coverRestName}>{menu.restaurantName}</div>
            {menu.tagline && <div style={S.coverTaglineTxt}>{menu.tagline}</div>}
            <div style={S.coverOrnMid}>— ◈ —</div>
            <div style={S.coverYear}>MENU</div>
            <div style={S.coverOrnBot}>✦ ✦ ✦</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CoverRight({ menu, onOpen }) {
  return (
    <div style={{ ...S.pageContent, backgroundColor: PARCHMENT, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '18px', padding: '40px 28px' }}>
      <div style={S.fleurOrnament}>⚜</div>
      <div style={S.coverRightTitle}>Welcome</div>
      <p style={S.coverRightText}>
        A collection of our finest culinary creations, crafted with passion and tradition — served with warmth.
      </p>
      <div style={S.coverRightDivider} />
      <button style={S.openMenuBtn} onClick={onOpen}>
        Open Our Menu →
      </button>
      <p style={{ fontSize: '0.68rem', color: BROWN_L, fontStyle: 'italic' }}>or press → arrow key</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Inner book page with dishes
// ─────────────────────────────────────────────────────────────────────────────
function PageContent({ cat, pageNum, side, likedIds, onLike, mobile }) {
  if (!cat) {
    return (
      <div style={{ ...S.pageContent, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '2.8rem' }}>🍽️</span>
        <p style={{ fontStyle: 'italic', color: BROWN_L, fontFamily: 'Georgia, serif', fontSize: '0.9rem' }}>— fin —</p>
        {pageNum && <div style={side === 'left' ? S.pageNumLeft : S.pageNumRight}>— {pageNum} —</div>}
      </div>
    );
  }

  return (
    <div style={{ ...S.pageContent, overflowY: 'auto' }}>
      {/* Top decorative line */}
      <div style={S.topLineDecor} />

      {/* Category header */}
      <div style={S.catHeader}>
        <div style={S.catOrnSm}>❧</div>
        <h3 style={S.catTitle}>{cat.name}</h3>
        <div style={S.catUnderline} />
      </div>

      {/* Dish rows — print-style */}
      <div style={S.dishesList}>
        {cat.dishes.slice(0, 7).map((dish, idx) => {
          const liked = likedIds?.has(dish.id);
          return (
            <div key={idx} style={S.dishRow}>
              {/* Circular thumb */}
              <img src={dish.image} alt={dish.name} style={S.dishThumb} loading="lazy" />

              <div style={S.dishBody}>
                {/* Name + dotleader + price */}
                <div style={S.dishNameRow}>
                  <span style={S.dishName}>{dish.name}</span>
                  <span style={S.dots} aria-hidden="true">·················</span>
                  <span style={S.dishPrice}>${dish.price.toFixed(2)}</span>
                </div>
                {/* Description */}
                <p style={S.dishDesc}>{dish.description}</p>
                {/* Tags + Like */}
                <div style={S.dishFooter}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {(dish.tags || []).slice(0, 2).map((t, ti) => (
                      <span key={ti} style={S.dishTag}>{t}</span>
                    ))}
                  </div>
                  <button
                    style={{ ...S.likeBtn, color: liked ? '#c0392b' : BROWN_L }}
                    onClick={() => !liked && onLike(dish.id)}
                    title={liked ? 'Liked!' : 'Like this dish'}
                    aria-label={liked ? 'Liked' : 'Like dish'}
                  >
                    {liked ? '♥' : '♡'} {dish.likes || 0}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {cat.dishes.length > 7 && (
          <p style={{ textAlign: 'center', fontSize: '0.7rem', color: BROWN_L, fontStyle: 'italic', marginTop: '4px' }}>
            + {cat.dishes.length - 7} more items available
          </p>
        )}
      </div>

      {/* Bottom decorative line */}
      <div style={S.bottomLineDecor} />

      {/* Page number */}
      {pageNum && (
        <div style={side === 'left' ? S.pageNumLeft : S.pageNumRight}>— {pageNum} —</div>
      )}

      {/* Corner ornament */}
      <div style={side === 'left' ? S.cornerL : S.cornerR}>✦</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────
const S = {
  // Scene
  scene: {
    minHeight: '100vh',
    background: `radial-gradient(ellipse at 50% 40%, #4a2e18 0%, #1e0f06 100%)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 16px 60px',
    fontFamily: "'Playfair Display', 'Georgia', 'Times New Roman', serif",
  },
  bookWrapper: {
    position: 'relative',
    width: '100%',
    maxWidth: '920px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0',
  },
  bookShadow: {
    position: 'absolute',
    bottom: '52px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '88%',
    height: '36px',
    background: 'rgba(0,0,0,0.7)',
    borderRadius: '50%',
    filter: 'blur(22px)',
    zIndex: 0,
  },

  // The book container — needs perspective for 3D children
  book: {
    position: 'relative',
    display: 'flex',
    width: '100%',
    height: 'clamp(480px, 62vh, 620px)',
    perspective: '2500px',
    perspectiveOrigin: '50% 40%',
    boxShadow: '0 40px 80px rgba(0,0,0,0.8), 0 8px 24px rgba(0,0,0,0.5)',
    borderRadius: '3px 8px 8px 3px',
    zIndex: 1,
  },

  // Left page
  leftPage: {
    flex: 1,
    position: 'relative',
    backgroundColor: PARCHMENT_D,
    backgroundImage: `repeating-linear-gradient(
      transparent, transparent 27px,
      rgba(139,69,19,0.06) 27px, rgba(139,69,19,0.06) 28px
    )`,
    overflow: 'hidden',
    borderRight: `1px solid ${PARCHMENT_DD}`,
  },

  // Spine
  spine: {
    width: `${SPINE_W}px`,
    flexShrink: 0,
    background: `linear-gradient(to right,
      #2a1609 0%,
      #5c3520 20%,
      #8b5e3c 45%,
      #5c3520 75%,
      #2a1609 100%
    )`,
    boxShadow: 'inset 0 0 16px rgba(0,0,0,0.6), 2px 0 6px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 10,
    overflow: 'hidden',
  },
  spineRibs: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundImage: `repeating-linear-gradient(
      0deg,
      transparent,
      transparent 18px,
      rgba(0,0,0,0.15) 18px,
      rgba(0,0,0,0.15) 20px
    )`,
  },
  spineLabel: {
    color: 'rgba(220,180,120,0.6)',
    fontSize: '7px',
    letterSpacing: '2px',
    writingMode: 'vertical-rl',
    textTransform: 'uppercase',
    whiteSpace: 'pre',
    lineHeight: 1.8,
    fontFamily: 'Georgia, serif',
    zIndex: 1,
    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
  },

  // Right page
  rightPage: {
    flex: 1,
    position: 'relative',
    backgroundColor: PARCHMENT,
    backgroundImage: `repeating-linear-gradient(
      transparent, transparent 27px,
      rgba(139,69,19,0.04) 27px, rgba(139,69,19,0.04) 28px
    )`,
    overflow: 'hidden',
    borderLeft: `1px solid ${PARCHMENT_DD}`,
  },

  // Page shadows near spine
  leftSpineShadow: {
    position: 'absolute', top: 0, right: 0,
    width: '36px', height: '100%',
    background: 'linear-gradient(to left, rgba(0,0,0,0.16), transparent)',
    pointerEvents: 'none', zIndex: 5,
  },
  rightSpineShadow: {
    position: 'absolute', top: 0, left: 0,
    width: '36px', height: '100%',
    background: 'linear-gradient(to right, rgba(0,0,0,0.14), transparent)',
    pointerEvents: 'none', zIndex: 5,
  },

  // Corner fold triggers
  cornerTriggerLeft: {
    position: 'absolute', bottom: 0, left: 0,
    width: '52px', height: '52px',
    cursor: 'pointer', zIndex: 20,
    display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start',
  },
  cornerFoldLeft: {
    position: 'absolute', bottom: 0, left: 0,
    width: 0, height: 0, borderStyle: 'solid',
    borderWidth: '0 0 44px 44px',
    borderColor: `transparent transparent ${PARCHMENT_DD} transparent`,
    opacity: 0.7, transition: 'opacity 0.2s, border-width 0.2s',
    filter: `drop-shadow(1px -1px 2px rgba(0,0,0,0.2))`,
  },
  cornerArrowLeft: {
    position: 'absolute', bottom: '6px', left: '6px',
    fontSize: '14px', color: BROWN, opacity: 0.7, lineHeight: 1,
    fontFamily: 'Georgia, serif',
  },
  cornerTriggerRight: {
    position: 'absolute', bottom: 0, right: 0,
    width: '52px', height: '52px',
    cursor: 'pointer', zIndex: 20,
    display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end',
  },
  cornerFoldRight: {
    position: 'absolute', bottom: 0, right: 0,
    width: 0, height: 0, borderStyle: 'solid',
    borderWidth: '44px 44px 0 0',
    borderColor: `${PARCHMENT_DD} transparent transparent transparent`,
    opacity: 0.7, transition: 'opacity 0.2s, border-width 0.2s',
    filter: `drop-shadow(-1px -1px 2px rgba(0,0,0,0.2))`,
  },
  cornerArrowRight: {
    position: 'absolute', bottom: '6px', right: '6px',
    fontSize: '14px', color: BROWN, opacity: 0.7, lineHeight: 1,
    fontFamily: 'Georgia, serif',
  },

  // Flip overlay
  flipOverlay: {
    position: 'absolute', top: 0, height: '100%',
    transformStyle: 'preserve-3d',
    zIndex: 30,
  },
  flipForwardPos: {
    right: 0,
    width: `calc(50% - ${SPINE_W / 2}px)`,
    transformOrigin: 'left center',
  },
  flipBackwardPos: {
    left: 0,
    width: `calc(50% - ${SPINE_W / 2}px)`,
    transformOrigin: 'right center',
  },
  flipFront: {
    position: 'absolute', width: '100%', height: '100%',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    backgroundColor: PARCHMENT,
    backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, rgba(139,69,19,0.05) 27px, rgba(139,69,19,0.05) 28px)`,
    overflow: 'hidden',
  },
  flipEdgeLeft: {
    position: 'absolute', top: 0, left: 0,
    width: '6px', height: '100%',
    background: 'linear-gradient(to right, rgba(0,0,0,0.18), transparent)',
    pointerEvents: 'none',
  },
  flipEdgeRight: {
    position: 'absolute', top: 0, right: 0,
    width: '6px', height: '100%',
    background: 'linear-gradient(to left, rgba(0,0,0,0.18), transparent)',
    pointerEvents: 'none',
  },
  flipBack: {
    position: 'absolute', width: '100%', height: '100%',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    transform: 'rotateY(180deg)',
    backgroundColor: PARCHMENT_D,
    backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, rgba(139,69,19,0.06) 27px, rgba(139,69,19,0.06) 28px)`,
    overflow: 'hidden',
  },

  // Page interior layout
  pageContent: {
    padding: '22px 20px 38px',
    height: '100%',
    boxSizing: 'border-box',
    position: 'relative',
    scrollbarWidth: 'thin',
    scrollbarColor: `${PARCHMENT_DD} transparent`,
  },
  topLineDecor: {
    borderTop: `2px solid ${BROWN}`,
    borderBottom: `1px solid ${BROWN_L}`,
    height: '4px', marginBottom: '16px', opacity: 0.6,
  },
  bottomLineDecor: {
    borderTop: `1px solid ${BROWN_L}`,
    borderBottom: `2px solid ${BROWN}`,
    height: '4px', marginTop: '14px', opacity: 0.6,
  },

  // Category header
  catHeader: {
    textAlign: 'center', marginBottom: '14px',
  },
  catOrnSm: {
    fontSize: '1.1rem', color: BROWN, opacity: 0.7, marginBottom: '4px',
  },
  catTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'clamp(1rem, 2vw, 1.3rem)',
    fontWeight: '800',
    color: BROWN_D,
    margin: '2px 0 6px',
    letterSpacing: '1px',
  },
  catUnderline: {
    width: '50px', height: '2px',
    background: `linear-gradient(to right, transparent, ${BROWN}, transparent)`,
    margin: '0 auto',
  },

  // Dish list
  dishesList: {
    display: 'flex', flexDirection: 'column', gap: '10px',
  },
  dishRow: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    paddingBottom: '9px',
    borderBottom: `1px dashed rgba(139,69,19,0.18)`,
  },
  dishThumb: {
    width: '40px', height: '40px', borderRadius: '50%',
    objectFit: 'cover', flexShrink: 0,
    border: `2px solid ${BROWN}`,
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  },
  dishBody: { flex: 1, minWidth: 0 },
  dishNameRow: {
    display: 'flex', alignItems: 'baseline', gap: '4px',
    lineHeight: 1.3,
  },
  dishName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: '700', fontSize: '0.88rem',
    color: BROWN_D, flexShrink: 0, whiteSpace: 'nowrap',
  },
  dots: {
    flex: 1, overflow: 'hidden', textOverflow: 'clip',
    whiteSpace: 'nowrap', color: BROWN_L,
    fontSize: '0.82rem', letterSpacing: '2px', minWidth: '8px',
  },
  dishPrice: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: '700', color: BROWN, fontSize: '0.9rem', flexShrink: 0,
  },
  dishDesc: {
    fontStyle: 'italic', fontSize: '0.7rem', color: '#7a5a40',
    marginTop: '2px', lineHeight: '1.35',
    display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  dishFooter: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', marginTop: '3px',
  },
  dishTag: {
    display: 'inline-block', fontSize: '0.58rem', fontWeight: '700',
    padding: '1px 5px',
    backgroundColor: 'rgba(139,69,19,0.08)',
    color: BROWN, borderRadius: '2px',
    letterSpacing: '0.4px', border: `1px solid rgba(139,69,19,0.18)`,
  },
  likeBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: '0.78rem', fontFamily: 'Georgia, serif',
    padding: '1px 0', transition: 'color 0.2s, transform 0.15s',
    flexShrink: 0,
  },

  // Page numbers
  pageNumLeft: {
    position: 'absolute', bottom: '10px', right: '14px',
    fontSize: '0.72rem', color: BROWN, fontStyle: 'italic',
    letterSpacing: '2px', opacity: 0.65,
    fontFamily: 'Georgia, serif',
  },
  pageNumRight: {
    position: 'absolute', bottom: '10px', left: '14px',
    fontSize: '0.72rem', color: BROWN, fontStyle: 'italic',
    letterSpacing: '2px', opacity: 0.65,
    fontFamily: 'Georgia, serif',
  },

  // Corner ornaments
  cornerL: {
    position: 'absolute', top: '8px', right: '12px',
    fontSize: '0.7rem', color: BROWN, opacity: 0.25,
  },
  cornerR: {
    position: 'absolute', top: '8px', left: '12px',
    fontSize: '0.7rem', color: BROWN, opacity: 0.25,
  },

  // Cover styles
  leatherTexture: {
    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
    backgroundImage: `
      repeating-linear-gradient(45deg, rgba(255,255,255,0.015) 0, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 8px),
      repeating-linear-gradient(-45deg, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 8px)
    `,
    pointerEvents: 'none', zIndex: 1,
  },
  goldCorner: {
    position: 'absolute',
    width: 0, height: 0, borderStyle: 'solid',
    borderColor: `rgba(197,160,96,0.35) transparent transparent transparent`,
  },
  coverFrame: {
    zIndex: 2, width: '82%', display: 'flex', justifyContent: 'center',
  },
  coverGoldBorderOuter: {
    border: `3px solid rgba(197,160,96,0.7)`,
    padding: '8px',
    display: 'flex', justifyContent: 'center', width: '100%',
  },
  coverGoldBorderInner: {
    border: `1.5px solid rgba(197,160,96,0.45)`,
    padding: '24px 18px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
    width: '100%', textAlign: 'center',
  },
  coverOrnTop:    { color: '#c5a060', fontSize: '0.9rem', letterSpacing: '8px' },
  coverOrnMid:    { color: '#c5a060', fontSize: '0.9rem', letterSpacing: '5px', margin: '4px 0' },
  coverOrnBot:    { color: '#c5a060', fontSize: '0.9rem', letterSpacing: '8px' },
  coverRestName: {
    color: '#f5e6c8', fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'clamp(1rem, 2.5vw, 1.7rem)', fontWeight: '800',
    letterSpacing: '4px', textTransform: 'uppercase',
    textShadow: '0 2px 10px rgba(0,0,0,0.6)', lineHeight: '1.3',
  },
  coverTaglineTxt: {
    color: '#d4b896', fontSize: '0.78rem', fontStyle: 'italic', letterSpacing: '1.5px',
  },
  coverYear: {
    color: '#c5a060', fontSize: '0.72rem', letterSpacing: '5px',
    textTransform: 'uppercase',
  },

  // Cover right
  fleurOrnament: { fontSize: '2rem', color: BROWN, opacity: 0.6 },
  coverRightTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', fontWeight: '800',
    color: BROWN_D, letterSpacing: '3px',
  },
  coverRightText: {
    fontStyle: 'italic', color: '#7a5a40',
    fontSize: '0.88rem', lineHeight: '1.75',
    textAlign: 'center', maxWidth: '260px',
  },
  coverRightDivider: {
    width: '60px', height: '1.5px',
    background: `linear-gradient(to right, transparent, ${BROWN}, transparent)`,
  },
  openMenuBtn: {
    backgroundColor: BROWN, color: '#f5e6c8',
    border: `2px solid ${BROWN_D}`,
    padding: '10px 26px', borderRadius: '0',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '0.95rem', fontWeight: '700',
    cursor: 'pointer', letterSpacing: '2px',
    boxShadow: '3px 3px 0 rgba(0,0,0,0.25)',
    transition: 'transform 0.15s, box-shadow 0.15s',
  },

  // Navigation
  navRow: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%', marginTop: '22px', gap: '12px',
  },
  navBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#f5e6c8', padding: '10px 22px',
    borderRadius: '2px',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '0.88rem', cursor: 'pointer',
    letterSpacing: '1px', transition: 'all 0.2s',
  },
  spreadMeta: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
    flex: 1,
  },
  spreadLabel: {
    color: '#d4b896', fontStyle: 'italic',
    fontSize: '0.83rem', letterSpacing: '0.5px',
    fontFamily: 'Georgia, serif',
  },
  dotRow: { display: 'flex', gap: '8px', alignItems: 'center' },
  dot: {
    width: '8px', height: '8px', borderRadius: '50%',
    cursor: 'pointer', transition: 'all 0.25s',
  },
  hint: {
    color: 'rgba(197,160,96,0.38)', fontSize: '0.65rem',
    textAlign: 'center', fontStyle: 'italic',
    marginTop: '10px', letterSpacing: '0.5px',
  },
};

// Mobile styles
const MS = {
  scene: {
    minHeight: '100vh',
    background: `radial-gradient(ellipse at 50% 40%, #4a2e18 0%, #1e0f06 100%)`,
    padding: '20px 16px 40px',
    fontFamily: "'Playfair Display', Georgia, serif",
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
  page: {
    width: '100%', maxWidth: '420px',
    backgroundColor: PARCHMENT,
    backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, rgba(139,69,19,0.04) 27px, rgba(139,69,19,0.04) 28px)`,
    boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
    borderRadius: '4px',
    minHeight: '520px', overflow: 'hidden',
  },
  coverPage: {
    width: '100%', minHeight: '520px',
    backgroundColor: COVER_BG,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  navRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', maxWidth: '420px', marginTop: '18px', gap: '10px',
  },
  btn: {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#f5e6c8', padding: '9px 18px',
    borderRadius: '2px', fontFamily: 'Georgia, serif',
    fontSize: '0.88rem', cursor: 'pointer',
  },
  label: {
    color: '#d4b896', fontStyle: 'italic', fontSize: '0.83rem', flex: 1, textAlign: 'center',
  },
};
