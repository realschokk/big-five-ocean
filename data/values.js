// Опросник ценностей Шалома Шварца (PVQ-21 — Portrait Values Questionnaire, European Social Survey)
// 21 словесный портрет, 10 базовых ценностей, 6-балльная шкала сходства (1–6) + центрирование по MRAT.

export const VALUES_CONFIG = {
  id: 'values',
  badge: 'PVQ-21 · Ценности Шварца',
  menuTitle: 'Ценности (Шварц)',
  title: 'Жизненные ценности',
  titleAccent: 'по Шалому Шварцу (PVQ-21)',
  lead: 'Самая признанная в мире научная модель жизненных ценностей (используется в Европейском социальном исследовании). Измеряет 10 базовых ориентиров: от свободы, драйва и гедонизма до безопасности, традиций и заботы о близких.',
  leadSub: 'В чём кайф: отвечает на вопрос, совпадёте ли вы по-крупному в образе жизни, деньгах, свободе и планах — даже если характеры у вас разные.',
  fullLabel: 'Пройти тест (21 портрет)',
  fullSub: '~3 минуты · официальная шкала ESS PVQ-21',
  quickLabel: null,
  quickSub: null,
  scaleType: 'likert6',
  chartType: 'polygon',
  traitOrder: ['SD', 'ST', 'HE', 'AC', 'PO', 'SE', 'CO', 'TR', 'BE', 'UN'],
  minScorePerItem: 1,
  maxScorePerItem: 6,
  useMratCentering: true,
  promptLabel: 'Представьте человека из описания. Насколько он похож на вас? (1 — совсем не похож, 6 — очень похож)'
};

