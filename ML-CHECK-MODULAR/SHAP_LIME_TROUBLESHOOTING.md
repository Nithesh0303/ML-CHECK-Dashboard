# 🔧 SHAP & LIME Troubleshooting Guide

## ❌ **Problem: SHAP and LIME Charts Not Showing**

If your SHAP and LIME charts are empty or not displaying, follow this step-by-step guide.

---

## 🔍 **Quick Diagnosis (30 seconds)**

### **Open Browser Console (F12) and run:**

```javascript
// Copy and paste this entire block:
console.log('=== QUICK DIAGNOSTIC ===');
console.log('1. Model trained?', !!window.MLCheckML?.model);
console.log('2. Features selected?', window.MLCheckState?.selectedFeatures?.length || 0);
console.log('3. Data loaded?', window.MLCheckState?.rawData?.length || 0);
console.log('4. TensorFlow.js?', typeof tf !== 'undefined');
console.log('5. Analyzed?', window.MLCheckState?.analysed);
```

**Expected output:**
```
=== QUICK DIAGNOSTIC ===
1. Model trained? true        ← Should be true
2. Features selected? 3        ← Should be > 0
3. Data loaded? 150            ← Should be > 0
4. TensorFlow.js? true         ← Should be true
5. Analyzed? true              ← Should be true
```

**If any is false → Follow the fix for that step below**

---

## ✅ **Step-by-Step Fixes**

### **Fix 1: Model Not Trained (Model trained? false)**

**Problem:** Neural network hasn't been trained yet

**Solution:**
1. Make sure you uploaded a CSV file
2. Click **"Analyze Data"** button
3. Wait for **"✔ Model trained! Accuracy: XX%"** message
4. Check console shows: `Epoch 0... Epoch 10... ✔ Model trained!`

**Test it worked:**
```javascript
window.MLCheckML.model  // Should show: Sequential {...}
```

---

### **Fix 2: No Features Selected (Features selected? 0)**

**Problem:** No features chosen for What-If analysis

**Solution:**
1. Go to **"What-If Analysis"** tab
2. Features should auto-select (first 3)
3. If not, **manually check 3 feature boxes**
4. Wait for sliders to appear

**Test it worked:**
```javascript
window.MLCheckState.selectedFeatures  
// Should show: ["age", "income", "credit_score"]
```

---

### **Fix 3: No Data (Data loaded? 0)**

**Problem:** CSV not uploaded

**Solution:**
1. Click **"Upload CSV"** button
2. Select a CSV file with:
   - Header row
   - At least 50 rows
   - Multiple numeric columns
3. Wait for **"✔ File loaded"** message

**Test it worked:**
```javascript
window.MLCheckState.rawData.length  // Should show number > 0
```

---

### **Fix 4: TensorFlow.js Not Loaded (TensorFlow.js? false)**

**Problem:** ML library didn't load from CDN

**Solution:**
1. **Check internet connection**
2. **Refresh page** (Ctrl+R or Cmd+R)
3. **Wait 5 seconds** for libraries to load
4. Check console for errors

**Test it worked:**
```javascript
tf.version.tfjs  // Should show: "4.11.0"
```

---

### **Fix 5: Not Analyzed (Analyzed? false)**

**Problem:** Haven't run analysis yet

**Solution:**
1. Click **"Analyze Data"** button
2. Wait for all charts to render
3. Wait for training message

**Test it worked:**
```javascript
window.MLCheckState.analysed  // Should be true
```

---

## 🎯 **Force SHAP/LIME to Show**

If diagnostics all pass but charts still empty:

### **Run this in console:**
```javascript
// Force refresh Page 2
window.MLCheckPage2.refreshP2();

// Watch console output:
// Should see:
// 🧠 Using real ML model for SHAP
// Features for SHAP: [...]
// ✅ Mapped SHAP values: [...]
```

---

## 🐛 **Common Issues**

### **Issue: Charts Show But All Bars Are Zero**

**Reason:** Sliders at mean values (no deviation)

**Fix:**
1. **Move sliders** significantly (not just a little)
2. Click **"Apply Changes"**
3. SHAP/LIME should show non-zero values

---

### **Issue: Console Shows "Using simulated SHAP (fallback)"**

**Reason:** Real ML SHAP failed, using backup

**This is OK!** Charts will still show with simulated values.

**To use real ML:**
1. Make sure model trained (`window.MLCheckML.model` exists)
2. Refresh and try again

---

### **Issue: Console Shows Errors**

**Common errors:**

**Error 1:**
```
Cannot read property 'predict' of null
```
**Fix:** Model not trained → Click "Analyze Data"

