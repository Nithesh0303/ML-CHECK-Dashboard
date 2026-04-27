# ML CHECK Dashboard - Modular JavaScript Structure

## 📁 File Organization

This version splits the JavaScript code into **6 separate files** for better organization and maintainability.

```
ML-CHECK-MODULAR/
├── index.html              ← Main HTML (loads all JS files)
├── css/
│   └── style.css           ← All styling
└── js/
    ├── state.js            ← Global state (90 lines)
    ├── utils.js            ← Helper functions (60 lines)
    ├── charts.js           ← Chart rendering (400 lines)
    ├── page1.js            ← Overview & Analysis (250 lines)
    ├── page2.js            ← What-If Analysis (340 lines)
    └── app.js              ← Main initialization (80 lines)
```

---

## 🎯 What Each File Does

### **1. state.js** (90 lines)
**Purpose:** Global state management

**Contains:**
- `rawData` - CSV data
- `headers` - Column names
- `targetCol` - Target column
- `analysed` - Analysis status
- `numericHeaders` - Numeric columns
- `selectedFeatures` - Selected features for What-If
- `MAX_FEATURES` - Maximum features (8)
- `C` - Chart instances

**Usage:**
```javascript
window.MLCheckState.rawData
window.MLCheckState.selectedFeatures
```

---

### **2. utils.js** (60 lines)
**Purpose:** Helper utilities

**Contains:**
- `toast(message)` - Show notifications
- `kill(chartId)` - Destroy chart instances
- `switchPage(pageNum)` - Navigate between pages
- `detectTarget()` - Find target column
- `getNumericCols()` - Get numeric columns

**Usage:**
```javascript
window.MLCheckUtils.toast('✔ Success');
window.MLCheckUtils.switchPage(2);
```

---

### **3. charts.js** (400 lines)
**Purpose:** All Chart.js rendering functions

**Contains:**
- `renderMissing()` - Missing values chart
- `renderClassDist()` - Class distribution
- `renderSkewness()` - Skewness histogram
- `renderPie()` - Performance pie chart
- `renderRobustness()` - Robustness line chart
- `renderStability()` - Feature stability (Page 2)
- `renderSHAP()` - SHAP values (Page 2)
- `renderLIME()` - LIME explanation (Page 2)

**Usage:**
```javascript
window.MLCheckCharts.renderMissing(data, cols);
window.MLCheckCharts.renderSHAP();
```

---

### **4. page1.js** (250 lines)
**Purpose:** Overview & Analysis page logic

**Contains:**
- `fullAnalysis()` - Main analysis function
- `computeDataQualityMetrics()` - DQ indicators (FI, A, E2, M)
- `computeFeatureIntegrity()` - FI calculation
- `computeAnomalies()` - Anomaly detection
- `computeErrorEvents()` - Error detection
- `computeMissingValues()` - Missing value analysis
- `updateIndicator()` - Update DQ indicator colors
- `updateRegressionMetrics()` - Regression metrics

**Usage:**
```javascript
window.MLCheckPage1.fullAnalysis();
window.MLCheckPage1.computeDataQualityMetrics();
```

---

### **5. page2.js** (340 lines)
**Purpose:** What-If Analysis page logic

**Contains:**
- `setupPage2Sliders()` - Initialize sliders
- `refreshP2()` - Refresh all Page 2 charts
- `populateFeatureSelector()` - Build feature checkboxes
- `updateFeatureSliders()` - Dynamic slider creation
- `computeBefore()` - Baseline prediction
- `computeAfter()` - Adjusted prediction
- `renderBA()` - Before/After cards
- `computeModelBehaviorDiagnostics()` - Behavior grid (FI, S, H, M, C, T)
- `getSliderPositions()` - Get slider values
- `updateBehaviorIndicator()` - Update behavior colors

**Usage:**
```javascript
window.MLCheckPage2.refreshP2();
window.MLCheckPage2.computeBefore();
```

---

### **6. app.js** (80 lines)
**Purpose:** Main initialization

**Contains:**
- `initializeApplication()` - Setup all event listeners
- File upload handler
- Analyze button handler
- Noise slider handler
- Apply Changes button handler
- `switchPage()` - Global function for tabs

**Usage:**
```javascript
// Runs automatically on page load
// Sets up all interactivity
```

---

## 🔄 Load Order (IMPORTANT!)

Files must be loaded in this order:

```html
<!-- 1. Global state first -->
<script src="js/state.js"></script>

<!-- 2. Utils (uses state) -->
<script src="js/utils.js"></script>

<!-- 3. Charts (uses state + utils) -->
<script src="js/charts.js"></script>

<!-- 4. Page 1 (uses state + utils + charts) -->
<script src="js/page1.js"></script>

<!-- 5. Page 2 (uses state + utils + charts) -->
<script src="js/page2.js"></script>

<!-- 6. Main app (uses everything) -->
<script src="js/app.js"></script>
```

**Why?** Each file depends on the ones before it.

---

## 🎯 How It Works

### **Data Flow:**

