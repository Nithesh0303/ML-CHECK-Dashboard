// ═══════════════════════════════════════════════════════════════════
// PAGE2.JS - What-If Analysis Page Logic
// ═══════════════════════════════════════════════════════════════════

window.MLCheckPage2 = {
  
  // Setup Page 2 sliders and feature selector
  setupPage2Sliders: function() {
    this.populateFeatureSelector();
    document.getElementById('applyBtn').disabled = false;
  },
  
  // Full Page 2 refresh
  refreshP2: function() {
    const state = window.MLCheckState;
    if(!state.analysed) return;
    
    this.renderBA();
    window.MLCheckCharts.renderStability();
    window.MLCheckCharts.renderSHAP();
    window.MLCheckCharts.renderLIME();
    this.computeModelBehaviorDiagnostics();
  },
  
  // ══════════ FEATURE SELECTOR ══════════
  
  populateFeatureSelector: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    const list = document.getElementById('featureCheckboxList');
    list.innerHTML = '';
    
    if(state.numericHeaders.length === 0){
      list.innerHTML = '<div style="font-size:9px;color:#aaa;text-align:center;padding:8px;">No numeric columns found</div>';
      return;
    }

    // Initialize with first 3 features
    state.selectedFeatures = state.numericHeaders.slice(0, Math.min(3, state.numericHeaders.length));
    
    state.numericHeaders.forEach((col, index) => {
      const item = document.createElement('div');
      item.className = 'feature-checkbox-item';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `feat-check-${index}`;
      checkbox.value = col;
      checkbox.checked = state.selectedFeatures.includes(col);
      
      const label = document.createElement('label');
      label.htmlFor = `feat-check-${index}`;
      label.textContent = col;
      
      checkbox.addEventListener('change', () => {
        if(checkbox.checked){
          if(state.selectedFeatures.length >= state.MAX_FEATURES){
            checkbox.checked = false;
            utils.toast(`⚠ Maximum ${state.MAX_FEATURES} features allowed`);
            return;
          }
          state.selectedFeatures.push(col);
        } else {
          state.selectedFeatures = state.selectedFeatures.filter(f => f !== col);
        }
        
        this.updateFeatureCount();
        this.updateFeatureSliders();
        this.updateCheckboxStates();
      });
      
      item.appendChild(checkbox);
      item.appendChild(label);
      list.appendChild(item);
    });
    
    this.updateFeatureCount();
    this.updateCheckboxStates();
    
    // Create sliders for selected features
    this.updateFeatureSliders();
    
    document.getElementById('featureSelector').style.display = 'block';
  },
  
  updateFeatureCount: function() {
    const state = window.MLCheckState;
    const countEl = document.getElementById('featureCount');
    countEl.textContent = `${state.selectedFeatures.length}/${state.MAX_FEATURES} selected`;
  },
  
  updateCheckboxStates: function() {
    const state = window.MLCheckState;
    const atLimit = state.selectedFeatures.length >= state.MAX_FEATURES;
    
    state.numericHeaders.forEach((col, index) => {
      const checkbox = document.getElementById(`feat-check-${index}`);
      const item = checkbox.parentElement;
      
      if(atLimit && !checkbox.checked){
        item.classList.add('disabled');
        checkbox.disabled = true;
      } else {
        item.classList.remove('disabled');
        checkbox.disabled = false;
      }
    });
  },
  
  updateFeatureSliders: function() {
    const state = window.MLCheckState;
    
    // Clear existing sliders
    const sliderContainer = document.querySelector('.p2-left .panel');
    const existingSliders = sliderContainer.querySelectorAll('.sl-row');
    existingSliders.forEach(slider => slider.remove());
    
    // Get reference points
    const applyBtn = document.getElementById('applyBtn');
    
    // Create sliders for each selected feature
    state.selectedFeatures.forEach((col, index) => {
      const sliderRow = document.createElement('div');
      sliderRow.className = 'sl-row';
      
      const label = document.createElement('span');
      label.className = 'sl-label';
      label.textContent = col + ':';
      
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'slider-track';
      slider.id = `sl${index + 1}`;
      slider.min = '0';
      slider.max = '10';
      slider.step = '0.1';
      slider.value = '5';
      
      const valueDisplay = document.createElement('span');
      valueDisplay.className = 'sl-val';
      valueDisplay.id = `sv${index + 1}`;
      valueDisplay.textContent = '—';
      
      sliderRow.appendChild(label);
      sliderRow.appendChild(slider);
      sliderRow.appendChild(valueDisplay);
      
      sliderContainer.insertBefore(sliderRow, applyBtn);
      
      this.setupIndividualSlider(slider, valueDisplay, col, index);
    });
    
    // Re-compute if already analyzed
    if(state.analysed){
      this.renderBA();
      window.MLCheckCharts.renderStability();
      window.MLCheckCharts.renderSHAP();
      window.MLCheckCharts.renderLIME();
      this.computeModelBehaviorDiagnostics();
    }
  },
  
  setupIndividualSlider: function(slider, valueDisplay, columnName, index) {
    const state = window.MLCheckState;
    const data = state.rawData.map(r=> Number(r[columnName])).filter(v=> !isNaN(v));
    
    if(data.length > 0){
      const mn = Math.min(...data);
      const mx = Math.max(...data);
      const mid = +((mn + mx) / 2).toFixed(2);
      slider.min = mn;
      slider.max = mx;
      slider.step = +((mx - mn) / 200).toFixed(3) || 0.1;
      slider.value = mid;
      valueDisplay.textContent = mid;
    }
    
    // Only update value display, not charts
    slider.addEventListener('input', function(){
      valueDisplay.textContent = +(Number(this.value)).toFixed(2);
    });
  },
  
  // ══════════ PREDICTIONS ══════════
  
  computeBefore: function() {
    const state = window.MLCheckState;
    if(state.selectedFeatures.length === 0) return { cls:'Class A', prob:78 };
    
    // Use real ML model if available
    if(window.MLCheckML && window.MLCheckML.model) {
      // Get mean values for all numeric features
      const features = state.numericHeaders.map(col => {
        const data = state.rawData.map(r => Number(r[col])).filter(v => !isNaN(v));
        return data.length > 0 ? data.reduce((a,b) => a+b, 0) / data.length : 0;
      });
      
      const prediction = window.MLCheckML.predictWithLabel(features);
      return { cls: prediction.class, prob: prediction.probability };
    }
    
    // Fallback to simulated prediction
    const col0 = state.selectedFeatures[0];
    const data = state.rawData.map(r=> Number(r[col0])).filter(v=> !isNaN(v));
    const mean = data.reduce((a,b)=>a+b,0)/data.length;
    const mn = Math.min(...data), mx = Math.max(...data);
    const norm = mx>mn ? ((mean-mn)/(mx-mn))*100 : 50;
    const prob = Math.round(55 + norm*0.35);
    const classes = [...new Set(state.rawData.map(r=> r[state.targetCol]))].filter(v=> v!=null && v!=='');
    return { cls: classes[0] || 'Class A', prob };
  },
  
  computeAfter: function() {
    const state = window.MLCheckState;
    if(state.selectedFeatures.length === 0) return { cls:'Class A', prob:78 };
    
    const sliderVals = [];
    state.selectedFeatures.forEach((col, index) => {
      const slider = document.getElementById(`sl${index + 1}`);
      if(slider) sliderVals.push(Number(slider.value));
    });
    
    // Use real ML model if available
    if(window.MLCheckML && window.MLCheckML.model) {
      // Build feature vector with slider values and means for other features
      const features = state.numericHeaders.map(col => {
        const selectedIdx = state.selectedFeatures.indexOf(col);
        if(selectedIdx !== -1) {
          // Use slider value for selected features
          return sliderVals[selectedIdx] || 0;
        } else {
          // Use mean for unselected features
          const data = state.rawData.map(r => Number(r[col])).filter(v => !isNaN(v));
          return data.length > 0 ? data.reduce((a,b) => a+b, 0) / data.length : 0;
        }
      });
      
      const prediction = window.MLCheckML.predictWithLabel(features);
      return { cls: prediction.class, prob: prediction.probability };
    }
    
    // Fallback to simulated prediction
    let shift = 0;
    state.selectedFeatures.forEach((col,i)=>{
      const data = state.rawData.map(r=> Number(r[col])).filter(v=> !isNaN(v));
      if(data.length===0) return;
      const mn = Math.min(...data), mx = Math.max(...data);
      const range = mx-mn || 1;
      const norm = (sliderVals[i]-mn)/range;
      shift += (norm - 0.5) * 20;
    });

    const before = this.computeBefore();
    let afterProb = Math.min(97, Math.max(55, before.prob + shift));
    afterProb = Math.round(afterProb);

    const classes = [...new Set(state.rawData.map(r=> r[state.targetCol]))].filter(v=> v!=null && v!=='');
    const cls = afterProb > before.prob ? (classes[1] || 'Class B') : (classes[0] || 'Class A');
    return { cls, prob: afterProb };
  },
  
  renderBA: function() {
    const bef = this.computeBefore();
    const aft = this.computeAfter();

    const cardB = document.getElementById('cardBefore');
    cardB.className = 'ba-card blue';
    cardB.innerHTML = `<div class="ba-pred">Prediction: <strong>${bef.cls}</strong></div>
                       <div class="ba-prob">Probability: <strong>${bef.prob}%</strong></div>`;

    const cardA = document.getElementById('cardAfter');
    cardA.className = 'ba-card red';
    cardA.innerHTML = `<div class="ba-pred">Prediction: <strong>${aft.cls}</strong></div>
                       <div class="ba-prob">Probability: <strong>${aft.prob}%</strong></div>`;
  },
  
  // ══════════ MODEL BEHAVIOR DIAGNOSTICS ══════════
  
  computeModelBehaviorDiagnostics: function() {
    const state = window.MLCheckState;
    if(!state.analysed || !state.rawData) return;

    const before = this.computeBefore();
    const after = this.computeAfter();
    
    const probChange = Math.abs(after.prob - before.prob);
    const classFlipped = before.cls !== after.cls;
    
    const sliderPositions = this.getSliderPositions();
    
    // FI - Feature Influence
    const fiScore = this.computeFeatureInfluence(sliderPositions, probChange);
    this.updateBehaviorIndicator('mbFI', fiScore);
    
    // S - Stability
    const stabilityScore = this.computeStability(probChange, classFlipped);
    this.updateBehaviorIndicator('mbS', stabilityScore);
    
    // H - Hyper-sensitivity
    const hyperScore = this.computeHyperSensitivity(sliderPositions, probChange);
    this.updateBehaviorIndicator('mbH', hyperScore);
    
    // M - Margin
    const marginScore = this.computeMargin(after.prob);
    this.updateBehaviorIndicator('mbM', marginScore);
    
    // C - Consistency
    const consistencyScore = this.computeConsistency(sliderPositions);
    this.updateBehaviorIndicator('mbC', consistencyScore);
    
    // M2 - Monotonicity
    const monotonicityScore = this.computeMonotonicity(sliderPositions, before, after);
    this.updateBehaviorIndicator('mbM2', monotonicityScore);
    
    // T - Trust (weighted average)
    const trustScore = Math.round((stabilityScore + consistencyScore + marginScore) / 3);
    this.updateBehaviorIndicator('mbT', trustScore);
    this.updateBehaviorIndicator('mbT2', trustScore);
    this.updateBehaviorIndicator('mbT3', trustScore);
  },
  
  getSliderPositions: function() {
    const state = window.MLCheckState;
    return state.selectedFeatures.map((col, i) => {
      const slider = document.getElementById(`sl${i + 1}`);
      if(!slider) return 0.5;
      const mn = Number(slider.min);
      const mx = Number(slider.max);
      const val = Number(slider.value);
      return (val - mn) / (mx - mn || 1);
    });
  },
  
  computeFeatureInfluence: function(positions, probChange) {
    const avgDeviation = positions.reduce((sum, p) => sum + Math.abs(p - 0.5), 0) / positions.length;
    if(avgDeviation < 0.2 && probChange > 10) return 0;
    if(avgDeviation < 0.3 && probChange > 15) return 50;
    return 100;
  },
  
  computeStability: function(probChange, classFlipped) {
    if(classFlipped) return 0;
    if(probChange < 5) return 100;
    if(probChange < 15) return 50;
    return 0;
  },
  
  computeHyperSensitivity: function(positions, probChange) {
    const avgDeviation = positions.reduce((sum, p) => sum + Math.abs(p - 0.5), 0) / positions.length;
    const sensitivity = avgDeviation > 0 ? probChange / avgDeviation : 0;
    if(sensitivity < 0.2) return 100;
    if(sensitivity < 0.5) return 50;
    return 0;
  },
  
  computeMargin: function(prob) {
    const distance = Math.abs(prob - 50);
    if(distance > 25) return 100;
    if(distance > 10) return 50;
    return 0;
  },
  
  computeConsistency: function(positions) {
    const allAbove = positions.every(p => p >= 0.5);
    const allBelow = positions.every(p => p <= 0.5);
    if(allAbove || allBelow) return 100;
    const mixed = positions.filter(p => p >= 0.5).length / positions.length;
    if(mixed > 0.6 && mixed < 0.8) return 50;
    return 0;
  },
  
  computeMonotonicity: function(positions, before, after) {
    const avgPos = positions.reduce((a,b) => a + b, 0) / positions.length;
    const probIncreased = after.prob > before.prob;
    const sliderIncreased = avgPos > 0.5;
    if(probIncreased === sliderIncreased) return 100;
    return 0;
  },
  
  updateBehaviorIndicator: function(id, score) {
    const el = document.getElementById(id);
    if(!el) return;

    el.classList.remove('mb-neutral','mb-stable','mb-moderate','mb-sensitive','mb-unstable');

    if(score === 100) el.classList.add('mb-stable');
    else if(score === 50) el.classList.add('mb-moderate');
    else el.classList.add('mb-unstable');
  }
  
};

console.log('✓ Page 2 loaded');
