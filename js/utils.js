// ═══════════════════════════════════════════════════════════════════
// UTILS.JS - Helper Functions
// ═══════════════════════════════════════════════════════════════════

window.MLCheckUtils = {
  
  // Toast notification
  toast: function(message) {
    const t = document.getElementById('toast');
    t.textContent = message;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2400);
  },
  
  // Destroy chart instance
  kill: function(chartId) {
    const state = window.MLCheckState;
    if(state.C[chartId]) {
      state.C[chartId].destroy();
      delete state.C[chartId];
    }
  },
  
  // Page switching
  switchPage: function(pageNum) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById('page' + pageNum).classList.add('active');
    document.querySelectorAll('.tab')[pageNum - 1].classList.add('active');
  },
  
  // Detect target column
  detectTarget: function() {
    const state = window.MLCheckState;
    const low = state.headers.map(h => h.toLowerCase());
    const i = low.findIndex(n => 
      n.includes('target') || n.includes('label') || 
      n.includes('class') || n.includes('output')
    );
    return i >= 0 ? state.headers[i] : state.headers[state.headers.length - 1];
  },
  
  // Get numeric columns
  getNumericCols: function() {
    const state = window.MLCheckState;
    return state.headers.filter(h => {
      return state.rawData.slice(0, Math.min(40, state.rawData.length))
        .some(r => r[h] != null && r[h] !== '' && !isNaN(Number(r[h])));
    });
  }
  
};

console.log('✓ Utils loaded');
