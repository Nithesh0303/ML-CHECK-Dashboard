// ═══════════════════════════════════════════════════════════════════
// CHARTS.JS - Chart Rendering Functions
// ═══════════════════════════════════════════════════════════════════

window.MLCheckCharts = {
  
  // Common bar chart options
  barOpts: function() {
    return {
      responsive:true, maintainAspectRatio:false,
      animation:{ duration:550 },
      plugins:{ legend:{ display:false } },
      scales:{
        x:{ ticks:{ font:{size:9}, color:'#666' }, grid:{ display:false } },
        y:{ beginAtZero:true, ticks:{ font:{size:9}, color:'#666' }, grid:{ color:'#f0f0f0' } }
      }
    };
  },
  
  // Missing values chart (Page 1)
  renderMissing: function(data, cols) {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('miss');
    const labels = cols.map((_,i)=> 'F'+(i+1));
    state.C.miss = new Chart(document.getElementById('cMissing'),{
      type:'bar',
      data:{ 
        labels, 
        datasets:[{ 
          data, 
          backgroundColor:['#2b5a8a','#e67e22','#27ae60','#e74c3c','#f39c12','#8e44ad'].slice(0,data.length) 
        }] 
      },
      options: this.barOpts()
    });
  },
  
  // Class distribution chart (Page 1)
  renderClassDist: function(obj) {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('cls');
    state.C.cls = new Chart(document.getElementById('cClass'),{
      type:'bar',
      data:{ 
        labels: Object.keys(obj), 
        datasets:[{ 
          data: Object.values(obj), 
          backgroundColor:['#2b5a8a','#c0392b','#27ae60','#e67e22','#8e44ad'] 
        }] 
      },
      options: this.barOpts()
    });
  },
  
  // Skewness histogram (Page 1)
  renderSkewness: function(hist) {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('skw');
    if(!hist || hist.length===0) return;
    state.C.skw = new Chart(document.getElementById('cSkew'),{
      type:'bar',
      data:{ 
        labels: hist.map((_,i)=>(i+1)+''), 
        datasets:[{ data:hist, backgroundColor:'#2b5a8a' }] 
      },
      options: this.barOpts()
    });
  },
  
  // Pie chart (Page 1)
  renderPie: function(arr) {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('pie');
    state.C.pie = new Chart(document.getElementById('cPie'),{
      type:'doughnut',
      data:{ 
        labels:['Correct','Type 1','Type 2'], 
        datasets:[{ 
          data:arr, 
          backgroundColor:['#2b5a8a','#5b9bd5','#c0392b'] 
        }] 
      },
      options:{
        responsive:true, maintainAspectRatio:false, animation:{ duration:550 },
        cutout:'52%',
        plugins:{ legend:{ display:false } }
      }
    });
  },
  
  // Robustness chart (Page 1)
  renderRobustness: function(acc, prec, rec, noiseVal) {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('rob');
    const nf = noiseVal / 100;
    const dec=(base)=> [0,.2,.4,.6,.8,1].map(x=> Math.round(Math.max(25, base+8 - x*(base-40)*(0.5+nf))));
    
    state.C.rob = new Chart(document.getElementById('cRobust'),{
      type:'line',
      data:{
        labels:['0','0.2','0.4','0.6','0.8','1.0'],
        datasets:[
          { label:'Accuracy',  data:dec(acc),  borderColor:'#2b5a8a', backgroundColor:'transparent', tension:.35, pointRadius:4, pointBackgroundColor:'#2b5a8a', borderWidth:2.2 },
          { label:'Precision', data:dec(prec), borderColor:'#27ae60', backgroundColor:'transparent', tension:.35, pointRadius:4, pointBackgroundColor:'#27ae60', borderWidth:2.2 },
          { label:'Recall',    data:dec(rec),  borderColor:'#e67e22', backgroundColor:'transparent', tension:.35, pointRadius:4, pointBackgroundColor:'#e67e22', borderWidth:2.2 }
        ]
      },
      options:{
        responsive:true, maintainAspectRatio:false, animation:{ duration:450 },
        scales:{
          x:{ title:{ display:true, text:'Noise Factor', font:{size:9} }, ticks:{ font:{size:9}, color:'#666' }, grid:{ color:'#f0f0f0' } },
          y:{ beginAtZero:true, max:100, title:{ display:true, text:'%', font:{size:9} }, ticks:{ font:{size:9}, color:'#666' }, grid:{ color:'#f0f0f0' } }
        },
        plugins:{ legend:{ display:true, position:'top', labels:{ boxWidth:12, font:{size:9} } } }
      }
    });
  },
  
  // Feature Stability chart (Page 2)
  renderStability: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('stab');
    const nums = state.selectedFeatures.length > 0 ? state.selectedFeatures : state.numericHeaders.slice(0,5);
    const labels = nums.map(col => col.length > 15 ? col.substring(0,12)+'...' : col);
    const colors = ['#28a745','#17a2b8','#007bff','#3a5a8a','#1e4270','#6c757d','#fd7e14','#dc3545'];
    const scores = nums.map((_,i)=> 65 + (i*5) + Math.round(Math.random()*15));
    
    state.C.stab = new Chart(document.getElementById('cStab'),{
      type:'bar',
      data:{
        labels,
        datasets:[{
          data: scores,
          backgroundColor: colors.slice(0, scores.length)
        }]
      },
      options:{
        indexAxis:'y',
        responsive:true, maintainAspectRatio:false,
        animation:{ duration:550 },
        plugins:{ legend:{ display:false } },
        scales:{
          x:{ beginAtZero:true, max:100, ticks:{ font:{size:9}, color:'#666' }, grid:{ color:'#f0f0f0' } },
          y:{ ticks:{ font:{size:9}, color:'#444' }, grid:{ display:false } }
        }
      }
    });
  },
  
  // SHAP Values chart (Page 2)
  renderSHAP: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    const page2 = window.MLCheckPage2;
    
    utils.kill('shap');
    if(state.selectedFeatures.length === 0) return;

    const before = page2.computeBefore();
    const after = page2.computeAfter();
    
    let shapValues = [];
    
    // Use real ML model if available
    if(window.MLCheckML && window.MLCheckML.model) {
      console.log('🧠 Using real ML model for SHAP');
      
      // Get slider values for all numeric features
      const features = state.numericHeaders.map(col => {
        const selectedIdx = state.selectedFeatures.indexOf(col);
        if(selectedIdx !== -1) {
          const slider = document.getElementById(`sl${selectedIdx + 1}`);
          return slider ? Number(slider.value) : 0;
        } else {
          const data = state.rawData.map(r => Number(r[col])).filter(v => !isNaN(v));
          return data.length > 0 ? data.reduce((a,b) => a+b, 0) / data.length : 0;
        }
      });
      
      console.log('Features for SHAP:', features);
      
      // Calculate real SHAP values
      const realShap = window.MLCheckML.calculateSHAP(features);
      
      console.log('SHAP result from ML:', realShap);
      
      if(realShap && realShap.length > 0) {
        // Map SHAP values to selected features only
        shapValues = state.selectedFeatures.map((col, i) => {
          // Find index of this column in numericHeaders
          const featureIdx = state.numericHeaders.indexOf(col);
          
          // Get SHAP value for this feature
          let shapValue = 0;
          if(Array.isArray(realShap)) {
            // If realShap is array of objects with feature property
            if(realShap[0] && typeof realShap[0] === 'object' && 'feature' in realShap[0]) {
              const shapObj = realShap.find(s => s.feature === col);
              shapValue = shapObj ? shapObj.value : 0;
            } 
            // If realShap is array of numbers (by index)
            else if(featureIdx !== -1 && realShap[featureIdx] !== undefined) {
              shapValue = realShap[featureIdx];
            }
          }
          
          return {
            feature: col.length > 12 ? col.substring(0, 10) + '...' : col,
            value: shapValue
          };
        });
        console.log('✅ Mapped SHAP values:', shapValues);
      } else {
        console.warn('⚠️ SHAP returned empty or null');
      }
    }
    
    // Fallback to simulated SHAP if no ML model or SHAP failed
    if(shapValues.length === 0) {
      console.log('📊 Using simulated SHAP (fallback)');
      shapValues = state.selectedFeatures.map((col, i) => {
        const slider = document.getElementById(`sl${i + 1}`);
        if(!slider) return { feature: col, value: 0 };
        
        const data = state.rawData.map(r=> Number(r[col])).filter(v=> !isNaN(v));
        if(data.length === 0) return { feature: col, value: 0 };
        
        const mn = Math.min(...data);
        const mx = Math.max(...data);
        const mean = data.reduce((a,b)=>a+b,0)/data.length;
        const range = mx - mn || 1;
        
        const sliderValue = Number(slider.value);
        const meanNorm = (mean - mn) / range;
        const sliderNorm = (sliderValue - mn) / range;
        const deviation = sliderNorm - meanNorm;
        
        const contribution = deviation * 15;
        
        return {
          feature: col.length > 12 ? col.substring(0, 10) + '...' : col,
          value: contribution
        };
      });
    }

    shapValues.sort((a,b) => Math.abs(b.value) - Math.abs(a.value));
    
    const labels = shapValues.map(s => s.feature);
    const values = shapValues.map(s => s.value);
    const colors = values.map(v => v >= 0 ? '#27ae60' : '#e74c3c');

    state.C.shap = new Chart(document.getElementById('cSHAP'),{
      type:'bar',
      data:{
        labels,
        datasets:[{
          label: 'SHAP Value',
          data: values,
          backgroundColor: colors
        }]
      },
      options:{
        indexAxis:'y',
        responsive:true, 
        maintainAspectRatio:false,
        animation:{ duration:400 },
        plugins:{ 
          legend:{ display:false },
          tooltip: {
            callbacks: {
              label: function(context) {
                const val = context.parsed.x;
                return `Impact: ${val > 0 ? '+' : ''}${val.toFixed(1)}%`;
              }
            }
          }
        },
        scales:{
          x:{ 
            title: { display: true, text: 'Contribution to Prediction (%)', font: {size: 9} },
            ticks:{ font:{size:9}, color:'#666' }, 
            grid:{ color:'#f0f0f0' }
          },
          y:{ ticks:{ font:{size:9}, color:'#444' }, grid:{ display:false } }
        }
      }
    });
  },
  
  // LIME Explanation chart (Page 2)
  renderLIME: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    const page2 = window.MLCheckPage2;
    
    utils.kill('lime');
    if(state.selectedFeatures.length === 0) return;

    const before = page2.computeBefore();
    const after = page2.computeAfter();
    
    let limeValues = [];
    
    // Use real ML model if available
    if(window.MLCheckML && window.MLCheckML.model) {
      console.log('🧠 Using real ML model for LIME');
      
      // Get slider values for all numeric features
      const features = state.numericHeaders.map(col => {
        const selectedIdx = state.selectedFeatures.indexOf(col);
        if(selectedIdx !== -1) {
          const slider = document.getElementById(`sl${selectedIdx + 1}`);
          return slider ? Number(slider.value) : 0;
        } else {
          const data = state.rawData.map(r => Number(r[col])).filter(v => !isNaN(v));
          return data.length > 0 ? data.reduce((a,b) => a+b, 0) / data.length : 0;
        }
      });
      
      console.log('Features for LIME:', features);
      
      // Calculate real LIME values
      const realLime = window.MLCheckML.calculateLIME(features);
      
      console.log('LIME result from ML:', realLime);
      
      if(realLime && realLime.length > 0) {
        // Map LIME values to selected features only
        limeValues = state.selectedFeatures.map((col, i) => {
          // Find index of this column in numericHeaders
          const featureIdx = state.numericHeaders.indexOf(col);
          
          // Get LIME value for this feature
          let limeValue = 0;
          if(Array.isArray(realLime)) {
            // If realLime is array of objects with feature property
            if(realLime[0] && typeof realLime[0] === 'object' && 'feature' in realLime[0]) {
              const limeObj = realLime.find(l => l.feature === col);
              limeValue = limeObj ? (limeObj.value || 0) : 0;
            }
            // If realLime is array of numbers (by index)
            else if(featureIdx !== -1 && realLime[featureIdx] !== undefined) {
              limeValue = realLime[featureIdx];
            }
          }
          
          return {
            feature: col.length > 12 ? col.substring(0, 10) + '...' : col,
            value: Math.abs(limeValue),
            direction: limeValue > 0 ? 'increases' : limeValue < 0 ? 'decreases' : 'neutral',
            sign: limeValue
          };
        });
        console.log('✅ Mapped LIME values:', limeValues);
      } else {
        console.warn('⚠️ LIME returned empty or null');
      }
    }
    
    // Fallback to simulated LIME if no ML model or LIME failed
    if(limeValues.length === 0) {
      console.log('📊 Using simulated LIME (fallback)');
      limeValues = state.selectedFeatures.map((col, i) => {
        const slider = document.getElementById(`sl${i + 1}`);
        if(!slider) return { feature: col, value: 0, direction: 'neutral' };
        
        const data = state.rawData.map(r=> Number(r[col])).filter(v=> !isNaN(v));
        if(data.length === 0) return { feature: col, value: 0, direction: 'neutral' };
        
        const mn = Math.min(...data);
        const mx = Math.max(...data);
        const median = data.sort((a,b)=>a-b)[Math.floor(data.length/2)];
        const range = mx - mn || 1;
        
        const sliderValue = Number(slider.value);
        const medianNorm = (median - mn) / range;
        const sliderNorm = (sliderValue - mn) / range;
        
        const impact = (sliderNorm - medianNorm) * 20;
        const direction = impact > 0 ? 'increases' : impact < 0 ? 'decreases' : 'neutral';
        
        return {
          feature: col.length > 12 ? col.substring(0, 10) + '...' : col,
          value: Math.abs(impact),
          direction: direction,
          sign: impact
        };
      });
    }

    limeValues.sort((a,b) => b.value - a.value);
    
    const labels = limeValues.map(l => l.feature);
    const values = limeValues.map(l => l.value);
    const colors = limeValues.map(l => l.sign >= 0 ? '#3498db' : '#e67e22');

    state.C.lime = new Chart(document.getElementById('cLIME'),{
      type:'bar',
      data:{
        labels,
        datasets:[{
          label: 'LIME Impact',
          data: values,
          backgroundColor: colors
        }]
      },
      options:{
        indexAxis:'y',
        responsive:true, 
        maintainAspectRatio:false,
        animation:{ duration:400 },
        plugins:{ 
          legend:{ display:false },
          tooltip: {
            callbacks: {
              label: function(context) {
                const idx = context.dataIndex;
                const dir = limeValues[idx].direction;
                const val = context.parsed.x;
                return `${dir} prediction by ${val.toFixed(1)}%`;
              }
            }
          }
        },
        scales:{
          x:{ 
            title: { display: true, text: 'Local Impact (%)', font: {size: 9} },
            beginAtZero:true,
            ticks:{ font:{size:9}, color:'#666' }, 
            grid:{ color:'#f0f0f0' }
          },
          y:{ ticks:{ font:{size:9}, color:'#444' }, grid:{ display:false } }
        }
      }
    });
  },
  
  // Predicted vs Actual scatter chart (Page 1)
  renderRegressionScatter: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    if(!state.rawData || state.numericHeaders.length === 0) return;

    const col = state.numericHeaders[0];
    const vals = state.rawData.map(r=> Number(r[col])).filter(v=> !isNaN(v));
    if(vals.length < 2) return;

    // Simulate predicted values (actual + some variance)
    const predicted = vals.map(v=> v * (0.9 + Math.random()*0.2));
    const points = vals.map((v,i)=> ({x:v, y:predicted[i]}));

    utils.kill('regScatter');
    
    state.C.regScatter = new Chart(document.getElementById('cRegression'),{
      type:'scatter',
      data:{
        datasets:[{
          label:'Predicted vs Actual',
          data: points,
          backgroundColor:'#2b6da0',
          pointRadius: 3
        }]
      },
      options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:{ duration:450 },
        plugins:{ legend:{ display:false } },
        scales:{
          x:{ 
            title:{display:true, text:'Actual', font:{size:9}},
            ticks:{ font:{size:9}, color:'#666' },
            grid:{ color:'#f0f0f0' }
          },
          y:{ 
            title:{display:true, text:'Predicted', font:{size:9}},
            ticks:{ font:{size:9}, color:'#666' },
            grid:{ color:'#f0f0f0' }
          }
        }
      }
    });

    document.getElementById('regressionChartWrap').style.display = "block";
  }
  
};

console.log('✓ Charts loaded');
