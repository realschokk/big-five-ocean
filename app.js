import { TRAITS, SCALE_OPTIONS, QUESTIONS, QUICK_QUESTION_IDS } from './questions.js';

const STORAGE_KEY = 'big_five_ocean_progress_v1';
const TRAIT_ORDER = ['O', 'C', 'E', 'A', 'N'];

const state = {
  mode: 'full', // 'full' | 'quick' | 'shared'
  questionList: [],
  currentIndex: 0,
  answers: {}, // { [questionId]: 1..5 }
  lastResult: null
};

const els = {
  brandHome: document.getElementById('brandHome'),
  introView: document.getElementById('introView'),
  quizView: document.getElementById('quizView'),
  resultsView: document.getElementById('resultsView'),

  startFullBtn: document.getElementById('startFullBtn'),
  startQuickBtn: document.getElementById('startQuickBtn'),
  resumeBanner: document.getElementById('resumeBanner'),
  resumeProgressText: document.getElementById('resumeProgressText'),
  resumeBtn: document.getElementById('resumeBtn'),
  discardSavedBtn: document.getElementById('discardSavedBtn'),

  questionCounter: document.getElementById('questionCounter'),
  progressPercent: document.getElementById('progressPercent'),
  progressFill: document.getElementById('progressFill'),
  questionText: document.getElementById('questionText'),
  optionsContainer: document.getElementById('optionsContainer'),
  prevBtn: document.getElementById('prevBtn'),
  quitBtn: document.getElementById('quitBtn'),

  resultModeBadge: document.getElementById('resultModeBadge'),
  shareLinkBtn: document.getElementById('shareLinkBtn'),
  retakeBtn: document.getElementById('retakeBtn'),
  radarChart: document.getElementById('radarChart'),
  traitBars: document.getElementById('traitBars'),
  fridayCard: document.getElementById('fridayCard'),
  traitDetailsGrid: document.getElementById('traitDetailsGrid'),

  copyGeminiBtn: document.getElementById('copyGeminiBtn'),
  downloadMdBtn: document.getElementById('downloadMdBtn'),
  downloadJsonBtn: document.getElementById('downloadJsonBtn'),
  geminiPromptPreview: document.getElementById('geminiPromptPreview'),
  toast: document.getElementById('toast')
};

let advanceTimer = null;
let toastTimer = null;

function showView(name) {
  [els.introView, els.quizView, els.resultsView].forEach((v) => v.classList.remove('active'));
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
      updatedAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Игнорируем ограничения localStorage
  }
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.answers || Object.keys(parsed.answers).length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function clearSavedProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function refreshResumeBanner() {
  const saved = loadSavedProgress();
  if (!saved) {
    els.resumeBanner.classList.add('hidden');
    return;
  }
  const total = saved.mode === 'quick' ? QUICK_QUESTION_IDS.length : QUESTIONS.length;
  const answered = Object.keys(saved.answers).length;
  els.resumeProgressText.textContent = `${answered} из ${total}`;
  els.resumeBanner.classList.remove('hidden');
}

function getQuestionsForMode(mode) {
  if (mode === 'quick') {
    const set = new Set(QUICK_QUESTION_IDS);
    return QUESTIONS.filter((q) => set.has(q.id));
  }
  return QUESTIONS;
}

