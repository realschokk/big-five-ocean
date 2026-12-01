import {
  BIG_FIVE_CONFIG,
  BIG_FIVE_TRAITS,
  BIG_FIVE_OPTIONS,
  BIG_FIVE_QUESTIONS,
  BIG_FIVE_QUICK_IDS,
  buildBigFiveVerdict,
  buildBigFiveGeminiPrompt
} from './data/bigFive.js';

import {
  STERNBERG_CONFIG,
  STERNBERG_TRAITS,
  STERNBERG_OPTIONS,
  STERNBERG_QUESTIONS,
  STERNBERG_QUICK_IDS,
  buildSternbergVerdict,
  buildSternbergGeminiPrompt
} from './data/sternberg.js';

import {
  LOVE_STYLES_CONFIG,
  LOVE_STYLES_TRAITS,
  LOVE_STYLES_OPTIONS,
  LOVE_STYLES_QUESTIONS,
  LOVE_STYLES_QUICK_IDS,
  buildLoveStylesVerdict,
  buildLoveStylesGeminiPrompt
} from './data/loveStyles.js';

const TESTS = {
  big5: {
    config: BIG_FIVE_CONFIG,
    traits: BIG_FIVE_TRAITS,
    options: BIG_FIVE_OPTIONS,
    questions: BIG_FIVE_QUESTIONS,
    quickIds: BIG_FIVE_QUICK_IDS,
    buildVerdict: buildBigFiveVerdict,
    buildGeminiPrompt: buildBigFiveGeminiPrompt
  },
  sternberg: {
    config: STERNBERG_CONFIG,
    traits: STERNBERG_TRAITS,
    options: STERNBERG_OPTIONS,
    questions: STERNBERG_QUESTIONS,
    quickIds: STERNBERG_QUICK_IDS,
    buildVerdict: buildSternbergVerdict,
    buildGeminiPrompt: buildSternbergGeminiPrompt
  },
  lovestyles: {
    config: LOVE_STYLES_CONFIG,
    traits: LOVE_STYLES_TRAITS,
    options: LOVE_STYLES_OPTIONS,
    questions: LOVE_STYLES_QUESTIONS,
    quickIds: LOVE_STYLES_QUICK_IDS,
    buildVerdict: buildLoveStylesVerdict,
    buildGeminiPrompt: buildLoveStylesGeminiPrompt
  }
};

const state = {
  activeTestId: 'big5',
  mode: 'full', // 'full' | 'quick' | 'shared'
  questionList: [],
  currentIndex: 0,
  answers: {},
  partnerName: '',
  lastResult: null
};

const els = {
  brandHome: document.getElementById('brandHome'),
  navLinks: Array.from(document.querySelectorAll('.nav-link')),
  catalogCards: Array.from(document.querySelectorAll('[data-open-test]')),

  catalogView: document.getElementById('catalogView'),
  introView: document.getElementById('introView'),
  quizView: document.getElementById('quizView'),
  resultsView: document.getElementById('resultsView'),

  backToCatalogBtn: document.getElementById('backToCatalogBtn'),
  introBadge: document.getElementById('introBadge'),
  introTitle: document.getElementById('introTitle'),
  introLead: document.getElementById('introLead'),
  introLeadSub: document.getElementById('introLeadSub'),
  introTraitsGrid: document.getElementById('introTraitsGrid'),
  partnerInputWrap: document.getElementById('partnerInputWrap'),
  partnerNameInput: document.getElementById('partnerNameInput'),
  startFullBtn: document.getElementById('startFullBtn'),
  startFullTitle: document.getElementById('startFullTitle'),
  startFullSub: document.getElementById('startFullSub'),
  startQuickBtn: document.getElementById('startQuickBtn'),
  startQuickTitle: document.getElementById('startQuickTitle'),
  startQuickSub: document.getElementById('startQuickSub'),
  resumeBanner: document.getElementById('resumeBanner'),
  resumeProgressText: document.getElementById('resumeProgressText'),
  resumeBtn: document.getElementById('resumeBtn'),
  discardSavedBtn: document.getElementById('discardSavedBtn'),

  questionCounter: document.getElementById('questionCounter'),
  progressPercent: document.getElementById('progressPercent'),
  progressFill: document.getElementById('progressFill'),
  questionPromptLabel: document.getElementById('questionPromptLabel'),
  quizPartnerTag: document.getElementById('quizPartnerTag'),
  questionText: document.getElementById('questionText'),
  optionsContainer: document.getElementById('optionsContainer'),
  prevBtn: document.getElementById('prevBtn'),
  kbdHint: document.getElementById('kbdHint'),
  quitBtn: document.getElementById('quitBtn'),

  resultModeBadge: document.getElementById('resultModeBadge'),
  resultsTitle: document.getElementById('resultsTitle'),
  shareLinkBtn: document.getElementById('shareLinkBtn'),
  retakeBtn: document.getElementById('retakeBtn'),
  radarChart: document.getElementById('radarChart'),
  traitBars: document.getElementById('traitBars'),
  verdictCard: document.getElementById('verdictCard'),
  traitDetailsGrid: document.getElementById('traitDetailsGrid'),

  geminiDesc: document.getElementById('geminiDesc'),
  copyGeminiBtn: document.getElementById('copyGeminiBtn'),
  downloadMdBtn: document.getElementById('downloadMdBtn'),
  downloadJsonBtn: document.getElementById('downloadJsonBtn'),
  geminiPromptPreview: document.getElementById('geminiPromptPreview'),
  toast: document.getElementById('toast')
};

