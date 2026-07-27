// MittiMitra Main Application Controller
// Orchestrates navigation, state management, form validations, dynamic charts, and card printing

import { 
  defaultCropConfigs, 
  defaultThresholds, 
  calculateRecommendation, 
  generateMarathiAdvisory, 
  generateEnglishAdvisory,
  getNutrientRating
} from './recommendationEngine.js';

import { initialRecords, districtAverages } from './dummyData.js';
import { PDKV_LOGO_SVG, RELIANCE_FOUNDATION_LOGO_SVG } from './logoAssets.js';

// --- STATE MANAGEMENT ---
let records = JSON.parse(localStorage.getItem('mitti_records')) || initialRecords;
let selectedRecord = records.length > 0 ? records[0] : null;
let cropConfigs = JSON.parse(localStorage.getItem('mitti_crops')) || defaultCropConfigs;
let thresholds = JSON.parse(localStorage.getItem('mitti_thresholds')) || defaultThresholds;
let activeLang = 'mr'; // 'mr' (Marathi) or 'en' (English)
let activeFormStep = 1;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  initDashboard();
  initFormWizard();
  initRecordsWorkspace();
  initWhatsAppSimulator();
  initExpertRulesPanel();
});

// --- APP NAVIGATION ---
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const viewContainers = document.querySelectorAll('.view-container');
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = item.getAttribute('data-view');
      
      // Update sidebar active class
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      // Update visible container
      viewContainers.forEach(view => {
        if (view.id === `view-${targetView}`) {
          view.classList.add('active');
        } else {
          view.classList.remove('active');
        }
      });

      // Update Page Headers
      switch (targetView) {
        case 'dashboard':
          headerTitle.innerText = "MittiMitra Analytics Dashboard";
          headerSubtitle.innerText = "Regional soil diagnostics and recent submissions";
          initDashboard();
          break;
        case 'register':
          headerTitle.innerText = "New Soil Health Record";
          headerSubtitle.innerText = "Register farm details and input lab chemical analysis values";
          resetFormWizard();
          break;
        case 'records':
          headerTitle.innerText = "Soil Health Cards & Advisories";
          headerSubtitle.innerText = "Detailed crop-specific fertilizer recommendations & PDF prints";
          renderRecordsList();
          renderActiveSoilCard();
          break;
        case 'whatsapp':
          headerTitle.innerText = "Farmer Channel Outreach";
          headerSubtitle.innerText = "Copy or send SMS/WhatsApp advisories in Marathi and English";
          syncWhatsAppSelector();
          break;
        case 'rules':
          headerTitle.innerText = "Dr. PDKV Scientific Configurations";
          headerSubtitle.innerText = "Adjust recommendation constant parameters, NPK boundaries and equations";
          renderRulesPanel();
          break;
      }
    });
  });

  // Home dashboard CTA to start form
  document.getElementById('btn-dashboard-new-record').addEventListener('click', () => {
    const registerNavItem = document.querySelector('.nav-item[data-view="register"]');
    if (registerNavItem) registerNavItem.click();
  });
}

