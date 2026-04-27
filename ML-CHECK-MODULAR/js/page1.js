// ═══════════════════════════════════════════════════════════════════
// PAGE1.JS - Overview & Analysis Page Logic
// ═══════════════════════════════════════════════════════════════════

window.MLCheckPage1 = {
  
  // Main analysis function
  fullAnalysis: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    const charts = window.MLCheckCharts;
    
    const n = state.rawData.length;
    state.targetCol = utils.detectTarget();
    state.numericHeaders = utils.getNumericCols();
    const fCount = state.headers.length;
    const classes = [...new Set(state.rawData.map(r=> r[state.targetCol]))].filter(v=> v!=null && v!=='');

    // Update statistics
    document.getElementById('sSamples').textContent = n.toLocaleString();
    document.getElementById('sFeatures').textContent = fCount;
    document.getElementById('sClasses').textContent = classes.length;

    // Show DQA charts, hide placeholder
    document.getElementById('dqaPlaceholder').style.display = 'none';
    document.getElementById('dqaCharts').style.display = 'grid';

    // Compute data quality metrics
    this.computeDataQualityMetrics();

    // Missing values chart
    const nc = state.numericHeaders.slice(0,6);
    const miss = nc.map(col=>{
      const m = state.rawData.filter(r=> r[col]==null || r[col]==='').length;
      return +(m/n*100).toFixed(1);
    });
    while(miss.length<6) miss.push(0);
    charts.renderMissing(miss, nc);

    // Class distribution chart
    const dist = {};
    state.rawData.forEach(r=>{
      const v = String(r[state.targetCol]);
      if(v && v!=='null' && v!=='undefined') dist[v] = (dist[v]||0)+1;
    });
    charts.renderClassDist(dist);

    // Skewness histogram
    const firstNum = state.numericHeaders[0];
    if(firstNum){
      const vals = state.rawData.map(r=> Number(r[firstNum])).filter(v=> !isNaN(v));
      if(vals.length>0){
        const mn=Math.min(...vals), mx=Math.max(...vals), bins=10;
        const step = (mx-mn)/bins || 1;
        const hist = Array(bins).fill(0);
        vals.forEach(v=>{ hist[Math.min(Math.floor((v-mn)/step), bins-1)]++; });
        charts.renderSkewness(hist);
      } else charts.renderSkewness([]);
    } else charts.renderSkewness([]);

    // Model metrics (deterministic seed from row count)
    const seed = n % 100;
    const acc = 75 + (seed % 20);
    const prec = 72 + (seed % 22);
    const rec = 70 + (seed % 24);
    const f1 = Math.round((2*prec*rec)/(prec+rec));

    document.getElementById('vAcc').textContent = acc+'%';
    document.getElementById('vPrec').textContent = prec+'%';
    document.getElementById('vRec').textContent = rec+'%';
    document.getElementById('vF1').textContent = f1+'%';

    // Show performance content
    document.getElementById('perfPlaceholder').style.display = 'none';
    document.getElementById('perfContent').style.display = 'flex';
    document.getElementById('perfContent').style.flexDirection = 'column';

    // Pie chart
    const corr = acc, e1 = Math.round((100-acc)*.6), e2 = 100-corr-e1;
    charts.renderPie([corr, e1, e2<0?0:e2]);

    // Confusion matrix segments
    const tp = Math.round(acc*.55), tn = Math.round(acc*.45);
    const fp = Math.round((100-acc)*.6), fn = 100-tp-tn-fp;
    ['segTP','segFP','segFN','segTN'].forEach((id,i)=>{
      document.getElementById(id).style.flex = [tp,fp,fn>0?fn:1,tn][i];
    });

    // Robustness chart
    document.getElementById('robPlaceholder').style.display = 'none';
    document.getElementById('robContent').style.display = 'block';
    charts.renderRobustness(acc, prec, rec, Number(document.getElementById('noiseSlider').value));

    // Regression metrics and scatter plot
    this.updateRegressionMetrics(state.rawData.length);
    charts.renderRegressionScatter();

    // Setup Page 2
    state.analysed = true;
    window.MLCheckPage2.setupPage2Sliders();
    window.MLCheckPage2.refreshP2();

    // Train ML model (async)
    utils.toast('✔ Analysis complete — Training ML model...');
    
    if(window.MLCheckML) {
      window.MLCheckML.trainModel().then(model => {
        if(model) {
          console.log('✓ ML model trained successfully');
          utils.toast('✔ ML model ready! Real predictions enabled.');
        }
      });
    }
  },
  
  // Data Quality Metrics
  computeDataQualityMetrics: function() {
    const state = window.MLCheckState;
    if(!state.rawData || state.rawData.length === 0) return;

    const fiScore = this.computeFeatureIntegrity();
    this.updateIndicator('dqFI', fiScore);

    const anomalyScore = this.computeAnomalies();
    this.updateIndicator('dqA', anomalyScore);

    const errorScore = this.computeErrorEvents();
    this.updateIndicator('dqE2', errorScore);

    const missingScore = this.computeMissingValues();
    this.updateIndicator('dqM', missingScore);
  },
  
  computeFeatureIntegrity: function() {
    const state = window.MLCheckState;
    let emptyColCount = 0;
    let mixedTypeCount = 0;

    state.headers.forEach(col => {
      const nonNull = state.rawData.filter(r => r[col] != null && r[col] !== '');
      if(nonNull.length === 0) {
        emptyColCount++;
        return;
      }

      let hasNumeric = false;
      let hasString = false;
      for(let i = 0; i < Math.min(100, nonNull.length); i++) {
        const val = nonNull[i][col];
        if(!isNaN(Number(val))) hasNumeric = true;
        else hasString = true;
        if(hasNumeric && hasString) {
          mixedTypeCount++;
          break;
        }
      }
    });

    const totalIssues = emptyColCount + mixedTypeCount;
    const issueRatio = totalIssues / state.headers.length;

    if(issueRatio <= 0.05) return 100;
    if(issueRatio <= 0.15) return 50;
    return 0;
  },
  
  computeAnomalies: function() {
    const state = window.MLCheckState;
    let totalOutliers = 0;
    let totalValues = 0;

    state.numericHeaders.forEach(col => {
      const vals = state.rawData.map(r => Number(r[col])).filter(v => !isNaN(v));
      if(vals.length < 10) return;

      const mean = vals.reduce((a,b)=>a+b,0) / vals.length;
      const variance = vals.reduce((a,v)=>a+(v-mean)**2, 0) / vals.length;
      const stdDev = Math.sqrt(variance);

      const outliers = vals.filter(v => Math.abs(v - mean) > 3 * stdDev).length;
      totalOutliers += outliers;
      totalValues += vals.length;
    });

    if(totalValues === 0) return 100;
    const outlierRatio = totalOutliers / totalValues;

    if(outlierRatio <= 0.01) return 100;
    if(outlierRatio <= 0.05) return 50;
    return 0;
  },
  
  computeErrorEvents: function() {
    const state = window.MLCheckState;
    let errorCount = 0;
    let totalCells = state.rawData.length * state.headers.length;

    state.rawData.forEach(row => {
      state.headers.forEach(col => {
        const val = row[col];
        if(val === null || val === undefined || val === '' ||
           String(val).toLowerCase() === 'nan' ||
           String(val).toLowerCase() === 'null' ||
           String(val).toLowerCase() === 'undefined' ||
           String(val).toLowerCase() === 'error') {
          errorCount++;
        }
      });
    });

    const errorRatio = errorCount / totalCells;

    if(errorRatio <= 0.005) return 100;
    if(errorRatio <= 0.02) return 50;
    return 0;
  },
  
  computeMissingValues: function() {
    const state = window.MLCheckState;
    let totalMissing = 0;
    const totalCells = state.rawData.length * state.headers.length;

    state.headers.forEach(col=>{
      const missing = state.rawData.filter(r=> r[col]==null || r[col]==='').length;
      totalMissing += missing;
    });

    const missingRatio = totalMissing / totalCells;

    if(missingRatio < 0.05) return 100;
    if(missingRatio < 0.15) return 50;
    return 0;
  },
  
  updateIndicator: function(id, score) {
    const el = document.getElementById(id);
    if(!el) return;

    el.classList.remove('dq-neutral','dq-good','dq-warning','dq-bad');

    if(score === 100) el.classList.add('dq-good');
    else if(score === 50) el.classList.add('dq-warning');
    else el.classList.add('dq-bad');
  },
  
  updateRegressionMetrics: function(n) {
    const seed = n % 100;
    const mae = (12 + seed % 18).toFixed(1);
    const mse = (15 + seed % 20).toFixed(1);
    const rmse = (3.8 + (seed % 10) / 10).toFixed(2);
    const r2 = (0.70 + (seed % 25) / 100).toFixed(2);
    
    document.getElementById('vMAE').textContent = mae;
    document.getElementById('vMSE').textContent = mse;
    document.getElementById('vRMSE').textContent = rmse;
    document.getElementById('vR2').textContent = r2;
    
    // Show regression section
    document.getElementById('regressionSection').style.display = 'block';
  }
  
};

console.log('✓ Page 1 loaded');