export const VALUES_TRAITS = {
  SD: {
    key: 'SD',
    code: 'Self-Direction',
    name: 'Самостоятельность',
    shortName: 'Свобода',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
    tagline: 'Независимость мышления и выбора, творчество и собственный путь',
    chipSub: 'свобода выбора и свои идеи',
    lowDesc: 'Вам не критично всё решать в одиночку — спокойнее опираться на понятные правила или совместные ориентиры.',
    midDesc: 'Вы цените личную автономию, но без ультимативного индивидуализма.',
    highDesc: 'Критически важна свобода решений, творчества и независимость от чужой указки.'
  },
  ST: {
    key: 'ST',
    code: 'Stimulation',
    name: 'Стимуляция',
    shortName: 'Новизна',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #fb923c)',
    tagline: 'Новизна, приключения, перемены и яркие впечатления',
    chipSub: 'драйв, перемены и приключения',
    lowDesc: 'Вы предпочитаете предсказуемый ритм без лишнего экстрима и резких перемен.',
    midDesc: 'Любите умеренное разнообразие и новые впечатления, когда есть настроение.',
    highDesc: 'Вам жизненно нужны перемены, новизна, вызовы и ощущение живого приключения.'
  },
  HE: {
    key: 'HE',
    code: 'Hedonism',
    name: 'Гедонизм',
    shortName: 'Гедонизм',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)',
    tagline: 'Удовольствие, кайф от жизни и умение себя баловать',
    chipSub: 'удовольствие и вкус к жизни',
    lowDesc: 'Радости и комфорт стоят у вас ниже долга, целей или спокойствия.',
    midDesc: 'Вы умеете радоваться жизни, не превращая удовольствия в единственный смысл.',
    highDesc: 'Вы высоко цените наслаждение жизнью, телесный и эстетический кайф и умение себя радовать.'
  },
  AC: {
    key: 'AC',
    code: 'Achievement',
    name: 'Достижения',
    shortName: 'Успех',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #ef4444, #f97316)',
    tagline: 'Личный успех, амбиции, компетентность и признание',
    chipSub: 'амбиции, успех и признание',
    lowDesc: 'Социальный успех и гонка за достижениями не являются вашим главным мотором.',
    midDesc: 'Вам приятно быть компетентным(ой) и успешным(ой), но без зацикленности на оценке других.',
    highDesc: 'Важно расти, проявлять способности, добиваться заметных результатов и получать признание.'
  },
  PO: {
    key: 'PO',
    code: 'Power',
    name: 'Власть',
    shortName: 'Статус',
    color: '#e11d48',
    gradient: 'linear-gradient(135deg, #e11d48, #9333ea)',
    tagline: 'Ресурсы, высокий статус, влияние и контроль',
    chipSub: 'статус, деньги и влияние',
    lowDesc: 'Контроль над людьми и демонстрация статуса вам малоинтересны.',
    midDesc: 'Вы цените финансовую опору и влияние ровно настолько, чтобы чувствовать уверенность.',
    highDesc: 'Важны высокий статус, материальный достаток, ресурсы и возможность принимать ключевые решения.'
  },
  SE: {
    key: 'SE',
    code: 'Security',
    name: 'Безопасность',
    shortName: 'Надёжность',
    color: '#0ea5e9',
    gradient: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
    tagline: 'Стабильность, защищённость и предсказуемый тыл',
    chipSub: 'стабильность и защищённость',
    lowDesc: 'Вы спокойно относитесь к неопределённости и не зациклены на гарантиях.',
    midDesc: 'Вы цените базовую надёжность и здравую осторожность без паранойи.',
    highDesc: 'Надёжный тыл, безопасность и стабильность среды — один из главных фундаментов вашего спокойствия.'
  },
  CO: {
    key: 'CO',
    code: 'Conformity',
    name: 'Конформность',
    shortName: 'Правила',
    color: '#64748b',
    gradient: 'linear-gradient(135deg, #64748b, #94a3b8)',
    tagline: 'Уважение к правилам, самоограничение и корректное поведение',
    chipSub: 'следование правилам и нормам',
    lowDesc: 'Вы не любите следовать чужим правилам только потому, что «так принято».',
    midDesc: 'Вы уважаете разумные социальные границы, сохраняя внутреннюю свободу.',
    highDesc: 'Для вас важно вести себя корректно, не нарушать договорённости и не подводить ожидания.'
  },
  TR: {
    key: 'TR',
    code: 'Tradition',
    name: 'Традиция',
    shortName: 'Традиции',
    color: '#a16207',
    gradient: 'linear-gradient(135deg, #ca8a04, #eab308)',
    tagline: 'Скромность, уважение к корням, семейным и культурным обычаям',
    chipSub: 'обычаи, корни и скромность',
    lowDesc: 'Семейные и культурные традиции не управляют вашими решениями — вы строите уклад с нуля.',
    midDesc: 'Вы с уважением относитесь к важным обычаям, но фильтруете их под современную жизнь.',
    highDesc: 'Опора на семейные традиции, корни, преемственность и скромность для вас по-настоящему значима.'
  },
  BE: {
    key: 'BE',
    code: 'Benevolence',
    name: 'Благожелательность',
    shortName: 'Близкие',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    tagline: 'Забота о благополучии близких, верность и поддержка своих',
    chipSub: 'забота и верность своим людям',
    lowDesc: 'Сверхвовлечённость в дела близких у вас ниже, чем фокус на собственных задачах или свободе.',
    midDesc: 'Вы надёжны для близких, соблюдая здоровый баланс между собой и другими.',
    highDesc: 'Верность друзьям, семье и забота о своих близких — один из главных смыслов вашей жизни.'
  },
  UN: {
    key: 'UN',
    code: 'Universalism',
    name: 'Универсализм',
    shortName: 'Мир',
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, #06b6d4, #22c55e)',
    tagline: 'Справедливость, эмпатия ко всем людям и бережное отношение к миру',
    chipSub: 'справедливость, принятие, экология',
    lowDesc: 'Глобальная повестка и абстрактная справедливость волнуют вас меньше, чем свой круг и конкретные дела.',
    midDesc: 'Вы разделяете базовые идеи справедливости и уважения к разным людям.',
    highDesc: 'Вам глубоко важны равенство, терпимость, защита природы и справедливость даже для незнакомых людей.'
  }
};

export const VALUES_OPTIONS = [
  { value: 1, label: 'Совсем не похож на меня' },
  { value: 2, label: 'Не похож на меня' },
  { value: 3, label: 'Слабо похож на меня' },
  { value: 4, label: 'Отчасти похож на меня' },
  { value: 5, label: 'Похож на меня' },
  { value: 6, label: 'Очень похож на меня' }
];

