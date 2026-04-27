// ═══════════════════════════════════════════════════════════════════
// APP.JS - Main Application Initialization
// ═══════════════════════════════════════════════════════════════════

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 ML CHECK Dashboard - Modular Version');
  console.log('📁 Files loaded: state.js, utils.js, charts.js, page1.js, page2.js, app.js');
  
  initializeApplication();
});

function initializeApplication() {
  const state = window.MLCheckState;
  const utils = window.MLCheckUtils;
  const page1 = window.MLCheckPage1;
  const page2 = window.MLCheckPage2;
  const charts = window.MLCheckCharts;
  
  // ══════════ FILE UPLOAD ══════════
  
  document.getElementById('uploadBtn').addEventListener('click', function() {
    document.getElementById('csvFile').click();
  });

  document.getElementById('csvFile').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if(!file) return;
    
    utils.toast('📂 Loading "' + file.name + '"...');
    
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: function(results) {
        if(!results.data || results.data.length === 0) {
          utils.toast('⚠ Empty / invalid CSV');
          return;
        }
        
        state.rawData = results.data;
        state.headers = results.meta.fields || Object.keys(results.data[0]);
        document.getElementById('analyzeBtn').disabled = false;
        utils.toast('✔ File loaded — click "Analyze Data"');
      },
      error: function(error) {
        utils.toast('✗ ' + error.message);
      }
    });
  });
  
  // ══════════ ANALYZE BUTTON ══════════
  
  document.getElementById('analyzeBtn').addEventListener('click', function() {
    if(!state.rawData) {
      utils.toast('⚠ Upload a CSV file first');
      return;
    }
    page1.fullAnalysis();
  });
  
  // ══════════ NOISE SLIDER (Page 1 Robustness) ══════════
  
  document.getElementById('noiseSlider').addEventListener('input', function() {
    if(!state.analysed) return;
    const acc = parseInt(document.getElementById('vAcc').textContent) || 87;
    const prec = parseInt(document.getElementById('vPrec').textContent) || 85;
    const rec = parseInt(document.getElementById('vRec').textContent) || 82;
    charts.renderRobustness(acc, prec, rec, Number(this.value));
  });
  
  // ══════════ APPLY CHANGES BUTTON (Page 2) ══════════
  
  document.getElementById('applyBtn').addEventListener('click', function() {
    if(!state.analysed) {
      utils.toast('⚠ Analyze data first');
      return;
    }
    
    // Visual feedback
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Updating...';
    
    setTimeout(() => {
      page2.refreshP2();
      btn.disabled = false;
      btn.textContent = 'Apply Changes';
      utils.toast('✔ Charts updated successfully');
    }, 150);
  });
  
  console.log('✅ Application initialized');
}

// Make switchPage globally accessible for onclick in HTML
window.switchPage = function(pageNum) {
  window.MLCheckUtils.switchPage(pageNum);
};