```
1. User uploads CSV
   ↓
2. app.js → Calls Papa.parse
   ↓
3. Updates state.js (rawData, headers)
   ↓
4. User clicks "Analyze"
   ↓
5. app.js → Calls page1.fullAnalysis()
   ↓
6. page1.js → Uses utils, charts, state
   ↓
7. Updates all Page 1 charts and metrics
   ↓
8. Sets state.analysed = true
   ↓
9. Initializes Page 2 (page2.setupPage2Sliders())
```

### **Page 2 Flow:**

```
1. User selects features
   ↓
2. page2.populateFeatureSelector()
   ↓
3. User adjusts sliders (values update)
   ↓
4. User clicks "Apply Changes"
   ↓
5. app.js → Calls page2.refreshP2()
   ↓
6. page2.renderBA() - predictions
7. charts.renderStability() - chart
8. charts.renderSHAP() - chart
9. charts.renderLIME() - chart
10. page2.computeModelBehaviorDiagnostics() - grid
```

---

## ✅ Benefits of This Structure

### **1. Maintainability**
- Easy to find code
- Clear responsibilities
- Each file has one job

### **2. Readability**
- Smaller files (60-400 lines vs 1200)
- Logical grouping
- Easy to navigate

### **3. Debugging**
- Isolated issues
- Clear stack traces
- Console shows which file

### **4. Collaboration**
- Multiple developers can work simultaneously
- Clear ownership
- Reduced merge conflicts

### **5. Testability**
- Test individual modules
- Mock dependencies
- Isolated unit tests

---

## 🔧 Modifying the Code

### **Adding a New Chart:**

1. **Add function to `charts.js`:**
```javascript
window.MLCheckCharts = {
  // ... existing functions
  
  renderMyNewChart: function() {
    const state = window.MLCheckState;
    const utils = window.MLCheckUtils;
    
    utils.kill('myChart');
    state.C.myChart = new Chart(...);
  }
};
```

2. **Call it from `page1.js` or `page2.js`:**
```javascript
window.MLCheckCharts.renderMyNewChart();
```

### **Adding a New Feature:**

1. **Update `state.js`** if you need new global variables
2. **Add helper to `utils.js`** if it's reusable
3. **Add logic to `page1.js` or `page2.js`**
4. **Add chart to `charts.js`** if visualizing
5. **Wire up in `app.js`** if it needs event listeners

---

## 📊 Code Size Comparison

### **Before (Single File):**
```
js/app.js     1,197 lines
```

### **After (Modular):**
```
js/state.js      90 lines
js/utils.js      60 lines
js/charts.js    400 lines
js/page1.js     250 lines
js/page2.js     340 lines
js/app.js        80 lines
───────────────────────────
Total:        1,220 lines
```

**Result:** Same functionality, better organization! (+23 lines for structure)

---

## 🚀 Getting Started

1. **Open `index.html`** in browser
2. **Check console** - should see:
   ```
   ✓ State initialized
   ✓ Utils loaded
   ✓ Charts loaded
   ✓ Page 1 loaded
   ✓ Page 2 loaded
   🚀 ML CHECK Dashboard - Modular Version
   ✅ Application initialized
   ```
3. **Upload CSV** and analyze!

---

## 🐛 Debugging Tips

### **Check Load Order:**
```javascript
// In browser console
console.log(window.MLCheckState);    // Should exist
console.log(window.MLCheckUtils);    // Should exist
console.log(window.MLCheckCharts);   // Should exist
console.log(window.MLCheckPage1);    // Should exist
console.log(window.MLCheckPage2);    // Should exist
```

### **Check State:**
```javascript
// See current state
console.log(window.MLCheckState.rawData);
console.log(window.MLCheckState.selectedFeatures);
console.log(window.MLCheckState.analysed);
```

### **Test Functions:**
```javascript
// Call functions directly
window.MLCheckUtils.toast('Test message');
window.MLCheckPage2.computeBefore();
window.MLCheckCharts.renderStability();
```

---

## 📝 File Dependencies

```
state.js
  └── (no dependencies)

utils.js
  └── state.js

charts.js
  ├── state.js
  └── utils.js

page1.js
  ├── state.js
  ├── utils.js
  └── charts.js

page2.js
  ├── state.js
  ├── utils.js
  └── charts.js

app.js
  ├── state.js
  ├── utils.js
  ├── charts.js
  ├── page1.js
  └── page2.js
```

---

## 🎯 Quick Reference

| Need to... | Edit file... |
|------------|--------------|
| Add global variable | `state.js` |
| Add helper function | `utils.js` |
| Add chart | `charts.js` |
| Modify Page 1 analysis | `page1.js` |
| Modify What-If page | `page2.js` |
| Add event listener | `app.js` |
| Change styling | `css/style.css` |
| Modify HTML structure | `index.html` |

---

## ✨ Summary

**Single File (app.js):**
- ❌ 1,200 lines - hard to navigate
- ❌ Everything mixed together
- ❌ Difficult to maintain
- ❌ Hard to test

**Modular (6 files):**
- ✅ 60-400 lines per file - easy to read
- ✅ Clear separation of concerns
- ✅ Easy to maintain and extend
- ✅ Testable and debuggable

**Same functionality, better organization!** 🎉