// --- VIEW 1: DASHBOARD & MAP ANALYTICS ---
function initDashboard() {
  // 1. Metric Counter Calculations
  const totalSamples = records.length;
  document.getElementById('metric-total').innerText = totalSamples;

  let deficientCount = 0;
  let totalPH = 0;

  records.forEach(rec => {
    totalPH += parseFloat(rec.pH);
    const recs = calculateRecommendation(rec, rec.cropSelected, cropConfigs, thresholds);
    if (recs.soilRatings.N === 'low' || recs.soilRatings.P === 'low' || recs.soilRatings.K === 'low') {
      deficientCount++;
    }
  });

  const avgPH = totalSamples > 0 ? (totalPH / totalSamples).toFixed(2) : "0.0";
  const defPercent = totalSamples > 0 ? Math.round((deficientCount / totalSamples) * 100) : 0;

  document.getElementById('metric-avg-ph').innerText = avgPH;
  document.getElementById('metric-deficient').innerText = `${defPercent}%`;

  // 2. Render District Pills Legend
  const legendGrid = document.getElementById('district-legend-grid');
  if (legendGrid) {
    legendGrid.innerHTML = '';
    Object.entries(districtAverages).forEach(([district, avg]) => {
      // Calculate active samples in this district
      const sampleCount = records.filter(r => r.district === district).length;
      
      const pill = document.createElement('div');
      pill.className = 'district-pill';
      pill.innerHTML = `
        <div class="district-name">${district}</div>
        <div class="district-status" style="font-size:0.75rem;">
          Avg pH: <strong>${avg.pH}</strong> | Samples: <strong>${sampleCount}</strong>
        </div>
      `;
      
      // Connect click highlights
      pill.addEventListener('click', () => {
        document.querySelectorAll('.district-pill').forEach(p => p.classList.remove('active-district'));
        pill.classList.add('active-district');
        highlightMapDistrict(district);
      });

      legendGrid.appendChild(pill);
    });
  }

  // 3. Render Custom SVG Nutrient Chart
  renderNutrientBarChart();

  // 4. Render Recent Table
  const tableBody = document.getElementById('dashboard-table-body');
  if (tableBody) {
    tableBody.innerHTML = '';
    
    // Sort recent records
    const sorted = [...records].slice(-5).reverse();
    
    if (sorted.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No records registered. Please register a sample.</td></tr>`;
      return;
    }

    sorted.forEach(rec => {
      const tr = document.createElement('tr');
      const cropName = cropConfigs[rec.cropSelected] ? cropConfigs[rec.cropSelected].name : rec.cropSelected;
      const statusBadgeClass = rec.status === 'Approved' ? 'badge-approved' : 'badge-pending';
      
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--primary-light);">${rec.id}</td>
        <td style="font-weight:500;">${rec.farmerName}</td>
        <td>${rec.village}, ${rec.district}</td>
        <td style="font-style:italic;">${cropName}</td>
        <td style="font-weight:600;">${rec.pH}</td>
        <td><span class="status-badge ${statusBadgeClass}">${rec.status}</span></td>
        <td class="actions-cell">
          <button class="btn btn-outline btn-sm action-btn-view" data-id="${rec.id}">🔍 View Card</button>
          <button class="btn btn-primary btn-sm action-btn-share" data-id="${rec.id}">💬 Advisory</button>
        </td>
      `;

      // Event handlers for actions inside table
      tr.querySelector('.action-btn-view').addEventListener('click', () => {
        selectedRecord = records.find(r => r.id === rec.id);
        const nav = document.querySelector('.nav-item[data-view="records"]');
        if (nav) nav.click();
      });

      tr.querySelector('.action-btn-share').addEventListener('click', () => {
        selectedRecord = records.find(r => r.id === rec.id);
        const nav = document.querySelector('.nav-item[data-view="whatsapp"]');
        if (nav) nav.click();
      });

      tableBody.appendChild(tr);
    });
  }

  // Set up Map path click listeners
  const paths = document.querySelectorAll('.svg-district-path');
  paths.forEach(path => {
    path.addEventListener('click', () => {
      const dist = path.getAttribute('data-district');
      // Highlight matching pill
      const pills = document.querySelectorAll('.district-pill');
      pills.forEach(pill => {
        const name = pill.querySelector('.district-name').innerText;
        if (name === dist) {
          pill.click();
          pill.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });
  });
}

function highlightMapDistrict(districtName) {
  const paths = document.querySelectorAll('.svg-district-path');
  paths.forEach(path => {
    if (path.getAttribute('data-district') === districtName) {
      path.style.fill = 'var(--secondary)';
      path.style.stroke = 'var(--accent-gold)';
      path.style.strokeWidth = '3px';
    } else {
      path.style.fill = '';
      path.style.stroke = '';
      path.style.strokeWidth = '';
    }
  });
}

// Draw dynamic SVG bars representing NPK parameter averages across the DB
function renderNutrientBarChart() {
  const chartBox = document.getElementById('chart-container');
  if (!chartBox) return;

  let totalN = 0, totalP = 0, totalK = 0;
  records.forEach(rec => {
    totalN += parseFloat(rec.N);
    totalP += parseFloat(rec.P);
    totalK += parseFloat(rec.K);
  });

  const count = records.length;
  const avgN = count > 0 ? totalN / count : 200;
  const avgP = count > 0 ? totalP / count : 15;
  const avgK = count > 0 ? totalK / count : 200;

  // Max bounds for N is 560, P is 28, K is 280 (Standard critical thresholds)
  // Let's scale percentages relative to double the critical bounds
  const pctN = Math.min(Math.max((avgN / 800) * 100, 10), 100);
  const pctP = Math.min(Math.max((avgP / 45) * 100, 10), 100);
  const pctK = Math.min(Math.max((avgK / 400) * 100, 10), 100);

  chartBox.innerHTML = `
    <div style="display:flex; flex-direction:column; align-items:center; width:60px;">
      <div style="font-weight:700; font-size:0.85rem; margin-bottom:0.5rem; color:var(--danger);">${Math.round(avgN)}</div>
      <div style="width:36px; height:180px; background-color:#e9ecef; border-radius:8px; display:flex; align-items:flex-end;">
        <div style="width:100%; height:${pctN}%; background-color:var(--danger); border-radius:8px; transition: height 0.6s ease;"></div>
      </div>
      <div style="font-weight:700; font-size:0.9rem; margin-top:0.5rem; color:var(--text-dark);">N</div>
    </div>
    <div style="display:flex; flex-direction:column; align-items:center; width:60px;">
      <div style="font-weight:700; font-size:0.85rem; margin-bottom:0.5rem; color:var(--accent-gold);">${avgP.toFixed(1)}</div>
      <div style="width:36px; height:180px; background-color:#e9ecef; border-radius:8px; display:flex; align-items:flex-end;">
        <div style="width:100%; height:${pctP}%; background-color:var(--accent-gold); border-radius:8px; transition: height 0.6s ease;"></div>
      </div>
      <div style="font-weight:700; font-size:0.9rem; margin-top:0.5rem; color:var(--text-dark);">P</div>
    </div>
    <div style="display:flex; flex-direction:column; align-items:center; width:60px;">
      <div style="font-weight:700; font-size:0.85rem; margin-bottom:0.5rem; color:var(--secondary);">${Math.round(avgK)}</div>
      <div style="width:36px; height:180px; background-color:#e9ecef; border-radius:8px; display:flex; align-items:flex-end;">
        <div style="width:100%; height:${pctK}%; background-color:var(--secondary); border-radius:8px; transition: height 0.6s ease;"></div>
      </div>
      <div style="font-weight:700; font-size:0.9rem; margin-top:0.5rem; color:var(--text-dark);">K</div>
    </div>
  `;
}

// --- VIEW 2: STEPPED FORM WIZARD ---
function initFormWizard() {
  const cropSelect = document.getElementById('cropSelected');
  if (cropSelect) {
    cropSelect.innerHTML = '<option value="">Select Target Crop</option>';
    Object.entries(cropConfigs).forEach(([key, config]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.innerText = config.name;
      cropSelect.appendChild(opt);
    });
  }

  // Setup Step navigation clickers
  const btnPrev = document.getElementById('btn-form-prev');
  const btnNext = document.getElementById('btn-form-next');

  btnPrev.addEventListener('click', () => {
    if (activeFormStep > 1) {
      activeFormStep--;
      updateFormStepVisibility();
    }
  });

  btnNext.addEventListener('click', () => {
    // Perform validation for current step
    if (validateFormStep(activeFormStep)) {
      if (activeFormStep < 3) {
        activeFormStep++;
        updateFormStepVisibility();
      } else {
        // Last step complete, submit form
        submitForm();
      }
    }
  });

  // Setup interactive inputs rating previews
  setupRealtimeRatingPreviews();
}

function resetFormWizard() {
  activeFormStep = 1;
  document.getElementById('mitti-mitra-form').reset();
  
  // Set default lab name
  document.getElementById('labName').value = "Central Soil Testing Lab, Dr. PDKV, Akola";
  
  // Generate a random sample ID for ease
  const randomId = "S-2026-" + Math.floor(1000 + Math.random() * 9000);
  document.getElementById('sampleId').value = randomId;
  
  updateFormStepVisibility();
  clearRatingPreviews();
}

function updateFormStepVisibility() {
  const step1 = document.getElementById('form-step-1');
  const step2 = document.getElementById('form-step-2');
  const step3 = document.getElementById('form-step-3');
  
  const ind1 = document.getElementById('step-ind-1');
  const ind2 = document.getElementById('step-ind-2');
  const ind3 = document.getElementById('step-ind-3');

  const btnPrev = document.getElementById('btn-form-prev');
  const btnNext = document.getElementById('btn-form-next');

  // Steps Visibility
  step1.style.display = activeFormStep === 1 ? 'block' : 'none';
  step2.style.display = activeFormStep === 2 ? 'block' : 'none';
  step3.style.display = activeFormStep === 3 ? 'block' : 'none';

  // Stepper Head styling
  ind1.className = `step-indicator ${activeFormStep >= 1 ? 'active' : ''} ${activeFormStep > 1 ? 'completed' : ''}`;
  ind2.className = `step-indicator ${activeFormStep >= 2 ? 'active' : ''} ${activeFormStep > 2 ? 'completed' : ''}`;
  ind3.className = `step-indicator ${activeFormStep === 3 ? 'active' : ''}`;

  // Suffix/Prefix Controls
  btnPrev.style.visibility = activeFormStep === 1 ? 'hidden' : 'visible';
  btnNext.innerText = activeFormStep === 3 ? '📝 Generate Advisory' : 'Next ➡';
}

function validateFormStep(step) {
  const fields = {
    1: ['farmerName', 'mobile', 'village', 'block', 'district', 'cropSelected', 'season', 'irrigationType'],
    2: ['sampleId', 'labName', 'pH', 'EC', 'OC'],
    3: ['N', 'P', 'K']
  };

  const currentFields = fields[step];
  let isValid = true;

  for (let i = 0; i < currentFields.length; i++) {
    const el = document.getElementById(currentFields[i]);
    if (el) {
      if (!el.checkValidity()) {
        el.reportValidity();
        isValid = false;
        break;
      }
    }
  }

  return isValid;
}

// Live feedback rating badges as user types
function setupRealtimeRatingPreviews() {
  const fieldsMap = {
    'pH': {
      el: 'preview-ph',
      calc: (val) => {
        if (val < 6.5) return { text: "Acidic (Lime recommended)", color: 'var(--danger)' };
        if (val > 7.8) return { text: "Alkaline (Gypsum recommended)", color: 'var(--danger)' };
        return { text: "Neutral (Ideal)", color: 'var(--success)' };
      }
    },
    'EC': {
      el: 'preview-ec',
      calc: (val) => {
        if (val > 1.2) return { text: "High Salinity Risk", color: 'var(--danger)' };
        if (val > 0.8) return { text: "Moderately Saline", color: 'var(--warning)' };
        return { text: "Normal (Safe)", color: 'var(--success)' };
      }
    },
    'OC': {
      el: 'preview-oc',
      calc: (val) => {
        if (val < 0.4) return { text: "Deficient ( FYM Needed )", color: 'var(--danger)' };
        if (val > 0.75) return { text: "High Carbon", color: 'var(--success)' };
        return { text: "Medium Range", color: 'var(--warning)' };
      }
    },
    'N': { el: 'preview-n', param: 'N' },
    'P': { el: 'preview-p', param: 'P' },
    'K': { el: 'preview-k', param: 'K' }
  };

  Object.entries(fieldsMap).forEach(([fieldId, cfg]) => {
    const input = document.getElementById(fieldId);
    if (!input) return;

    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      const indicator = document.getElementById(cfg.el);
      if (isNaN(val) || input.value === '') {
        indicator.innerText = '';
        return;
      }

      if (cfg.calc) {
        const res = cfg.calc(val);
        indicator.innerText = res.text;
        indicator.style.color = res.color;
      } else {
        const rating = getNutrientRating(val, cfg.param, thresholds);
        let text = "Medium Range", color = 'var(--warning)';
        if (rating === 'low') {
          text = `Deficient / Low (< ${thresholds[cfg.param].low})`;
          color = 'var(--danger)';
        } else if (rating === 'high') {
          text = `Sufficient / High (> ${thresholds[cfg.param].high})`;
          color = 'var(--success)';
        }
        indicator.innerText = text;
        indicator.style.color = color;
      }
    });
  });
}