let advanceTimer = null;
let toastTimer = null;

function getStorageKey(testId) {
  return `psylab_progress_${testId}_v1`;
}

function getActiveTest() {
  return TESTS[state.activeTestId];
}

function setActiveNav(navKey) {
  els.navLinks.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === navKey);
  });
}

function showView(name) {
  [els.catalogView, els.introView, els.quizView, els.resultsView].forEach((v) => v.classList.remove('active'));
  if (name === 'catalog') els.catalogView.classList.add('active');
  if (name === 'intro') els.introView.classList.add('active');
  if (name === 'quiz') els.quizView.classList.add('active');
  if (name === 'results') els.resultsView.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('show');
  }, 2600);
}

function saveProgress() {
  try {
    const payload = {
      mode: state.mode,
      currentIndex: state.currentIndex,
      answers: state.answers,
      partnerName: state.partnerName,
      updatedAt: Date.now()
    };
    localStorage.setItem(getStorageKey(state.activeTestId), JSON.stringify(payload));
  } catch {
    // ignore storage limits
  }
}

function loadSavedProgress(testId) {
  try {
    const raw = localStorage.getItem(getStorageKey(testId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.answers || Object.keys(parsed.answers).length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function clearSavedProgress(testId) {
  try {
    localStorage.removeItem(getStorageKey(testId));
  } catch {
    // ignore
  }
}

function openCatalog(updateHash = true) {
  clearTimeout(advanceTimer);
  setActiveNav('catalog');
  if (updateHash && history.replaceState) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  showView('catalog');
}

function openTestIntro(testId, updateHash = true) {
  clearTimeout(advanceTimer);
  if (!TESTS[testId]) return;
  state.activeTestId = testId;
  setActiveNav(testId);

  if (updateHash && history.replaceState) {
    history.replaceState(null, '', `#test=${testId}`);
  }

  const test = getActiveTest();
  const { config, traits } = test;
  const isLove = testId === 'sternberg';
  const isColors = testId === 'lovestyles';

  els.introBadge.textContent = config.badge;
  els.introBadge.className = isLove ? 'pill pill-love' : isColors ? 'pill pill-colors' : 'pill';

  const accentCls = isLove ? 'accent-love' : isColors ? 'accent-colors' : 'accent-text';
  els.introTitle.innerHTML = `${config.title} <span class="${accentCls}">${config.titleAccent}</span>`;
  els.introLead.textContent = config.lead;
  els.introLeadSub.textContent = config.leadSub;

  els.introTraitsGrid.innerHTML = '';
  config.traitOrder.forEach((key) => {
    const t = traits[key];
    const chip = document.createElement('div');
    chip.className = 'ocean-chip';
    chip.style.setProperty('--c', t.color);
    chip.innerHTML = `
      <strong>${t.key}</strong>
      <div>
        <span>${t.name}</span>
        <small>${t.chipSub}</small>
      </div>
    `;
    els.introTraitsGrid.appendChild(chip);
  });

  if (config.supportsPartnerName) {
    els.partnerInputWrap.classList.remove('hidden');
    els.partnerNameInput.value = state.partnerName || '';
  } else {
    els.partnerInputWrap.classList.add('hidden');
  }

  els.startFullTitle.textContent = config.fullLabel;
  els.startFullSub.textContent = config.fullSub;
  els.startFullBtn.className = isLove
    ? 'btn btn-primary btn-love btn-lg'
    : isColors
      ? 'btn btn-primary btn-colors btn-lg'
      : 'btn btn-primary btn-lg';

  els.startQuickTitle.textContent = config.quickLabel;
  els.startQuickSub.textContent = config.quickSub;

  refreshResumeBanner();
  showView('intro');
}

function refreshResumeBanner() {
  const test = getActiveTest();
  const saved = loadSavedProgress(state.activeTestId);
  if (!saved) {
    els.resumeBanner.classList.add('hidden');
    return;
  }
  const total = saved.mode === 'quick' ? test.quickIds.length : test.questions.length;
  const answered = Object.keys(saved.answers).length;
  els.resumeProgressText.textContent = `${answered} из ${total}`;
  els.resumeBanner.classList.remove('hidden');
}

function getQuestionsForMode(test, mode) {
  if (mode === 'quick') {
    const set = new Set(test.quickIds);
    return test.questions.filter((q) => set.has(q.id));
  }
  return test.questions;
}

function startTest(mode, savedState = null) {
  const test = getActiveTest();
  if (history.replaceState) {
    history.replaceState(null, '', `#test=${state.activeTestId}`);
  }
  state.mode = mode;
  state.questionList = getQuestionsForMode(test, mode);
  state.answers = savedState ? { ...savedState.answers } : {};
  state.partnerName = savedState
    ? (savedState.partnerName || '')
    : (test.config.supportsPartnerName ? els.partnerNameInput.value.trim() : '');
  state.currentIndex = savedState
    ? Math.min(savedState.currentIndex || 0, state.questionList.length - 1)
    : 0;
  saveProgress();
  renderQuestion();
  showView('quiz');
}

function renderQuestion() {
  const test = getActiveTest();
  const { config, options } = test;
  const total = state.questionList.length;
  const q = state.questionList[state.currentIndex];
  const answeredCount = Object.keys(state.answers).length;
  const pct = Math.round((answeredCount / total) * 100);

  els.questionCounter.textContent = `Вопрос ${state.currentIndex + 1} из ${total}`;
  els.progressPercent.textContent = `${pct}%`;
  els.progressFill.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;
  els.questionPromptLabel.textContent = config.promptLabel;
  els.questionText.textContent = q.text;

  if (config.supportsPartnerName && state.partnerName) {
    els.quizPartnerTag.textContent = `Партнёр: ${state.partnerName}`;
    els.quizPartnerTag.classList.remove('hidden');
  } else {
    els.quizPartnerTag.classList.add('hidden');
  }

  els.prevBtn.disabled = state.currentIndex === 0;
  els.prevBtn.style.opacity = state.currentIndex === 0 ? '0.4' : '1';

  const currentVal = state.answers[q.id];
  els.optionsContainer.innerHTML = '';

  if (config.scaleType === 'scale9') {
    els.kbdHint.innerHTML = 'Горячие клавиши: <kbd>1</kbd>–<kbd>9</kbd>, <kbd>←</kbd>';
    const wrap = document.createElement('div');
    wrap.className = 'scale9-wrap';

    const grid = document.createElement('div');
    grid.className = 'scale9-grid';

    const labelEl = document.createElement('div');
    labelEl.className = 'scale9-current-label';
    const selectedOpt = options.find((o) => o.value === currentVal);
    labelEl.textContent = selectedOpt ? `${selectedOpt.value} — ${selectedOpt.label}` : 'Выберите оценку от 1 до 9';

    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scale9-btn${currentVal === opt.value ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', currentVal === opt.value ? 'true' : 'false');
      btn.setAttribute('aria-label', `${opt.value} — ${opt.label}`);
      btn.textContent = String(opt.value);
      btn.addEventListener('mouseenter', () => {
        labelEl.textContent = `${opt.value} — ${opt.label}`;
      });
      btn.addEventListener('mouseleave', () => {
        const cur = options.find((o) => o.value === state.answers[q.id]);
        labelEl.textContent = cur ? `${cur.value} — ${cur.label}` : 'Выберите оценку от 1 до 9';
      });
      btn.addEventListener('click', () => selectAnswer(q.id, opt.value));
      grid.appendChild(btn);
    });

    const anchors = document.createElement('div');
    anchors.className = 'scale9-anchors';
    anchors.innerHTML = '<span>1 — Совсем нет</span><span>5 — Умеренно</span><span>9 — Очень сильно</span>';

    wrap.appendChild(grid);
    wrap.appendChild(anchors);
    wrap.appendChild(labelEl);
    els.optionsContainer.appendChild(wrap);
  } else {
    els.kbdHint.innerHTML = 'Горячие клавиши: <kbd>1</kbd>–<kbd>5</kbd>, <kbd>←</kbd>';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn${currentVal === opt.value ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', currentVal === opt.value ? 'true' : 'false');
      btn.innerHTML = `
        <span class="option-num">${opt.value}</span>
        <span>${opt.label}</span>
      `;
      btn.addEventListener('click', () => selectAnswer(q.id, opt.value));
      els.optionsContainer.appendChild(btn);
    });
  }
}

function selectAnswer(questionId, value) {
  clearTimeout(advanceTimer);
  state.answers[questionId] = value;
  saveProgress();

  const test = getActiveTest();
  const selector = test.config.scaleType === 'scale9' ? '.scale9-btn' : '.option-btn';
  const buttons = els.optionsContainer.querySelectorAll(selector);
  buttons.forEach((b, idx) => {
    const isSel = idx + 1 === value;
    b.classList.toggle('selected', isSel);
    b.setAttribute('aria-checked', isSel ? 'true' : 'false');
  });

  if (test.config.scaleType === 'scale9') {
    const lbl = els.optionsContainer.querySelector('.scale9-current-label');
    const opt = test.options.find((o) => o.value === value);
    if (lbl && opt) lbl.textContent = `${opt.value} — ${opt.label}`;
  }

  advanceTimer = setTimeout(() => {
    if (state.currentIndex < state.questionList.length - 1) {
      state.currentIndex += 1;
      saveProgress();
      renderQuestion();
    } else {
      finishTest();
    }
  }, 170);
}

function getLevelInfo(pct) {
  if (pct < 25) return { label: 'Низкий', tier: 'low' };
  if (pct < 45) return { label: 'Ниже среднего', tier: 'low' };
  if (pct <= 58) return { label: 'Средний', tier: 'mid' };
  if (pct <= 76) return { label: 'Выше среднего', tier: 'high' };
  return { label: 'Высокий', tier: 'high' };
}

function computeResults() {
  const test = getActiveTest();
  const { config, traits: traitsMeta } = test;
  const buckets = {};
  config.traitOrder.forEach((k) => {
    buckets[k] = { sum: 0, count: 0, items: [] };
  });

  state.questionList.forEach((q) => {
    const raw = state.answers[q.id];
    if (!raw) return;
    const sumScale = config.minScorePerItem + config.maxScorePerItem;
    const scored = q.dir === 1 ? raw : sumScale - raw;
    buckets[q.trait].sum += scored;
    buckets[q.trait].count += 1;
    buckets[q.trait].items.push({
      id: q.id,
      text: q.text,
      raw,
      scored,
      reversed: q.dir === -1
    });
  });

  const traits = {};
  config.traitOrder.forEach((key) => {
    const b = buckets[key];
    const min = b.count * config.minScorePerItem;
    const max = b.count * config.maxScorePerItem;
    const pct = max > min ? Math.round(((b.sum - min) / (max - min)) * 100) : 50;
    const avg = b.count > 0 ? Number((b.sum / b.count).toFixed(2)) : 3;
    const level = getLevelInfo(pct);
    traits[key] = {
      key,
      name: traitsMeta[key].name,
      code: traitsMeta[key].code,
      pct,
      sum: b.sum,
      max,
      count: b.count,
      avg,
      level: level.label,
      tier: level.tier,
      items: b.items
    };
  });

  return {
    testId: state.activeTestId,
    mode: state.mode,
    totalQuestions: state.questionList.length,
    completedAt: new Date().toISOString(),
    extra: state.partnerName ? { partnerName: state.partnerName } : {},
    traits
  };
}

function finishTest() {
  clearSavedProgress(state.activeTestId);
  const result = computeResults();
  state.lastResult = result;
  updateShareHash(result);
  renderResults(result);
  showView('results');
}

function updateShareHash(result) {
  const test = TESTS[result.testId];
  const vals = test.config.traitOrder.map((k) => result.traits[k].pct).join(',');
  const modeTag = result.mode === 'quick' ? 'q' : 'f';
  if (result.testId === 'big5') {
    history.replaceState(null, '', `#r=${vals}&m=${modeTag}`);
  } else {
    history.replaceState(null, '', `#t=${result.testId}&r=${vals}&m=${modeTag}`);
  }
}

function renderPolygonChart(test, traits) {
  const svg = els.radarChart;
  const order = test.config.traitOrder;
  const n = order.length;
  const cx = 180;
  const cy = n === 3 ? 190 : 172;
  const radius = n === 3 ? 114 : 108;
  const levels = [25, 50, 75, 100];
  const angles = order.map((_, idx) => (-Math.PI / 2) + (idx * 2 * Math.PI) / n);

  const pointAt = (angle, pct) => {
    const r = (pct / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const isLove = test.config.id === 'sternberg';
  const isColors = test.config.id === 'lovestyles';
  const c1 = isLove ? '#38bdf8' : isColors ? '#f59e0b' : '#8b5cf6';
  const c2 = isLove ? '#f43f5e' : isColors ? '#ec4899' : '#6366f1';
  const c3 = isLove ? '#10b981' : isColors ? '#10b981' : '#ec4899';
  const strokeCol = isLove ? '#fda4af' : isColors ? '#fcd34d' : '#a5b4fc';

  let html = `
    <defs>
      <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" stop-opacity="0.52"/>
        <stop offset="50%" stop-color="${c2}" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="${c3}" stop-opacity="0.52"/>
      </linearGradient>
    </defs>
  `;

  levels.forEach((lvl) => {
    const pts = angles.map((a) => pointAt(a, lvl).map((num) => num.toFixed(1)).join(',')).join(' ');
    html += `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="1"/>`;
  });

  angles.forEach((a) => {
    const [x2, y2] = pointAt(a, 100);
    html += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;
  });

  const dataPoints = order.map((k, idx) => {
    const pct = Math.max(8, traits[k].pct);
    return pointAt(angles[idx], pct);
  });
  const polyStr = dataPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  html += `<polygon points="${polyStr}" fill="url(#radarFill)" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round"/>`;

  order.forEach((k, idx) => {
    const [px, py] = dataPoints[idx];
    const color = test.traits[k].color;
    html += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${color}" stroke="#0b0e14" stroke-width="2"/>`;

    const labelDist = n === 3 ? 128 : 124;
    const [lx, ly] = pointAt(angles[idx], labelDist);
    let anchor = 'middle';
    if (lx < cx - 22) anchor = 'end';
    if (lx > cx + 22) anchor = 'start';

    const labelY = ly < cy - 50 ? ly - 6 : ly > cy + 50 ? ly + 12 : ly + 3;
    html += `
      <text x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" fill="#f3f5f9" font-size="12" font-weight="700" font-family="Inter, sans-serif">
        ${test.traits[k].shortName}
      </text>
      <text x="${lx.toFixed(1)}" y="${(labelY + 15).toFixed(1)}" text-anchor="${anchor}" fill="${color}" font-size="12" font-weight="800" font-family="Inter, sans-serif">
        ${traits[k].pct}%
      </text>
    `;
  });

  svg.innerHTML = html;
}

function renderResults(result) {
  const test = TESTS[result.testId];
  const { config, traits: traitsMeta } = test;
  const { traits, mode, totalQuestions, extra } = result;
  const isLove = result.testId === 'sternberg';
  const isColors = result.testId === 'lovestyles';

  setActiveNav(result.testId);

  els.resultModeBadge.className = isLove ? 'pill pill-love' : isColors ? 'pill pill-colors' : 'pill';
  if (mode === 'shared') {
    els.resultModeBadge.textContent = `${config.menuTitle} · По ссылке`;
  } else if (mode === 'quick') {
    els.resultModeBadge.textContent = `${config.menuTitle} · Быстрая версия (${totalQuestions})`;
  } else {
    els.resultModeBadge.textContent = `${config.badge} · ${totalQuestions} вопросов`;
  }

  els.resultsTitle.textContent = isLove
    ? 'Ваш треугольник любви по Стернбергу'
    : isColors
      ? 'Ваша палитра стилей любви'
      : 'Ваш профиль Большой пятёрки';

  els.geminiDesc.textContent = isLove
    ? 'Получите разбор формы вашего треугольника, что сейчас доминирует, чего не хватает и какие вопросы стоит обсудить с партнёром — без штампов и воды.'
    : isColors
      ? 'Получите разбор вашего ведущего любовного сценария, совместимости с другими цветами любви и того, что вас зажигает или душит в отношениях.'
      : 'Получите подробный психологический портрет, разбор сочетания ваших шкал, слепые зоны, подходящие роли в работе и практические советы — без гороскопов и воды.';

  renderPolygonChart(test, traits);

  els.traitBars.innerHTML = '';
  config.traitOrder.forEach((k) => {
    const t = traits[k];
    const meta = traitsMeta[k];
    const scoreText = t.count > 0 ? `(${t.sum}/${t.max} · ${t.level})` : `(${t.level})`;
    const row = document.createElement('div');
    row.className = 'trait-bar-row';
    row.innerHTML = `
      <div class="trait-bar-head">
        <div class="trait-bar-title">
          <span class="trait-dot" style="background:${meta.color}"></span>
          <span>${meta.key} — ${meta.name}</span>
        </div>
        <div class="trait-bar-score">${t.pct}% <span>${scoreText}</span></div>
      </div>
      <div class="trait-track">
        <div class="trait-fill" style="width: 0%; background: ${meta.gradient}"></div>
      </div>
    `;
    els.traitBars.appendChild(row);
    requestAnimationFrame(() => {
      row.querySelector('.trait-fill').style.width = `${t.pct}%`;
    });
  });

  const verdict = test.buildVerdict(traits, extra);
  els.verdictCard.innerHTML = `
    <div class="friday-card-label">${verdict.eyebrow}</div>
    <h3>${verdict.title}</h3>
    <p>${verdict.text}</p>
  `;

  els.traitDetailsGrid.innerHTML = '';
  config.traitOrder.forEach((k) => {
    const t = traits[k];
    const meta = traitsMeta[k];
    const desc = t.tier === 'low' ? meta.lowDesc : t.tier === 'mid' ? meta.midDesc : meta.highDesc;
    const extraStability = result.testId === 'big5' && k === 'N' ? ` · Стабильность: ${100 - t.pct}%` : '';

    const card = document.createElement('div');
    card.className = 'detail-card';
    card.innerHTML = `
      <div class="detail-card-head">
        <h4>${meta.name}</h4>
        <span class="detail-badge" style="background: color-mix(in srgb, ${meta.color} 18%, transparent); color: ${meta.color};">
          ${t.pct}% · ${t.level}
        </span>
      </div>
      <p class="detail-tagline">${meta.tagline}${extraStability}</p>
      <p class="detail-desc">${desc}</p>
    `;
    els.traitDetailsGrid.appendChild(card);
  });

  els.geminiPromptPreview.textContent = test.buildGeminiPrompt(result);
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}

function tryRestoreFromHash() {
  const hash = location.hash || '';

  // #test=big5 или #test=sternberg
  const testMatch = hash.match(/^#test=([a-z0-9]+)$/);
  if (testMatch && TESTS[testMatch[1]]) {
    openTestIntro(testMatch[1], false);
    return true;
  }

  // #t=sternberg&r=80,65,70&m=f
  const typedResMatch = hash.match(/^#t=([a-z0-9]+)&r=([\d,]+)(?:&m=([fq]))?/);
  if (typedResMatch && TESTS[typedResMatch[1]]) {
    const testId = typedResMatch[1];
    const values = typedResMatch[2].split(',').map((n) => Math.max(0, Math.min(100, Number(n) || 0)));
    return restoreSharedResult(testId, values, typedResMatch[3]);
  }

  // Обратная совместимость со старыми ссылками Big Five: #r=O,C,E,A,N&m=f
  const legacyMatch = hash.match(/^#r=(\d+),(\d+),(\d+),(\d+),(\d+)(?:&m=([fq]))?/);
  if (legacyMatch) {
    const values = legacyMatch.slice(1, 6).map((n) => Math.max(0, Math.min(100, Number(n))));
    return restoreSharedResult('big5', values, legacyMatch[6]);
  }

  return false;
}

function restoreSharedResult(testId, values, modeChar) {
  const test = TESTS[testId];
  if (!test || values.length !== test.config.traitOrder.length) return false;

  state.activeTestId = testId;
  const traits = {};
  test.config.traitOrder.forEach((key, idx) => {
    const pct = values[idx];
    const level = getLevelInfo(pct);
    traits[key] = {
      key,
      name: test.traits[key].name,
      code: test.traits[key].code,
      pct,
      sum: 0,
      max: 0,
      count: 0,
      avg: 0,
      level: level.label,
      tier: level.tier,
      items: []
    };
  });

  state.lastResult = {
    testId,
    mode: 'shared',
    totalQuestions: modeChar === 'q' ? test.quickIds.length : test.questions.length,
    completedAt: new Date().toISOString(),
    extra: {},
    traits
  };
  renderResults(state.lastResult);
  showView('results');
  return true;
}

// Навигация и события
els.brandHome.addEventListener('click', () => openCatalog());
els.backToCatalogBtn.addEventListener('click', () => openCatalog());

els.navLinks.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.nav;
    if (target === 'catalog') openCatalog();
    else if (TESTS[target]) openTestIntro(target);
  });
});

els.catalogCards.forEach((el) => {
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const testId = el.dataset.openTest;
    if (TESTS[testId]) openTestIntro(testId);
  });
});

els.startFullBtn.addEventListener('click', () => startTest('full'));
els.startQuickBtn.addEventListener('click', () => startTest('quick'));

els.resumeBtn.addEventListener('click', () => {
  const saved = loadSavedProgress(state.activeTestId);
  if (saved) startTest(saved.mode || 'full', saved);
});

els.discardSavedBtn.addEventListener('click', () => {
  clearSavedProgress(state.activeTestId);
  refreshResumeBanner();
  showToast('Сохранённый прогресс очищен');
});

els.prevBtn.addEventListener('click', () => {
  if (state.currentIndex > 0) {
    state.currentIndex -= 1;
    saveProgress();
    renderQuestion();
  }
});

els.quitBtn.addEventListener('click', () => {
  openTestIntro(state.activeTestId);
});

els.retakeBtn.addEventListener('click', () => {
  openTestIntro(state.activeTestId);
});

els.shareLinkBtn.addEventListener('click', () => {
  copyText(location.href, 'Ссылка на ваш результат скопирована');
});

els.copyGeminiBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const test = TESTS[state.lastResult.testId];
  const prompt = test.buildGeminiPrompt(state.lastResult);
  copyText(prompt, 'Промпт и результаты скопированы! Вставьте их в Gemini');
});