function startTest(mode, savedState = null) {
  if (history.replaceState && location.hash.startsWith('#r=')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  state.mode = mode;
  state.questionList = getQuestionsForMode(mode);
  state.answers = savedState ? { ...savedState.answers } : {};
  state.currentIndex = savedState
    ? Math.min(savedState.currentIndex || 0, state.questionList.length - 1)
    : 0;
  saveProgress();
  renderQuestion();
  showView('quiz');
}

function renderQuestion() {
  const total = state.questionList.length;
  const q = state.questionList[state.currentIndex];
  const answeredCount = Object.keys(state.answers).length;
  const pct = Math.round((answeredCount / total) * 100);

  els.questionCounter.textContent = `Вопрос ${state.currentIndex + 1} из ${total}`;
  els.progressPercent.textContent = `${pct}%`;
  els.progressFill.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;
  els.questionText.textContent = q.text;
  els.prevBtn.disabled = state.currentIndex === 0;
  els.prevBtn.style.opacity = state.currentIndex === 0 ? '0.4' : '1';

  const currentVal = state.answers[q.id];
  els.optionsContainer.innerHTML = '';

  SCALE_OPTIONS.forEach((opt) => {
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

function selectAnswer(questionId, value) {
  clearTimeout(advanceTimer);
  state.answers[questionId] = value;
  saveProgress();

  // Визуально выделяем нажатую кнопку сразу
  const buttons = els.optionsContainer.querySelectorAll('.option-btn');
  buttons.forEach((b, idx) => {
    const isSel = idx + 1 === value;
    b.classList.toggle('selected', isSel);
    b.setAttribute('aria-checked', isSel ? 'true' : 'false');
  });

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
  const buckets = {
    O: { sum: 0, count: 0, items: [] },
    C: { sum: 0, count: 0, items: [] },
    E: { sum: 0, count: 0, items: [] },
    A: { sum: 0, count: 0, items: [] },
    N: { sum: 0, count: 0, items: [] }
  };

  state.questionList.forEach((q) => {
    const raw = state.answers[q.id];
    if (!raw) return;
    const scored = q.dir === 1 ? raw : 6 - raw;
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
  TRAIT_ORDER.forEach((key) => {
    const b = buckets[key];
    const min = b.count * 1;
    const max = b.count * 5;
    const pct = max > min ? Math.round(((b.sum - min) / (max - min)) * 100) : 50;
    const avg = b.count > 0 ? Number((b.sum / b.count).toFixed(2)) : 3;
    const level = getLevelInfo(pct);
    traits[key] = {
      key,
      name: TRAITS[key].name,
      code: TRAITS[key].code,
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
    mode: state.mode,
    totalQuestions: state.questionList.length,
    completedAt: new Date().toISOString(),
    traits
  };
}

function finishTest() {
  clearSavedProgress();
  const result = computeResults();
  state.lastResult = result;
  updateShareHash(result);
  renderResults(result);
  showView('results');
}

function updateShareHash(result) {
  const vals = TRAIT_ORDER.map((k) => result.traits[k].pct).join(',');
  const modeTag = result.mode === 'quick' ? 'q' : 'f';
  history.replaceState(null, '', `#r=${vals}&m=${modeTag}`);
}

function buildFridayVerdict(traits) {
  const E = traits.E.pct;
  const N = traits.N.pct;
  const C = traits.C.pct;
  const O = traits.O.pct;

  let title = '';
  let text = '';

  if (E >= 65 && N < 50) {
    title = 'Пятничный сценарий: «Погнали, ночь только начинается!»';
    text = O >= 60
      ? 'Вы легко подписываетесь на спонтанные вечеринки, новые места и разговоры до рассвета, причём без лишней тревоги на следующий день.'
      : 'Люди заряжают вашу батарейку: в пятницу вечером вам гораздо комфортнее в шумной компании или баре, чем в одиночестве.';
  } else if (E < 40 && N >= 55) {
    title = 'Пятничный сценарий: «Плед, тишина и режим энергосбережения»';
    text = 'После рабочей недели социальная батарейка в нуле, а нервная система просит тишины и предсказуемости. Тусовка до утра сейчас звучит как наказание — и это абсолютно нормально для вашего профиля.';
  } else if (E < 42 && N < 55) {
    title = 'Пятничный сценарий: «Уютный сольный вечер или 1–2 близких человека»';
    text = O >= 60
      ? 'Вы не паникуете от людей, просто в пятницу вам вкуснее залипнуть в интересный проект, фильм, книгу или камерную беседу без суеты.'
      : 'Ваш идеальный вечер пятницы — спокойный отдых без лишнего шума. Выбираете качество общения, а не количество людей.';
  } else if (C >= 68 && E >= 50) {
    title = 'Пятничный сценарий: «Вечеринка по плану до разумного часа»';
    text = 'Вы с удовольствием пойдёте в люди, но внутренний планировщик всё равно напомнит вовремя вызвать такси, чтобы суббота не пошла под откос.';
  } else {
    title = 'Пятничный сценарий: «Зависит от настроения и состава компании»';
    text = 'У вас амбивертный профиль: вы можете и поддержать движ в пятницу, и с таким же кайфом остаться дома под пледом, если неделя была плотной.';
  }

  return { title, text };
}

function renderRadarChart(traits) {
  const svg = els.radarChart;
  const cx = 180;
  const cy = 172;
  const radius = 108;
  const levels = [25, 50, 75, 100];
  const angles = TRAIT_ORDER.map((_, idx) => (-Math.PI / 2) + (idx * 2 * Math.PI) / 5);

  const pointAt = (angle, pct) => {
    const r = (pct / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  let html = `
    <defs>
      <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.52"/>
        <stop offset="50%" stop-color="#6366f1" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#ec4899" stop-opacity="0.52"/>
      </linearGradient>
    </defs>
  `;

  // Концентрические пятиугольники
  levels.forEach((lvl) => {
    const pts = angles.map((a) => pointAt(a, lvl).map((n) => n.toFixed(1)).join(',')).join(' ');
    html += `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="1"/>`;
  });

  // Оси
  angles.forEach((a) => {
    const [x2, y2] = pointAt(a, 100);
    html += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;
  });

  // Полигон результата
  const dataPoints = TRAIT_ORDER.map((k, idx) => {
    const pct = Math.max(8, traits[k].pct);
    return pointAt(angles[idx], pct);
  });
  const polyStr = dataPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  html += `<polygon points="${polyStr}" fill="url(#radarFill)" stroke="#a5b4fc" stroke-width="2.5" stroke-linejoin="round"/>`;

  // Точки на вершинах + подписи
  TRAIT_ORDER.forEach((k, idx) => {
    const [px, py] = dataPoints[idx];
    const color = TRAITS[k].color;
    html += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${color}" stroke="#0b0e14" stroke-width="2"/>`;

    const [lx, ly] = pointAt(angles[idx], 124);
    let anchor = 'middle';
    if (lx < cx - 22) anchor = 'end';
    if (lx > cx + 22) anchor = 'start';

    const labelY = ly < cy - 50 ? ly - 4 : ly > cy + 50 ? ly + 10 : ly + 3;
    html += `
      <text x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" fill="#f3f5f9" font-size="12" font-weight="700" font-family="Inter, sans-serif">
        ${TRAITS[k].shortName}
      </text>
      <text x="${lx.toFixed(1)}" y="${(labelY + 15).toFixed(1)}" text-anchor="${anchor}" fill="${color}" font-size="12" font-weight="800" font-family="Inter, sans-serif">
        ${traits[k].pct}%
      </text>
    `;
  });

  svg.innerHTML = html;
}

function renderResults(result) {
  const { traits, mode, totalQuestions } = result;

  if (mode === 'shared') {
    els.resultModeBadge.textContent = 'Результат по ссылке';
  } else if (mode === 'quick') {
    els.resultModeBadge.textContent = `Быстрая версия · ${totalQuestions} вопросов`;
  } else {
    els.resultModeBadge.textContent = `Полный научный тест · IPIP-${totalQuestions}`;
  }

  renderRadarChart(traits);

  // Полоски шкал
  els.traitBars.innerHTML = '';
  TRAIT_ORDER.forEach((k) => {
    const t = traits[k];
    const meta = TRAITS[k];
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

  // Пятничный вердикт
  const friday = buildFridayVerdict(traits);
  els.fridayCard.innerHTML = `
    <div class="friday-card-label">Практический вывод</div>
    <h3>${friday.title}</h3>
    <p>${friday.text}</p>
  `;

  // Детальные карточки
  els.traitDetailsGrid.innerHTML = '';
  TRAIT_ORDER.forEach((k) => {
    const t = traits[k];
    const meta = TRAITS[k];
    const desc = t.tier === 'low' ? meta.lowDesc : t.tier === 'mid' ? meta.midDesc : meta.highDesc;
    const extraStability = k === 'N' ? ` · Стабильность: ${100 - t.pct}%` : '';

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

  // Промпт для Gemini
  els.geminiPromptPreview.textContent = generateGeminiPrompt(result);
}

function generateGeminiPrompt(result) {
  const { traits, mode, totalQuestions } = result;
  const modeDesc = mode === 'shared'
    ? 'Восстановлено по ссылке (без детальных ответов по пунктам)'
    : `IPIP Big-Five Factor Markers (${totalQuestions} вопросов, шкала 1–5)`;

  const summaryLines = TRAIT_ORDER.map((k) => {
    const t = traits[k];
    const rawPart = t.count > 0 ? ` | баллы: ${t.sum}/${t.max}, ср. ${t.avg}/5` : '';
    const extra = k === 'N' ? ` (эмоциональная стабильность: ${100 - t.pct}%)` : '';
    return `- **${TRAITS[k].name} (${TRAITS[k].code})**: ${t.pct}% — ${t.level}${rawPart}${extra}`;
  }).join('\n');

  let detailSection = '';
  const hasItems = TRAIT_ORDER.some((k) => traits[k].items.length > 0);
  if (hasItems) {
    const blocks = TRAIT_ORDER.map((k) => {
      const lines = traits[k].items.map((item) => {
        const revMark = item.reversed ? ' [обратный пункт]' : '';
        return `  • #${item.id}: «${item.text}» — ответ ${item.raw}/5 (вклад в шкалу: ${item.scored}/5${revMark})`;
      }).join('\n');
      return `### ${TRAITS[k].name} (${k})\n${lines}`;
    }).join('\n\n');
    detailSection = `\n\n## Подробные ответы по каждому утверждению\n${blocks}`;
  }

  return `Ты — психолог-аналитик, работающий строго в доказательной парадигме Большой пятёрки (Big Five / OCEAN), без эзотерики, гороскопов и общих комплиментов.

Проанализируй мой профиль личности на основе результатов теста и дай глубокий, честный и практичный индивидуальный отчёт на русском языке.

## Методика
${modeDesc}

## Итоговые баллы OCEAN
${summaryLines}

## Что я хочу получить в разборе
1. **Портрет без воды**: кто я по сочетанию этих 5 шкал (особенно обрати внимание на комбинации между шкалами — например, как Экстраверсия сочетается с Нейротизмом, Открытостью и Добросовестностью).
2. **Сильные стороны и «суперсилы»**, на которые можно опираться.
3. **Слепые зоны и риски выгорания**: где моя комбинация черт чаще всего даёт сбой, прокрастинацию, тревогу или конфликты.
4. **Работа и карьера**: в какой среде, ролях и форматах команд я буду максимально эффективен(на), а от чего лучше держаться подальше.
5. **Отношения, дружба и отдых**: как проявляется моя социальная батарейка (включая «пятницу вечером: движ vs плед») и что мне важно учитывать в общении с людьми другого склада.
6. **5 конкретных практических рекомендаций** под мой точный профиль (с опорой на конкретные низкие/высокие ответы ниже).${detailSection}`;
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

function tryRestoreSharedFromHash() {
  const hash = location.hash || '';
  const match = hash.match(/^#r=(\d+),(\d+),(\d+),(\d+),(\d+)(?:&m=([fq]))?/);
  if (!match) return false;

  const values = match.slice(1, 6).map((n) => Math.max(0, Math.min(100, Number(n))));
  const traits = {};
  TRAIT_ORDER.forEach((key, idx) => {
    const pct = values[idx];
    const level = getLevelInfo(pct);
    traits[key] = {
      key,
      name: TRAITS[key].name,
      code: TRAITS[key].code,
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
    mode: 'shared',
    totalQuestions: match[6] === 'q' ? 20 : 50,
    completedAt: new Date().toISOString(),
    traits
  };
  renderResults(state.lastResult);
  showView('results');
  return true;
}

// События
els.brandHome.addEventListener('click', () => {
  refreshResumeBanner();
  showView('intro');
});

els.startFullBtn.addEventListener('click', () => startTest('full'));
els.startQuickBtn.addEventListener('click', () => startTest('quick'));

els.resumeBtn.addEventListener('click', () => {
  const saved = loadSavedProgress();
  if (saved) startTest(saved.mode || 'full', saved);
});

els.discardSavedBtn.addEventListener('click', () => {
  clearSavedProgress();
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
  refreshResumeBanner();
  showView('intro');
});

els.retakeBtn.addEventListener('click', () => {
  if (history.replaceState) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  refreshResumeBanner();
  showView('intro');
});

els.shareLinkBtn.addEventListener('click', () => {
  copyText(location.href, 'Ссылка на ваш профиль скопирована');
});

els.copyGeminiBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const prompt = generateGeminiPrompt(state.lastResult);
  copyText(prompt, 'Промпт и результаты скопированы! Вставьте их в Gemini');
});

els.downloadMdBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const md = generateGeminiPrompt(state.lastResult);
  downloadFile('big-five-ocean-results.md', md, 'text/markdown;charset=utf-8');
  showToast('Файл big-five-ocean-results.md скачан');
});

els.downloadJsonBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  downloadFile(
    'big-five-ocean-results.json',
    JSON.stringify(state.lastResult, null, 2),
    'application/json;charset=utf-8'
  );
  showToast('Файл big-five-ocean-results.json скачан');
});

// Горячие клавиши во время теста
document.addEventListener('keydown', (e) => {
  if (!els.quizView.classList.contains('active')) return;
  if (['1', '2', '3', '4', '5'].includes(e.key)) {
    const q = state.questionList[state.currentIndex];
    if (q) selectAnswer(q.id, Number(e.key));
  } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
    if (state.currentIndex > 0) {
      e.preventDefault();
      state.currentIndex -= 1;
      saveProgress();
      renderQuestion();
    }
  }
});

// Инициализация
if (!tryRestoreSharedFromHash()) {
  refreshResumeBanner();
  showView('intro');
}