function clearRatingPreviews() {
  const previews = ['preview-ph', 'preview-ec', 'preview-oc', 'preview-n', 'preview-p', 'preview-k'];
  previews.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = '';
  });
}

function submitForm() {
  const newRec = {
    id: "MM-2026-0" + (records.length + 1),
    farmerName: document.getElementById('farmerName').value,
    mobile: document.getElementById('mobile').value,
    village: document.getElementById('village').value,
    block: document.getElementById('block').value,
    district: document.getElementById('district').value,
    state: "Maharashtra",
    surveyNumber: document.getElementById('surveyNumber').value || "N/A",
    cropSelected: document.getElementById('cropSelected').value,
    season: document.getElementById('season').value,
    irrigationType: document.getElementById('irrigationType').value,
    sampleId: document.getElementById('sampleId').value,
    labName: document.getElementById('labName').value,
    sampleCollectionDate: new Date().toISOString().split('T')[0],
    reportGenerationDate: new Date().toISOString().split('T')[0],
    status: "Approved",
    pH: parseFloat(document.getElementById('pH').value),
    EC: parseFloat(document.getElementById('EC').value),
    OC: parseFloat(document.getElementById('OC').value),
    caco3: parseFloat(document.getElementById('caco3').value || 0),
    N: parseFloat(document.getElementById('N').value),
    P: parseFloat(document.getElementById('P').value),
    K: parseFloat(document.getElementById('K').value),
    Zn: parseFloat(document.getElementById('Zn').value || 0.8),
    Fe: parseFloat(document.getElementById('Fe').value || 5.0),
    Mn: parseFloat(document.getElementById('Mn').value || 3.5),
    Cu: parseFloat(document.getElementById('Cu').value || 0.6),
    B: parseFloat(document.getElementById('B').value || 0.6)
  };

  records.push(newRec);
  localStorage.setItem('mitti_records', JSON.stringify(records));
  selectedRecord = newRec;

  // Jump to Soil Health Cards View
  const recordsNav = document.querySelector('.nav-item[data-view="records"]');
  if (recordsNav) recordsNav.click();
}