els.downloadMdBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const test = TESTS[state.lastResult.testId];
  const md = test.buildGeminiPrompt(state.lastResult);
  const filename = `${state.lastResult.testId}-results.md`;
  downloadFile(filename, md, 'text/markdown;charset=utf-8');
  showToast(`Файл ${filename} скачан`);
});

els.downloadJsonBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const filename = `${state.lastResult.testId}-results.json`;
  downloadFile(
    filename,
    JSON.stringify(state.lastResult, null, 2),
    'application/json;charset=utf-8'
  );
  showToast(`Файл ${filename} скачан`);
});

// Горячие клавиши во время теста
document.addEventListener('keydown', (e) => {
  if (!els.quizView.classList.contains('active')) return;
  const test = getActiveTest();
  const maxKey = test.config.maxScorePerItem;
  const num = Number(e.key);
  if (/^[1-9]$/.test(e.key) && num >= 1 && num <= maxKey) {
    const q = state.questionList[state.currentIndex];
    if (q) selectAnswer(q.id, num);
  } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
    if (state.currentIndex > 0) {
      e.preventDefault();
      state.currentIndex -= 1;
      saveProgress();
      renderQuestion();
    }
  }
});

// Поддержка кнопок Назад/Вперёд в браузере
window.addEventListener('hashchange', () => {
  if (!tryRestoreFromHash()) {
    openCatalog(false);
  }
});

// Инициализация
if (!tryRestoreFromHash()) {
  openCatalog(false);
}
