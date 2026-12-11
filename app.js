(() => {
  'use strict';

  // Simulation configuration (fictional prototype)
  const SIM_CONFIG = {
    minVal: 93528.25,
    maxVal: 101214.87,
    baseReference: 95000.00,
    minStepPct: 0.0001, // 0,01%
    maxStepPct: 0.02,   // 2,00%
    intervalMs: 3 * 60 * 1000, // 3 minutes
    cashBalance: 1840.50,
    storageKey: 'vertice_pwa_sim_state_v1'
  };

  // Fictional stories
  const STORIES = [
    { icon: '🎯', label: 'Metas 2026', tag: 'Novo', desc: 'Defina objetivos fictícios e acompanhe o progresso da simulação no protótipo.' },
    { icon: '🛡️', label: 'Proteção', desc: 'Recursos simulados de segurança e controle de acesso offline.' },
    { icon: '💹', label: 'Simulador', desc: 'O valor principal varia automaticamente a cada 3 minutos entre R$ 93.528,25 e R$ 101.214,87.' },
    { icon: '∞', label: 'Taxa Selic', desc: 'Referência fictícia de juros usada no cálculo de rentabilidade da demonstração.' },
    { icon: '📚', label: 'Estudos', desc: 'Conteúdos educativos demonstrativos sobre diversificação de carteira.' },
    { icon: '🌐', label: 'Global', desc: 'Visão ilustrativa de diversificação internacional no protótipo.' }
  ];

  // Fictional portfolio allocations for each filter pill
  const PORTFOLIO_VIEWS = {
    produto: [
      { name: 'Ações', weight: 32, color: '#10b981', ret: 18.42 },
      { name: 'Renda Fixa', weight: 38, color: '#06b6d4', ret: 11.25 },
      { name: 'Fundos Imobiliários', weight: 15, color: '#8b5cf6', ret: -2.14 },
      { name: 'Fundos Multimercado', weight: 8, color: '#f59e0b', ret: 6.80 },
      { name: 'Reserva de Liquidez', weight: 5, color: '#38bdf8', ret: 10.15 },
      { name: 'Proventos', weight: 2, color: '#ec4899', ret: null }
    ],
    classe: [
      { name: 'Pós-Fixado', weight: 43, color: '#06b6d4', ret: 10.95 },
      { name: 'Renda Variável', weight: 32, color: '#10b981', ret: 18.42 },
      { name: 'Imobiliário', weight: 15, color: '#8b5cf6', ret: -2.14 },
      { name: 'Multimercado', weight: 10, color: '#f59e0b', ret: 6.80 }
    ],
    liquidez: [
      { name: 'Liquidez Diária (D+0)', weight: 28, color: '#10b981', ret: 10.40 },
      { name: 'Curto Prazo (D+1 a D+3)', weight: 47, color: '#06b6d4', ret: 12.10 },
      { name: 'Médio Prazo (D+30)', weight: 15, color: '#8b5cf6', ret: 8.65 },
      { name: 'No Vencimento', weight: 10, color: '#f59e0b', ret: 13.40 }
    ],
    ativos: [
      { name: 'Tesouro Selic 2029 (Sim)', weight: 24, color: '#06b6d4', ret: 11.10 },
      { name: 'ETF IBOV11 (Sim)', weight: 20, color: '#10b981', ret: 16.30 },
      { name: 'CDB Banco Demo 105%', weight: 19, color: '#38bdf8', ret: 11.45 },
      { name: 'FII LOGG11 (Sim)', weight: 15, color: '#8b5cf6', ret: -2.14 },
      { name: 'Ação TECH3 (Sim)', weight: 12, color: '#f59e0b', ret: 21.80 },
      { name: 'Fundo Alpha Sim', weight: 10, color: '#ec4899', ret: 7.40 }
    ],
    objetivos: [
      { name: 'Reserva de Emergência', weight: 25, color: '#10b981', ret: 10.50 },
      { name: 'Independência Financeira', weight: 50, color: '#06b6d4', ret: 13.85 },
      { name: 'Projetos Pessoais', weight: 25, color: '#8b5cf6', ret: 8.90 }
    ]
  };

  const SERVICES = [
    { icon: '📄', title: 'Ordens simuladas', desc: 'Histórico demonstrativo de ordens executadas no modo protótipo.' },
    { icon: '✅', title: 'Aprovações', desc: 'Nenhuma aprovação pendente no momento neste protótipo.' },
    { icon: '📉', title: 'Controle de garantia', desc: 'Visualização simulada de margens e garantias alocadas.' },
    { icon: '🧭', title: 'Risco da carteira', desc: 'Perfil simulado: Moderado • Volatilidade controlada entre 0,01% e 2%.' },
    { icon: '🔁', title: 'Portabilidade de carteira', desc: 'Fluxo demonstrativo para simulação de transferência de ativos.' },
    { icon: '🏛️', title: 'Assembleias', desc: 'Agenda ilustrativa de assembleias de ativos da carteira fictícia.' }
  ];

  // Helpers
  const fmtBRL = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const fmtPct = (pct) =>
    `${Math.abs(pct).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

  const round2 = (n) => Math.round(n * 100) / 100;

  const fmtTime = (ts) => {
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}h${mm}`;
  };

  const fmtDate = (ts) => {
    const d = new Date(ts);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = d.getFullYear();
    return `${dd}/${mm}/${yy}`;
  };

  // State management (100% offline via localStorage)
  function createInitialState() {
    const now = Date.now();
    const initialVal = round2(
      SIM_CONFIG.minVal + Math.random() * (SIM_CONFIG.maxVal - SIM_CONFIG.minVal)
    );
    // Seed a realistic fictional baseline history ending at initialVal
    const seedPoints = [];
    let cursor = SIM_CONFIG.baseReference;
    for (let i = 14; i >= 1; i--) {
      cursor = round2(
        Math.min(
          SIM_CONFIG.maxVal,
          Math.max(SIM_CONFIG.minVal, cursor * (1 + (Math.random() - 0.48) * 0.015))
        )
      );
      seedPoints.push({ ts: now - i * SIM_CONFIG.intervalMs, value: cursor, pct: 0 });
    }
    seedPoints.push({ ts: now, value: initialVal, pct: 0 });

    return {
      currentValue: initialVal,
      lastTickAt: now,
      lastDeltaPct: 0,
      history: seedPoints,
      privacyHidden: false,
      activePortfolioView: 'produto'
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SIM_CONFIG.storageKey);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (
        typeof parsed.currentValue !== 'number' ||
        parsed.currentValue < SIM_CONFIG.minVal ||
        parsed.currentValue > SIM_CONFIG.maxVal
      ) {
        return createInitialState();
      }
      return parsed;
    } catch {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SIM_CONFIG.storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }

  /**
   * Computes the next simulated balance strictly honoring:
   * - Range: [93.528,25 .. 101.214,87]
   * - Step magnitude: [0,01% .. 2,00%] up or down
   */
  function computeNextValue(current) {
    const { minVal, maxVal, minStepPct, maxStepPct } = SIM_CONFIG;
    const maxUpPct = (maxVal - current) / current;
    const maxDownPct = (current - minVal) / current;

    const canGoUp = maxUpPct >= minStepPct;
    const canGoDown = maxDownPct >= minStepPct;

    let direction;
    if (canGoUp && canGoDown) {
      direction = Math.random() < 0.5 ? 1 : -1;
    } else if (canGoUp) {
      direction = 1;
    } else {
      direction = -1;
    }

    const availableMaxPct = Math.min(maxStepPct, direction === 1 ? maxUpPct : maxDownPct);
    const effectiveMaxPct = Math.max(minStepPct, availableMaxPct);
    const stepPct = minStepPct + Math.random() * (effectiveMaxPct - minStepPct);

    let next = round2(current * (1 + direction * stepPct));
    // Defensive clamp
    if (next > maxVal) next = maxVal;
    if (next < minVal) next = minVal;
    // Ensure at least R$ 0,01 change
    if (next === current) {
      next = round2(current + (direction === 1 ? 0.01 : -0.01));
    }

    const actualPct = ((next - current) / current) * 100;
    return { next, actualPct };
  }

  function applySimulationTick(tickTimestamp = Date.now(), animate = true) {
    const { next, actualPct } = computeNextValue(state.currentValue);
    state.currentValue = next;
    state.lastTickAt = tickTimestamp;
    state.lastDeltaPct = actualPct;
    state.history.push({ ts: tickTimestamp, value: next, pct: actualPct });
    if (state.history.length > 36) {
      state.history = state.history.slice(-36);
    }
    saveState();
    renderAll(animate);
  }

  function catchUpElapsedTicks() {
    const now = Date.now();
    const elapsed = now - state.lastTickAt;
    if (elapsed >= SIM_CONFIG.intervalMs) {
      // Advance up to 12 missed intervals cleanly so offline return feels continuous
      const missed = Math.min(12, Math.floor(elapsed / SIM_CONFIG.intervalMs));
      const baseTs = now - (missed - 1) * SIM_CONFIG.intervalMs;
      for (let i = 0; i < missed; i++) {
        applySimulationTick(baseTs + i * SIM_CONFIG.intervalMs, false);
      }
    }
  }

  // DOM References
  const el = {
    mainBalance: document.getElementById('mainBalance'),
    updatedMeta: document.getElementById('updatedMeta'),
    lastTickBadge: document.getElementById('lastTickBadge'),
    perfAmount: document.getElementById('perfAmount'),
    perfPct: document.getElementById('perfPct'),
    cdiText: document.getElementById('cdiText'),
    evolutionChart: document.getElementById('evolutionChart'),
    storiesStrip: document.getElementById('storiesStrip'),
    portfolioPills: document.getElementById('portfolioPills'),
    portfolioDonut: document.getElementById('portfolioDonut'),
    portfolioCountLabel: document.getElementById('portfolioCountLabel'),
    portfolioTotalValue: document.getElementById('portfolioTotalValue'),
    portfolioUpdatedDate: document.getElementById('portfolioUpdatedDate'),
    accountDateLabel: document.getElementById('accountDateLabel'),
    assetList: document.getElementById('assetList'),
    servicesList: document.getElementById('servicesList'),
    privacyBtn: document.getElementById('privacyBtn'),
    eyeOpenIcon: document.getElementById('eyeOpenIcon'),
    eyeClosedIcon: document.getElementById('eyeClosedIcon'),
    installBtn: document.getElementById('installBtn'),
    openSimFromBanner: document.getElementById('openSimFromBanner'),
    perfInfoBtn: document.getElementById('perfInfoBtn'),
    simPanelCurrent: document.getElementById('simPanelCurrent'),
    simPanelCountdown: document.getElementById('simPanelCountdown'),
    simPanelMin: document.getElementById('simPanelMin'),
    simPanelMax: document.getElementById('simPanelMax'),
    simPanelLog: document.getElementById('simPanelLog'),
    tabForceTickBtn: document.getElementById('tabForceTickBtn'),
    tabResetSimBtn: document.getElementById('tabResetSimBtn'),
    sheetBackdrop: document.getElementById('sheetBackdrop'),
    sheetTitle: document.getElementById('sheetTitle'),
    sheetBody: document.getElementById('sheetBody'),
    sheetCloseBtn: document.getElementById('sheetCloseBtn')
  };

  let state = loadState();
  let deferredInstallPrompt = null;

  // Renderers
  function renderStories() {
    if (!el.storiesStrip) return;
    el.storiesStrip.innerHTML = STORIES.map(
      (s, idx) => `
        <button class="story-item" type="button" data-story="${idx}">
          <div class="story-ring">
            <div class="story-inner">${s.icon}</div>
            ${s.tag ? `<span class="story-tag">${s.tag}</span>` : ''}
          </div>
          <span class="story-label">${s.label}</span>
        </button>
      `
    ).join('');
  }

  function renderServices() {
    if (!el.servicesList) return;
    el.servicesList.innerHTML = SERVICES.map(
      (s, idx) => `
        <button class="service-row" type="button" data-service="${idx}">
          <span class="service-left">
            <span class="service-icon" aria-hidden="true">${s.icon}</span>
            <span>${s.title}</span>
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>
      `
    ).join('');
  }

  function renderCountdown() {
    const remainingMs = Math.max(0, SIM_CONFIG.intervalMs - (Date.now() - state.lastTickAt));
    const totalSec = Math.ceil(remainingMs / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    el.updatedMeta.textContent = `Atualizado hoje às ${fmtTime(state.lastTickAt)} • próx. variação em ${min}:${sec}`;
    if (el.simPanelCountdown) {
      el.simPanelCountdown.textContent = `Próxima variação automática em ${min}:${sec}`;
    }
  }

  function renderBalance(animate) {
    el.mainBalance.textContent = fmtBRL(state.currentValue);

    if (animate && state.lastDeltaPct !== 0) {
      const cls = state.lastDeltaPct > 0 ? 'flash-up' : 'flash-down';
      el.mainBalance.classList.remove('flash-up', 'flash-down');
      void el.mainBalance.offsetWidth;
      el.mainBalance.classList.add(cls);
      setTimeout(() => el.mainBalance.classList.remove(cls), 900);
    }

    if (state.lastDeltaPct > 0) {
      el.lastTickBadge.className = 'tick-badge up';
      el.lastTickBadge.textContent = `▲ +${fmtPct(state.lastDeltaPct)}`;
    } else if (state.lastDeltaPct < 0) {
      el.lastTickBadge.className = 'tick-badge down';
      el.lastTickBadge.textContent = `▼ -${fmtPct(state.lastDeltaPct)}`;
    } else {
      el.lastTickBadge.className = 'tick-badge neutral';
      el.lastTickBadge.textContent = 'Simulação ativa';
    }

    // Performance relative to fictional base reference
    const diff = round2(state.currentValue - SIM_CONFIG.baseReference);
    const diffPct = (diff / SIM_CONFIG.baseReference) * 100;
    const isPos = diff >= 0;

    el.perfAmount.textContent = `${isPos ? '+' : '-'}${fmtBRL(Math.abs(diff))}`;
    el.perfPct.textContent = `${isPos ? '▲' : '▼'} ${isPos ? '+' : '-'}${fmtPct(diffPct)}`;
    el.perfPct.classList.toggle('negative', !isPos);

    const cdiPct = round2(100 + diffPct * 4.2);
    el.cdiText.textContent = `${cdiPct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% do CDI`;

    el.accountDateLabel.textContent = `Atualizado em ${fmtDate(state.lastTickAt)}`;
    el.portfolioUpdatedDate.textContent = `Atualizado em ${fmtDate(state.lastTickAt)} • valores fictícios`;
  }

  function renderChart() {
    const pts = state.history;
    if (!pts.length) return;

    const W = 360;
    const H = 140;
    const padX = 10;
    const padY = 16;

    const minY = SIM_CONFIG.minVal - 400;
    const maxY = SIM_CONFIG.maxVal + 400;
    const spanY = maxY - minY;

    const coords = pts.map((p, i) => {
      const x = padX + (i / Math.max(1, pts.length - 1)) * (W - padX * 2);
      const y = H - padY - ((p.value - minY) / spanY) * (H - padY * 2);
      return { x, y };
    });

    const baseLineY = H - padY - ((SIM_CONFIG.baseReference - minY) / spanY) * (H - padY * 2);
    const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${H} L${coords[0].x.toFixed(1)},${H} Z`;
    const last = coords[coords.length - 1];

    el.evolutionChart.innerHTML = `
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f97316" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#f97316" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${baseLineY.toFixed(1)}" x2="${W - padX}" y2="${baseLineY.toFixed(1)}"
            stroke="rgba(163,160,199,0.28)" stroke-dasharray="4 4" stroke-width="1"/>
      <path d="${areaD}" fill="url(#areaGrad)"/>
      <path d="${lineD}" fill="none" stroke="#fb923c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="6" fill="rgba(251,146,60,0.28)"/>
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3.4" fill="#ffffff" stroke="#f97316" stroke-width="1.8"/>
    `;
  }

  function renderPortfolio() {
    const viewKey = state.activePortfolioView || 'produto';
    const items = PORTFOLIO_VIEWS[viewKey] || PORTFOLIO_VIEWS.produto;
    const investedTotal = Math.max(0, round2(state.currentValue - SIM_CONFIG.cashBalance));

    el.portfolioCountLabel.textContent = `Total simulado • ${items.length} ${viewKey === 'ativos' ? 'Ativos' : 'Grupos'}`;
    el.portfolioTotalValue.textContent = fmtBRL(investedTotal);

    // Render SVG Donut
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const arcs = items.map((item) => {
      const segLen = (item.weight / 100) * circumference;
      const dash = `${Math.max(0, segLen - 2.5).toFixed(2)} ${circumference.toFixed(2)}`;
      const circle = `<circle cx="50" cy="50" r="${radius}" fill="none" stroke="${item.color}" stroke-width="10"
        stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(2)}" stroke-linecap="butt"/>`;
      offset += segLen;
      return circle;
    }).join('');

    el.portfolioDonut.innerHTML = `
      <circle cx="50" cy="50" r="${radius}" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="10"/>
      ${arcs}
    `;

    // Render asset rows
    el.assetList.innerHTML = items.map((item, idx) => {
      const val = round2((investedTotal * item.weight) / 100);
      let retHtml = `<div class="asset-return flat">Simulado</div>`;
      if (typeof item.ret === 'number') {
        const isPos = item.ret >= 0;
        retHtml = `<div class="asset-return ${isPos ? 'pos' : 'neg'}">${isPos ? '▲' : '▼'} ${fmtPct(item.ret)}</div>`;
      }
      return `
        <button class="asset-row" type="button" data-asset-view="${viewKey}" data-asset-idx="${idx}">
          <div class="asset-left">
            <span class="asset-dot" style="background:${item.color}"></span>
            <div>
              <div class="asset-name">${item.name}</div>
              <div class="asset-weight">${item.weight}% da carteira</div>
            </div>
          </div>
          <div class="asset-right">
            <div>
              <div class="asset-value sensitive">${fmtBRL(val)}</div>
              ${retHtml}
            </div>
            <span class="chevron" aria-hidden="true">›</span>
          </div>
        </button>
      `;
    }).join('');

    // Sync pills
    el.portfolioPills.querySelectorAll('.pill').forEach((btn) => {
      const active = btn.dataset.view === viewKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderPrivacy() {
    document.body.classList.toggle('privacy-hidden', Boolean(state.privacyHidden));
    el.eyeOpenIcon.classList.toggle('hidden', Boolean(state.privacyHidden));
    el.eyeClosedIcon.classList.toggle('hidden', !state.privacyHidden);
  }

  function renderSimulatorTab() {
    if (!el.simPanelCurrent) return;
    el.simPanelCurrent.textContent = fmtBRL(state.currentValue);
    el.simPanelMin.textContent = fmtBRL(SIM_CONFIG.minVal);
    el.simPanelMax.textContent = fmtBRL(SIM_CONFIG.maxVal);

    const recent = [...state.history].slice(-10).reverse();
    el.simPanelLog.innerHTML = recent
      .map((item) => {
        const sign = item.pct > 0 ? '+' : '';
        const pctStr = item.pct === 0 ? 'base' : `${sign}${item.pct.toFixed(2).replace('.', ',')}%`;
        return `<div class="tick-log-row"><span>${fmtTime(item.ts)}</span><strong>${fmtBRL(item.value)}</strong><span>${pctStr}</span></div>`;
      })
      .join('');
  }

  function renderAll(animate = false) {
    renderBalance(animate);
    renderCountdown();
    renderChart();
    renderPortfolio();
    renderSimulatorTab();
    renderPrivacy();
  }

  // Bottom Sheet Helpers
  function openSheet(title, html) {
    el.sheetTitle.textContent = title;
    el.sheetBody.innerHTML = html;
    el.sheetBackdrop.classList.remove('hidden');
    el.sheetBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeSheet() {
    el.sheetBackdrop.classList.add('hidden');
    el.sheetBackdrop.setAttribute('aria-hidden', 'true');
  }

  function openSimulatorSheet() {
    const recent = [...state.history].slice(-6).reverse();
    const logRows = recent
      .map((item) => {
        const sign = item.pct > 0 ? '+' : '';
        const pctStr = item.pct === 0 ? 'base' : `${sign}${item.pct.toFixed(2).replace('.', ',')}%`;
        return `<div class="tick-log-row"><span>${fmtTime(item.ts)}</span><strong>${fmtBRL(item.value)}</strong><span>${pctStr}</span></div>`;
      })
      .join('');

    openSheet(
      'Painel do Simulador (Protótipo)',
      `
        <p>Este é um aplicativo <strong>fictício de demonstração (Vértice Invest)</strong> rodando 100% offline no navegador/PWA.</p>
        <div class="sim-kv-grid">
          <div class="sim-kv"><span>Intervalo automático</span><strong>A cada 3 minutos</strong></div>
          <div class="sim-kv"><span>Passo por variação</span><strong>0,01% a 2,00% (±)</strong></div>
          <div class="sim-kv"><span>Limite mínimo</span><strong>${fmtBRL(SIM_CONFIG.minVal)}</strong></div>
          <div class="sim-kv"><span>Limite máximo</span><strong>${fmtBRL(SIM_CONFIG.maxVal)}</strong></div>
        </div>
        <div>
          <p class="muted-label" style="margin-bottom:6px;">Últimas variações simuladas</p>
          <div class="tick-log">${logRows}</div>
        </div>
        <div class="sheet-actions">
          <button id="forceTickBtn" class="btn-primary" type="button">Simular variação agora</button>
          <button id="resetSimBtn" class="btn-secondary" type="button">Reiniciar histórico</button>
        </div>
      `
    );

    document.getElementById('forceTickBtn').addEventListener('click', () => {
      applySimulationTick(Date.now(), true);
      openSimulatorSheet();
    });

    document.getElementById('resetSimBtn').addEventListener('click', () => {
      state = createInitialState();
      saveState();
      renderAll(true);
      openSimulatorSheet();
    });
  }

  // Navigation switching
  function switchTab(tabId) {
    document.querySelectorAll('.tab-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `tab-${tabId}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Event Wiring
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goto));
  });

  el.privacyBtn?.addEventListener('click', () => {
    state.privacyHidden = !state.privacyHidden;
    saveState();
    renderPrivacy();
  });

  el.openSimFromBanner?.addEventListener('click', () => switchTab('produtos'));

  el.tabForceTickBtn?.addEventListener('click', () => {
    applySimulationTick(Date.now(), true);
  });

  el.tabResetSimBtn?.addEventListener('click', () => {
    state = createInitialState();
    saveState();
    renderAll(true);
  });

  el.perfInfoBtn?.addEventListener('click', () => {
    openSheet(
      'Rentabilidade Simulada',
      `<p>A rentabilidade exibida é calculada localmente sobre a referência fictícia de <strong>${fmtBRL(SIM_CONFIG.baseReference)}</strong> e atualizada automaticamente conforme o valor principal varia entre <strong>${fmtBRL(SIM_CONFIG.minVal)}</strong> e <strong>${fmtBRL(SIM_CONFIG.maxVal)}</strong>.</p>`
    );
  });

  el.portfolioPills?.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.activePortfolioView = btn.dataset.view;
    saveState();
    renderPortfolio();
  });

  el.storiesStrip?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-story]');
    if (!btn) return;
    const story = STORIES[Number(btn.dataset.story)];
    if (!story) return;
    openSheet(`${story.icon} ${story.label}`, `<p>${story.desc}</p><p class="tiny-muted">Conteúdo ilustrativo do protótipo Vértice Invest.</p>`);
  });

  el.assetList?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-asset-idx]');
    if (!row) return;
    const list = PORTFOLIO_VIEWS[row.dataset.assetView] || [];
    const item = list[Number(row.dataset.assetIdx)];
    if (!item) return;
    const investedTotal = Math.max(0, round2(state.currentValue - SIM_CONFIG.cashBalance));
    const val = round2((investedTotal * item.weight) / 100);
    openSheet(
      item.name,
      `
        <div class="sim-kv-grid">
          <div class="sim-kv"><span>Valor proporcional</span><strong>${fmtBRL(val)}</strong></div>
          <div class="sim-kv"><span>Peso na carteira</span><strong>${item.weight}%</strong></div>
        </div>
        <p>Item fictício de alocação proporcional ao saldo simulado atual no protótipo.</p>
      `
    );
  });

  el.servicesList?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-service]');
    if (!row) return;
    const svc = SERVICES[Number(row.dataset.service)];
    if (!svc) return;
    openSheet(`${svc.icon} ${svc.title}`, `<p>${svc.desc}</p>`);
  });

  document.querySelectorAll('[data-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.sheet;
      const map = {
        investir: ['Simular Aporte', '<p>Tela demonstrativa para simulação de novos aportes. Nenhum valor real é movimentado.</p>'],
        resgatar: ['Simular Resgate', '<p>Tela demonstrativa para simulação de resgates. Todos os saldos exibidos são fictícios e locais.</p>'],
        'conta-saldo': ['Saldo Conta Simulada', '<p>Resumo fictício de caixa disponível (<strong>R$ 1.840,50</strong>) e lançamentos futuros em processamento (<strong>R$ 3.450,00</strong>).</p>'],
        'servicos-mais': ['Mais Serviços', '<p>Catálogo adicional de serviços demonstrativos será expandido conforme as próximas telas do protótipo.</p>']
      };
      if (map[kind]) openSheet(map[kind][0], map[kind][1]);
    });
  });

  el.sheetCloseBtn?.addEventListener('click', closeSheet);
  el.sheetBackdrop?.addEventListener('click', (e) => {
    if (e.target === el.sheetBackdrop) closeSheet();
  });

  // PWA Install Prompt (Android Chrome)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    el.installBtn?.classList.remove('hidden');
  });

  el.installBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    el.installBtn?.classList.add('hidden');
  });

  window.addEventListener('appinstalled', () => {
    el.installBtn?.classList.add('hidden');
  });

  // Register Service Worker (relative path works on GitHub Pages /pwa-rico/)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      let reloadedForSw = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloadedForSw) return;
        reloadedForSw = true;
        window.location.reload();
      });

      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update())
        .catch(() => {
          // Ignore registration errors in unsupported contexts
        });
    });
  }

  // Init + 1-second heartbeat for countdown & 3-minute automatic simulation tick
  renderStories();
  renderServices();
  catchUpElapsedTicks();
  renderAll(false);

  setInterval(() => {
    const elapsed = Date.now() - state.lastTickAt;
    if (elapsed >= SIM_CONFIG.intervalMs) {
      applySimulationTick(Date.now(), true);
    } else {
      renderCountdown();
    }
  }, 1000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      catchUpElapsedTicks();
      renderCountdown();
    }
  });
})();