// --- VIEW 3: RECORDS DATABASE & PRINTABLE CARD ---
function initRecordsWorkspace() {
  // Setup search filter
  const searchInput = document.getElementById('shc-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderRecordsList(searchInput.value);
    });
  }

  // Print execution button
  document.getElementById('btn-shc-print').addEventListener('click', () => {
    window.print();
  });

  // Action link to Whatsapp tab
  document.getElementById('btn-shc-share-wa').addEventListener('click', () => {
    const waNav = document.querySelector('.nav-item[data-view="whatsapp"]');
    if (waNav) waNav.click();
  });
}

function renderRecordsList(query = '') {
  const container = document.getElementById('shc-sidebar-list');
  if (!container) return;

  container.innerHTML = '';
  const filtered = records.filter(rec => 
    rec.farmerName.toLowerCase().includes(query.toLowerCase()) ||
    rec.village.toLowerCase().includes(query.toLowerCase()) ||
    rec.district.toLowerCase().includes(query.toLowerCase()) ||
    rec.id.toLowerCase().includes(query.toLowerCase())
  );

  if (filtered.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:1.5rem; color:var(--text-muted); font-size:0.85rem;">No matching records found.</div>`;
    return;
  }

  filtered.forEach(rec => {
    const item = document.createElement('div');
    item.className = `sidebar-record-item ${selectedRecord && selectedRecord.id === rec.id ? 'active' : ''}`;
    
    const cropName = cropConfigs[rec.cropSelected] ? cropConfigs[rec.cropSelected].name : rec.cropSelected;
    item.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h4>${rec.farmerName}</h4>
        <span style="font-size:0.7rem; font-weight:700; color:var(--primary-light);">${rec.id}</span>
      </div>
      <p>${rec.village}, ${rec.district} | ${cropName}</p>
    `;

    item.addEventListener('click', () => {
      selectedRecord = rec;
      document.querySelectorAll('.sidebar-record-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      renderActiveSoilCard();
    });

    container.appendChild(item);
  });
}

function renderActiveSoilCard() {
  if (!selectedRecord) {
    // Fill with empty layout
    return;
  }

  const rec = selectedRecord;
  const recs = calculateRecommendation(rec, rec.cropSelected, cropConfigs, thresholds);

  // 1. Details Metadata Binding
  document.getElementById('shc-farmer-name').innerText = rec.farmerName;
  document.getElementById('shc-mobile').innerText = rec.mobile;
  document.getElementById('shc-village').innerText = rec.village;
  document.getElementById('shc-district').innerText = rec.district;
  document.getElementById('shc-survey').innerText = rec.surveyNumber || "N/A";
  document.getElementById('shc-crop').innerText = recs.cropName;
  document.getElementById('shc-sample-id').innerText = rec.sampleId;
  document.getElementById('shc-lab-name').innerText = rec.labName;
  document.getElementById('shc-report-date').innerText = rec.reportGenerationDate;

  // 2. Render parameters results with visual gauges
  const paramsBody = document.getElementById('shc-parameters-body');
  if (paramsBody) {
    paramsBody.innerHTML = '';
    
    const elements = [
      { key: 'pH', name: 'Soil pH (1:2.5) / सामू', format: (v) => v, ref: '6.5 - 7.5' },
      { key: 'EC', name: 'Electrical Conductivity (EC) / विद्युत वाहकता', format: (v) => `${v} dS/m`, ref: '< 1.0 dS/m' },
      { key: 'OC', name: 'Organic Carbon (OC) / सेंद्रिय कर्ब', format: (v) => `${v} %`, ref: '0.40 - 0.75%' },
      { key: 'N', name: 'Available Nitrogen (N) / नत्र', format: (v) => `${v} kg/ha`, ref: '280 - 560 kg/ha', rated: true },
      { key: 'P', name: 'Available Phosphorus (P) / स्फुरद', format: (v) => `${v} kg/ha`, ref: '14 - 28 kg/ha', rated: true },
      { key: 'K', name: 'Available Potassium (K) / पालाश', format: (v) => `${v} kg/ha`, ref: '140 - 280 kg/ha', rated: true }
    ];

    elements.forEach(el => {
      let ratingText = "Medium";
      let ratingClass = "rating-medium";
      let pointerPos = 50; // default middle

      const val = rec[el.key];

      if (el.key === 'pH') {
        if (val < 6.5) {
          ratingText = "Acidic / आम्ल";
          ratingClass = "rating-low";
          pointerPos = 15;
        } else if (val > 7.8) {
          ratingText = "Alkaline / विम्ल";
          ratingClass = "rating-low";
          pointerPos = 85;
        } else {
          ratingText = "Neutral / सामान्य";
          ratingClass = "rating-high";
          pointerPos = 50;
        }
      } else if (el.key === 'EC') {
        if (val < 0.8) {
          ratingText = "Normal / सामान्य";
          ratingClass = "rating-high";
          pointerPos = 80;
        } else if (val < 1.2) {
          ratingText = "Critical / मध्यम";
          ratingClass = "rating-medium";
          pointerPos = 50;
        } else {
          ratingText = "Injurious / घातक";
          ratingClass = "rating-low";
          pointerPos = 20;
        }
      } else if (el.key === 'OC') {
        if (val < 0.4) {
          ratingText = "Low / कमी";
          ratingClass = "rating-low";
          pointerPos = 20;
        } else if (val > 0.75) {
          ratingText = "High / जास्त";
          ratingClass = "rating-high";
          pointerPos = 80;
        } else {
          ratingText = "Medium / मध्यम";
          ratingClass = "rating-medium";
          pointerPos = 50;
        }
      } else if (el.rated) {
        const rating = recs.soilRatings[el.key];
        if (rating === 'low') {
          ratingText = "Deficient / कमी";
          ratingClass = "rating-low";
          pointerPos = 16;
        } else if (rating === 'high') {
          ratingText = "Sufficient / जास्त";
          ratingClass = "rating-high";
          pointerPos = 84;
        } else {
          ratingText = "Medium / मध्यम";
          ratingClass = "rating-medium";
          pointerPos = 50;
        }
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--primary-dark);">${el.name}</td>
        <td style="font-weight:700;">${el.format(val)}</td>
        <td><span class="rating-text-label ${ratingClass}">${ratingText}</span></td>
        <td>
          <div style="display:flex; align-items:center; gap:0.75rem;">
            <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600; width:80px;">${el.ref}</span>
            <div class="shc-rating-bar-container">
              <div class="shc-rating-pointer" style="left: ${pointerPos}%;"></div>
            </div>
          </div>
        </td>
      `;
      paramsBody.appendChild(tr);
    });
  }

  // 3. Render commercial NPK Fertilizer bag requirements
  const bagsGrid = document.getElementById('shc-bags-grid');
  if (bagsGrid) {
    bagsGrid.innerHTML = '';
    const bags = recs.commercialBags;

    const items = [
      { name: 'Urea (युरिया)', value: bags.urea, class: 'rec-urea', details: 'नत्र पुरवठा' },
      { name: 'SSP (सुपर फॉस्फेट)', value: bags.ssp, class: 'rec-ssp', details: 'स्फुरद पुरवठा' },
      { name: 'MOP (पोटॅश खत)', value: bags.mop, class: 'rec-mop', details: 'पालाश पुरवठा' }
    ];

    items.forEach(it => {
      const card = document.createElement('div');
      card.className = `shc-rec-card ${it.class}`;
      card.innerHTML = `
        <h5>${it.name}</h5>
        <div class="rec-value">${it.value}</div>
        <div class="rec-unit">${recs.isOrchard ? 'ग्रॅम प्रति झाड' : 'बॅग प्रति एकर (५०किलो)'}</div>
        <div style="font-size:0.7rem; color:var(--text-muted); font-style:italic; margin-top:0.4rem;">${it.details}</div>
      `;
      bagsGrid.appendChild(card);
    });
  }

  // 4. Render Splits Schedule Table
  const scheduleBody = document.getElementById('shc-schedule-body');
  if (scheduleBody) {
    scheduleBody.innerHTML = '';
    recs.splits.forEach(s => {
      const tr = document.createElement('tr');
      const unit = recs.isOrchard ? 'ग्रॅम/झाड' : 'किलो/एकरी';
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--primary-dark);">${s.stageName}</td>
        <td style="font-weight:700; color:#ab6222;">${s.urea} ${unit}</td>
        <td style="font-weight:700; color:#1a6f64;">${s.ssp} ${unit}</td>
        <td style="font-weight:700; color:var(--soil-brown);">${s.mop} ${unit}</td>
        <td style="color:var(--text-dark); line-height:1.3;">${s.note}</td>
      `;
      scheduleBody.appendChild(tr);
    });
  }

  // 5. Render Precautions and Organic amendments
  const precautionsList = document.getElementById('shc-precautions-list');
  if (precautionsList) {
    precautionsList.innerHTML = '';
    recs.precautions.forEach(pr => {
      const li = document.createElement('li');
      li.innerText = pr;
      precautionsList.appendChild(li);
    });
  }

  // 6. Soil Amendment Box (Lime/Gypsum)
  const amendmentContent = document.getElementById('shc-amendment-content');
  const amendmentPanel = document.getElementById('shc-amendment-panel');
  if (amendmentContent) {
    if (recs.amendment.needed) {
      amendmentPanel.style.display = 'block';
      amendmentContent.innerHTML = `
        <p style="font-weight:700; color:var(--soil-brown); margin-bottom:0.25rem;">📌 शिफारस: ${recs.amendment.type}</p>
        <p>प्रमाण: <strong>${recs.amendment.dose} टन प्रति हेक्टर</strong></p>
        <p style="font-size:0.75rem; margin-top:0.4rem; color:var(--text-dark);">${recs.amendment.note}</p>
      `;
    } else {
      amendmentPanel.style.display = 'none';
    }
  }
}

// --- VIEW 4: WHATSAPP OUTREACH SIMULATOR ---
function initWhatsAppSimulator() {
  const farmSelect = document.getElementById('wa-farmer-selector');
  if (farmSelect) {
    farmSelect.addEventListener('change', () => {
      selectedRecord = records.find(r => r.id === farmSelect.value);
      updateWhatsAppPreview();
    });
  }

  // Language toggling
  const tabs = document.querySelectorAll('.wa-lang-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeLang = tab.getAttribute('data-lang');
      updateWhatsAppPreview();
    });
  });

  // Action: Copy Text
  document.getElementById('btn-wa-copy').addEventListener('click', () => {
    const textBubble = document.getElementById('wa-mock-bubble-content');
    const text = textBubble.innerText.replace("18:00", "").trim();
    
    navigator.clipboard.writeText(text)
      .then(() => {
        const copyBtn = document.getElementById('btn-wa-copy');
        const oldText = copyBtn.innerText;
        copyBtn.innerText = "✅ Copied to Clipboard!";
        copyBtn.style.backgroundColor = "var(--success)";
        setTimeout(() => {
          copyBtn.innerText = oldText;
          copyBtn.style.backgroundColor = "";
        }, 2000);
      });
  });

  // Action: Launch WhatsApp Web link
  document.getElementById('btn-wa-send').addEventListener('click', () => {
    if (!selectedRecord) return;
    const textBubble = document.getElementById('wa-mock-bubble-content');
    const text = textBubble.innerText.replace("18:00", "").trim();
    
    // Country code prefixing (fallback to standard India code)
    let phone = selectedRecord.mobile;
    if (!phone.startsWith('91') && phone.length === 10) {
      phone = '91' + phone;
    }
    
    const waUrl = `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
  });
}