**Error 2:**
```
features is undefined
```
**Fix:** Features not selected → Check feature boxes

**Error 3:**
```
Failed to fetch TensorFlow.js
```
**Fix:** Check internet → Reload page

---

## 🔬 **Deep Debugging**

### **Test SHAP Manually:**

```javascript
// 1. Build feature vector (all means)
const features = window.MLCheckState.numericHeaders.map(col => {
  const data = window.MLCheckState.rawData
    .map(r => Number(r[col]))
    .filter(v => !isNaN(v));
  return data.reduce((a,b) => a+b, 0) / data.length;
});

console.log('Features:', features);

// 2. Calculate SHAP
const shap = window.MLCheckML.calculateSHAP(features);
console.log('SHAP:', shap);

// Should show array of objects or numbers
// If error, copy error message
```

### **Test LIME Manually:**

```javascript
const lime = window.MLCheckML.calculateLIME(features);
console.log('LIME:', lime);

// Should show array (will take ~500ms due to 100 perturbations)
```

---

## 📊 **What Should You See?**

### **In Console:**
```
✓ State initialized
✓ Utils loaded
✓ Charts loaded
✓ Page 1 loaded
✓ Page 2 loaded
✓ ML module loaded (TensorFlow.js)
🚀 ML CHECK Dashboard - Modular Version
✅ Application initialized

[After "Analyze Data":]
🧠 Training ML model...
Epoch 0: loss = 0.6932
Epoch 10: loss = 0.4521
...
✔ Model trained! Accuracy: 82.3%

[After "Apply Changes" on Page 2:]
🧠 Using real ML model for SHAP
Features for SHAP: [30, 60000, 720, ...]
SHAP result from ML: [{feature: "age", value: 2.5}, ...]
✅ Mapped SHAP values: [{feature: "age", value: 2.5}, ...]

🧠 Using real ML model for LIME
Features for LIME: [30, 60000, 720, ...]
LIME result from ML: [{feature: "age", value: 1.2}, ...]
✅ Mapped LIME values: [{feature: "age", value: 1.2}, ...]
```

### **On Screen:**
- **SHAP Chart:** Horizontal bars (green = positive, red = negative)
- **LIME Chart:** Horizontal bars (blue/orange showing sensitivity)
- Both charts should have feature names and values

---

## 🚀 **Complete Reset (Nuclear Option)**

If nothing works:

```javascript
// 1. Reload page
location.reload();

// 2. After reload, verify TensorFlow loaded:
console.log('TF loaded:', typeof tf !== 'undefined');

// 3. Upload CSV again
// 4. Click "Analyze Data"
// 5. Wait for "Model trained!"
// 6. Go to What-If Analysis
// 7. Sliders should show
// 8. Click "Apply Changes"
// 9. SHAP/LIME should appear
```

---

## ✅ **Success Checklist**

Run this complete test:

```javascript
console.log('=== COMPLETE CHECK ===');
console.log('✓ TensorFlow:', typeof tf !== 'undefined' ? 'YES' : 'NO');
console.log('✓ Model:', window.MLCheckML?.model ? 'YES' : 'NO');
console.log('✓ Data rows:', window.MLCheckState?.rawData?.length || 0);
console.log('✓ Numeric cols:', window.MLCheckState?.numericHeaders?.length || 0);
console.log('✓ Selected:', window.MLCheckState?.selectedFeatures?.length || 0);
console.log('✓ Analyzed:', window.MLCheckState?.analysed ? 'YES' : 'NO');
console.log('✓ SHAP canvas:', document.getElementById('cSHAP') ? 'YES' : 'NO');
console.log('✓ LIME canvas:', document.getElementById('cLIME') ? 'YES' : 'NO');

// All should show YES or > 0
```

---

## 💡 **Pro Tips**

1. **Use Chrome or Edge** - Best TensorFlow.js support
2. **Check internet** - CDN libraries need connection
3. **Wait for training** - Can take 2-5 seconds
4. **Move sliders significantly** - Small changes = small SHAP values
5. **Watch console** - It tells you exactly what's happening

---

## 📞 **Still Stuck?**

**Provide these details:**
1. Browser Console output (copy full log)
2. CSV file sample (first 5 rows)
3. Which diagnostic failed
4. Browser name and version

**Most common solution:** Refresh page and start over! 🔄

---

**SHAP and LIME WILL show when:**
- ✅ Model is trained
- ✅ Features are selected
- ✅ You click "Apply Changes"
- ✅ All libraries loaded

**Follow this guide and you'll see them!** 🎉
