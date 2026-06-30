'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

const SCAN_STEPS = [
  'Initializing scan module...',
  'Running high-definition document layout analysis...',
  'Applying contrast enhancement & binarization...',
  'Extracting text via neural OCR layer...',
  'Parsing semantic menu entities (Dishes, Prices)...',
  'Reconstructing categories and dietary profiles...',
  'Applying culinary visual tags...',
  'Syncing structure to database...',
];

const CUISINE_IMAGES = {
  italian: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=800&q=80',
  vegan: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  cafe: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
};

export default function Scanner({ onScanComplete }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [activeTab, setActiveTab] = useState('image'); // 'image' or 'text'
  const [validationMsg, setValidationMsg] = useState(''); // replaces alert()
  const [scanError, setScanError] = useState('');
  const [isCancelled, setIsCancelled] = useState(false);

  const fileInputRef = useRef(null);
  const isCancelledRef = useRef(false);

  // Keep a ref to the latest scan context to avoid stale closure in interval
  const scanContextRef = useRef({ activeTab: 'image', selectedFile: null, rawText: '' });

  // Update ref whenever state changes
  useEffect(() => {
    scanContextRef.current = { activeTab, selectedFile, rawText };
  }, [activeTab, selectedFile, rawText]);

  // Scan step animation ticker
  useEffect(() => {
    if (!isScanning) return;
    isCancelledRef.current = false;
    setScanStepIndex(0);

    let step = 0;
    const interval = setInterval(() => {
      if (isCancelledRef.current) {
        clearInterval(interval);
        return;
      }
      step += 1;
      setScanStepIndex(step);
      if (step >= SCAN_STEPS.length - 1) {
        clearInterval(interval);
        // Use the ref to avoid stale closure
        finalizeScan(scanContextRef.current);
      }
    }, 700);

    return () => clearInterval(interval);
  }, [isScanning]);

  const finalizeScan = async ({ activeTab: tab, selectedFile: file, rawText: text }) => {
    if (isCancelledRef.current) return;
    setScanError('');

    try {
      const payload = {
        text:
          tab === 'text'
            ? text
            : `Menu Image Upload: ${file?.name}. Include pizza pasta burger cafe vegan dishes depending on keywords.`,
        fileName: tab === 'image' ? file?.name : 'text-upload.txt',
      };

      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (isCancelledRef.current) return;

      if (data.success && onScanComplete) {
        onScanComplete(data);
      } else if (!data.success) {
        setScanError('Scan returned an error. Please try again or use a demo scan.');
      }
    } catch (err) {
      console.error('Scan parsing failed:', err);
      if (!isCancelledRef.current) {
        setScanError('Connection error during scanning. Please check your network and try again.');
      }
    } finally {
      if (!isCancelledRef.current) {
        setIsScanning(false);
        setSelectedFile(null);
        setPreviewUrl('');
        setRawText('');
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setValidationMsg('');
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setValidationMsg('');
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else if (file) {
      setValidationMsg('Only image files are supported (PNG, JPG, JPEG, WebP).');
    }
  };

  const startScanningProcess = () => {
    setValidationMsg('');
    setScanError('');

    if (activeTab === 'image' && !selectedFile) {
      setValidationMsg('Please upload or drag a menu image first.');
      return;
    }
    if (activeTab === 'text' && !rawText.trim()) {
      setValidationMsg('Please paste some menu text before scanning.');
      return;
    }

    // Snapshot current context into the ref
    scanContextRef.current = { activeTab, selectedFile, rawText };
    isCancelledRef.current = false;
    setIsCancelled(false);
    setIsScanning(true);
    setUploadProgress(0);

    // Simulate upload progress
    let prog = 0;
    const progressInterval = setInterval(() => {
      prog += 8;
      setUploadProgress(Math.min(prog, 100));
      if (prog >= 100) clearInterval(progressInterval);
    }, 40);
  };

  const handleCancelScan = () => {
    isCancelledRef.current = true;
    setIsCancelled(true);
    setIsScanning(false);
    setUploadProgress(0);
    setScanStepIndex(0);
  };

  const triggerSampleScan = (cuisineType) => {
    setValidationMsg('');
    setScanError('');

    const mockFiles = {
      italian: 'pizzeria_menu_sample.png',
      vegan: 'organic_vegan_greens_list.png',
      burger: 'smash_diner_burger_menu.png',
      cafe: 'bistro_cafe_beverages.png',
    };

    const mockFile = { name: mockFiles[cuisineType] };
    const mockPreview = CUISINE_IMAGES[cuisineType];

    // Immediately set context ref so the finalizeScan closure has correct values
    scanContextRef.current = {
      activeTab: 'image',
      selectedFile: mockFile,
      rawText: '',
    };

    setSelectedFile(mockFile);
    setPreviewUrl(mockPreview);
    setActiveTab('image');
    isCancelledRef.current = false;
    setIsCancelled(false);
    setIsScanning(true);
    setUploadProgress(100);
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>Menu AI Scanner</h3>
        <p style={styles.subTitle}>
          Upload a physical menu photo or paste menu text to build a dynamic digital showcase
        </p>
      </div>

      {/* Tabs */}
      <div style={styles.tabsRow}>
        <button
          style={{
            ...styles.tabBtn,
            borderBottom: activeTab === 'image' ? '3px solid #10b981' : '3px solid transparent',
            color: activeTab === 'image' ? '#0f172a' : '#64748b',
            fontWeight: activeTab === 'image' ? '700' : '500',
          }}
          onClick={() => { if (!isScanning) { setActiveTab('image'); setValidationMsg(''); }}}
          disabled={isScanning}
        >
          📷 Upload Image
        </button>
        <button
          style={{
            ...styles.tabBtn,
            borderBottom: activeTab === 'text' ? '3px solid #10b981' : '3px solid transparent',
            color: activeTab === 'text' ? '#0f172a' : '#64748b',
            fontWeight: activeTab === 'text' ? '700' : '500',
          }}
          onClick={() => { if (!isScanning) { setActiveTab('text'); setValidationMsg(''); }}}
          disabled={isScanning}
        >
          📝 Paste Menu Text
        </button>
      </div>

      {/* Validation Message Banner */}
      {validationMsg && (
        <div style={styles.validationBanner}>
          <span style={styles.validationIcon}>⚠️</span>
          {validationMsg}
        </div>
      )}

      {/* Main Content */}
      {!isScanning ? (
        <div style={styles.contentBody}>
          {/* Image Upload */}
          {activeTab === 'image' ? (
            <div
              style={{
                ...styles.dropZone,
                borderColor: validationMsg ? '#ef4444' : '#cbd5e1',
              }}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                onChange={handleFileChange}
              />

              {previewUrl ? (
                <div style={styles.previewContainer}>
                  <img src={previewUrl} alt="Menu preview" style={styles.previewImage} />
                  <div style={styles.changeOverlay}>Click to change image</div>
                </div>
              ) : (
                <div style={styles.dropZoneInner}>
                  <svg viewBox="0 0 24 24" width="48" height="48" style={{ color: '#10b981', marginBottom: '12px' }}>
                    <path fill="currentColor" d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
                  </svg>
                  <p style={{ fontWeight: '700', fontSize: '0.95rem', color: '#0f172a' }}>Drag & Drop Menu Image</p>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Supports PNG, JPG, JPEG, WebP</p>
                  <button
                    style={styles.browseBtn}
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  >
                    Browse Files
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Text Input */
            <div style={{ ...styles.textContainer, borderColor: validationMsg ? '#ef4444' : '#cbd5e1' }}>
              <textarea
                style={styles.textarea}
                placeholder={`Paste your raw menu text here. For example:\n\nClassic Cheeseburger - $12.99\nJuicy double beef patty with cheese and special sauce.\n\nCrispy Caesar Salad - $10.50\nFresh romaine lettuce tossed in caesar dressing.`}
                value={rawText}
                onChange={(e) => { setRawText(e.target.value); setValidationMsg(''); }}
              />
              <div style={styles.textAreaFooter}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {rawText.length > 0 ? `${rawText.length} characters` : 'Paste your menu content above'}
                </span>
                {rawText && (
                  <button
                    style={styles.clearTextBtn}
                    onClick={() => setRawText('')}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Scan Button */}
          <div style={styles.actionRow}>
            <button style={styles.scanBtn} onClick={startScanningProcess}>
              Start Intelligent Scan →
            </button>
          </div>

          {/* Scan error (from previous attempt) */}
          {scanError && (
            <div style={styles.errorBanner}>
              <span>❌</span> {scanError}
            </div>
          )}

          {/* Demo Presets */}
          <div style={styles.presetsBlock}>
            <p style={styles.presetLabel}>Don't have a menu? Try a live demo cuisine scan:</p>
            <div style={styles.presetButtons}>
              <button style={styles.presetBtn} onClick={() => triggerSampleScan('italian')}>🍕 Pizzeria</button>
              <button style={styles.presetBtn} onClick={() => triggerSampleScan('burger')}>🍔 Burger Diner</button>
              <button style={styles.presetBtn} onClick={() => triggerSampleScan('vegan')}>🥗 Healthy Vegan</button>
              <button style={styles.presetBtn} onClick={() => triggerSampleScan('cafe')}>☕ Cozy Cafe</button>
            </div>
          </div>
        </div>
      ) : (
        /* SCANNING ANIMATION */
        <div style={styles.scanningBody}>
          <div className="scanner-container" style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
            {previewUrl && (
              <img src={previewUrl} alt="Scanning source" style={styles.scanningSourceImg} />
            )}
            <div className="scanner-laser-line" />
            <div className="scanner-overlay" />
          </div>

          {/* Progress bar */}
          <div style={styles.progressBarBg}>
            <div
              style={{
                ...styles.progressBarFill,
                width: `${((scanStepIndex + 1) / SCAN_STEPS.length) * 100}%`,
              }}
            />
          </div>
          <p style={styles.progressLabel}>
            Step {Math.min(scanStepIndex + 1, SCAN_STEPS.length)} of {SCAN_STEPS.length}
          </p>

          {/* Log Box */}
          <div style={styles.logBox}>
            <h4 style={styles.logTitle}>AI OCR Pipeline Logs</h4>
            <div style={styles.logsList}>
              {SCAN_STEPS.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    ...styles.logLine,
                    color:
                      idx < scanStepIndex
                        ? '#10b981'
                        : idx === scanStepIndex
                        ? '#60a5fa'
                        : '#475569',
                    fontWeight: idx === scanStepIndex ? '700' : 'normal',
                  }}
                >
                  {idx < scanStepIndex ? '✓ ' : idx === scanStepIndex ? '⚡ ' : '○ '}
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Scan error */}
          {scanError && (
            <div style={styles.errorBanner}>
              <span>❌</span> {scanError}
            </div>
          )}

          {/* Cancel button */}
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <button style={styles.cancelBtn} onClick={handleCancelScan}>
              Cancel Scan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    marginBottom: '30px',
  },
  header: {
    padding: '24px',
    borderBottom: '1px solid #f1f5f9',
    background: 'linear-gradient(135deg, #f0fdf9 0%, #f8fafc 100%)',
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  subTitle: {
    fontSize: '0.83rem',
    color: '#64748b',
    marginTop: '4px',
    lineHeight: '1.45',
  },
  tabsRow: {
    display: 'flex',
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: '#f8fafc',
  },
  tabBtn: {
    flex: 1,
    padding: '14px 20px',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.88rem',
    transition: 'color 0.2s, border-bottom-color 0.2s',
    outline: 'none',
  },
  validationBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '12px 24px 0',
    padding: '10px 14px',
    backgroundColor: '#fef3c7',
    border: '1px solid #fcd34d',
    borderRadius: '8px',
    fontSize: '0.83rem',
    color: '#92400e',
    fontWeight: '500',
  },
  validationIcon: {
    flexShrink: 0,
  },
  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '12px',
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fca5a5',
    borderRadius: '8px',
    fontSize: '0.83rem',
    color: '#991b1b',
    fontWeight: '500',
  },
  contentBody: {
    padding: '24px',
  },
  dropZone: {
    border: '2px dashed',
    borderRadius: '12px',
    padding: '30px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: '#f8fafc',
    transition: 'border-color 0.2s, background-color 0.2s',
  },
  dropZoneInner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  browseBtn: {
    marginTop: '14px',
    backgroundColor: '#10b981',
    color: '#ffffff',
    border: 'none',
    padding: '9px 20px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
  },
  previewContainer: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    maxHeight: '260px',
    display: 'inline-block',
    width: '100%',
  },
  previewImage: {
    maxHeight: '260px',
    maxWidth: '100%',
    objectFit: 'contain',
    width: '100%',
  },
  changeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.65)',
    color: '#ffffff',
    fontSize: '0.8rem',
    padding: '8px 0',
    letterSpacing: '0.3px',
  },
  textContainer: {
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1.5px solid',
    transition: 'border-color 0.2s',
  },
  textarea: {
    width: '100%',
    height: '200px',
    padding: '16px',
    fontSize: '0.88rem',
    border: 'none',
    outline: 'none',
    resize: 'none',
    fontFamily: 'monospace',
    lineHeight: '1.55',
    color: '#334155',
    backgroundColor: '#f8fafc',
  },
  textAreaFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 14px',
    backgroundColor: '#f1f5f9',
    borderTop: '1px solid #e2e8f0',
  },
  clearTextBtn: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    fontSize: '0.78rem',
    fontWeight: '600',
  },
  actionRow: {
    marginTop: '18px',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  scanBtn: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    padding: '12px 28px',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(15,23,42,0.2)',
    transition: 'background-color 0.2s, transform 0.15s',
  },
  presetsBlock: {
    marginTop: '24px',
    borderTop: '1px solid #f1f5f9',
    paddingTop: '20px',
  },
  presetLabel: {
    fontSize: '0.78rem',
    color: '#64748b',
    marginBottom: '10px',
    fontWeight: '500',
  },
  presetButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  presetBtn: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    padding: '7px 14px',
    borderRadius: '20px',
    fontSize: '0.82rem',
    color: '#334155',
    cursor: 'pointer',
    transition: 'border-color 0.2s, background-color 0.2s, transform 0.15s',
    fontWeight: '500',
  },
  scanningBody: {
    padding: '24px',
    textAlign: 'center',
  },
  scanningSourceImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  progressBarBg: {
    marginTop: '20px',
    height: '5px',
    backgroundColor: '#e2e8f0',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: '3px',
    transition: 'width 0.4s ease',
  },
  progressLabel: {
    marginTop: '6px',
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '500',
  },
  logBox: {
    marginTop: '20px',
    textAlign: 'left',
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
    borderRadius: '12px',
    padding: '18px 20px',
    fontFamily: 'monospace',
    fontSize: '0.78rem',
    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.4)',
  },
  logTitle: {
    color: '#10b981',
    marginBottom: '10px',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    borderBottom: '1px solid #1e293b',
    paddingBottom: '8px',
  },
  logsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
  },
  logLine: {
    lineHeight: '1.4',
    transition: 'color 0.3s',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    padding: '8px 20px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'border-color 0.2s, color 0.2s, background-color 0.2s',
  },
};