function syncWhatsAppSelector() {
  const farmSelect = document.getElementById('wa-farmer-selector');
  if (!farmSelect) return;

  farmSelect.innerHTML = '';
  records.forEach(rec => {
    const opt = document.createElement('option');
    opt.value = rec.id;
    opt.innerText = `${rec.farmerName} (${rec.village}, ${rec.district})`;
    if (selectedRecord && selectedRecord.id === rec.id) {
      opt.selected = true;
    }
    farmSelect.appendChild(opt);
  });

  updateWhatsAppPreview();
}

function updateWhatsAppPreview() {
  if (!selectedRecord) return;
  
  const rec = selectedRecord;
  const recs = calculateRecommendation(rec, rec.cropSelected, cropConfigs, thresholds);
  
  // Set mock phone header
  document.getElementById('wa-mock-farmer-name').innerText = rec.farmerName;

  // Compile language advisory template
  let advisoryPayload = "";
  if (activeLang === 'mr') {
    advisoryPayload = generateMarathiAdvisory(rec.farmerName, recs.cropName, recs, rec);
  } else {
    advisoryPayload = generateEnglishAdvisory(rec.farmerName, recs.cropName, recs, rec);
  }

  // Populate phone buble
  const bubble = document.getElementById('wa-mock-bubble-content');
  if (bubble) {
    // Preserve the bottom time span
    bubble.innerHTML = `${advisoryPayload.replace(/\*(.*?)\*/g, "<strong>$1</strong>")}<span class="wa-message-time">18:00</span>`;
  }
}