// Канонические 21 пункт PVQ-21 (ESS) в нейтральной формулировке
export const VALUES_QUESTIONS = [
  { id: 1, text: 'Этому человеку важно придумывать новые идеи и быть творческим. Ему нравится делать всё по-своему, оригинальным способом', trait: 'SD', dir: 1 },
  { id: 2, text: 'Этому человеку важно быть богатым. Ему хочется иметь много денег и дорогих вещей', trait: 'PO', dir: 1 },
  { id: 3, text: 'Этот человек считает, что ко всем людям в мире нужно относиться одинаково. Он убеждён, что у каждого должны быть равные возможности в жизни', trait: 'UN', dir: 1 },
  { id: 4, text: 'Этому человеку очень важно показать свои способности. Он хочет, чтобы люди восхищались тем, что он делает', trait: 'AC', dir: 1 },
  { id: 5, text: 'Этому человеку важно жить в безопасном окружении. Он избегает всего, что может угрожать его безопасности', trait: 'SE', dir: 1 },
  { id: 6, text: 'Этот человек любит сюрпризы и всегда ищет новых впечатлений. Ему важно пробовать в жизни много разных вещей', trait: 'ST', dir: 1 },
  { id: 7, text: 'Этот человек убеждён, что люди должны делать то, что им велят, и всегда соблюдать правила — даже когда никто не видит', trait: 'CO', dir: 1 },
  { id: 8, text: 'Этому человеку важно выслушивать людей, которые отличаются от него. Даже не соглашаясь с ними, он всё равно хочет их понять', trait: 'UN', dir: 1 },
  { id: 9, text: 'Этому человеку важно быть скромным и сдержанным. Он старается не привлекать к себе лишнего внимания', trait: 'TR', dir: 1 },
  { id: 10, text: 'Этот человек ищет любую возможность повеселиться. Ему важно делать то, что приносит удовольствие', trait: 'HE', dir: 1 },
  { id: 11, text: 'Этому человеку важно самому принимать решения о том, что делать. Ему нравится свобода планировать и выбирать занятия самому', trait: 'SD', dir: 1 },
  { id: 12, text: 'Этому человеку очень важно помогать людям вокруг и искренне заботиться об их благополучии', trait: 'BE', dir: 1 },
  { id: 13, text: 'Этому человеку важно быть очень успешным. Ему нравится производить впечатление на других людей', trait: 'AC', dir: 1 },
  { id: 14, text: 'Этому человеку важно, чтобы государство защищало его от любых угроз и обеспечивало стабильность и порядок', trait: 'SE', dir: 1 },
  { id: 15, text: 'Этот человек любит рисковать. Он постоянно ищет приключений и острых ощущений', trait: 'ST', dir: 1 },
  { id: 16, text: 'Этому человеку важно всегда вести себя правильно и избегать поступков, которые люди могли бы осудить', trait: 'CO', dir: 1 },
  { id: 17, text: 'Этому человеку важно быть главным и руководить другими. Он хочет, чтобы люди делали то, что он говорит', trait: 'PO', dir: 1 },
  { id: 18, text: 'Этому человеку важно быть верным своим друзьям. Он готов отдавать силы и внимание близким людям', trait: 'BE', dir: 1 },
  { id: 19, text: 'Этот человек твёрдо убеждён, что люди должны беречь природу. Забота об окружающей среде очень важна для него', trait: 'UN', dir: 1 },
  { id: 20, text: 'Для этого человека важны традиции. Он старается следовать обычаям своей семьи или культуры', trait: 'TR', dir: 1 },
  { id: 21, text: 'Этому человеку важно радоваться земным удовольствиям жизни и время от времени баловать себя', trait: 'HE', dir: 1 }
];

export function computeSchwartzMeta(traits) {
  const keys = VALUES_CONFIG.traitOrder;
  const valid = keys.filter((k) => traits[k].count > 0);
  if (valid.length === 0) return null;

  const totalSum = valid.reduce((acc, k) => acc + traits[k].sum, 0);
  const totalCount = valid.reduce((acc, k) => acc + traits[k].count, 0);
  const mrat = totalCount > 0 ? totalSum / totalCount : 3.5;

  const centered = {};
  keys.forEach((k) => {
    centered[k] = Number((traits[k].avg - mrat).toFixed(2));
  });

  // 4 метаценности по Шварцу
  const opennessChange = (centered.SD + centered.ST + centered.HE) / 3;
  const conservation = (centered.SE + centered.CO + centered.TR) / 3;
  const selfEnhancement = (centered.PO + centered.AC) / 2;
  const selfTranscendence = (centered.BE + centered.UN) / 2;

  return {
    mrat: Number(mrat.toFixed(2)),
    centered,
    meta: {
      opennessChange: Number(opennessChange.toFixed(2)),
      conservation: Number(conservation.toFixed(2)),
      selfEnhancement: Number(selfEnhancement.toFixed(2)),
      selfTranscendence: Number(selfTranscendence.toFixed(2))
    }
  };
}

