'use client';

import React from 'react';

const TEMPLATES = [
  {
    id: "fine-dining",
    name: "Classic Fine Dining",
    desc: "Midnight slate background, elegant gold accents, and luxury serif typography.",
    colors: ["#0b0d10", "#181d25", "#c5a880"],
    badge: "Premium & Luxury"
  },
  {
    id: "fresh-vegan",
    name: "Fresh & Organic",
    desc: "Refreshing sage green and pure cream tones with modern botanical spacing.",
    colors: ["#f4f7f5", "#ffffff", "#3b7a57"],
    badge: "Eco & Healthy"
  },
  {
    id: "cozy-cafe",
    name: "Cozy Bakery & Cafe",
    desc: "Warm peach and latte pastel softness with rounded elements.",
    colors: ["#fbf8f5", "#ffffff", "#dd7c6c"],
    badge: "Soft & Friendly"
  },
  {
    id: "pizza-fiesta",
    name: "Pizza & Grill",
    desc: "Bold tomato red accents, paper-white cards, and thick solid outlines.",
    colors: ["#faf6f0", "#ffffff", "#d83b1c"],
    badge: "Bold & Rustic"
  },
  {
    id: "retro-diner",
    name: "Retro Diner & Neon",
    desc: "Cyberpunk navy nights, glowing neon pink highlights, and fun retro fonts.",
    colors: ["#070913", "#151934", "#ff007f"],
    badge: "Fun & Vibey"
  },
  {
    id: "book-journal",
    name: "Classic Book / Journal",
    desc: "A simulated physical book menu that folds open with warm parchment pages and center shading crease.",
    colors: ["#ece2d0", "#fdfaf2", "#8b4513"],
    badge: "Book & Story"
  }
];

export default function TemplateSelector({ selectedId, onChange }) {
  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Select Design Template</h3>
      <p style={styles.subTitle}>Instantly apply curated color palettes, layouts, and typography optimized for food themes</p>
      
      <div style={styles.grid}>
        {TEMPLATES.map((tpl) => {
          const isSelected = tpl.id === selectedId;
          return (
            <div 
              key={tpl.id} 
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Select ${tpl.name} template`}
              style={{
                ...styles.card,
                borderColor: isSelected ? '#10b981' : '#e2e8f0',
                borderWidth: isSelected ? '2px' : '1px',
                boxShadow: isSelected ? '0 10px 20px -5px rgba(16, 185, 129, 0.2)' : '0 4px 6px -1px rgba(0,0,0,0.05)',
                transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
              }}
              onClick={() => onChange(tpl.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(tpl.id); } }}
            >
              {/* Theme Preview Dot Indicators */}
              <div style={styles.colorsRow}>
                {tpl.colors.map((c, i) => (
                  <span 
                    key={i} 
                    style={{
                      ...styles.colorDot,
                      backgroundColor: c,
                      border: i === 0 && tpl.id === 'fresh-vegan' ? '1px solid #cbd5e1' : 'none'
                    }} 
                  />
                ))}
                <span style={styles.badge}>{tpl.badge}</span>
              </div>

              {/* Title & Desc */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h4 style={{
                  ...styles.cardTitle,
                  color: isSelected ? '#10b981' : '#0f172a'
                }}>{tpl.name}</h4>
                {isSelected && (
                  <span style={styles.appliedChip}>Applied ✓</span>
                )}
              </div>
              <p style={styles.cardDesc}>{tpl.desc}</p>

              {/* Mini Preview Section */}
              <div style={{ ...styles.previewBox, backgroundColor: tpl.colors[0] }}>
                <div style={{
                  ...styles.previewHeader,
                  color: tpl.id === 'fine-dining' || tpl.id === 'retro-diner' ? '#ffffff' : '#1e293b'
                }}>
                  <div style={{ fontSize: '9px', fontWeight: 'bold' }}>MENU</div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <div style={{ width: '8px', height: '2px', backgroundColor: tpl.colors[2] }} />
                    <div style={{ width: '8px', height: '2px', backgroundColor: tpl.colors[2] }} />
                  </div>
                </div>
                <div style={{ 
                  ...styles.previewItem, 
                  backgroundColor: tpl.colors[1],
                  border: tpl.id === 'pizza-fiesta' ? '1px solid #000' : 'none',
                  borderRadius: tpl.id === 'fine-dining' ? '1px' : tpl.id === 'fresh-vegan' ? '8px' : '4px'
                }}>
                  <div style={{ width: '60%', height: '5px', backgroundColor: tpl.colors[2], borderRadius: '2px' }} />
                  <div style={{ width: '30%', height: '4px', backgroundColor: '#e2e8f0', marginTop: '4px', borderRadius: '1px' }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginBottom: '30px',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subTitle: {
    fontSize: '0.85rem',
    color: '#64748b',
    marginTop: '4px',
    marginBottom: '20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderStyle: 'solid',
    borderRadius: '16px',
    padding: '18px',
    cursor: 'pointer',
    transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '200px',
    outline: 'none',
  },
  appliedChip: {
    fontSize: '0.65rem',
    fontWeight: '700',
    color: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    border: '1px solid rgba(16, 185, 129, 0.25)',
    padding: '2px 7px',
    borderRadius: '12px',
    letterSpacing: '0.3px',
    whiteSpace: 'nowrap',
  },
  colorsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '14px',
  },
  colorDot: {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  badge: {
    marginLeft: 'auto',
    fontSize: '0.68rem',
    fontWeight: 'bold',
    padding: '2px 8px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderRadius: '12px',
  },
  cardTitle: {
    fontSize: '0.98rem',
    fontWeight: 'bold',
    transition: 'color 0.2s',
  },
  cardDesc: {
    fontSize: '0.8rem',
    color: '#64748b',
    marginTop: '6px',
    lineHeight: '1.4',
    flexGrow: 1,
    marginBottom: '14px',
  },
  previewBox: {
    height: '60px',
    borderRadius: '8px',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    overflow: 'hidden',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.03)',
  },
  previewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewItem: {
    padding: '5px',
    marginTop: '4px',
  }
};