// --- VIEW 5: PDKV EXPERT CONSTANTS CONFIG PANEL ---
function initExpertRulesPanel() {
  document.getElementById('btn-rules-save').addEventListener('click', () => {
    saveRules();
  });

  document.getElementById('btn-rules-reset').addEventListener('click', () => {
    if (confirm("Are you sure you want to reset all recommendation math rules to Dr. PDKV University guidelines? This will wipe your overrides.")) {
      localStorage.removeItem('mitti_crops');
      localStorage.removeItem('mitti_thresholds');
      cropConfigs = { ...defaultCropConfigs };
      thresholds = { ...defaultThresholds };
      renderRulesPanel();
      alert("Reset completed successfully. Values restored to university baselines.");
    }
  });
}

function renderRulesPanel() {
  // 1. Render crops RDF table rows
  const cropTbody = document.getElementById('rules-crop-tbody');
  if (cropTbody) {
    cropTbody.innerHTML = '';
    Object.entries(cropConfigs).forEach(([key, config]) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--primary); font-size:0.85rem;">${key}</td>
        <td style="font-weight:600;">${config.name}</td>
        <td><input type="number" class="rules-input crop-n-input" data-key="${key}" value="${config.rdfN}"></td>
        <td><input type="number" class="rules-input crop-p-input" data-key="${key}" value="${config.rdfP}"></td>
        <td><input type="number" class="rules-input crop-k-input" data-key="${key}" value="${config.rdfK}"></td>
        <td style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">${config.isOrchard ? 'g/tree' : 'kg/ha'}</td>
        <td style="font-size:0.85rem; font-weight:500;">${config.organicManure} ${config.isOrchard ? 'kg' : 't'}/ha</td>
      `;
      cropTbody.appendChild(tr);
    });
  }

  // 2. Render laboratory thresholds table rows
  const thresholdTbody = document.getElementById('rules-threshold-tbody');
  if (thresholdTbody) {
    thresholdTbody.innerHTML = '';
    
    const params = [
      { key: 'N', name: 'Available Nitrogen (N)' },
      { key: 'P', name: 'Available Phosphorus (P)' },
      { key: 'K', name: 'Available Potassium (K)' }
    ];

    params.forEach(p => {
      const val = thresholds[p.key];
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--soil-brown);">${p.name}</td>
        <td><input type="number" class="rules-input thresh-low-input" data-key="${p.key}" value="${val.low}"></td>
        <td><input type="number" class="rules-input thresh-high-input" data-key="${p.key}" value="${val.high}"></td>
        <td style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">${val.low} to ${val.high} kg/ha</td>
      `;
      thresholdTbody.appendChild(tr);
    });
  }
}

