/**
 * Vendorsure — Enterprise Supplier Onboarding & Risk Platform
 * Vanilla JS SPA with localStorage persistence, dynamic SVG visualizations,
 * Verification Drawer, Risk Scoring Console, Document Vault, Intelligence,
 * and Commercial Licence / ROI Calculator.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'vendorsure_state_v1';
  const SEED = window.VENDORSURE_SEED;
  const STAGES = ['Invited', 'KYC Submitted', 'Compliance Review', 'Approved', 'Blocked'];
  const CATEGORY_COLORS = {
    'Manufacturing': '#1D4ED8',
    'IT Services': '#059669',
    'Logistics': '#D97706',
    'Chemicals': '#DC2626',
    'Packaging': '#52525B'
  };
  const STATE_CODES = {
    'Maharashtra': '27',
    'Gujarat': '24',
    'Tamil Nadu': '33',
    'Karnataka': '29',
    'Telangana': '36',
    'Haryana': '06',
    'Kerala': '32',
    'Punjab': '03',
    'Andhra Pradesh': '37',
    'West Bengal': '19',
    'Assam': '18'
  };
  const RISK_FACTORS = [
    {
      key: 'financial',
      short: 'Financial',
      label: 'Financial Stability Risk',
      desc: 'Creditworthiness, working-capital stress, debt coverage, and D&B/bureau trends.'
    },
    {
      key: 'compliance',
      short: 'Compliance',
      label: 'Compliance History Risk',
      desc: 'GST return defaults, MCA/ROC notices, tax disputes, and expired statutory licences.'
    },
    {
      key: 'singleSource',
      short: 'Dependency',
      label: 'Single-Source Dependency',
      desc: 'Switching cost, proprietary tooling lock-in, and lack of qualified alternate suppliers.'
    },
    {
      key: 'esg',
      short: 'ESG / Safety',
      label: 'ESG / Safety Risk',
      desc: 'Environmental consents (PCB), workplace safety record, and labour compliance.'
    },
    {
      key: 'geopolitical',
      short: 'Geopolitical',
      label: 'Geopolitical Exposure',
      desc: 'Port/corridor disruption exposure, regional weather risk, and cross-border dependency.'
    }
  ];

  const VIEW_META = {
    pipeline: {
      eyebrow: 'Module 01 · KYC / GSTIN / MSME Automation',
      title: 'Onboarding Pipeline',
      subtitle: 'Track supplier onboarding stages, simulated KYC sample checks, and human review decisions across sample Indian vendors.'
    },
    risk: {
      eyebrow: 'Module 02 · Weighted Scoring Console',
      title: 'Risk Engine',
      subtitle: 'Illustrative weighted scoring across five risk dimensions with Grade A–D mapping — advisory only, requiring human procurement approval.'
    },
    vault: {
      eyebrow: 'Module 03 · Central Compliance Repository',
      title: 'Document Vault',
      subtitle: 'Monitor expiring ISO, insurance, GST, BIS, and FSSAI certificates and dispatch renewal nudges.'
    },
    intelligence: {
      eyebrow: 'Module 04 · Expansion Module Preview',
      title: 'Supply-Chain Intelligence',
      subtitle: 'Spend concentration analytics, regional risk exposure, and pre-vetted alternate supplier recommendations.'
    },
    licence: {
      eyebrow: 'Commercial Model · Pilot → Annual → Expansion',
      title: 'Enterprise Licence',
      subtitle: 'Transparent enterprise licensing starting with a 60-day pilot, scaling to unlimited workflows and risk intelligence.'
    }
  };

  let state = loadState();
  let activeView = 'pipeline';
  let pipelineMode = 'table';
  let activeDrawerVendorId = null;
  let selectedIntelCategory = null;
  let vaultStatusFilter = 'all';
  let roiCurrency = 'INR';
  let activeRiskPreset = 'balanced';
  let riskWeights = { ...SEED.DEFAULT_WEIGHTS };
  let riskDraftFactors = { financial: 30, compliance: 30, singleSource: 30, esg: 30, geopolitical: 30 };
  let riskSubjectId = null;

  /* ------------------------------------------------------------------------
     State Persistence Helpers
     ------------------------------------------------------------------------ */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vendors) && Array.isArray(parsed.documents)) {
          return {
            vendors: parsed.vendors,
            documents: parsed.documents,
            alternates: Array.isArray(parsed.alternates) ? parsed.alternates : clone(SEED.alternates),
            pilotRequests: Array.isArray(parsed.pilotRequests) ? parsed.pilotRequests : []
          };
        }
      }
    } catch (err) {
      console.warn('Could not read localStorage state, using seed data:', err);
    }
    return {
      vendors: clone(SEED.vendors),
      documents: clone(SEED.documents),
      alternates: clone(SEED.alternates),
      pilotRequests: clone(SEED.pilotRequests)
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist state to localStorage:', err);
    }
  }

  function resetDemoData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      // ignore storage errors
    }
    state = {
      vendors: clone(SEED.vendors),
      documents: clone(SEED.documents),
      alternates: clone(SEED.alternates),
      pilotRequests: []
    };
    selectedIntelCategory = null;
    closeDrawer();
    closeModal('reset-modal-backdrop');
    renderAll();
    if (activeView === 'risk') {
      initRiskSubject(state.vendors[0] ? state.vendors[0].id : 'hypothetical');
    }
    showToast('Demo dataset restored to initial 12 vendors.', 'cobalt');
  }

  /* ------------------------------------------------------------------------
     Formatting & Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGrade(score) {
    if (score <= 25) return { grade: 'A', label: 'Low Risk', cls: 'emerald', hex: '#059669' };
    if (score <= 50) return { grade: 'B', label: 'Moderate Risk', cls: 'cobalt', hex: '#1D4ED8' };
    if (score <= 75) return { grade: 'C', label: 'Elevated Risk', cls: 'amber', hex: '#D97706' };
    return { grade: 'D', label: 'High Risk', cls: 'crimson', hex: '#DC2626' };
  }

  function getStageBadgeClass(stage) {
    switch (stage) {
      case 'Approved': return 'badge-emerald';
      case 'Blocked': return 'badge-crimson';
      case 'Compliance Review': return 'badge-amber';
      case 'KYC Submitted': return 'badge-cobalt';
      default: return 'badge-neutral';
    }
  }

  function getStageDotClass(stage) {
    switch (stage) {
      case 'Approved': return 'approved';
      case 'Blocked': return 'blocked';
      case 'Compliance Review': return 'review';
      case 'KYC Submitted': return 'kyc';
      default: return 'invited';
    }
  }

  function formatINRCompact(amount) {
    if (amount >= 10000000) {
      return '₹' + (amount / 10000000).toFixed(2) + ' Cr';
    }
    if (amount >= 100000) {
      return '₹' + (amount / 100000).toFixed(1) + ' L';
    }
    return '₹' + Math.round(amount).toLocaleString('en-IN');
  }

  function formatMoney(inrAmount, currency) {
    if (currency === 'USD') {
      const usd = Math.round(inrAmount / SEED.COMMERCIAL.usdRate);
      return '$' + usd.toLocaleString('en-US');
    }
    return '₹' + Math.round(inrAmount).toLocaleString('en-IN');
  }

  function formatMoneyShort(inrAmount, currency) {
    if (currency === 'USD') {
      const usd = inrAmount / SEED.COMMERCIAL.usdRate;
      if (usd >= 1000) return '$' + (usd / 1000).toFixed(1) + 'k';
      return '$' + Math.round(usd).toLocaleString('en-US');
    }
    if (inrAmount >= 100000) return '₹' + (inrAmount / 100000).toFixed(2) + ' L';
    return '₹' + Math.round(inrAmount).toLocaleString('en-IN');
  }

  function formatDate(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatTimestamp(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ' · ' +
      d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  function daysUntil(dateStr) {
    const target = new Date(dateStr + 'T00:00:00Z');
    const now = new Date('2026-12-27T00:00:00Z');
    return Math.round((target - now) / (1000 * 60 * 60 * 24));
  }

  function getCheckCompletion(vendor) {
    const total = vendor.checks.length;
    const verified = vendor.checks.filter(c => c.status === 'verified').length;
    const flagged = vendor.checks.filter(c => c.status === 'flagged').length;
    const pct = total ? Math.round((verified / total) * 100) : 0;
    return { total, verified, flagged, pct };
  }

  function getVendorById(id) {
    return state.vendors.find(v => v.id === id) || null;
  }

  function nextVendorId() {
    let maxNum = 1052;
    state.vendors.forEach(v => {
      const m = String(v.id).match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return 'VND-' + (maxNum + 1);
  }

  function showToast(message, tone) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (tone || 'cobalt');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Navigation & Header Actions
     ------------------------------------------------------------------------ */
  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    activeView = viewName;

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === 'view-' + viewName);
    });

    const meta = VIEW_META[viewName];
    document.getElementById('active-view-eyebrow').textContent = meta.eyebrow;
    document.getElementById('active-view-title').textContent = meta.title;
    document.getElementById('active-view-subtitle').textContent = meta.subtitle;

    renderViewHeaderActions(viewName);
    closeMobileSidebar();

    if (viewName === 'risk') {
      renderRiskVendorOptions();
      if (!riskSubjectId) {
        initRiskSubject(state.vendors[0] ? state.vendors[0].id : 'hypothetical');
      } else {
        updateRiskVisuals();
      }
    } else if (viewName === 'vault') {
      renderVault();
    } else if (viewName === 'intelligence') {
      renderIntelligence();
    } else if (viewName === 'licence') {
      renderLicence();
    } else {
      renderPipeline();
    }

    if (window.location.hash !== '#' + viewName) {
      history.replaceState(null, '', '#' + viewName);
    }
  }

  function renderViewHeaderActions(viewName) {
    const actionsEl = document.getElementById('active-view-actions');
    if (viewName === 'pipeline') {
      actionsEl.innerHTML = `
        <button type="button" class="btn" id="hdr-export-csv-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          <span>Export CSV</span>
        </button>
        <button type="button" class="btn btn-primary" id="hdr-invite-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span>Invite Supplier</span>
        </button>
      `;
      document.getElementById('hdr-export-csv-btn').addEventListener('click', exportPipelineCSV);
      document.getElementById('hdr-invite-btn').addEventListener('click', () => openModal('invite-modal-backdrop'));
    } else if (viewName === 'risk') {
      actionsEl.innerHTML = `
        <button type="button" class="btn" id="hdr-risk-reset-btn">Reset Factor Sliders</button>
      `;
      document.getElementById('hdr-risk-reset-btn').addEventListener('click', () => {
        if (riskSubjectId && riskSubjectId !== 'hypothetical') {
          initRiskSubject(riskSubjectId);
        } else {
          riskDraftFactors = { financial: 30, compliance: 30, singleSource: 30, esg: 30, geopolitical: 30 };
          renderRiskSliders();
          updateRiskVisuals();
        }
        showToast('Factor sliders reset.', 'cobalt');
      });
    } else if (viewName === 'vault') {
      actionsEl.innerHTML = `
        <button type="button" class="btn btn-primary" id="hdr-nudge-all-btn">Nudge All Expiring</button>
      `;
      document.getElementById('hdr-nudge-all-btn').addEventListener('click', nudgeAllExpiringDocs);
    } else if (viewName === 'intelligence') {
      actionsEl.innerHTML = `
        <button type="button" class="btn" id="hdr-goto-risk-btn">Open Risk Engine</button>
        <button type="button" class="btn btn-primary" id="hdr-goto-licence-btn">View Expansion Pricing</button>
      `;
      document.getElementById('hdr-goto-risk-btn').addEventListener('click', () => switchView('risk'));
      document.getElementById('hdr-goto-licence-btn').addEventListener('click', () => switchView('licence'));
    } else if (viewName === 'licence') {
      actionsEl.innerHTML = `
        <button type="button" class="btn btn-primary" id="hdr-request-pilot-btn">Request Enterprise Pilot</button>
      `;
      document.getElementById('hdr-request-pilot-btn').addEventListener('click', () => openPilotModal('Enterprise Pilot (₹1,50,000 / 60 days)'));
    }
  }

  function updateSidebarBadges() {
    const pipelineBadge = document.getElementById('badge-pipeline-count');
    const riskBadge = document.getElementById('badge-risk-count');
    const vaultBadge = document.getElementById('badge-vault-count');
    const quotaLabel = document.getElementById('sidebar-quota-label');
    const quotaFill = document.getElementById('sidebar-quota-fill');

    const highRiskCount = state.vendors.filter(v => v.riskScore > 50 || v.stage === 'Blocked').length;
    const actionDocsCount = state.documents.filter(d => d.status !== 'Verified').length;

    pipelineBadge.textContent = String(state.vendors.length);
    riskBadge.textContent = String(highRiskCount);
    vaultBadge.textContent = String(actionDocsCount);

    const cap = SEED.COMMERCIAL.pilot.vendorCap;
    const pct = Math.min(100, Math.round((state.vendors.length / cap) * 100));
    quotaLabel.textContent = `${state.vendors.length} / ${cap} vendors`;
    quotaFill.style.width = `${pct}%`;
  }

  /* ------------------------------------------------------------------------
     VIEW 1: Onboarding Pipeline
     ------------------------------------------------------------------------ */
  function getFilteredVendors() {
    const q = (document.getElementById('pipeline-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('pipeline-category-filter').value;
    const risk = document.getElementById('pipeline-risk-filter').value;
    const stage = document.getElementById('pipeline-stage-filter').value;

    return state.vendors.filter(v => {
      if (cat !== 'all' && v.category !== cat) return false;
      if (stage !== 'all' && v.stage !== stage) return false;
      if (risk !== 'all' && getGrade(v.riskScore).grade !== risk) return false;
      if (q) {
        const hay = [v.id, v.name, v.pan, v.gstin, v.city, v.state, v.category, v.msmeStatus].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPipelineKPIs() {
    const total = state.vendors.length;
    const activeOnboarding = state.vendors.filter(v => v.stage !== 'Approved' && v.stage !== 'Blocked').length;
    const avgCycle = total
      ? (state.vendors.reduce((acc, v) => acc + Number(v.cycleDays || 4.0), 0) / total).toFixed(1)
      : '0.0';

    let verifiedChecks = 0;
    let totalChecks = 0;
    state.vendors.forEach(v => {
      v.checks.forEach(c => {
        totalChecks += 1;
        if (c.status === 'verified') verifiedChecks += 1;
      });
    });
    const verifiedPct = totalChecks ? Math.round((verifiedChecks / totalChecks) * 100) : 0;
    const highRisk = state.vendors.filter(v => v.riskScore > 50 || v.stage === 'Blocked').length;
    const approvedCount = state.vendors.filter(v => v.stage === 'Approved').length;

    document.getElementById('pipeline-kpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Active Onboarding <span class="mono" style="font-size:10.5px;">PIPELINE</span></div>
        <div class="kpi-value accent">${activeOnboarding}</div>
        <div class="kpi-meta">${approvedCount} approved · ${total} total vendors</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Avg Cycle Time <span class="mono" style="font-size:10.5px;">SLA 7D</span></div>
        <div class="kpi-value">${avgCycle}d</div>
        <div class="kpi-meta">Target under 7.0 days end-to-end</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">KYC Checks Verified <span class="mono" style="font-size:10.5px;">SIMULATED</span></div>
        <div class="kpi-value emerald">${verifiedPct}%</div>
        <div class="kpi-meta">${verifiedChecks} of ${totalChecks} sample checks cleared</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">High-Risk Flagged <span class="mono" style="font-size:10.5px;">C/D GRADE</span></div>
        <div class="kpi-value ${highRisk > 0 ? 'crimson' : 'emerald'}">${highRisk}</div>
        <div class="kpi-meta">Requires compliance or board review</div>
      </div>
    `;
  }

  function renderPipeline() {
    renderPipelineKPIs();
    const list = getFilteredVendors();
    document.getElementById('pipeline-result-count').textContent = `${list.length} ${list.length === 1 ? 'vendor' : 'vendors'}`;

    const tableContainer = document.getElementById('pipeline-table-container');
    const kanbanContainer = document.getElementById('pipeline-kanban-container');

    if (pipelineMode === 'table') {
      tableContainer.hidden = false;
      kanbanContainer.hidden = true;
      renderPipelineTable(list);
    } else {
      tableContainer.hidden = true;
      kanbanContainer.hidden = false;
      renderPipelineKanban(list);
    }
  }

  function renderPipelineTable(list) {
    const tbody = document.getElementById('pipeline-table-body');
    const empty = document.getElementById('pipeline-empty-state');

    if (!list.length) {
      tbody.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = list.map(v => {
      const comp = getCheckCompletion(v);
      const g = getGrade(v.riskScore);
      const barCls = comp.flagged > 0 ? 'crimson' : comp.pct === 100 ? 'emerald' : '';
      return `
        <tr class="clickable" data-vendor-id="${escapeHtml(v.id)}" tabindex="0" role="button" aria-label="Open verification drawer for ${escapeHtml(v.name)}">
          <td>
            <span class="vendor-cell-name">${escapeHtml(v.name)}</span>
            <span class="vendor-cell-meta">${escapeHtml(v.city)}, ${escapeHtml(v.state)} · ${escapeHtml(v.contactEmail)}</span>
          </td>
          <td class="mono" style="font-size:11.5px;">
            <div style="font-weight:600; color:var(--ink-primary);">${escapeHtml(v.id)}</div>
            <div style="color:var(--ink-tertiary);">${escapeHtml(v.gstin)}</div>
          </td>
          <td>${escapeHtml(v.category)}</td>
          <td>
            <span class="badge ${v.msmeStatus === 'Non-MSME' ? 'badge-neutral' : 'badge-cobalt'}">
              ${escapeHtml(v.msmeStatus.replace(' Enterprise', ''))}
            </span>
          </td>
          <td>
            <span class="badge ${getStageBadgeClass(v.stage)}">
              <span class="badge-dot"></span>${escapeHtml(v.stage)}
            </span>
          </td>
          <td>
            <div class="progress-inline">
              <div class="progress-track">
                <div class="progress-fill ${barCls}" style="width:${comp.pct}%"></div>
              </div>
              <span class="mono" style="font-size:11.5px; color:var(--ink-secondary);">${comp.verified}/${comp.total}</span>
            </div>
          </td>
          <td class="num">
            <span class="risk-score-cell">
              <span class="mono" style="font-weight:600;">${v.riskScore}</span>
              <span class="grade-chip grade-${g.grade}">${g.grade}</span>
            </span>
          </td>
          <td class="num mono" style="font-weight:500;">${formatINRCompact(v.annualSpendINR)}</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('tr.clickable').forEach(tr => {
      tr.addEventListener('click', () => openDrawer(tr.dataset.vendorId));
      tr.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDrawer(tr.dataset.vendorId);
        }
      });
    });
  }

  function renderPipelineKanban(list) {
    const container = document.getElementById('pipeline-kanban-container');
    container.innerHTML = STAGES.map(stage => {
      const items = list.filter(v => v.stage === stage);
      const cardsHtml = items.length
        ? items.map(v => {
            const comp = getCheckCompletion(v);
            const g = getGrade(v.riskScore);
            return `
              <article class="kanban-card" data-vendor-id="${escapeHtml(v.id)}" tabindex="0" role="button">
                <div class="kanban-card-top">
                  <span class="mono" style="font-size:10.5px; color:var(--ink-tertiary);">${escapeHtml(v.id)}</span>
                  <span class="grade-chip grade-${g.grade}" title="Risk Score ${v.riskScore}">${g.grade}</span>
                </div>
                <div class="kanban-card-name">${escapeHtml(v.name)}</div>
                <div class="kanban-card-meta">${escapeHtml(v.category)} · ${escapeHtml(v.city)}</div>
                <div class="kanban-card-foot">
                  <span>${comp.verified}/${comp.total} KYC</span>
                  <span>${formatINRCompact(v.annualSpendINR)}</span>
                </div>
              </article>
            `;
          }).join('')
        : `<div class="kanban-empty">No vendors in stage</div>`;

      return `
        <div class="kanban-col">
          <div class="kanban-col-header">
            <span class="kanban-col-title">
              <span class="stage-dot ${getStageDotClass(stage)}"></span>
              <span>${escapeHtml(stage)}</span>
            </span>
            <span class="kanban-count">${items.length}</span>
          </div>
          <div class="kanban-cards">${cardsHtml}</div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.kanban-card').forEach(card => {
      card.addEventListener('click', () => openDrawer(card.dataset.vendorId));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDrawer(card.dataset.vendorId);
        }
      });
    });
  }

  function exportPipelineCSV() {
    const rows = getFilteredVendors();
    if (!rows.length) {
      showToast('No vendors to export with current filters.', 'amber');
      return;
    }
    const headers = [
      'Vendor ID', 'Legal Entity Name', 'Category', 'City', 'State',
      'PAN', 'GSTIN', 'MSME Status', 'Udyam ID', 'ISO Cert',
      'Stage', 'KYC Verified', 'Risk Score', 'Risk Grade', 'Annual Spend (INR)'
    ];
    const esc = val => {
      const s = String(val == null ? '' : val);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [headers.map(esc).join(',')];
    rows.forEach(v => {
      const comp = getCheckCompletion(v);
      lines.push([
        v.id, v.name, v.category, v.city, v.state,
        v.pan, v.gstin, v.msmeStatus, v.udyamId, v.isoCert,
        v.stage, `${comp.verified}/${comp.total}`, v.riskScore,
        getGrade(v.riskScore).grade, v.annualSpendINR
      ].map(esc).join(','));
    });

    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendorsure-pipeline-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} suppliers to CSV.`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     Verification Drawer
     ------------------------------------------------------------------------ */
  function openDrawer(vendorId) {
    const vendor = getVendorById(vendorId);
    if (!vendor) return;
    activeDrawerVendorId = vendor.id;
    renderDrawer(vendor);
    document.getElementById('drawer-backdrop').classList.add('open');
    document.getElementById('verification-drawer').classList.add('open');
  }

  function closeDrawer() {
    activeDrawerVendorId = null;
    document.getElementById('drawer-backdrop').classList.remove('open');
    document.getElementById('verification-drawer').classList.remove('open');
  }

  function renderDrawer(vendor) {
    const comp = getCheckCompletion(vendor);
    const g = getGrade(vendor.riskScore);

    document.getElementById('drawer-vendor-id').textContent = vendor.id;
    const stageBadge = document.getElementById('drawer-vendor-stage');
    stageBadge.className = 'badge ' + getStageBadgeClass(vendor.stage);
    stageBadge.innerHTML = `<span class="badge-dot"></span>${escapeHtml(vendor.stage)}`;

    document.getElementById('drawer-vendor-name').textContent = vendor.name;
    document.getElementById('drawer-vendor-subtitle').textContent =
      `${vendor.category} · ${vendor.city}, ${vendor.state} · Contact: ${vendor.contactName}`;

    document.getElementById('drawer-meta-grid').innerHTML = `
      <div>
        <div class="meta-item-label">PAN</div>
        <div class="meta-item-val mono">${escapeHtml(vendor.pan)}</div>
      </div>
      <div>
        <div class="meta-item-label">GSTIN</div>
        <div class="meta-item-val mono">${escapeHtml(vendor.gstin)}</div>
      </div>
      <div>
        <div class="meta-item-label">MSME / Udyam</div>
        <div class="meta-item-val">${escapeHtml(vendor.msmeStatus)}<div class="mono" style="font-size:11px; color:var(--ink-tertiary);">${escapeHtml(vendor.udyamId)}</div></div>
      </div>
      <div>
        <div class="meta-item-label">Annual Spend</div>
        <div class="meta-item-val mono" style="font-weight:600;">${formatINRCompact(vendor.annualSpendINR)}</div>
      </div>
      <div>
        <div class="meta-item-label">Risk Score &amp; Grade</div>
        <div class="meta-item-val"><span class="risk-score-cell"><span class="mono" style="font-weight:600;">${vendor.riskScore}/100</span><span class="grade-chip grade-${g.grade}">${g.grade}</span><span style="font-size:11.5px; color:var(--ink-secondary);">${g.label}</span></span></div>
      </div>
      <div>
        <div class="meta-item-label">ISO / Quality Cert</div>
        <div class="meta-item-val">${escapeHtml(vendor.isoCert)}</div>
      </div>
    `;

    document.getElementById('drawer-completion-pct').textContent = `${comp.pct}% complete (${comp.verified}/${comp.total})`;
    const bar = document.getElementById('drawer-completion-bar');
    bar.style.width = comp.pct + '%';
    bar.className = 'progress-fill ' + (comp.flagged > 0 ? 'crimson' : comp.pct === 100 ? 'emerald' : '');

    const checkList = document.getElementById('drawer-check-list');
    checkList.innerHTML = vendor.checks.map(c => `
      <div class="check-row">
        <div class="check-info">
          <div class="check-label">${escapeHtml(c.label)}</div>
          <div class="check-ref">${escapeHtml(c.ref)}</div>
        </div>
        <div class="check-toggle-group" role="group" aria-label="Status for ${escapeHtml(c.label)}">
          <button type="button" class="check-status-btn ${c.status === 'verified' ? 'active-verified' : ''}" data-check-id="${escapeHtml(c.id)}" data-next-status="verified">Verified</button>
          <button type="button" class="check-status-btn ${c.status === 'pending' ? 'active-pending' : ''}" data-check-id="${escapeHtml(c.id)}" data-next-status="pending">Pending</button>
          <button type="button" class="check-status-btn ${c.status === 'flagged' ? 'active-flagged' : ''}" data-check-id="${escapeHtml(c.id)}" data-next-status="flagged">Flagged</button>
        </div>
      </div>
    `).join('');

    checkList.querySelectorAll('.check-status-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        updateVendorCheck(vendor.id, btn.dataset.checkId, btn.dataset.nextStatus);
      });
    });

    const auditLogs = vendor.auditLog || [];
    document.getElementById('drawer-audit-count').textContent = `${auditLogs.length} events`;
    document.getElementById('drawer-audit-list').innerHTML = auditLogs.map(a => `
      <div class="audit-item">
        <div class="audit-head">
          <span class="audit-action">${escapeHtml(a.action)}</span>
          <span class="audit-ts">${formatTimestamp(a.ts)}</span>
        </div>
        <div class="audit-detail">${escapeHtml(a.detail)}</div>
        <div class="audit-actor">by ${escapeHtml(a.actor)}</div>
      </div>
    `).join('');
  }

  function updateVendorCheck(vendorId, checkId, nextStatus) {
    const vendor = getVendorById(vendorId);
    if (!vendor) return;
    const chk = vendor.checks.find(c => c.id === checkId);
    if (!chk || chk.status === nextStatus) return;

    const prevStatus = chk.status;
    chk.status = nextStatus;
    chk.updatedAt = new Date().toISOString();

    if (checkId === 'bank') {
      vendor.bankVerified = nextStatus === 'verified';
    }

    // Recalculate subtle compliance factor signal when checks change
    const flaggedCount = vendor.checks.filter(c => c.status === 'flagged').length;
    const verifiedCount = vendor.checks.filter(c => c.status === 'verified').length;
    if (flaggedCount === 0 && verifiedCount === vendor.checks.length) {
      vendor.riskFactors.compliance = Math.min(vendor.riskFactors.compliance, 18);
    } else if (nextStatus === 'flagged') {
      vendor.riskFactors.compliance = Math.min(100, vendor.riskFactors.compliance + 12);
    } else if (prevStatus === 'flagged' && nextStatus === 'verified') {
      vendor.riskFactors.compliance = Math.max(10, vendor.riskFactors.compliance - 12);
    }
    vendor.riskScore = SEED.calcRiskScore(vendor.riskFactors, SEED.DEFAULT_WEIGHTS);
    vendor.updatedAt = new Date().toISOString();

    vendor.auditLog.unshift({
      ts: vendor.updatedAt,
      actor: 'Meera Nair',
      action: `Check ${nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}`,
      detail: `${chk.label} updated from ${prevStatus} to ${nextStatus}.`
    });

    saveState();
    renderDrawer(vendor);
    renderPipeline();
    updateSidebarBadges();
    showToast(`${chk.label} marked ${nextStatus}.`, nextStatus === 'verified' ? 'emerald' : nextStatus === 'flagged' ? 'crimson' : 'amber');
  }

  function applyVendorDecision(vendorId, decision) {
    const vendor = getVendorById(vendorId);
    if (!vendor) return;
    const now = new Date().toISOString();
    let actionLabel = '';
    let detail = '';
    let tone = 'cobalt';

    if (decision === 'approve') {
      vendor.stage = 'Approved';
      actionLabel = 'Vendor Approved';
      const comp = getCheckCompletion(vendor);
      detail = `Approved for active PO issuance (${comp.verified}/${comp.total} KYC checks verified).`;
      tone = 'emerald';
    } else if (decision === 'revision') {
      vendor.stage = 'Compliance Review';
      actionLabel = 'Revision Requested';
      detail = 'Supplier notified to resubmit pending/flagged compliance artifacts within 5 business days.';
      tone = 'amber';
    } else if (decision === 'block') {
      vendor.stage = 'Blocked';
      actionLabel = 'Vendor Blocked';
      detail = 'Blocked from procurement and payment runs pending compliance resolution.';
      tone = 'crimson';
    }

    vendor.updatedAt = now;
    vendor.auditLog.unshift({ ts: now, actor: 'Meera Nair', action: actionLabel, detail });
    saveState();
    renderDrawer(vendor);
    renderPipeline();
    updateSidebarBadges();
    showToast(`${vendor.name}: ${actionLabel}.`, tone);
  }

  /* ------------------------------------------------------------------------
     VIEW 2: Risk Engine (Interactive Sliders + Live SVG Radar Chart)
     ------------------------------------------------------------------------ */
  function renderRiskVendorOptions() {
    const sel = document.getElementById('risk-vendor-select');
    const prev = riskSubjectId || sel.value;
    sel.innerHTML =
      state.vendors.map(v => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.id)} — ${escapeHtml(v.name)} (${v.riskScore})</option>`).join('') +
      `<option value="hypothetical">+ Hypothetical Supplier (Sandbox)</option>`;
    if (prev && (prev === 'hypothetical' || getVendorById(prev))) {
      sel.value = prev;
    } else if (state.vendors[0]) {
      sel.value = state.vendors[0].id;
    }
  }

  function initRiskSubject(id) {
    riskSubjectId = id;
    const sel = document.getElementById('risk-vendor-select');
    if (sel) sel.value = id;

    const hypoWrap = document.getElementById('risk-hypothetical-wrap');
    const saveBtn = document.getElementById('risk-save-btn');

    if (id === 'hypothetical') {
      hypoWrap.hidden = false;
      saveBtn.textContent = 'Add Sandbox as Invited Vendor';
      riskDraftFactors = { financial: 35, compliance: 40, singleSource: 50, esg: 30, geopolitical: 42 };
    } else {
      hypoWrap.hidden = true;
      saveBtn.textContent = 'Save Score to Vendor';
      const v = getVendorById(id);
      if (v) riskDraftFactors = { ...v.riskFactors };
    }
    renderRiskSliders();
    updateRiskVisuals();
  }

  function renderRiskSliders() {
    const list = document.getElementById('risk-slider-list');
    list.innerHTML = RISK_FACTORS.map(f => `
      <div class="slider-row">
        <div class="slider-row-head">
          <label for="slider-${f.key}" class="slider-name">${escapeHtml(f.label)}</label>
          <div class="slider-meta">
            <span class="weight-tag">wt ${riskWeights[f.key]}%</span>
            <span class="slider-val" id="slider-val-${f.key}">${riskDraftFactors[f.key]}</span>
          </div>
        </div>
        <div class="slider-desc">${escapeHtml(f.desc)}</div>
        <input
          type="range"
          id="slider-${f.key}"
          class="swiss-range"
          min="0"
          max="100"
          step="1"
          value="${riskDraftFactors[f.key]}"
          data-factor="${f.key}"
        />
      </div>
    `).join('');

    list.querySelectorAll('input[type="range"]').forEach(input => {
      input.addEventListener('input', () => {
        const key = input.dataset.factor;
        const val = parseInt(input.value, 10);
        riskDraftFactors[key] = val;
        document.getElementById('slider-val-' + key).textContent = String(val);
        updateRiskVisuals();
      });
    });

    const totalW = Object.values(riskWeights).reduce((a, b) => a + b, 0);
    document.getElementById('risk-weight-sum').textContent = `Weights: ${totalW}%`;
  }

  function updateRiskVisuals() {
    const score = SEED.calcRiskScore(riskDraftFactors, riskWeights);
    const g = getGrade(score);

    const scoreEl = document.getElementById('risk-composite-score');
    scoreEl.textContent = String(score);
    scoreEl.style.color = g.hex;

    const pill = document.getElementById('risk-grade-pill');
    pill.textContent = `Grade ${g.grade}`;
    pill.className = `score-grade-pill grade-${g.grade}`;
    document.getElementById('risk-grade-desc').textContent = g.label;

    const v = riskSubjectId !== 'hypothetical' ? getVendorById(riskSubjectId) : null;
    const hypoName = (document.getElementById('risk-hypo-name').value || 'Prospective Supplier').trim();
    document.getElementById('risk-subject-label').textContent = v
      ? `${v.id} · ${v.name}`
      : `Sandbox · ${hypoName}`;

    renderRadarSVG(g.hex);
    renderContributionBars();
    renderMitigationAdvice(score);
  }

  function renderRadarSVG(strokeHex) {
    const svg = document.getElementById('risk-radar-svg');
    const cx = 160;
    const cy = 138;
    const maxR = 92;
    const n = RISK_FACTORS.length;

    const pointAt = (idx, radius) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    };

    const rings = [25, 50, 75, 100].map(pct => {
      const pts = RISK_FACTORS.map((_, i) => pointAt(i, (pct / 100) * maxR).map(v => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#E4E4E7" stroke-width="1"/>`;
    }).join('');

    const axes = RISK_FACTORS.map((_, i) => {
      const [x, y] = pointAt(i, maxR);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E4E4E7" stroke-width="1"/>`;
    }).join('');

    const dataPtsArr = RISK_FACTORS.map((f, i) => pointAt(i, (riskDraftFactors[f.key] / 100) * maxR));
    const dataPoly = dataPtsArr.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');

    const dots = dataPtsArr.map((p, i) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${strokeHex}" stroke="#FFFFFF" stroke-width="1.5">
        <title>${escapeHtml(RISK_FACTORS[i].label)}: ${riskDraftFactors[RISK_FACTORS[i].key]}</title>
      </circle>`
    ).join('');

    const labels = RISK_FACTORS.map((f, i) => {
      const [lx, ly] = pointAt(i, maxR + 22);
      const anchor = Math.abs(lx - cx) < 12 ? 'middle' : (lx > cx ? 'start' : 'end');
      return `
        <text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="600" fill="#18181B" font-family="IBM Plex Sans, sans-serif">${escapeHtml(f.short)}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="${anchor}" font-size="10" fill="#71717A" font-family="IBM Plex Mono, monospace">${riskDraftFactors[f.key]}</text>
      `;
    }).join('');

    const ringTick = `<text x="${cx + 4}" y="${cy - maxR * 0.5 + 3}" font-size="9" fill="#A1A1AA" font-family="IBM Plex Mono, monospace">50</text>
                      <text x="${cx + 4}" y="${cy - maxR + 10}" font-size="9" fill="#A1A1AA" font-family="IBM Plex Mono, monospace">100</text>`;

    svg.innerHTML = `${rings}${axes}${ringTick}<polygon points="${dataPoly}" fill="${strokeHex}" fill-opacity="0.16" stroke="${strokeHex}" stroke-width="2"/>${dots}${labels}`;
  }

  function renderContributionBars() {
    const totalW = Object.values(riskWeights).reduce((a, b) => a + b, 0) || 100;
    const container = document.getElementById('risk-contribution-bars');
    container.innerHTML = RISK_FACTORS.map(f => {
      const val = riskDraftFactors[f.key];
      const contrib = (val * riskWeights[f.key]) / totalW;
      const g = getGrade(val);
      return `
        <div class="factor-bar-row">
          <span style="color:var(--ink-secondary); font-weight:500;">${escapeHtml(f.short)}</span>
          <div class="factor-bar-track">
            <div class="factor-bar-fill" style="width:${val}%; background:${g.hex};"></div>
          </div>
          <span class="mono" style="text-align:right; color:var(--ink-primary); font-size:11.5px;">+${contrib.toFixed(1)}</span>
        </div>
      `;
    }).join('');
  }

  function renderMitigationAdvice(score) {
    const sorted = [...RISK_FACTORS].sort((a, b) => riskDraftFactors[b.key] - riskDraftFactors[a.key]);
    const top1 = sorted[0];
    const top2 = sorted[1];
    const adviceMap = {
      financial: 'Require quarterly audited balance sheets and lower initial credit limit or milestone-based payments.',
      compliance: 'Place GST/TDS hold gate prior to invoice release and schedule monthly GSTR-3B filing checks.',
      singleSource: 'Qualify an alternate supplier from a different Indian state corridor before renewing annual volume.',
      esg: 'Mandate valid State PCB consent / ISO 14001 upload and schedule an EHS desktop audit.',
      geopolitical: 'Maintain 21-day safety stock buffer and map secondary port or inland freight routes.'
    };

    const items = [];
    if (score >= 76) {
      items.push('Grade D escalation: Freeze new purchase orders pending VP Procurement & Compliance sign-off.');
    } else if (score >= 51) {
      items.push('Grade C monitoring: Move supplier to bi-monthly KYC & adverse-media review cadence.');
    } else {
      items.push('Risk score within acceptable enterprise onboarding tolerance; maintain annual Document Vault renewal.');
    }
    items.push(`${top1.short} (${riskDraftFactors[top1.key]}/100): ${adviceMap[top1.key]}`);
    items.push(`${top2.short} (${riskDraftFactors[top2.key]}/100): ${adviceMap[top2.key]}`);

    document.getElementById('risk-mitigation-list').innerHTML = items.map(t => `<li>${escapeHtml(t)}</li>`).join('');
  }

  function saveRiskScore() {
    const newScore = SEED.calcRiskScore(riskDraftFactors, riskWeights);
    const g = getGrade(newScore);
    const now = new Date().toISOString();

    if (riskSubjectId === 'hypothetical') {
      const name = (document.getElementById('risk-hypo-name').value || '').trim() || 'Prospective Supplier';
      const category = document.getElementById('risk-hypo-category').value;
      const newId = nextVendorId();
      const newVendor = {
        id: newId,
        name,
        category,
        city: 'Pune',
        state: 'Maharashtra',
        pan: 'AABCP' + String(Math.floor(1000 + Math.random() * 8999)) + 'K',
        gstin: '27AABCP' + String(Math.floor(1000 + Math.random() * 8999)) + 'K1Z5',
        msmeStatus: 'Small Enterprise',
        udyamId: 'Pending',
        isoCert: 'Pending Upload',
        bankVerified: false,
        annualSpendINR: 12000000,
        stage: 'Invited',
        cycleDays: 0.5,
        contactName: 'Onboarding Desk',
        contactEmail: 'compliance@' + name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) + '.in',
        invitedAt: now,
        updatedAt: now,
        riskFactors: { ...riskDraftFactors },
        riskScore: newScore,
        checks: SEED.vendors[0].checks.map(c => ({ ...c, status: 'pending', ref: 'Awaiting submission', updatedAt: now })),
        auditLog: [
          { ts: now, actor: 'Meera Nair', action: 'Created from Risk Sandbox', detail: `Pre-scored at ${newScore}/100 (Grade ${g.grade}) using ${SEED.WEIGHT_PRESETS[activeRiskPreset].label} profile.` }
        ]
      };
      state.vendors.unshift(newVendor);
      saveState();
      updateSidebarBadges();
      renderRiskVendorOptions();
      initRiskSubject(newId);
      showToast(`${name} added to pipeline (${newId}) with score ${newScore}.`, 'emerald');
      return;
    }

    const vendor = getVendorById(riskSubjectId);
    if (!vendor) return;
    const oldScore = vendor.riskScore;
    vendor.riskFactors = { ...riskDraftFactors };
    vendor.riskScore = newScore;
    vendor.updatedAt = now;
    vendor.auditLog.unshift({
      ts: now,
      actor: 'Meera Nair',
      action: 'Risk Score Updated',
      detail: `Re-scored from ${oldScore} to ${newScore}/100 (Grade ${g.grade}, ${SEED.WEIGHT_PRESETS[activeRiskPreset].label} weights).`
    });
    saveState();
    updateSidebarBadges();
    renderRiskVendorOptions();
    renderPipeline();
    showToast(`Saved score ${newScore} (Grade ${g.grade}) to ${vendor.id}.`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     VIEW 3: Document Vault
     ------------------------------------------------------------------------ */
  function renderVaultKPIs() {
    const total = state.documents.length;
    const verified = state.documents.filter(d => d.status === 'Verified').length;
    const expiring = state.documents.filter(d => d.status === 'Expiring Soon').length;
    const missing = state.documents.filter(d => d.status === 'Missing').length;

    document.getElementById('vault-kpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Vault Records</div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-meta">Across ISO, GST, BIS, FSSAI &amp; Insurance</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Verified &amp; Valid</div>
        <div class="kpi-value emerald">${verified}</div>
        <div class="kpi-meta">${total ? Math.round((verified / total) * 100) : 0}% of repository current</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Expiring Soon</div>
        <div class="kpi-value amber">${expiring}</div>
        <div class="kpi-meta">Due for renewal within 45 days</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Missing / Overdue</div>
        <div class="kpi-value crimson">${missing}</div>
        <div class="kpi-meta">Blocks automated PO renewal</div>
      </div>
    `;
  }

  function renderVault() {
    renderVaultKPIs();
    const q = (document.getElementById('vault-search').value || '').trim().toLowerCase();
    const docType = document.getElementById('vault-type-filter').value;

    const list = state.documents.filter(d => {
      if (vaultStatusFilter !== 'all' && d.status !== vaultStatusFilter) return false;
      if (docType !== 'all' && d.docType !== docType) return false;
      if (q) {
        const v = getVendorById(d.vendorId);
        const hay = [d.id, d.title, d.docType, d.number, v ? v.name : '', d.vendorId].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('vault-result-count').textContent = `${list.length} ${list.length === 1 ? 'record' : 'records'}`;
    const tbody = document.getElementById('vault-table-body');
    const empty = document.getElementById('vault-empty-state');

    if (!list.length) {
      tbody.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = list.map(d => {
      const v = getVendorById(d.vendorId);
      const days = daysUntil(d.expiryDate);
      const badgeCls = d.status === 'Verified' ? 'badge-emerald' : d.status === 'Expiring Soon' ? 'badge-amber' : 'badge-crimson';
      const expiryNote = d.status === 'Missing'
        ? (days < 0 ? `${Math.abs(days)}d overdue` : 'Required')
        : (days >= 0 ? `in ${days}d` : `${Math.abs(days)}d ago`);

      const nudgeMeta = d.nudgeCount > 0
        ? `<div style="font-size:11px; color:var(--ink-secondary);"><span class="mono" style="font-weight:600;">${d.nudgeCount}x</span> sent</div><div class="mono" style="font-size:10.5px; color:var(--ink-tertiary);">${formatTimestamp(d.lastNudgedAt)}</div>`
        : `<span style="font-size:11.5px; color:var(--ink-tertiary);">None sent</span>`;

      return `
        <tr>
          <td>
            <div style="font-weight:600;">${escapeHtml(d.title)}</div>
            <div class="mono" style="font-size:11px; color:var(--ink-tertiary);">${escapeHtml(d.id)} · ${escapeHtml(d.number)}</div>
          </td>
          <td>
            <button type="button" class="btn-link-vendor" data-open-vendor="${escapeHtml(d.vendorId)}" style="background:none;border:0;padding:0;text-align:left;cursor:pointer;color:var(--accent);font-weight:500;font-size:12.5px;">
              ${escapeHtml(v ? v.name : d.vendorId)}
            </button>
            <div class="mono" style="font-size:11px; color:var(--ink-tertiary);">${escapeHtml(d.vendorId)}</div>
          </td>
          <td><span class="badge badge-neutral">${escapeHtml(d.docType)}</span></td>
          <td>
            <div class="mono" style="font-size:12px;">${escapeHtml(d.expiryDate)}</div>
            <div style="font-size:11px; color:${d.status === 'Missing' ? 'var(--crimson)' : d.status === 'Expiring Soon' ? 'var(--amber)' : 'var(--ink-tertiary)'};">${escapeHtml(expiryNote)}</div>
          </td>
          <td><span class="badge ${badgeCls}"><span class="badge-dot"></span>${escapeHtml(d.status)}</span></td>
          <td>${nudgeMeta}</td>
          <td class="num">
            <div style="display:inline-flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">
              ${d.status !== 'Verified' ? `<button type="button" class="btn btn-sm" data-verify-doc="${escapeHtml(d.id)}">Mark Verified</button>` : ''}
              <button type="button" class="btn btn-sm ${d.status === 'Verified' ? '' : 'btn-primary'}" data-nudge-doc="${escapeHtml(d.id)}">Send Renewal Nudge</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-open-vendor]').forEach(btn => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.openVendor));
    });
    tbody.querySelectorAll('[data-nudge-doc]').forEach(btn => {
      btn.addEventListener('click', () => sendRenewalNudge(btn.dataset.nudgeDoc));
    });
    tbody.querySelectorAll('[data-verify-doc]').forEach(btn => {
      btn.addEventListener('click', () => markDocumentVerified(btn.dataset.verifyDoc));
    });
  }

  function sendRenewalNudge(docId) {
    const doc = state.documents.find(d => d.id === docId);
    if (!doc) return;
    const now = new Date().toISOString();
    doc.lastNudgedAt = now;
    doc.nudgeCount = (doc.nudgeCount || 0) + 1;

    const v = getVendorById(doc.vendorId);
    if (v) {
      v.auditLog.unshift({
        ts: now,
        actor: 'Meera Nair',
        action: 'Renewal Nudge Sent',
        detail: `Automated reminder #${doc.nudgeCount} emailed for ${doc.docType} (${doc.title}).`
      });
    }
    saveState();
    renderVault();
    updateSidebarBadges();
    showToast(`Renewal nudge sent to ${v ? v.name : doc.vendorId} for ${doc.docType}.`, 'amber');
  }

  function nudgeAllExpiringDocs() {
    const targets = state.documents.filter(d => d.status === 'Expiring Soon' || d.status === 'Missing');
    if (!targets.length) {
      showToast('All compliance documents are currently verified.', 'emerald');
      return;
    }
    const now = new Date().toISOString();
    targets.forEach(doc => {
      doc.lastNudgedAt = now;
      doc.nudgeCount = (doc.nudgeCount || 0) + 1;
      const v = getVendorById(doc.vendorId);
      if (v) {
        v.auditLog.unshift({
          ts: now,
          actor: 'Auto-Reminder',
          action: 'Bulk Renewal Nudge',
          detail: `Reminder #${doc.nudgeCount} sent for ${doc.docType} (${doc.status}).`
        });
      }
    });
    saveState();
    renderVault();
    showToast(`Dispatched ${targets.length} renewal nudges.`, 'amber');
  }

  function markDocumentVerified(docId) {
    const doc = state.documents.find(d => d.id === docId);
    if (!doc) return;
    const now = new Date().toISOString();
    doc.status = 'Verified';
    doc.expiryDate = '2027-12-27';
    if (doc.number === 'PENDING' || doc.number === 'MISSING') {
      doc.number = 'VER-' + Math.floor(100000 + Math.random() * 899999);
    }
    const v = getVendorById(doc.vendorId);
    if (v) {
      v.auditLog.unshift({
        ts: now,
        actor: 'Meera Nair',
        action: 'Document Verified',
        detail: `${doc.docType} (${doc.title}) verified; renewed through Dec 2027.`
      });
    }
    saveState();
    renderVault();
    updateSidebarBadges();
    showToast(`${doc.docType} marked Verified.`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     VIEW 4: Supply-Chain Intelligence (SVG Charts + Alternates)
     ------------------------------------------------------------------------ */
  function renderIntelligence() {
    const totalSpend = state.vendors.reduce((acc, v) => acc + v.annualSpendINR, 0) || 1;
    const catMap = {};
    state.vendors.forEach(v => {
      if (!catMap[v.category]) catMap[v.category] = { category: v.category, spend: 0, count: 0 };
      catMap[v.category].spend += v.annualSpendINR;
      catMap[v.category].count += 1;
    });
    const categories = Object.values(catMap).sort((a, b) => b.spend - a.spend);

    // Herfindahl-Hirschman Index (0 - 10,000)
    const hhi = Math.round(categories.reduce((sum, c) => {
      const sharePct = (c.spend / totalSpend) * 100;
      return sum + sharePct * sharePct;
    }, 0));
    const hhiLabel = hhi >= 2500 ? 'High' : hhi >= 1800 ? 'Moderate' : 'Diversified';
    document.getElementById('intel-hhi-badge').textContent = `HHI: ${hhi} (${hhiLabel})`;

    // Top Alert Tiles
    const topCat = categories[0];
    const riskySpend = state.vendors.filter(v => v.riskScore > 50 || v.stage === 'Blocked').reduce((s, v) => s + v.annualSpendINR, 0);
    const riskyPct = Math.round((riskySpend / totalSpend) * 100);
    const actionDocs = state.documents.filter(d => d.status !== 'Verified').length;

    document.getElementById('intel-alert-tiles').innerHTML = `
      <div class="alert-tile">
        <div class="alert-tile-head">
          <span class="alert-tile-title">Top Category Exposure</span>
          <span class="badge badge-cobalt mono">${topCat ? Math.round((topCat.spend / totalSpend) * 100) : 0}%</span>
        </div>
        <p class="alert-tile-desc"><strong>${escapeHtml(topCat ? topCat.category : '—')}</strong> accounts for ${topCat ? formatINRCompact(topCat.spend) : '₹0'} across ${topCat ? topCat.count : 0} active suppliers.</p>
      </div>
      <div class="alert-tile">
        <div class="alert-tile-head">
          <span class="alert-tile-title">At-Risk Spend (Grade C/D)</span>
          <span class="badge badge-crimson mono">${riskyPct}%</span>
        </div>
        <p class="alert-tile-desc"><strong class="mono">${formatINRCompact(riskySpend)}</strong> sits with elevated-risk or blocked suppliers requiring contingency sourcing.</p>
      </div>
      <div class="alert-tile">
        <div class="alert-tile-head">
          <span class="alert-tile-title">Compliance Drift Watch</span>
          <span class="badge badge-amber mono">${actionDocs} docs</span>
        </div>
        <p class="alert-tile-desc">${actionDocs} certificates in Document Vault are expiring soon or missing renewals before Q1 2027.</p>
      </div>
    `;

    renderSpendDonut(categories, totalSpend);
    renderRegionalChart();
    renderAlternatesTable();
  }

  function renderSpendDonut(categories, totalSpend) {
    const svg = document.getElementById('intel-donut-svg');
    const r = 68;
    const cx = 92;
    const cy = 92;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = categories.map(c => {
      const share = c.spend / totalSpend;
      const dash = share * circ;
      const color = CATEGORY_COLORS[c.category] || '#52525B';
      const isDimmed = selectedIntelCategory && selectedIntelCategory !== c.category;
      const html = `
        <circle
          cx="${cx}" cy="${cy}" r="${r}"
          fill="none"
          stroke="${color}"
          stroke-width="${selectedIntelCategory === c.category ? 26 : 22}"
          stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}"
          transform="rotate(-90 ${cx} ${cy})"
          opacity="${isDimmed ? 0.28 : 1}"
          style="cursor:pointer; transition: opacity 0.15s, stroke-width 0.15s;"
          data-cat="${escapeHtml(c.category)}"
        >
          <title>${escapeHtml(c.category)}: ${formatINRCompact(c.spend)} (${Math.round(share * 100)}%)</title>
        </circle>
      `;
      offset += dash;
      return html;
    }).join('');

    const focusCat = selectedIntelCategory
      ? categories.find(c => c.category === selectedIntelCategory)
      : null;

    const centerTop = focusCat ? formatINRCompact(focusCat.spend) : formatINRCompact(totalSpend);
    const centerBot = focusCat ? focusCat.category : 'Total Annual Spend';

    svg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F4F4F5" stroke-width="22"/>
      ${slices}
      <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="16" font-weight="600" fill="#18181B" font-family="IBM Plex Mono, monospace">${escapeHtml(centerTop)}</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="10.5" fill="#71717A" font-family="IBM Plex Sans, sans-serif">${escapeHtml(centerBot)}</text>
    `;

    svg.querySelectorAll('circle[data-cat]').forEach(el => {
      el.addEventListener('click', () => {
        selectedIntelCategory = selectedIntelCategory === el.dataset.cat ? null : el.dataset.cat;
        renderSpendDonut(categories, totalSpend);
      });
    });

    const legend = document.getElementById('intel-category-legend');
    legend.innerHTML = categories.map(c => {
      const pct = Math.round((c.spend / totalSpend) * 100);
      const color = CATEGORY_COLORS[c.category] || '#52525B';
      return `
        <div class="legend-item ${selectedIntelCategory === c.category ? 'active' : ''}" data-cat="${escapeHtml(c.category)}">
          <span class="legend-left">
            <span class="legend-swatch" style="background:${color};"></span>
            <span>${escapeHtml(c.category)} <span style="color:var(--ink-tertiary); font-weight:400;">(${c.count})</span></span>
          </span>
          <span class="legend-right">${formatINRCompact(c.spend)} · ${pct}%</span>
        </div>
      `;
    }).join('');

    legend.querySelectorAll('.legend-item').forEach(item => {
      item.addEventListener('click', () => {
        selectedIntelCategory = selectedIntelCategory === item.dataset.cat ? null : item.dataset.cat;
        renderSpendDonut(categories, totalSpend);
      });
    });
  }

  function renderRegionalChart() {
    const regMap = {};
    state.vendors.forEach(v => {
      if (!regMap[v.state]) regMap[v.state] = { state: v.state, count: 0, spend: 0, riskSum: 0 };
      regMap[v.state].count += 1;
      regMap[v.state].spend += v.annualSpendINR;
      regMap[v.state].riskSum += v.riskScore;
    });
    const regions = Object.values(regMap)
      .map(r => ({ ...r, avgRisk: Math.round(r.riskSum / r.count) }))
      .sort((a, b) => b.avgRisk - a.avgRisk);

    document.getElementById('intel-region-count').textContent = `${regions.length} states`;

    const rowH = 30;
    const svgH = Math.max(180, regions.length * rowH + 22);
    const rowsSvg = regions.map((r, i) => {
      const y = i * rowH + 14;
      const g = getGrade(r.avgRisk);
      const barW = Math.max(6, (r.avgRisk / 100) * 190);
      return `
        <text x="0" y="${y + 11}" font-size="11.5" font-weight="500" fill="#18181B" font-family="IBM Plex Sans, sans-serif">${escapeHtml(r.state)}</text>
        <text x="108" y="${y + 11}" font-size="10.5" fill="#71717A" font-family="IBM Plex Mono, monospace">${r.count}v</text>
        <rect x="132" y="${y + 2}" width="190" height="10" rx="2" fill="#F4F4F5" stroke="#E4E4E7" stroke-width="1"/>
        <rect x="132" y="${y + 2}" width="${barW.toFixed(1)}" height="10" rx="2" fill="${g.hex}"/>
        <text x="330" y="${y + 11}" font-size="11" font-weight="600" fill="${g.hex}" font-family="IBM Plex Mono, monospace">${r.avgRisk}</text>
        <text x="418" y="${y + 11}" text-anchor="end" font-size="10.5" fill="#52525B" font-family="IBM Plex Mono, monospace">${escapeHtml(formatINRCompact(r.spend))}</text>
      `;
    }).join('');

    document.getElementById('intel-regional-chart').innerHTML = `
      <svg width="100%" viewBox="0 0 420 ${svgH}" role="img" aria-label="Average vendor risk score by Indian state">
        <text x="132" y="8" font-size="9.5" fill="#71717A" font-family="IBM Plex Mono, monospace">AVG RISK (0–100)</text>
        <text x="418" y="8" text-anchor="end" font-size="9.5" fill="#71717A" font-family="IBM Plex Mono, monospace">SPEND</text>
        ${rowsSvg}
      </svg>
    `;
  }

  function renderAlternatesTable() {
    const tbody = document.getElementById('intel-alternates-body');
    tbody.innerHTML = state.alternates.map(alt => {
      const alreadyInvited = state.vendors.some(v => v.name.toLowerCase() === alt.name.toLowerCase());
      const g = getGrade(alt.estRiskScore);
      const isSaving = alt.costDelta.startsWith('-');
      return `
        <tr>
          <td>
            <div style="font-weight:600;">${escapeHtml(alt.name)}</div>
            <div style="font-size:11.5px; color:var(--ink-tertiary); margin-top:2px;">${escapeHtml(alt.benefit)}</div>
          </td>
          <td>
            <div>${escapeHtml(alt.category)}</div>
            <div style="font-size:11.5px; color:var(--ink-tertiary);">${escapeHtml(alt.city)}, ${escapeHtml(alt.state)}</div>
          </td>
          <td style="font-size:12px; color:var(--ink-secondary);">${escapeHtml(alt.replaces)}</td>
          <td class="num"><span class="risk-score-cell"><span class="mono" style="font-weight:600;">${alt.estRiskScore}</span><span class="grade-chip grade-${g.grade}">${g.grade}</span></span></td>
          <td class="num mono">${alt.leadTimeDays}d</td>
          <td class="num mono" style="color:${isSaving ? 'var(--emerald)' : 'var(--ink-secondary)'}; font-weight:500;">${escapeHtml(alt.costDelta)}</td>
          <td class="num">
            <button type="button" class="btn btn-sm ${alreadyInvited ? '' : 'btn-primary'}" data-invite-alt="${escapeHtml(alt.id)}" ${alreadyInvited ? 'disabled' : ''}>
              ${alreadyInvited ? 'Invited ✓' : 'Invite as Alternate'}
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-invite-alt]').forEach(btn => {
      btn.addEventListener('click', () => inviteAlternateSupplier(btn.dataset.inviteAlt));
    });
  }

  function inviteAlternateSupplier(altId) {
    const alt = state.alternates.find(a => a.id === altId);
    if (!alt) return;
    if (state.vendors.some(v => v.name.toLowerCase() === alt.name.toLowerCase())) return;

    const now = new Date().toISOString();
    const newVendor = {
      id: nextVendorId(),
      name: alt.name,
      category: alt.category,
      city: alt.city,
      state: alt.state,
      pan: alt.pan,
      gstin: alt.gstin,
      msmeStatus: alt.msmeStatus,
      udyamId: alt.msmeStatus === 'Non-MSME' ? 'N/A' : 'Pending Verification',
      isoCert: 'ISO 9001:2015 (Pre-screened)',
      bankVerified: false,
      annualSpendINR: 15000000,
      stage: 'Invited',
      cycleDays: 0.2,
      contactName: 'Key Accounts Team',
      contactEmail: 'onboarding@' + alt.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) + '.in',
      invitedAt: now,
      updatedAt: now,
      riskFactors: {
        financial: alt.estRiskScore,
        compliance: Math.max(12, alt.estRiskScore - 4),
        singleSource: 18,
        esg: Math.max(14, alt.estRiskScore - 2),
        geopolitical: 26
      },
      riskScore: alt.estRiskScore,
      checks: SEED.vendors[0].checks.map(c => ({
        ...c,
        status: c.id === 'sanctions' ? 'verified' : 'pending',
        ref: c.id === 'sanctions' ? 'Pre-screened clean' : 'Awaiting vendor submission',
        updatedAt: now
      })),
      auditLog: [
        { ts: now, actor: 'Meera Nair', action: 'Alternate Supplier Invited', detail: `Invited from Supply-Chain Intelligence to mitigate: ${alt.replaces}.` }
      ]
    };

    state.vendors.unshift(newVendor);
    saveState();
    updateSidebarBadges();
    renderAlternatesTable();
    showToast(`${alt.name} added to Onboarding Pipeline (${newVendor.id}).`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     VIEW 5: Enterprise Licence & Interactive ROI Calculator
     ------------------------------------------------------------------------ */
  function renderLicence() {
    document.getElementById('tier-pilot-price').textContent = formatMoney(SEED.COMMERCIAL.pilot.priceINR, roiCurrency);
    document.getElementById('tier-annual-price').textContent = formatMoney(SEED.COMMERCIAL.annual.priceINR, roiCurrency);
    document.getElementById('tier-expansion-price').textContent = '+ ' + formatMoney(SEED.COMMERCIAL.expansion.indicativeAddonINR, roiCurrency);

    updateROI();
    renderPilotRequests();
  }

  function updateROI() {
    const activeSuppliers = parseInt(document.getElementById('roi-active-suppliers').value, 10);
    const newVendors = parseInt(document.getElementById('roi-new-vendors').value, 10);
    const manualHours = parseInt(document.getElementById('roi-manual-hours').value, 10);
    const hourlyRateINR = parseInt(document.getElementById('roi-hourly-rate').value, 10);
    const includeIntel = document.getElementById('roi-intel-addon').checked;

    document.getElementById('roi-active-val').textContent = activeSuppliers.toLocaleString('en-IN');
    document.getElementById('roi-new-val').textContent = newVendors.toLocaleString('en-IN');
    document.getElementById('roi-hours-val').textContent = `${manualHours} hrs`;
    document.getElementById('roi-rate-val').textContent = `${formatMoney(hourlyRateINR, roiCurrency)} / hr`;

    // Model: 68% time saved on new onboarding + 1.5 hrs saved per active supplier annual doc renewal
    const manualOnboardingHrs = newVendors * manualHours;
    const manualRenewalHrs = activeSuppliers * 1.8;
    const totalManualHrs = manualOnboardingHrs + manualRenewalHrs;
    const hoursSaved = Math.round(totalManualHrs * 0.68);
    const manualCostINR = totalManualHrs * hourlyRateINR;
    const directSavingsINR = hoursSaved * hourlyRateINR;

    // Intelligence add-on adds conservative risk-avoidance estimate scaled to active vendor base
    const riskAvoidanceINR = includeIntel ? activeSuppliers * 2200 : 0;
    const licenceCostINR = SEED.COMMERCIAL.annual.priceINR + (includeIntel ? SEED.COMMERCIAL.expansion.indicativeAddonINR : 0);

    const grossValueINR = directSavingsINR + riskAvoidanceINR;
    const netBenefitINR = grossValueINR - licenceCostINR;
    const paybackMonths = grossValueINR > 0 ? Math.max(0.4, (licenceCostINR / grossValueINR) * 12) : 0;

    document.getElementById('roi-hours-saved').textContent = hoursSaved.toLocaleString('en-IN') + ' hrs';
    document.getElementById('roi-gross-savings').textContent = formatMoneyShort(grossValueINR, roiCurrency);

    const netEl = document.getElementById('roi-net-benefit');
    netEl.textContent = (netBenefitINR >= 0 ? '' : '-') + formatMoneyShort(Math.abs(netBenefitINR), roiCurrency);
    netEl.style.color = netBenefitINR >= 0 ? 'var(--emerald)' : 'var(--crimson)';

    document.getElementById('roi-payback').textContent = `${paybackMonths.toFixed(1)} mo`;

    renderROIChart(manualCostINR, licenceCostINR, includeIntel ? 'Vendorsure + Intel' : 'Annual Licence');
  }

  function renderROIChart(manualCostINR, licenceCostINR, vsLabel) {
    const svg = document.getElementById('roi-chart-svg');
    const maxVal = Math.max(manualCostINR, licenceCostINR, 1);
    const maxBarW = 240;
    const manualW = Math.max(8, (manualCostINR / maxVal) * maxBarW);
    const vsW = Math.max(8, (licenceCostINR / maxVal) * maxBarW);

    svg.innerHTML = `
      <text x="0" y="28" font-size="11.5" font-weight="500" fill="#52525B" font-family="IBM Plex Sans, sans-serif">Manual KYC &amp; Renewals</text>
      <rect x="0" y="36" width="${maxBarW}" height="18" rx="3" fill="#E4E4E7"/>
      <rect x="0" y="36" width="${manualW.toFixed(1)}" height="18" rx="3" fill="#52525B"/>
      <text x="${(maxBarW + 14)}" y="49" font-size="12" font-weight="600" fill="#18181B" font-family="IBM Plex Mono, monospace">${escapeHtml(formatMoneyShort(manualCostINR, roiCurrency))}</text>

      <text x="0" y="88" font-size="11.5" font-weight="500" fill="#52525B" font-family="IBM Plex Sans, sans-serif">${escapeHtml(vsLabel)}</text>
      <rect x="0" y="96" width="${maxBarW}" height="18" rx="3" fill="#E4E4E7"/>
      <rect x="0" y="96" width="${vsW.toFixed(1)}" height="18" rx="3" fill="#1D4ED8"/>
      <text x="${(maxBarW + 14)}" y="109" font-size="12" font-weight="600" fill="#1D4ED8" font-family="IBM Plex Mono, monospace">${escapeHtml(formatMoneyShort(licenceCostINR, roiCurrency))}</text>
    `;
  }

  function openPilotModal(defaultTrack) {
    if (defaultTrack) {
      document.getElementById('pilot-track').value = defaultTrack;
    }
    openModal('pilot-modal-backdrop');
  }

  function renderPilotRequests() {
    const panel = document.getElementById('pilot-requests-panel');
    const tbody = document.getElementById('pilot-requests-body');
    if (!state.pilotRequests.length) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    tbody.innerHTML = state.pilotRequests.map(req => `
      <tr>
        <td class="mono" style="font-weight:600;">${escapeHtml(req.ref)}</td>
        <td><strong>${escapeHtml(req.org)}</strong></td>
        <td>
          <div>${escapeHtml(req.name)}</div>
          <div style="font-size:11px; color:var(--ink-tertiary);">${escapeHtml(req.email)}</div>
        </td>
        <td><span class="badge badge-cobalt">${escapeHtml(req.track)}</span></td>
        <td class="mono">${escapeHtml(req.vendors)}</td>
        <td class="mono" style="font-size:11.5px; color:var(--ink-tertiary);">${formatTimestamp(req.ts)}</td>
      </tr>
    `).join('');
  }

  /* ------------------------------------------------------------------------
     Modal & Mobile Sidebar Helpers
     ------------------------------------------------------------------------ */
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar-nav').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
    document.getElementById('mobile-menu-toggle').setAttribute('aria-expanded', 'false');
  }

  function toggleMobileSidebar() {
    const sidebar = document.getElementById('sidebar-nav');
    const willOpen = !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', willOpen);
    document.getElementById('sidebar-backdrop').classList.toggle('open', willOpen);
    document.getElementById('mobile-menu-toggle').setAttribute('aria-expanded', String(willOpen));
  }

  /* ------------------------------------------------------------------------
     Form Submissions
     ------------------------------------------------------------------------ */
  function handleInviteSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('inv-name').value.trim();
    const category = document.getElementById('inv-category').value;
    const msmeStatus = document.getElementById('inv-msme').value;
    const city = document.getElementById('inv-city').value.trim();
    const stateName = document.getElementById('inv-state').value;
    const spendLakhs = parseFloat(document.getElementById('inv-spend').value) || 100;
    const contactName = document.getElementById('inv-contact-name').value.trim() || 'Compliance Contact';
    const contactEmail = document.getElementById('inv-contact-email').value.trim();

    let pan = document.getElementById('inv-pan').value.trim().toUpperCase();
    if (!pan || pan.length !== 10) {
      const rand4 = Math.floor(1000 + Math.random() * 8999);
      const letter = name.replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase() || 'A';
      pan = `AABC${letter}${rand4}K`;
    }
    let gstin = document.getElementById('inv-gstin').value.trim().toUpperCase();
    if (!gstin || gstin.length !== 15) {
      const code = STATE_CODES[stateName] || '27';
      gstin = `${code}${pan}1Z5`;
    }

    const now = new Date().toISOString();
    const newVendor = {
      id: nextVendorId(),
      name,
      category,
      city,
      state: stateName,
      pan,
      gstin,
      msmeStatus,
      udyamId: msmeStatus === 'Non-MSME' ? 'N/A' : 'Pending Upload',
      isoCert: 'Pending Upload',
      bankVerified: false,
      annualSpendINR: Math.round(spendLakhs * 100000),
      stage: 'Invited',
      cycleDays: 0.1,
      contactName,
      contactEmail,
      invitedAt: now,
      updatedAt: now,
      riskFactors: { financial: 32, compliance: 34, singleSource: 30, esg: 28, geopolitical: 36 },
      riskScore: 32,
      checks: [
        { id: 'pan', label: 'PAN Verification (NSDL)', status: 'pending', ref: `${pan} · Awaiting submission`, updatedAt: now },
        { id: 'gstin', label: 'GSTIN & Filing Status', status: 'pending', ref: `${gstin} · Queued for simulated check`, updatedAt: now },
        { id: 'bank', label: 'Cancelled Cheque / Bank Penny-Drop', status: 'pending', ref: 'Awaiting cheque upload', updatedAt: now },
        { id: 'msme', label: 'MSME Udyam Classification', status: 'pending', ref: `${msmeStatus} · Pending verification`, updatedAt: now },
        { id: 'iso', label: 'ISO 9001 Quality Certificate', status: 'pending', ref: 'Awaiting certificate upload', updatedAt: now },
        { id: 'sanctions', label: 'Sanctions & Watchlist Screening', status: 'pending', ref: 'Runs automatically on submission', updatedAt: now }
      ],
      auditLog: [
        { ts: now, actor: 'Meera Nair', action: 'Supplier Invited', detail: `Onboarding invite dispatched to ${contactEmail}.` }
      ]
    };

    state.vendors.unshift(newVendor);
    saveState();
    e.target.reset();
    closeModal('invite-modal-backdrop');
    updateSidebarBadges();
    renderPipeline();
    if (activeView === 'intelligence') renderIntelligence();
    showToast(`Invited ${name} (${newVendor.id}).`, 'emerald');
  }

  function handlePilotSubmit(e) {
    e.preventDefault();
    const org = document.getElementById('pilot-org').value.trim();
    const name = document.getElementById('pilot-name').value.trim();
    const email = document.getElementById('pilot-email').value.trim();
    const track = document.getElementById('pilot-track').value;
    const vendors = document.getElementById('pilot-vendor-count').value;
    const notes = document.getElementById('pilot-notes').value.trim();
    const ref = 'PIL-' + Math.floor(10000 + Math.random() * 89999);

    state.pilotRequests.unshift({
      ref, org, name, email, track, vendors, notes, ts: new Date().toISOString()
    });
    saveState();
    e.target.reset();
    closeModal('pilot-modal-backdrop');
    renderPilotRequests();
    showToast(`Pilot request ${ref} saved for ${org}.`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     Render All & Wire Events
     ------------------------------------------------------------------------ */
  function renderAll() {
    updateSidebarBadges();
    renderPipeline();
    renderVault();
    renderIntelligence();
    renderLicence();
    renderRiskVendorOptions();
  }

  function bindEvents() {
    // Sidebar nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Header brand / plan chip
    document.getElementById('brand-home-link').addEventListener('click', e => {
      e.preventDefault();
      switchView('pipeline');
    });
    document.getElementById('header-plan-chip').addEventListener('click', () => switchView('licence'));
    document.getElementById('pipeline-view-licence-btn').addEventListener('click', () => switchView('licence'));
    document.getElementById('intel-request-pilot-btn').addEventListener('click', () => switchView('licence'));

    // Mobile sidebar
    document.getElementById('mobile-menu-toggle').addEventListener('click', toggleMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    // Pipeline filters & mode toggle
    ['pipeline-search', 'pipeline-category-filter', 'pipeline-risk-filter', 'pipeline-stage-filter'].forEach(id => {
      const el = document.getElementById(id);
      el.addEventListener(id === 'pipeline-search' ? 'input' : 'change', renderPipeline);
    });
    document.getElementById('pipeline-clear-filters').addEventListener('click', () => {
      document.getElementById('pipeline-search').value = '';
      document.getElementById('pipeline-category-filter').value = 'all';
      document.getElementById('pipeline-risk-filter').value = 'all';
      document.getElementById('pipeline-stage-filter').value = 'all';
      renderPipeline();
    });
    document.getElementById('mode-table-btn').addEventListener('click', () => {
      pipelineMode = 'table';
      document.getElementById('mode-table-btn').classList.add('active');
      document.getElementById('mode-kanban-btn').classList.remove('active');
      renderPipeline();
    });
    document.getElementById('mode-kanban-btn').addEventListener('click', () => {
      pipelineMode = 'kanban';
      document.getElementById('mode-kanban-btn').classList.add('active');
      document.getElementById('mode-table-btn').classList.remove('active');
      renderPipeline();
    });

    // Verification Drawer controls
    document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('drawer-approve-btn').addEventListener('click', () => {
      if (activeDrawerVendorId) applyVendorDecision(activeDrawerVendorId, 'approve');
    });
    document.getElementById('drawer-revision-btn').addEventListener('click', () => {
      if (activeDrawerVendorId) applyVendorDecision(activeDrawerVendorId, 'revision');
    });
    document.getElementById('drawer-block-btn').addEventListener('click', () => {
      if (activeDrawerVendorId) applyVendorDecision(activeDrawerVendorId, 'block');
    });
    document.getElementById('drawer-score-risk-btn').addEventListener('click', () => {
      if (!activeDrawerVendorId) return;
      const vid = activeDrawerVendorId;
      closeDrawer();
      switchView('risk');
      initRiskSubject(vid);
    });

    // Risk Engine controls
    document.getElementById('risk-vendor-select').addEventListener('change', e => initRiskSubject(e.target.value));
    document.getElementById('risk-hypo-name').addEventListener('input', updateRiskVisuals);
    document.getElementById('risk-save-btn').addEventListener('click', saveRiskScore);
    document.querySelectorAll('#risk-preset-row .preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeRiskPreset = btn.dataset.preset;
        riskWeights = { ...SEED.WEIGHT_PRESETS[activeRiskPreset].weights };
        document.querySelectorAll('#risk-preset-row .preset-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderRiskSliders();
        updateRiskVisuals();
      });
    });

    // Document Vault filters
    document.getElementById('vault-search').addEventListener('input', renderVault);
    document.getElementById('vault-type-filter').addEventListener('change', renderVault);
    document.querySelectorAll('#vault-status-tabs .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        vaultStatusFilter = btn.dataset.status;
        document.querySelectorAll('#vault-status-tabs .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderVault();
      });
    });

    // Licence & ROI controls
    document.getElementById('roi-cur-inr').addEventListener('click', () => {
      roiCurrency = 'INR';
      document.getElementById('roi-cur-inr').classList.add('active');
      document.getElementById('roi-cur-usd').classList.remove('active');
      renderLicence();
    });
    document.getElementById('roi-cur-usd').addEventListener('click', () => {
      roiCurrency = 'USD';
      document.getElementById('roi-cur-usd').classList.add('active');
      document.getElementById('roi-cur-inr').classList.remove('active');
      renderLicence();
    });
    ['roi-active-suppliers', 'roi-new-vendors', 'roi-manual-hours', 'roi-hourly-rate', 'roi-intel-addon'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateROI);
      document.getElementById(id).addEventListener('change', updateROI);
    });
    document.getElementById('licence-open-pilot-btn').addEventListener('click', () => openPilotModal('Enterprise Pilot (₹1,50,000 / 60 days)'));
    document.getElementById('licence-select-annual-btn').addEventListener('click', () => openPilotModal('Annual Licence (₹6,00,000 / yr)'));
    document.getElementById('licence-open-expansion-btn').addEventListener('click', () => switchView('intelligence'));

    // Forms & modals
    document.getElementById('invite-supplier-form').addEventListener('submit', handleInviteSubmit);
    document.getElementById('pilot-request-form').addEventListener('submit', handlePilotSubmit);
    document.getElementById('reset-demo-btn').addEventListener('click', () => openModal('reset-modal-backdrop'));
    document.getElementById('confirm-reset-btn').addEventListener('click', resetDemoData);

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });

    // Escape closes active overlay
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeDrawer();
        ['invite-modal-backdrop', 'pilot-modal-backdrop', 'reset-modal-backdrop'].forEach(closeModal);
        closeMobileSidebar();
      }
    });
  }

  function init() {
    bindEvents();
    renderAll();
    initRiskSubject(state.vendors[0] ? state.vendors[0].id : 'hypothetical');
    const hashView = (window.location.hash || '').replace('#', '');
    switchView(VIEW_META[hashView] ? hashView : 'pipeline');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
