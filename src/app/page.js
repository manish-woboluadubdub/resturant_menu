'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Scanner from '@/components/Scanner';
import TemplateSelector from '@/components/TemplateSelector';
import styles from './page.module.css';

// ─── Dish Modal ──────────────────────────────────────────────
function DishModal({ mode, initialValues, onSave, onClose }) {
  const [form, setForm] = useState({
    name: initialValues?.name || '',
    price: initialValues?.price !== undefined ? String(initialValues.price) : '',
    description: initialValues?.description || '',
    image: initialValues?.image || '',
  });
  const [imgError, setImgError] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'image') setImgError(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const price = parseFloat(form.price) || 0;
    onSave({
      name: form.name.trim(),
      price,
      description: form.description.trim(),
      image: form.image.trim() ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    });
  };

  const previewSrc = form.image.trim() ||
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

  // Escape key to close
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalTitle}>
          {mode === 'add' ? '✨ Add New Dish' : '✏️ Edit Dish'}
        </div>
        <div className={styles.modalSubtitle}>
          {mode === 'add'
            ? 'Fill in the details for the new dish below.'
            : 'Update the details for this dish.'}
        </div>

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Dish Name *</label>
            <input
              className={styles.formInput}
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. Truffle Risotto"
              required
              autoFocus
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Price ($)</label>
            <input
              className={styles.formInput}
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange('price', e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Description</label>
            <textarea
              className={styles.formTextarea}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Freshly prepared with premium local ingredients."
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Image URL</label>
            <input
              className={styles.formInput}
              type="url"
              value={form.image}
              onChange={(e) => handleChange('image', e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
            {!imgError ? (
              <img
                src={previewSrc}
                alt="preview"
                className={styles.imagePreview}
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                style={{
                  height: '80px',
                  borderRadius: '10px',
                  border: '1.5px dashed #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#94a3b8',
                  fontSize: '0.8rem',
                  marginTop: '6px',
                }}
              >
                Invalid image URL — default will be used
              </div>
            )}
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.btnSecondary} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.btnPrimary}>
              {mode === 'add' ? 'Add Dish' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Category Modal ───────────────────────────────────────────
function CategoryModal({ mode, initialValue, onSave, onClose, existingNames }) {
  const [value, setValue] = useState(initialValue || '');
  const [error, setError] = useState('');

  // Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    if (mode === 'add' && existingNames?.some(n => n.toLowerCase() === trimmed.toLowerCase())) {
      setError('A category with this name already exists.');
      return;
    }
    setError('');
    onSave(trimmed);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalTitle}>
          {mode === 'add' ? '📂 Add Category' : '✏️ Rename Category'}
        </div>
        <div className={styles.modalSubtitle}>
          {mode === 'add'
            ? 'Give this section a name, e.g. Starters, Mains, Desserts.'
            : 'Enter a new name for this category.'}
        </div>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Category Name *</label>
            <input
              className={styles.formInput}
              type="text"
              value={value}
              onChange={(e) => { setValue(e.target.value); setError(''); }}
              placeholder="e.g. Appetizers"
              required
              autoFocus
              style={error ? { borderColor: '#ef4444' } : {}}
            />
            {error && (
              <span style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>{error}</span>
            )}
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.btnSecondary} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.btnPrimary}>
              {mode === 'add' ? 'Add Category' : 'Rename'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ─────────────────────────────────────
function DeleteConfirmModal({ type, targetName, onConfirm, onClose }) {
  // Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modalCard}
        style={{ maxWidth: '400px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalTitle}>🗑️ Confirm Delete</div>
        <div className={styles.modalSubtitle} style={{ marginBottom: '8px' }}>
          {type === 'category'
            ? `Delete category "${targetName}" and all its dishes?`
            : `Remove "${targetName}" from the menu?`}
        </div>
        <p
          style={{
            fontSize: '0.82rem',
            color: '#ef4444',
            marginBottom: '24px',
          }}
        >
          This action cannot be undone.
        </p>
        <div className={styles.modalActions}>
          <button className={styles.btnSecondary} onClick={onClose}>
            Cancel
          </button>
          <button className={styles.btnDanger} onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────
export default function Home() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('scan');
  const [restaurantName, setRestaurantName] = useState('');
  const [tagline, setTagline] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('fine-dining');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Modal states
  const [dishModal, setDishModal] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  // Track unsaved changes
  const [hasUnsaved, setHasUnsaved] = useState(false);

  // Fetch latest menu on mount
  useEffect(() => {
    async function fetchLatestMenu() {
      try {
        const res = await fetch('/api/menu');
        const data = await res.json();
        if (data.success && data.menu) {
          loadMenuIntoState(data.menu);
          setActiveTab('edit');
        }
      } catch (err) {
        console.error('Failed to load initial menu:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchLatestMenu();
  }, []);

  const loadMenuIntoState = (menu) => {
    setActiveMenu(menu);
    setRestaurantName(menu.restaurantName || '');
    setTagline(menu.tagline || '');
    setCategories(menu.categories || []);
    setSelectedTemplate(menu.templateId || 'fine-dining');
  };

  const handleScanComplete = (scannedData) => {
    setRestaurantName(scannedData.restaurantName);
    setTagline(scannedData.tagline || '');
    setCategories(scannedData.categories || []);
    setSelectedTemplate(scannedData.templateId || 'fine-dining');
    setActiveTab('edit');
    setActiveMenu({ ...scannedData, _id: scannedData._id || 'temp' });
    setHasUnsaved(true);
  };

  // ── Category actions ──
  const handleAddCategory = () => {
    setCategoryModal({ mode: 'add' });
  };

  const handleRenameCategory = (index) => {
    setCategoryModal({ mode: 'rename', catIndex: index });
  };

  const handleDeleteCategory = (index) => {
    setDeleteConfirm({
      type: 'category',
      catIndex: index,
      targetName: categories[index].name,
    });
  };

  const handleSaveCategory = (name) => {
    if (categoryModal.mode === 'add') {
      setCategories([...categories, { name, dishes: [] }]);
    } else {
      const updated = [...categories];
      updated[categoryModal.catIndex].name = name;
      setCategories(updated);
    }
    setCategoryModal(null);
    setHasUnsaved(true);
  };

  // ── Dish actions ──
  const handleAddDish = (catIndex) => {
    setDishModal({ mode: 'add', catIndex });
  };

  const handleEditDish = (catIndex, dishIndex) => {
    const dish = categories[catIndex].dishes[dishIndex];
    setDishModal({
      mode: 'edit',
      catIndex,
      dishIndex,
      initialValues: {
        name: dish.name,
        price: dish.price,
        description: dish.description,
        image: dish.image,
      },
    });
  };

  const handleDeleteDish = (catIndex, dishIndex) => {
    setDeleteConfirm({
      type: 'dish',
      catIndex,
      dishIndex,
      targetName: categories[catIndex].dishes[dishIndex].name,
    });
  };

  const handleSaveDish = (values) => {
    const { catIndex, dishIndex, mode } = dishModal;
    const updated = [...categories];

    if (mode === 'add') {
      const price = parseFloat(values.price) || 0;
      const newDish = {
        id: `dish_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        name: values.name,
        price,
        description: values.description,
        tags: price > 18 ? ['Signature'] : ['Chef Special'],
        image:
          values.image ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
        likes: 0,
      };
      updated[catIndex].dishes = [...updated[catIndex].dishes, newDish];
    } else {
      const existing = updated[catIndex].dishes[dishIndex];
      updated[catIndex].dishes[dishIndex] = {
        ...existing,
        name: values.name,
        price: parseFloat(values.price) || 0,
        description: values.description,
        image:
          values.image ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      };
    }

    setCategories(updated);
    setDishModal(null);
    setHasUnsaved(true);
  };

  const handleDuplicateDish = (catIndex, dishIndex) => {
    const dish = categories[catIndex].dishes[dishIndex];
    const updated = [...categories];
    const duplicate = {
      ...dish,
      id: `dish_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: `${dish.name} (Copy)`,
    };
    updated[catIndex].dishes = [
      ...updated[catIndex].dishes.slice(0, dishIndex + 1),
      duplicate,
      ...updated[catIndex].dishes.slice(dishIndex + 1),
    ];
    setCategories(updated);
    setHasUnsaved(true);
  };

  const handleConfirmDelete = () => {
    const { type, catIndex, dishIndex } = deleteConfirm;
    if (type === 'category') {
      setCategories(categories.filter((_, idx) => idx !== catIndex));
    } else {
      const updated = [...categories];
      updated[catIndex].dishes = updated[catIndex].dishes.filter(
        (_, idx) => idx !== dishIndex
      );
      setCategories(updated);
    }
    setDeleteConfirm(null);
  };

  // ── Save ──
  const handleSaveMenu = async () => {
    setIsSaving(true);
    setSaveStatus('Saving menu...');
    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeMenu?._id !== 'temp' ? activeMenu?._id : undefined,
          restaurantName,
          tagline,
          templateId: selectedTemplate,
          categories,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveMenu(data.menu);
        setSaveStatus('✓ Saved successfully!');
        setHasUnsaved(false);
        setTimeout(() => setSaveStatus(''), 3000);
      } else {
        setSaveStatus('Failed to save: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('Connection error — using local demo cache.');
    } finally {
      setIsSaving(false);
    }
  };

  // ── Stats ──
  const getTotalLikes = () =>
    categories.reduce(
      (sum, cat) => sum + cat.dishes.reduce((s, d) => s + (d.likes || 0), 0),
      0
    );

  const getTotalDishes = () =>
    categories.reduce((sum, cat) => sum + (cat.dishes || []).length, 0);

  // ── Loading screen ──
  if (isLoading) {
    return (
      <div style={inlineStyles.loadingScreen}>
        <div style={inlineStyles.spinner} />
        <p style={{ marginTop: '12px', color: '#64748b', fontSize: '0.95rem' }}>
          Loading DishCraft Dashboard…
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* ── Navbar ── */}
      <nav className={styles.navbar}>
        <div style={inlineStyles.navBrand}>
          <span style={inlineStyles.navLogo}>🍽️ DishCraft</span>
          <span style={inlineStyles.navSub}>AI Menu Platform</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {hasUnsaved && activeMenu && (
            <span style={inlineStyles.unsavedBadge}>● Unsaved</span>
          )}
          {activeMenu && (
            <a
              href={activeMenu._id !== 'temp' ? `/menu/${activeMenu._id}` : '#'}
              target={activeMenu._id !== 'temp' ? '_blank' : undefined}
              rel="noopener noreferrer"
              style={{
                ...inlineStyles.viewLiveBtn,
                opacity: activeMenu._id === 'temp' ? 0.5 : 1,
                cursor: activeMenu._id === 'temp' ? 'not-allowed' : 'pointer',
              }}
              onClick={activeMenu._id === 'temp' ? (e) => e.preventDefault() : undefined}
              title={activeMenu._id === 'temp' ? 'Save your menu first to get a live URL' : 'Open live customer menu'}
            >
              View Live Menu ↗
            </a>
          )}
        </div>
      </nav>

      {/* ── Main ── */}
      <main className={styles.main}>
        <div className={styles.panelGrid}>
          {/* Left column */}
          <div className={styles.leftCol}>
            {/* Stats card */}
            {activeMenu && (
              <div style={inlineStyles.statsCard}>
                <h4 style={inlineStyles.statsCardTitle}>Menu Summary</h4>
                <div style={inlineStyles.statsGrid}>
                  <div style={inlineStyles.statBox}>
                    <span style={inlineStyles.statVal}>{getTotalDishes()}</span>
                    <span style={inlineStyles.statLbl}>Active Dishes</span>
                  </div>
                  <div style={inlineStyles.statBox}>
                    <span style={inlineStyles.statVal}>{categories.length}</span>
                    <span style={inlineStyles.statLbl}>Categories</span>
                  </div>
                  <div style={inlineStyles.statBox}>
                    <span style={inlineStyles.statVal}>{getTotalLikes()} ❤️</span>
                    <span style={inlineStyles.statLbl}>Customer Likes</span>
                  </div>
                </div>
              </div>
            )}

            {/* Sidebar tab navigation */}
            <div style={inlineStyles.sidebarNav}>
              <button
                style={{
                  ...inlineStyles.sidebarBtn,
                  backgroundColor: activeTab === 'scan' ? '#10b981' : '#ffffff',
                  color: activeTab === 'scan' ? '#ffffff' : '#334155',
                }}
                onClick={() => setActiveTab('scan')}
              >
                📷 Upload &amp; Scan Menu
              </button>
              <button
                style={{
                  ...inlineStyles.sidebarBtn,
                  backgroundColor: activeTab === 'edit' ? '#10b981' : '#ffffff',
                  color: activeTab === 'edit' ? '#ffffff' : '#334155',
                  opacity: !activeMenu ? 0.5 : 1,
                  cursor: !activeMenu ? 'not-allowed' : 'pointer',
                }}
                onClick={() => setActiveTab('edit')}
                disabled={!activeMenu}
              >
                ✏️ Edit Dishes &amp; Details
              </button>
            </div>

            {/* Template Selector */}
            {activeTab === 'edit' && (
              <div style={{ marginTop: '10px' }}>
                <TemplateSelector
                  selectedId={selectedTemplate}
                  onChange={(id) => setSelectedTemplate(id)}
                />
              </div>
            )}
          </div>

          {/* Right column */}
          <div className={styles.rightCol}>
            {/* Scanner tab */}
            {activeTab === 'scan' && (
              <>
                {/* Welcome hero — shown when no menu exists yet */}
                {!activeMenu && (
                  <div style={inlineStyles.heroCard}>
                    <div style={inlineStyles.heroEmoji}>🍽️</div>
                    <h2 style={inlineStyles.heroTitle}>Welcome to DishCraft</h2>
                    <p style={inlineStyles.heroDesc}>
                      Upload a photo of any physical menu or paste raw menu text below.
                      Our AI scanner will extract every dish, price, and category and
                      turn it into a beautiful digital menu in seconds.
                    </p>
                    <div style={inlineStyles.heroFeatures}>
                      <span style={inlineStyles.heroFeature}>📷 Image OCR</span>
                      <span style={inlineStyles.heroFeature}>📝 Text parsing</span>
                      <span style={inlineStyles.heroFeature}>🎨 6 design themes</span>
                      <span style={inlineStyles.heroFeature}>❤️ Customer likes</span>
                    </div>
                  </div>
                )}
                <Scanner onScanComplete={handleScanComplete} />
              </>
            )}

            {/* Editor tab */}
            {activeTab === 'edit' && activeMenu && (
              <div style={inlineStyles.editorCard}>
                {/* Save header row */}
                <div style={inlineStyles.editorHeaderRow}>
                  <h3 style={inlineStyles.editorTitle}>Menu Content Builder</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {saveStatus && (
                      <span
                        style={{
                          ...inlineStyles.saveStatus,
                          color: saveStatus.startsWith('✓')
                            ? '#059669'
                            : '#ef4444',
                        }}
                      >
                        {saveStatus}
                      </span>
                    )}
                    <button
                      style={inlineStyles.saveBtn}
                      onClick={handleSaveMenu}
                      disabled={isSaving}
                    >
                      {isSaving ? 'Saving…' : 'Save All Changes'}
                    </button>
                  </div>
                </div>

                {/* Restaurant info */}
                <div style={inlineStyles.inputGroup}>
                  <label style={inlineStyles.inputLabel}>Restaurant Name</label>
                  <input
                    type="text"
                    style={inlineStyles.textInput}
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    placeholder="Enter Restaurant Name"
                  />
                </div>

                <div style={inlineStyles.inputGroup}>
                  <label style={inlineStyles.inputLabel}>Subheading / Tagline</label>
                  <input
                    type="text"
                    style={inlineStyles.textInput}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="E.g., Wood-fired gourmet pizza and pasta"
                  />
                </div>

                {/* Categories section */}
                <div style={inlineStyles.categoriesSection}>
                  <div style={inlineStyles.sectionHeaderRow}>
                    <h4 style={inlineStyles.sectionSubtitle}>
                      Categories &amp; Dishes
                    </h4>
                    <button
                      style={inlineStyles.addCategoryBtn}
                      onClick={handleAddCategory}
                    >
                      + Add Category
                    </button>
                  </div>

                  {categories.length === 0 ? (
                    <div style={inlineStyles.emptyCategories}>
                      <p>
                        No categories yet. Click &ldquo;+ Add Category&rdquo; to start building your menu layout.
                      </p>
                    </div>
                  ) : (
                    categories.map((cat, catIdx) => (
                      <div key={catIdx} style={inlineStyles.categoryCard}>
                        {/* Category header */}
                        <div style={inlineStyles.categoryHeader}>
                          <span style={inlineStyles.categoryCardTitle}>
                            {cat.name}
                          </span>
                          <div style={inlineStyles.categoryBtnGroup}>
                            <button
                              style={inlineStyles.catActionBtn}
                              onClick={() => handleRenameCategory(catIdx)}
                            >
                              Rename
                            </button>
                            <button
                              style={{ ...inlineStyles.catActionBtn, color: '#ef4444' }}
                              onClick={() => handleDeleteCategory(catIdx)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {/* Dishes list */}
                        <div style={inlineStyles.dishesList}>
                          {cat.dishes.length === 0 ? (
                            <p style={inlineStyles.emptyDishesMsg}>
                              No dishes yet. Click &ldquo;+ Add Dish&rdquo; below.
                            </p>
                          ) : (
                            cat.dishes.map((dish, dishIdx) => (
                              <div key={dishIdx} style={inlineStyles.dishRow}>
                                <img
                                  src={dish.image}
                                  alt={dish.name}
                                  style={inlineStyles.dishRowThumb}
                                />
                                <div style={inlineStyles.dishRowDetails}>
                                  <div style={inlineStyles.dishRowHeader}>
                                    <span style={inlineStyles.dishRowName}>
                                      {dish.name}
                                    </span>
                                    <span style={inlineStyles.dishRowPrice}>
                                      ${dish.price.toFixed(2)}
                                    </span>
                                  </div>
                                  <p style={inlineStyles.dishRowDesc}>
                                    {dish.description || 'No description provided.'}
                                  </p>
                                </div>
                                <div style={inlineStyles.dishRowActions}>
                                  <button
                                    style={inlineStyles.dishRowBtn}
                                    onClick={() => handleEditDish(catIdx, dishIdx)}
                                    title="Edit dish"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    style={{ ...inlineStyles.dishRowBtn, color: '#8b5cf6' }}
                                    onClick={() => handleDuplicateDish(catIdx, dishIdx)}
                                    title="Duplicate dish"
                                  >
                                    Copy
                                  </button>
                                  <button
                                    style={{
                                      ...inlineStyles.dishRowBtn,
                                      color: '#ef4444',
                                    }}
                                    onClick={() => handleDeleteDish(catIdx, dishIdx)}
                                    title="Delete dish"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                          <button
                            style={inlineStyles.addDishBtn}
                            onClick={() => handleAddDish(catIdx)}
                          >
                            + Add Dish to {cat.name}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Modals ── */}
      {dishModal && (
        <DishModal
          mode={dishModal.mode}
          initialValues={dishModal.initialValues}
          onSave={handleSaveDish}
          onClose={() => setDishModal(null)}
        />
      )}

      {categoryModal && (
        <CategoryModal
          mode={categoryModal.mode}
          initialValue={
            categoryModal.mode === 'rename'
              ? categories[categoryModal.catIndex]?.name
              : ''
          }
          existingNames={categories.map(c => c.name)}
          onSave={handleSaveCategory}
          onClose={() => setCategoryModal(null)}
        />
      )}

      {deleteConfirm && (
        <DeleteConfirmModal
          type={deleteConfirm.type}
          targetName={deleteConfirm.targetName}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  );
}

// ─── Inline styles (non-layout, non-responsive) ───────────────
const inlineStyles = {
  loadingScreen: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #cbd5e1',
    borderTopColor: '#10b981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  navBrand: {
    display: 'flex',
    flexDirection: 'column',
  },
  navLogo: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  unsavedBadge: {
    fontSize: '0.72rem',
    fontWeight: '700',
    color: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    border: '1px solid rgba(245, 158, 11, 0.25)',
    padding: '3px 10px',
    borderRadius: '20px',
    letterSpacing: '0.3px',
  },
  heroCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '20px',
    padding: '40px 32px',
    marginBottom: '24px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
    background: 'linear-gradient(135deg, #f0fdf9 0%, #f8fafc 60%, #f0f4ff 100%)',
  },
  heroEmoji: {
    fontSize: '3.5rem',
    marginBottom: '16px',
    display: 'block',
  },
  heroTitle: {
    fontSize: '1.6rem',
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: '12px',
    letterSpacing: '-0.5px',
  },
  heroDesc: {
    fontSize: '0.92rem',
    color: '#64748b',
    lineHeight: '1.7',
    maxWidth: '480px',
    margin: '0 auto 20px',
  },
  heroFeatures: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'center',
  },
  heroFeature: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '20px',
    padding: '5px 14px',
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#475569',
  },
  navSub: {
    fontSize: '0.72rem',
    color: '#64748b',
    fontWeight: '500',
    letterSpacing: '0.5px',
  },
  viewLiveBtn: {
    backgroundColor: '#10b981',
    color: '#ffffff',
    fontWeight: '600',
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    textDecoration: 'none',
    boxShadow: '0 2px 4px rgba(16, 185, 129, 0.15)',
  },
  statsCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
  },
  statsCardTitle: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '16px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
    textAlign: 'center',
  },
  statBox: {
    display: 'flex',
    flexDirection: 'column',
  },
  statVal: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#0f172a',
  },
  statLbl: {
    fontSize: '0.68rem',
    color: '#64748b',
    marginTop: '4px',
    fontWeight: '500',
  },
  sidebarNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  sidebarBtn: {
    padding: '14px 20px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'background-color 0.2s, color 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  editorCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
  },
  editorHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '20px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  editorTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  saveBtn: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  saveStatus: {
    fontSize: '0.82rem',
    fontWeight: '600',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '16px',
  },
  inputLabel: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#475569',
  },
  textInput: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.9rem',
    outline: 'none',
    color: '#1e293b',
    fontFamily: 'inherit',
  },
  categoriesSection: {
    marginTop: '32px',
  },
  sectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  sectionSubtitle: {
    fontSize: '0.95rem',
    fontWeight: 'bold',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  addCategoryBtn: {
    backgroundColor: '#f1f5f9',
    border: '1px solid #e2e8f0',
    color: '#334155',
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  emptyCategories: {
    border: '2px dashed #e2e8f0',
    borderRadius: '12px',
    padding: '40px 20px',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '0.9rem',
  },
  categoryCard: {
    border: '1px solid #f1f5f9',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
  },
  categoryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '10px',
  },
  categoryCardTitle: {
    fontWeight: 'bold',
    fontSize: '1.05rem',
    color: '#0f172a',
  },
  categoryBtnGroup: {
    display: 'flex',
    gap: '8px',
  },
  catActionBtn: {
    background: 'none',
    border: 'none',
    fontSize: '0.78rem',
    color: '#64748b',
    fontWeight: '600',
    cursor: 'pointer',
  },
  dishesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  emptyDishesMsg: {
    fontSize: '0.82rem',
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  dishRow: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '10px',
    gap: '12px',
  },
  dishRowThumb: {
    width: '48px',
    height: '48px',
    objectFit: 'cover',
    borderRadius: '6px',
    flexShrink: 0,
  },
  dishRowDetails: {
    flexGrow: 1,
    minWidth: 0,
  },
  dishRowHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  dishRowName: {
    fontWeight: '600',
    fontSize: '0.88rem',
    color: '#0f172a',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  dishRowPrice: {
    fontWeight: 'bold',
    fontSize: '0.88rem',
    color: '#10b981',
    marginLeft: '6px',
    flexShrink: 0,
  },
  dishRowDesc: {
    fontSize: '0.78rem',
    color: '#64748b',
    marginTop: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  dishRowActions: {
    display: 'flex',
    gap: '8px',
    flexShrink: 0,
  },
  dishRowBtn: {
    background: 'none',
    border: 'none',
    fontSize: '0.78rem',
    color: '#3b82f6',
    fontWeight: '600',
    cursor: 'pointer',
  },
  addDishBtn: {
    marginTop: '8px',
    background: 'none',
    border: '1px dashed #cbd5e1',
    borderRadius: '8px',
    padding: '8px',
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#475569',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'center',
  },
};