function saveRules() {
  // Save Crop configurations
  const nInputs = document.querySelectorAll('.crop-n-input');
  const pInputs = document.querySelectorAll('.crop-p-input');
  const kInputs = document.querySelectorAll('.crop-k-input');

  nInputs.forEach(input => {
    const key = input.getAttribute('data-key');
    cropConfigs[key].rdfN = parseFloat(input.value);
  });
  pInputs.forEach(input => {
    const key = input.getAttribute('data-key');
    cropConfigs[key].rdfP = parseFloat(input.value);
  });
  kInputs.forEach(input => {
    const key = input.getAttribute('data-key');
    cropConfigs[key].rdfK = parseFloat(input.value);
  });

  // Save Threshold configurations
  const lowInputs = document.querySelectorAll('.thresh-low-input');
  const highInputs = document.querySelectorAll('.thresh-high-input');

  lowInputs.forEach(input => {
    const key = input.getAttribute('data-key');
    thresholds[key].low = parseFloat(input.value);
  });
  highInputs.forEach(input => {
    const key = input.getAttribute('data-key');
    thresholds[key].high = parseFloat(input.value);
  });

  // Commit to LocalStorage
  localStorage.setItem('mitti_crops', JSON.stringify(cropConfigs));
  localStorage.setItem('mitti_thresholds', JSON.stringify(thresholds));

  // Trigger feedback
  const saveBtn = document.getElementById('btn-rules-save');
  const oldText = saveBtn.innerText;
  saveBtn.innerText = "💾 Calculations Recalculated!";
  saveBtn.style.backgroundColor = "var(--success)";
  
  setTimeout(() => {
    saveBtn.innerText = oldText;
    saveBtn.style.backgroundColor = "";
  }, 2000);

  // Sync back database caches
  renderActiveSoilCard();
}