export function buildValuesVerdict(traits) {
  const schwartz = computeSchwartzMeta(traits);
  const sorted = VALUES_CONFIG.traitOrder
    .map((k) => ({
      key: k,
      name: VALUES_TRAITS[k].name,
      pct: traits[k].pct,
      c: schwartz ? schwartz.centered[k] : 0
    }))
    .sort((a, b) => (schwartz ? b.c - a.c : b.pct - a.pct));

  const top1 = sorted[0];
  const top2 = sorted[1];
  const bottom = sorted[sorted.length - 1];

  const axis1 = schwartz
    ? (schwartz.meta.opennessChange >= schwartz.meta.conservation ? 'Открытость переменам (свобода и новизна)' : 'Сохранение (надёжность и уклад)')
    : '';
  const axis2 = schwartz
    ? (schwartz.meta.selfTranscendence >= schwartz.meta.selfEnhancement ? 'Забота о других и мире' : 'Самоутверждение (амбиции и статус)')
    : '';

  const metaLine = schwartz
    ? ` По осям Шварца вас сильнее тянет к полюсам: «${axis1}» и «${axis2}».`
    : '';

  return {
    eyebrow: 'Ядро жизненных приоритетов',
    title: `Топ-ценности: ${top1.name} и ${top2.name}`,
    text: `На первом месте у вас — ${top1.name} (${top1.pct}%) и ${top2.name} (${top2.pct}%), а меньше всего драйвит ценность «${bottom.name}» (${bottom.pct}%).${metaLine}`
  };
}

export function buildValuesGeminiPrompt(result) {
  const { traits, mode } = result;
  const schwartz = computeSchwartzMeta(traits);

  const sorted = VALUES_CONFIG.traitOrder
    .map((k) => ({ key: k, name: VALUES_TRAITS[k].name, pct: traits[k].pct, c: schwartz ? schwartz.centered[k] : null }))
    .sort((a, b) => (schwartz ? b.c - a.c : b.pct - a.pct));

  const summaryLines = sorted.map((item) => {
    const t = traits[item.key];
    const centerStr = item.c !== null ? ` | центрированный приоритет (MRAT=${schwartz.mrat}): ${item.c >= 0 ? '+' : ''}${item.c}` : '';
    return `- **${item.name} (${VALUES_TRAITS[item.key].code})**: ${t.pct}%${centerStr}`;
  }).join('\n');

  let detailSection = '';
  const hasItems = VALUES_CONFIG.traitOrder.some((k) => traits[k].items.length > 0);
  if (hasItems) {
    const allItems = VALUES_CONFIG.traitOrder.flatMap((k) =>
      traits[k].items.map((it) => ({ ...it, traitName: VALUES_TRAITS[k].name }))
    ).sort((a, b) => a.id - b.id);
    const lines = allItems.map((it) => `  • #${it.id} [${it.traitName}]: «${it.text}» — ${it.raw}/6`).join('\n');
    detailSection = `\n\n## Ответы по портретам\n${lines}`;
  }

  return `Ты — психолог и социолог, работающий строго в теории базовых человеческих ценностей Шалома Шварца (PVQ-21), без эзотерики и пустых комплиментов.

Проанализируй мой ценностный профиль.

## Методика
${mode === 'shared' ? 'Восстановлено по ссылке' : 'PVQ-21 (Portrait Values Questionnaire, ESS, шкала 1–6 с MRAT-центрированием)'}

## Иерархия ценностей (от самых важных к наименее важным)
${summaryLines}

## Что я хочу получить в разборе
1. **Мой жизненный вектор**: какие 2–3 ценности реально управляют моими крупными решениями (работа, деньги, переезд, свобода, семья).
2. **Внутренние конфликты ценностей**: есть ли в моём профиле противоречие соседних или противоположных секторов круга Шварца (например, «Свобода + Стимуляция» vs «Безопасность + Традиции»).
3. **Совместимость в паре**: с каким ценностным профилем партнёра мне будет легко строить общий быт и будущее, а где начнутся фундаментальные споры.
4. **3 вопроса для проверки совместимости с партнёром**, которые стоит обсудить до серьёзных шагов.
*(Если мы с партнёром вставим сюда оба профиля PVQ-21, сравни наши круги ценностей и покажи главные точки совпадения и потенциального столкновения!)*${detailSection}`;
}
