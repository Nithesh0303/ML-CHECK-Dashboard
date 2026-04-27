// ═══════════════════════════════════════════════════════════════════
// STATE.JS - Global State Management
// ═══════════════════════════════════════════════════════════════════

// Global state object
window.MLCheckState = {
  // Raw data from CSV
  rawData: null,
  headers: [],
  targetCol: '',
  analysed: false,
  
  // Numeric columns
  numericHeaders: [],
  
  // Feature selection
  MAX_FEATURES: 8,
  selectedFeatures: [],
  
  // Chart instances (Chart.js objects)
  C: {}
};

console.log('✓ State initialized');
