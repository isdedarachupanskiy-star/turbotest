/* Main application logic */
(() => {
  'use strict';

  const STORAGE_KEY = 'pdd_uz_progress_v2';
  const THEME_KEY = 'pdd_uz_theme';
  const LANG_KEY = 'pdd_uz_lang';
  const QUESTIONS_PER_TICKET = 20;
  const EXAM_QUESTIONS = 20;
  const EXAM_MINUTES = 25;
  const EXAM_MAX_ERRORS = 2;

  const I18N = {
    ru: {
      brandSub:'Подготовка к экзамену ПДД',
      eyebrow:'Официальные вопросы экзамена',
      heroTitle:'Тренируйтесь на реальных билетах',
      heroLead:'Все вопросы с вариантами ответов и правильными ответами. Ошибки сохраняются — можно повторить именно их.',
      statQuestions:'вопросов',
      statSolved:'решено билетов',
      statErrors:'в «Моих ошибках»',
      btnExam:'Режим экзамена',
      btnRandom:'Случайный билет',
      btnErrors:'Мои ошибки',
      searchPlaceholder:'Поиск по тексту или номеру вопроса...',
      searchLabel:'Поиск по тексту или номеру вопроса',
      examErrors:(wrong,max)=>`Ошибок: ${wrong} (допустимо ${max})`,
      ticketsTitle:'Билеты',
      ticketsSub:'В билетах 1–64 по 20 вопросов; в билете 65 источник содержит 7.',
      back:'Назад',
      prev:'Назад',
      next:'Дальше',
      finish:'Завершить',
      explanation:'Пояснение',
      retry:'Пройти заново',
      retryErrors:'Только ошибки',
      toTickets:'К билетам',
      mistakesTitle:'Ошибки',
      mistakesSub:'Разберите вопросы, в которых был выбран неверный ответ.',
      correctLabel:'верно',
      resCorrect:'Правильно',
      resWrong:'Ошибок',
      resTime:'Время',
      question:'Вопрос',
      of:'из',
      ticket:'Билет',
      tickets:'билетов',
      noErrors:'В разделе «Мои ошибки» пока пусто. Ошибки появятся здесь после прохождения билетов.',
      noErrorsSession:'Ошибок в этом билете нет.',
      exitExam:'Выйти из экзамена? Прогресс этого экзамена не будет сохранён как результат.',
      nothingFound:'Ничего не найдено по запросу',
      questionsN:'вопросов',
      perfect:'Без ошибок',
      started:'Начат',
      result:'Результат',
      examResult:'Результат экзамена',
      repeatResult:'Результат повторения',
      ticketDone:'Билет завершён',
      examDone:'Экзамен завершён',
      timeUp:'Время вышло',
      correct:'Правильно!',
      incorrect:'Неправильно. Правильный ответ:',
      explanationWord:'Пояснение',
      yourAnswer:'Ваш ответ',
      correctAnswer:'Правильный ответ',
      errorsWord:'Ошибки',
      noExplanation:'Пояснения для этого вопроса пока нет.',
      autoNote:'Пояснение сформировано автоматически; сверяйте его с действующими официальными правилами.',
      examPassed:'Экзамен сдан',
      examFailed:'Экзамен не сдан',
      examPassedNote:(w)=>`Ошибок: ${w}. Допустимо не больше ${EXAM_MAX_ERRORS}.`,
      examFailedNote:(w)=>`Ошибок: ${w}. Для сдачи нужно не больше ${EXAM_MAX_ERRORS} ошибок.`,
      timeUpNote:(c,t)=>`Время закончилось. Правильных: ${c} из ${t}.`,
      excellent:'Отлично! Без ошибок',
      excellentNote:'Все ответы верные. Можно переходить к следующему билету.',
      good:'Хороший результат',
      goodNote:'Есть ошибки — повторите их, чтобы закрепить.',
      bad:'Нужно повторить',
      badNote:'Разберите ошибки и попробуйте пройти билет ещё раз.',
      modeTicket:'Билет',
      modeRandom:'Случайный билет',
      modeExam:`Экзамен · 20 вопросов · ${EXAM_MINUTES} минут`,
      modeErrors:'Повторение ошибок',
      solvedOf:'решено',
      errorsCount:'Ошибок:',
      allowed:'(допустимо',
      qNum:'Вопрос №',
      ticketN:(n)=>`Билет ${n}`,
      questionsRange:(a,b)=>`Вопросы ${a}–${b}`,
      ticketsMeta:(t,n)=>`${t} билетов · ${n} вопросов`,
      answerPrefix:'Правильный ответ:'
    },
    uz: {
      brandSub:'PDD imtihoniga tayyorgarlik',
      eyebrow:'Rasmiy imtihon savollari',
      heroTitle:'Haqiqiy savollar bilan mashq qiling',
      heroLead:"Barcha savollar javob variantlari va to'g'ri javoblar bilan. Xatolar saqlanadi ? faqat ularni qayta ishlash mumkin.",
      statQuestions:'savol',
      statSolved:'yechilgan bilet',
      statErrors:"«Xatolarim»da",
      btnExam:'Imtihon rejimi',
      btnRandom:'Tasodifiy bilet',
      btnErrors:'Xatolarim',
      searchPlaceholder:"Savol matni yoki raqami bo'yicha qidirish...",
      searchLabel:"Savol matni yoki raqami bo'yicha qidirish",
      examErrors:(wrong,max)=>`Xatolar: ${wrong} (ruxsat etiladi: ${max})`,
      ticketsTitle:'Biletlar',
      ticketsSub:"1–64-biletlarning har birida 20 tadan savol bor; 65-bilet manbasida 7 ta savol bor.",
      back:'Orqaga',
      prev:'Orqaga',
      next:'Keyingi',
      finish:'Yakunlash',
      explanation:'Izoh',
      retry:'Qayta yechish',
      retryErrors:'Faqat xatolar',
      toTickets:'Biletlarga',
      mistakesTitle:'Xatolar',
      mistakesSub:"Noto'g'ri javob berilgan savollarni ko'rib chiqing.",
      correctLabel:"to'g'ri",
      resCorrect:"To'g'ri",
      resWrong:'Xato',
      resTime:'Vaqt',
      question:'Savol',
      of:'/',
      ticket:'Bilet',
      tickets:'ta bilet',
      noErrors:"«Xatolarim» bo'limi hozircha bo'sh. Biletlarni yechgandan so'ng xatolar shu yerda paydo bo'ladi.",
      noErrorsSession:"Bu biletda xatolar yo'q.",
      exitExam:"Imtihondan chiqasizmi? Bu imtihon natijasi saqlanmaydi.",
      nothingFound:"So'rov bo'yicha hech narsa topilmadi",
      questionsN:'savol',
      perfect:'Xatosiz',
      started:'Boshlangan',
      result:'Natija',
      examResult:'Imtihon natijasi',
      repeatResult:'Takrorlash natijasi',
      ticketDone:'Bilet yakunlandi',
      examDone:'Imtihon yakunlandi',
      timeUp:'Vaqt tugadi',
      correct:"To'g'ri!",
      incorrect:"Noto'g'ri. To'g'ri javob:",
      explanationWord:'Izoh',
      yourAnswer:'Sizning javobingiz',
      correctAnswer:"To'g'ri javob",
      errorsWord:'Xatolar',
      noExplanation:"Bu savol uchun izoh hozircha yo'q.",
      autoNote:"Izoh avtomatik tuzilgan; uni amaldagi rasmiy qoidalar bilan solishtiring.",
      examPassed:'Imtihon topshirildi',
      examFailed:'Imtihon topshirilmadi',
      examPassedNote:(w)=>`Xatolar: ${w}. ${EXAM_MAX_ERRORS} tagacha xatoga ruxsat beriladi.`,
      examFailedNote:(w)=>`Xatolar: ${w}. O'tish uchun xatolar ${EXAM_MAX_ERRORS} tadan oshmasligi kerak.`,
      timeUpNote:(c,t)=>`Vaqt tugadi. To'g'ri javoblar: ${c} / ${t}.`,
      excellent:"A'lo! Xatosiz",
      excellentNote:"Barcha javoblar to'g'ri. Keyingi biletga o'tishingiz mumkin.",
      good:'Yaxshi natija',
      goodNote:"Xatolar bor — ularni takrorlab mustahkamlang.",
      bad:"Qayta ishlash kerak",
      badNote:"Xatolarni ko'rib chiqing va biletni yana yeching.",
      modeTicket:'Bilet',
      modeRandom:'Tasodifiy bilet',
      modeExam:`Imtihon · 20 savol · ${EXAM_MINUTES} daqiqa`,
      modeErrors:'Xatolarni takrorlash',
      solvedOf:'yechildi',
      errorsCount:'Xatolar:',
      allowed:'(ruxsat etiladi',
      qNum:'Savol №',
      ticketN:(n)=>`Bilet ${n}`,
      questionsRange:(a,b)=>`Savollar ${a}–${b}`,
      ticketsMeta:(t,n)=>`${t} ta bilet · ${n} ta savol`,
      answerPrefix:"To'g'ri javob:"
    },
    uz_cyrl: {
      brandSub:'ПДД имтиҳонига тайёргарлик',
      eyebrow:'Расмий имтиҳон саволлари',
      heroTitle:'Ҳақиқий саволлар билан машқ қилинг',
      heroLead:"Барча саволлар жавоб вариантлари ва тўғри жавоблар билан. Хатолар сақланади — фақат уларни қайта ишлаш мумкин.",
      statQuestions:'савол',
      statSolved:'ечилган билет',
      statErrors:'«Хатоларим»да',
      btnExam:'Имтиҳон режими',
      btnRandom:'Тасодифий билет',
      btnErrors:'Хатоларим',
      searchPlaceholder:"Савол матни ёки рақами бўйича қидириш...",
      searchLabel:'Савол матни ёки рақами бўйича қидириш',
      examErrors:(wrong,max)=>`Хатолар: ${wrong} (рухсат этилади: ${max})`,
      ticketsTitle:'Билетлар',
      ticketsSub:"1–64-билетларнинг ҳар бирида 20 тадан савол бор; 65-билет манбасида 7 та савол бор.",
      back:'Орқага',
      prev:'Орқага',
      next:'Кейинги',
      finish:'Якунлаш',
      explanation:'Изоҳ',
      retry:'Қайта ечиш',
      retryErrors:'Фақат хатолар',
      toTickets:'Билетларга',
      mistakesTitle:'Хатолар',
      mistakesSub:"Нотўғри жавоб берилган саволларни кўриб чиқинг.",
      correctLabel:'тўғри',
      resCorrect:'Тўғри',
      resWrong:'Хато',
      resTime:'Вақт',
      question:'Савол',
      of:'/',
      ticket:'Билет',
      tickets:'та билет',
      noErrors:"«Хатоларим» бўлими ҳозирча бўш. Билетларни ечгандан сўнг хатолар шу ерда пайдо бўлади.",
      noErrorsSession:"Бу билетда хатолар йўқ.",
      exitExam:"Имтиҳондан чиқасизми? Бу имтиҳон натижаси сақланмайди.",
      nothingFound:"Сўров бўйича ҳеч нарса топилмади",
      questionsN:'савол',
      perfect:'Хатосиз',
      started:'Бошланган',
      result:'Натижа',
      examResult:'Имтиҳон натижаси',
      repeatResult:'Такрорлаш натижаси',
      ticketDone:'Билет якунланди',
      examDone:'Имтиҳон якунланди',
      timeUp:'Вақт тугади',
      correct:"Тўғри!",
      incorrect:"Нотўғри. Тўғри жавоб:",
      explanationWord:'Изоҳ',
      yourAnswer:'Сизнинг жавобингиз',
      correctAnswer:"Тўғри жавоб",
      errorsWord:'Хатолар',
      noExplanation:"Бу савол учун изоҳ ҳозирча йўқ.",
      autoNote:'Изоҳ автоматик тузилган; уни амалдаги расмий қоидалар билан солиштиринг.',
      examPassed:'Имтиҳон топширилди',
      examFailed:'Имтиҳон топширилмади',
      examPassedNote:(w)=>`Хатолар: ${w}. ${EXAM_MAX_ERRORS} тагача хатога рухсат берилади.`,
      examFailedNote:(w)=>`Хатолар: ${w}. Ўтиш учун хатолар ${EXAM_MAX_ERRORS} тадан ошмаслиги керак.`,
      timeUpNote:(c,t)=>`Вақт тугади. Тўғри жавоблар: ${c} / ${t}.`,
      excellent:"Аъло! Хатосиз",
      excellentNote:"Барча жавоблар тўғри. Кейинги билетга ўтишингиз мумкин.",
      good:'Яхши натижа',
      goodNote:"Хатолар бор — уларни такрорлаб мустаҳкамланг.",
      bad:'Қайта ишлаш керак',
      badNote:"Хатоларни кўриб чиқинг ва билетни яна ечинг.",
      modeTicket:'Билет',
      modeRandom:'Тасодифий билет',
      modeExam:`Имтиҳон · 20 савол · ${EXAM_MINUTES} дақиқа`,
      modeErrors:'Хатоларни такрорлаш',
      solvedOf:'ечилди',
      errorsCount:'Хатолар:',
      allowed:'(рухсат этилади',
      qNum:'Савол №',
      ticketN:(n)=>`Билет ${n}`,
      questionsRange:(a,b)=>`Саволлар ${a}–${b}`,
      ticketsMeta:(t,n)=>`${t} та билет · ${n} та савол`,
      answerPrefix:"Тўғри жавоб:"
    }
  };
  function t(key, ...args){ const d=I18N[activeLang]||I18N.ru; const v=d[key]; return typeof v==='function'?v(...args):(v ?? (I18N.ru[key] ?? key)); }

  function readStorage(key, fallback = null) {
    try { return window.localStorage.getItem(key) ?? fallback; }
    catch { return fallback; }
  }
  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); return true; }
    catch { return false; }
  }

  // ---------- Data ----------
  let DATA = null;
  let QUESTIONS = [];
  let TICKETS = []; // array of arrays of question objects
  let byNumber = new Map();
  let activeLang = readStorage(LANG_KEY, 'ru');
  if (!['ru','uz','uz_cyrl'].includes(activeLang)) activeLang = 'ru';

  // ---------- State ----------
  let progress = loadProgress();
  let currentSession = null; // {mode, ticketIndex, questions, answers: {idx: optionIndex}, revealed: {idx: bool}, startedAt, finishedAt}
  let timerInterval = null;
  let examEndsAt = null;

  // ---------- Elements ----------
  const $ = (id) => document.getElementById(id);
  const viewHome = $('view-home');
  const viewQuiz = $('view-quiz');
  const viewResult = $('view-result');
  const ticketsGrid = $('ticketsGrid');
  const searchInput = $('searchInput');
  const searchClear = $('searchClear');
  const searchResults = $('searchResults');
  const ticketsHead = $('ticketsHead');
  const ticketsMeta = $('ticketsMeta');
  const langUzBtn = $('langUzBtn');
  const langUzCyrlBtn = $('langUzCyrlBtn');
  const progressText = $('progressText');
  const progressErrors = $('progressErrors');
  const nextQ = $('nextQ');
  const resultModeLabel = $('resultModeLabel');
  const resultTitle = $('resultTitle');

  // ---------- Init ----------
  function init() {
    applyTheme(readStorage(THEME_KEY, 'dark'));
    bindGlobal();

    DATA = window.AVTOSMART_DATA || window.PDD_DATA;
    if (!DATA || !Array.isArray(DATA.questions) || DATA.questions.length === 0) {
      showDataError('Файл questions.js не найден или пуст. Сначала запустите сбор данных (scrape.py), чтобы создать базу вопросов.');
      QUESTIONS = [];
    } else {
      QUESTIONS = DATA.questions.slice().sort((a, b) => (a.number || 0) - (b.number || 0));
      QUESTIONS.forEach(q => byNumber.set(q.number, q));
      buildTickets();
      updateLangUI();
      renderHome();
    }

    // default lang
    if (!['ru','uz','uz_cyrl'].includes(activeLang)) activeLang = 'ru';
    syncLangButtons();
    applyI18n();
  }

  function showDataError(msg) {
    ticketsGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h3>Нет данных</h3><p>${escapeHtml(msg)}</p></div>`;
    $('statTotal').textContent = '0';
    ticketsMeta.textContent = '';
  }

  function hasUzbek() {
    return QUESTIONS.length > 0 && QUESTIONS.every(q => typeof q.text_uz === 'string' && q.text_uz.trim()
      && Array.isArray(q.options_uz) && q.options_uz.length === (q.options || []).length
      && q.options_uz.every(option => typeof option === 'string' && option.trim()));
  }
  function hasUzbekCyrl() {
    return QUESTIONS.length > 0 && QUESTIONS.every(q => typeof q.text_uz_cyrl === 'string' && q.text_uz_cyrl.trim()
      && Array.isArray(q.options_uz_cyrl) && q.options_uz_cyrl.length === (q.options || []).length
      && q.options_uz_cyrl.every(option => typeof option === 'string' && option.trim()));
  }

  function updateLangUI() {
    const uzBtn = langUzBtn;
    const uzCyrlBtn = langUzCyrlBtn;
    const uzAvailable = hasUzbek();
    const uzCyrlAvailable = hasUzbekCyrl();
    if (uzBtn) { uzBtn.disabled = !uzAvailable; uzBtn.title = uzAvailable ? "O'zbekcha (lotin)" : 'Полный перевод на узбекский пока недоступен'; }
    if (uzCyrlBtn) { uzCyrlBtn.disabled = !uzCyrlAvailable; uzCyrlBtn.title = uzCyrlAvailable ? "O'zbekcha (кириллица)" : 'Полный перевод на узбекский кириллицей пока недоступен'; }
    if (!uzAvailable && activeLang === 'uz') { activeLang = 'ru'; writeStorage(LANG_KEY, activeLang); }
    if (!uzCyrlAvailable && activeLang === 'uz_cyrl') { activeLang = 'ru'; writeStorage(LANG_KEY, activeLang); }
    syncLangButtons();
  }

  function syncLangButtons() {
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.classList.toggle('chip-active', btn.dataset.lang === activeLang);
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === activeLang));
    });
  }

  function applyI18n() {
    document.documentElement.lang = activeLang === 'uz_cyrl' ? 'uz-Cyrl' : (activeLang === 'uz' ? 'uz' : 'ru');
    const titles = {ru:'TurboTest — Подготовка к экзамену ПДД', uz:'TurboTest — PDD imtihoniga tayyorgarlik', uz_cyrl:'TurboTest — ПДД имтиҳонига тайёргарлик'};
    const descriptions = {
      ru:'TurboTest — подготовка к экзамену ПДД по билетам на русском и узбекском языках.',
      uz:'TurboTest — PDD imtihoniga tayyorgarlik va test biletlarini yechish.',
      uz_cyrl:'TurboTest — ПДД имтиҳонига тайёргарлик ва тест билетларини ечиш.'
    };
    document.title = titles[activeLang] || titles.ru;
    const description = descriptions[activeLang] || descriptions.ru;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const openGraphTitle = document.querySelector('meta[property="og:title"]');
    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    if (descriptionMeta) descriptionMeta.content = description;
    if (openGraphTitle) openGraphTitle.content = document.title;
    if (openGraphDescription) openGraphDescription.content = description;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('i18nBrandSub', t('brandSub'));
    set('i18nEyebrow', t('eyebrow'));
    set('i18nHeroTitle', t('heroTitle'));
    set('i18nHeroLead', t('heroLead'));
    set('i18nStatQuestions', t('statQuestions'));
    set('i18nStatSolved', t('statSolved'));
    set('i18nStatErrors', t('statErrors'));
    set('i18nBtnExam', t('btnExam'));
    set('i18nBtnRandom', t('btnRandom'));
    set('i18nBtnErrors', t('btnErrors'));
    const si = $('searchInput');
    if (si) { si.placeholder = t('searchPlaceholder'); si.setAttribute('aria-label', t('searchLabel')); }
    set('i18nTicketsTitle', t('ticketsTitle'));
    set('i18nTicketsSub', t('ticketsSub'));
    set('i18nBack', t('back'));
    set('i18nPrev', t('prev'));
    set('i18nNext', currentSession && currentSession.index === currentSession.questions.length-1 ? t('finish') : t('next'));
    set('i18nExplanation', t('explanation'));
    set('i18nRetry', t('retry'));
    set('i18nRetryErrors', t('retryErrors'));
    set('i18nToTickets', t('toTickets'));
    set('i18nMistakesTitle', t('mistakesTitle'));
    set('i18nMistakesSub', t('mistakesSub'));
    set('i18nCorrectLabel', t('correctLabel'));
    set('i18nResCorrect', t('resCorrect'));
    set('i18nResWrong', t('resWrong'));
    set('i18nResTime', t('resTime'));
  }

  // ---------- Tickets ----------
  function buildTickets() {
    TICKETS = [];
    if (Array.isArray(DATA.tickets) && DATA.tickets.length > 0) {
      TICKETS = DATA.tickets.map(ticket => (ticket.question_numbers || [])
        .map(number => byNumber.get(number))
        .filter(Boolean));
      return;
    }
    for (let i = 0; i < QUESTIONS.length; i += QUESTIONS_PER_TICKET) {
      TICKETS.push(QUESTIONS.slice(i, i + QUESTIONS_PER_TICKET));
    }
  }

  function ticketStatus(ticketIndex) {
    const t = TICKETS[ticketIndex];
    if (!t) return { status: 'none', correct: 0, wrong: 0, answered: 0, total: 0 };
    const rec = progress.tickets[String(ticketIndex)];
    if (!rec) return { status: 'none', correct: 0, wrong: 0, answered: 0, total: t.length };
    const total = t.length;
    const correct = Math.max(0, Math.min(total, Number(rec.correctCount) || 0));
    const answered = Math.max(0, Math.min(total, Number(rec.answeredCount) || 0));
    const wrong = Math.max(0, answered - correct);
    if (answered === 0) return { status: 'none', correct, wrong, answered, total };
    if (answered < total) return { status: 'started', correct, wrong, answered, total };
    if (correct === total) return { status: 'perfect', correct, wrong, answered, total };
    return { status: 'errors', correct, wrong, answered, total };
  }

  // ---------- Progress ----------
  function loadProgress() {
    try {
      const raw = readStorage(STORAGE_KEY);
      if (!raw) return freshProgress();
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return freshProgress();
      p.tickets = p.tickets && typeof p.tickets === 'object' ? p.tickets : {};
      p.wrongNumbers = Array.isArray(p.wrongNumbers) ? p.wrongNumbers : [];
      p.answers = p.answers && typeof p.answers === 'object' ? p.answers : {}; // questionNumber -> {selected, correct}
      return p;
    } catch {
      return freshProgress();
    }
  }
  function freshProgress() {
    return { tickets: {}, wrongNumbers: [], answers: {} };
  }
  function saveProgress() {
    return writeStorage(STORAGE_KEY, JSON.stringify(progress));
  }
  function markAnswer(questionNumber, selectedIndex, isCorrect) {
    progress.answers[String(questionNumber)] = { selected: selectedIndex, correct: isCorrect };
    const set = new Set(progress.wrongNumbers);
    if (isCorrect) set.delete(questionNumber);
    else set.add(questionNumber);
    progress.wrongNumbers = Array.from(set).sort((a,b)=>a-b);
    saveProgress();
  }
  function recomputeTicketProgress(ticketIndex) {
    const t = TICKETS[ticketIndex];
    if (!t) return;
    let correctCount = 0;
    let answeredCount = 0;
    t.forEach(q => {
      const rec = progress.answers[String(q.number)];
      if (rec && typeof rec.selected === 'number') {
        answeredCount++;
        if (rec.correct) correctCount++;
      }
    });
    progress.tickets[String(ticketIndex)] = { correctCount, answeredCount, total: t.length, updatedAt: Date.now() };
    saveProgress();
  }
  function getWrongQuestions() {
    return progress.wrongNumbers.map(n => byNumber.get(n)).filter(Boolean);
  }

  // ---------- Render Home ----------
  function renderHome() {
    $('statTotal').textContent = String(QUESTIONS.length);
    const solved = Object.values(progress.tickets).filter(t => t && t.answeredCount >= t.total && t.total > 0).length;
    $('statSolved').textContent = String(solved);
    $('statErrors').textContent = String(progress.wrongNumbers.length);

    ticketsMeta.textContent = t('ticketsMeta', TICKETS.length, QUESTIONS.length);

    ticketsGrid.innerHTML = '';
    TICKETS.forEach((ticket, i) => {
      const st = ticketStatus(i);
      const btn = document.createElement('button');
      btn.className = `ticket-card status-${st.status === 'none' ? 'new' : st.status}`;
      if (st.status === 'perfect') btn.classList.add('status-perfect');
      else if (st.status === 'errors') btn.classList.add('status-errors');
      else if (st.status === 'started') btn.classList.add('status-started');

      const first = ticket[0]?.ticket_order || ticket[0]?.number || (i * QUESTIONS_PER_TICKET + 1);
      const last = ticket[ticket.length - 1]?.ticket_order || ticket[ticket.length - 1]?.number || (first + ticket.length - 1);
      let statusHtml = '';
      if (st.status === 'perfect') statusHtml = `<span class="dot"></span>${t('perfect')}`;
      else if (st.status === 'errors') statusHtml = `<span class="dot"></span>${st.wrong} ${t('errorsWord').toLowerCase()}`;
      else if (st.status === 'started') statusHtml = `<span class="dot"></span>${t('started')} (${st.answered}/${st.total})`;
      else statusHtml = `<span class="dot"></span>${ticket.length} ${t('questionsN')}`;

      btn.innerHTML = `
        <span class="ticket-num">${t('ticket')} ${i + 1}</span>
        <span class="ticket-range">${t('questionsRange', first, last)}</span>
        <span class="ticket-status">${statusHtml}</span>
      `;
      btn.addEventListener('click', () => startTicket(i));
      ticketsGrid.appendChild(btn);
    });
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }
  // ---------- Search ----------
  function bindGlobal() {
    $('goHome').addEventListener('click', goHome);
    $('btnExam').addEventListener('click', startExam);
    $('btnRandomTicket').addEventListener('click', startRandomTicket);
    $('btnMyErrors').addEventListener('click', startErrorsMode);
    $('themeToggle').addEventListener('click', toggleTheme);

    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        activeLang = btn.dataset.lang;
        writeStorage(LANG_KEY, activeLang);
        syncLangButtons();
        applyI18n();
        if (!viewHome.style.display || viewHome.style.display !== 'none') { renderHome(); }
        if (currentSession) { 
          if (currentSession.finished) { showResult(currentSession._lastTimeUp || false); }
          else { renderSessionChrome(); renderQuestion(); }
        }
        if (searchInput.value.trim()) handleSearch();
      });
    });

    searchInput.addEventListener('input', handleSearch);
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      handleSearch();
      searchInput.focus();
    });

    $('quizBack').addEventListener('click', () => {
      if (currentSession && currentSession.mode === 'exam' && !currentSession.finished) {
        if (!confirm(t('exitExam'))) return;
      }
      stopTimer();
      goHome();
    });
    $('prevQ').addEventListener('click', () => goToQuestion(currentSession.index - 1));
    $('nextQ').addEventListener('click', () => {
      if (!currentSession) return;
      if (currentSession.index < currentSession.questions.length - 1) {
        goToQuestion(currentSession.index + 1);
      } else {
        finishSession();
      }
    });

    $('btnRetry').addEventListener('click', retrySession);
    $('btnRetryErrors').addEventListener('click', retryOnlyErrors);
    $('btnResultHome').addEventListener('click', goHome);
  }

  function handleSearch() {
    const q = searchInput.value.trim().toLocaleLowerCase();
    searchClear.classList.toggle('visible', q.length > 0);
    if (!q) {
      searchResults.style.display = 'none';
      searchResults.innerHTML = '';
      ticketsHead.style.display = '';
      ticketsGrid.style.display = '';
      return;
    }

    ticketsHead.style.display = 'none';
    ticketsGrid.style.display = 'none';
    searchResults.style.display = 'flex';

    // number search
    const numMatch = q.match(/^\d+$/);
    let results = [];
    if (numMatch) {
      const n = parseInt(numMatch, 10);
      const exact = byNumber.get(n);
      if (exact) results.push(exact);
      // also partial number matches
      QUESTIONS.forEach(qq => {
        if (qq.number !== n && String(qq.number).includes(q)) results.push(qq);
      });
    } else {
      results = QUESTIONS.filter(qq => {
        const hay = getQuestionText(qq).toLocaleLowerCase();
        return hay.includes(q);
      });
    }
    results = results.slice(0, 60);

        if (results.length === 0) {
            searchResults.innerHTML = `<div class="sr-empty">${t('nothingFound')} "${escapeHtml(q)}".</div>`;
      return;
    }

    searchResults.innerHTML = results.map(qq => {
      const ticketIdx = Number.isInteger(qq.ticket_index)
        ? qq.ticket_index
        : Math.floor(((qq.number || 1) - 1) / QUESTIONS_PER_TICKET);
      const text = getQuestionText(qq);
      return `
        <button class="search-result-item" data-qnum="${qq.number}">
          <span class="sr-num">№ ${qq.number}</span>
          <div class="sr-body">
            <div class="sr-text">${escapeHtml(truncate(text, 160))}</div>
            <div class="sr-meta">${escapeHtml(t('ticketN', ticketIdx + 1))}</div>
          </div>
        </button>
      `;
    }).join('');

    searchResults.querySelectorAll('[data-qnum]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = parseInt(btn.getAttribute('data-qnum'), 10);
        openSingleQuestion(n);
      });
    });
  }

  function truncate(s, n) {
    if (!s) return '';
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  function openSingleQuestion(number) {
    const q = byNumber.get(number);
    if (!q) return;
    const ticketIdx = Number.isInteger(q.ticket_index)
      ? q.ticket_index
      : Math.floor(((q.number || 1) - 1) / QUESTIONS_PER_TICKET);
    const ticket = TICKETS[ticketIdx] || [q];
    // start ticket but jump to question
    startTicket(ticketIdx, q.number);
  }

  // ---------- Navigation / Views ----------
  function showView(name) {
    viewHome.style.display = name === 'home' ? '' : 'none';
    viewQuiz.style.display = name === 'quiz' ? '' : 'none';
    viewResult.style.display = name === 'result' ? '' : 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome() {
    stopTimer();
    currentSession = null;
    renderHome();
    showView('home');
  }

  // ---------- Session ----------
  function startTicket(ticketIndex, jumpToNumber) {
    const ticket = TICKETS[ticketIndex];
    if (!ticket || ticket.length === 0) return;
    const questions = ticket.map(q => q);
    currentSession = {
      mode: 'ticket',
      ticketIndex,
      title: t('ticketN', ticketIndex + 1),
      modeLabel: t('modeTicket'),
      questions,
      answers: {},   // index -> selected option index (0-based)
      revealed: {},  // index -> true
      index: 0,
      startedAt: Date.now(),
      finished: false,
      examEndsAt: null,
    };
    // restore previous answers for this ticket? No - fresh attempt, but keep wrongNumbers history.
    // Actually better to start fresh; progress.tickets is updated on finish.
    // Jump to specific question if requested
    if (jumpToNumber) {
      const idx = questions.findIndex(q => q.number === jumpToNumber);
      if (idx >= 0) currentSession.index = idx;
    }
    showView('quiz');
    renderSessionChrome();
    renderQuestion();
  }

  function startRandomTicket() {
    if (QUESTIONS.length === 0) return;
    const shuffled = shuffledCopy(QUESTIONS);
    const pick = shuffled.slice(0, Math.min(QUESTIONS_PER_TICKET, shuffled.length));
    currentSession = {
      mode: 'random',
      ticketIndex: null,
      title: t('modeRandom'),
      modeLabel: t('modeRandom'),
      questions: pick,
      answers: {},
      revealed: {},
      index: 0,
      startedAt: Date.now(),
      finished: false,
      examEndsAt: null,
    };
    showView('quiz');
    renderSessionChrome();
    renderQuestion();
  }

  function startExam() {
    if (QUESTIONS.length === 0) return;
    const shuffled = shuffledCopy(QUESTIONS);
    const pick = shuffled.slice(0, Math.min(EXAM_QUESTIONS, shuffled.length));
    const endsAt = Date.now() + EXAM_MINUTES * 60 * 1000;
    currentSession = {
      mode: 'exam',
      ticketIndex: null,
      title: t('btnExam'),
      modeLabel: t('modeExam'),
      questions: pick,
      answers: {},
      revealed: {},
      index: 0,
      startedAt: Date.now(),
      finished: false,
      examEndsAt: endsAt,
    };
    examEndsAt = endsAt;
    showView('quiz');
    renderSessionChrome();
    startTimer();
    renderQuestion();
  }

  function shuffledCopy(items) {
    const shuffled = items.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function startErrorsMode(onlyList) {
    const list = onlyList || getWrongQuestions();
    if (list.length === 0) {
      alert(t('noErrors'));
      return;
    }
    currentSession = {
      mode: 'errors',
      ticketIndex: null,
      title: t('btnErrors'),
      modeLabel: t('modeErrors'),
      questions: list.map(q => q),
      answers: {},
      revealed: {},
      index: 0,
      startedAt: Date.now(),
      finished: false,
      examEndsAt: null,
    };
    showView('quiz');
    renderSessionChrome();
    renderQuestion();
  }

  // ---------- Timer ----------
  function startTimer() {
    stopTimer();
    $('timerBox').style.display = '';
    tickTimer();
    timerInterval = setInterval(tickTimer, 1000);
  }
  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    examEndsAt = null;
    $('timerBox').style.display = 'none';
    $('timerBox').classList.remove('warn', 'danger');
  }
  function tickTimer() {
    if (!currentSession || currentSession.mode !== 'exam' || !currentSession.examEndsAt) return;
    const remaining = currentSession.examEndsAt - Date.now();
    if (remaining <= 0) {
      $('timerText').textContent = '00:00';
      $('timerBox').classList.add('danger');
      stopTimer();
      if (!currentSession.finished) {
        currentSession.finished = true;
        finishSession(true);
      }
      return;
    }
    const totalSec = Math.ceil(remaining / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    $('timerText').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    $('timerBox').classList.toggle('warn', totalSec <= 300 && totalSec > 60);
    $('timerBox').classList.toggle('danger', totalSec <= 60);
  }

  // ---------- Render Quiz ----------
  function renderSessionChrome() {
    const s = currentSession;
    $('quizModeLabel').textContent = s.modeLabel;
    $('quizTitle').textContent = s.title;
    $('timerBox').style.display = s.mode === 'exam' ? '' : 'none';
    updateProgress();
  }

  function updateProgress() {
    const s = currentSession;
    if (!s) return;
    const total = s.questions.length;
    const answered = Object.keys(s.answers).length;
    const correct = countCorrect(s);
    $('quizScore').textContent = `${correct} / ${total}`;
    const pct = total ? (answered / total) * 100 : 0;
    $('progressFill').style.width = pct + '%';
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
      progressBar.setAttribute('aria-valuemax', String(total));
      progressBar.setAttribute('aria-valuenow', String(answered));
    }
    progressText.textContent = `${t('question')} ${s.index + 1} ${t('of')} ${total}`;
    const wrong = answered - correct;
    if (s.mode === 'exam') {
      progressErrors.textContent = t('examErrors', wrong, EXAM_MAX_ERRORS);
      $('progressErrors').style.color = wrong > EXAM_MAX_ERRORS ? 'var(--danger)' : '';
    } else {
      progressErrors.textContent = wrong > 0 ? `${t('errorsCount')} ${wrong}` : '';
      $('progressErrors').style.color = '';
    }
    $('prevQ').disabled = s.index === 0;
    nextQ.textContent = s.index === total - 1 ? t('finish') : t('next');
    renderDots();
  }

  function countCorrect(s) {
    let c = 0;
    for (const [idxStr, selected] of Object.entries(s.answers)) {
      const q = s.questions[Number(idxStr)];
      if (!q) continue;
      if (isCorrect(q, selected)) c++;
    }
    return c;
  }

  function isCorrect(q, selectedIndex) {
    // correct_option is 1-based in our data
    return (selectedIndex + 1) === q.correct_option;
  }

  function renderDots() {
    const s = currentSession;
    const wrap = $('qDots');
    wrap.innerHTML = '';
    // For large sets (errors mode could be big) show dots only if <= 40
    if (s.questions.length > 40) return;
    s.questions.forEach((q, i) => {
      const b = document.createElement('button');
      b.className = 'q-dot';
      if (i === s.index) b.classList.add('current');
      if (s.answers[i] !== undefined) {
        b.classList.add(isCorrect(q, s.answers[i]) ? 'answered-ok' : 'answered-bad');
      }
      b.title = `Вопрос ${i + 1}`;
      b.addEventListener('click', () => goToQuestion(i));
      wrap.appendChild(b);
    });
  }
  function renderQuestion() {
    const s = currentSession;
    if (!s) return;
    const q = s.questions[s.index];
    if (!q) return;

    $('qBadge').textContent = `Вопрос ${s.index + 1}`;
    $('qNumber').textContent = Number.isInteger(q.ticket_number) && Number.isInteger(q.ticket_order)
      ? `${t('ticketN', q.ticket_number)} · ${t('question')} ${q.ticket_order}`
      : (q.number ? `№ ${q.number}` : '');
    $('qText').textContent = getQuestionText(q);

    // image
    const media = $('qMedia');
    const img = $('qImage');
    const imgSrc = resolveImage(q);
    if (imgSrc) {
      img.src = imgSrc;
      img.alt = `Иллюстрация к вопросу № ${q.number || s.index + 1}`;
      media.style.display = '';
      img.onerror = () => { media.style.display = 'none'; };
    } else {
      img.removeAttribute('src');
      media.style.display = 'none';
    }

    // options
    const options = getQuestionOptions(q);
    const selected = s.answers[s.index];
    const revealed = !!s.revealed[s.index];
    const list = $('optionsList');
    list.innerHTML = '';
    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.type = 'button';
      const letter = String.fromCharCode(65 + i); // A,B,C...
      btn.innerHTML = `<span class="opt-letter">${letter}</span><span class="opt-text">${escapeHtml(opt)}</span>`;

      if (revealed) {
        btn.disabled = true;
        const correct = isCorrect(q, i);
        const isSelected = selected === i;
        if (correct) btn.classList.add('correct');
        if (isSelected && !correct) btn.classList.add('wrong');
        if (!correct && !isSelected) btn.classList.add('dim');
      } else {
        btn.addEventListener('click', () => selectAnswer(i));
      }
      list.appendChild(btn);
    });

    // feedback
    const fb = $('answerFeedback');
    const banner = $('feedbackBanner');
    const explBox = $('explanationBox');
    const explText = $('explanationText');
    if (revealed && selected !== undefined) {
      fb.style.display = '';
      const ok = isCorrect(q, selected);
      banner.className = 'feedback-banner ' + (ok ? 'ok' : 'bad');
      if (ok) {
        banner.textContent = t('correct');
      } else {
        const correctIdx = (q.correct_option || 1) - 1;
        const correctText = options[correctIdx] || '';
        banner.textContent = `Неправильно. Правильный ответ: ${String.fromCharCode(65 + correctIdx)}.`;
        // also show correct text in banner for clarity
        if (correctText) banner.textContent = `Неправильно. Правильный ответ: ${String.fromCharCode(65 + correctIdx)} — ${correctText}`;
      }
      const expl = getQuestionExplanation(q);
      if (expl) {
        explBox.style.display = '';
        explText.textContent = expl;
        const note = $('explanationNote');
        note.textContent = t('autoNote');
        note.style.display = q.explanation_type === 'auto' ? '' : 'none';
      } else {
        explBox.style.display = 'none';
        explText.textContent = '';
        $('explanationNote').style.display = 'none';
      }
    } else {
      fb.style.display = 'none';
      banner.className = 'feedback-banner';
      banner.textContent = '';
      explBox.style.display = 'none';
    }

    updateProgress();
  }

  function getQuestionText(q) {
    if (activeLang === 'uz') return q.text_uz || q.text || '';
    if (activeLang === 'uz_cyrl') return q.text_uz_cyrl || q.text_uz || q.text || '';
    return q.text || '';
  }
  function getQuestionOptions(q) {
    if (activeLang === 'uz') return (Array.isArray(q.options_uz) && q.options_uz.length ? q.options_uz : q.options) || [];
    if (activeLang === 'uz_cyrl') return (Array.isArray(q.options_uz_cyrl) && q.options_uz_cyrl.length ? q.options_uz_cyrl : (Array.isArray(q.options_uz) && q.options_uz.length ? q.options_uz : q.options)) || [];
    return q.options || [];
  }
  function getQuestionExplanation(q) {
    if (activeLang === 'uz') return q.explanation_uz || q.explanation || '';
    if (activeLang === 'uz_cyrl') return q.explanation_uz_cyrl || q.explanation_uz || q.explanation || '';
    return q.explanation || '';
  }
  function resolveImage(q) {
    // Prefer local image path (works offline)
    if (q.image) {
      // if it's already a relative path like images/28.webp
      if (!/^https?:/i.test(q.image)) return q.image;
      // if it's a URL, try to use local copy name
      const name = localImageName(q);
      return name ? `images/${name}` : q.image;
    }
    if (q.image_url) {
      const name = localImageName(q);
      if (name) return `images/${name}`;
      return q.image_url;
    }
    return '';
  }
  function localImageName(q) {
    const url = q.image_url || q.image || '';
    if (!url) return '';
    // prefer number-based name
    const extMatch = url.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'webp';
    if (q.number) return `${q.number}.${ext}`;
    const base = url.split('/').pop().split('?')[0];
    return base || '';
  }

  function selectAnswer(optionIndex) {
    const s = currentSession;
    if (!s || s.finished) return;
    if (s.revealed[s.index]) return; // already answered
    const q = s.questions[s.index];
    s.answers[s.index] = optionIndex;
    s.revealed[s.index] = true;

    const correct = isCorrect(q, optionIndex);
    markAnswer(q.number, optionIndex, correct);

    // if in exam mode and too many errors, we still let them continue but show status
    // (real exam rules vary; we enforce "no more than 2 mistakes" as fail condition at end)
    renderQuestion();

    // Auto-advance after a short delay? No - better let user read explanation. 
    // But provide clear next button.
  }

  function goToQuestion(index) {
    const s = currentSession;
    if (!s) return;
    if (index < 0 || index >= s.questions.length) return;
    s.index = index;
    renderQuestion();
    // scroll question card into view a bit
    const card = $('questionCard');
    if (card) {
      const top = card.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  // ---------- Finish ----------
  function finishSession(timeUp) {
    const s = currentSession;
    if (!s) return;
    s.finished = true;
    s._lastTimeUp = !!timeUp;
    stopTimer();

    // for unanswered questions in exam/timeup, count as wrong (no answer)
    // but don't mark them as answered in UI; just compute score.
    const total = s.questions.length;
    let correct = 0;
    let wrong = 0;
    const mistakes = [];

    s.questions.forEach((q, i) => {
      const sel = s.answers[i];
      if (sel === undefined) {
        wrong++;
        mistakes.push({ q, selected: null, index: i });
        // mark as wrong in global errors? only if user actually saw/answered - better mark as wrong so they repeat
        markAnswer(q.number, -1, false);
      } else if (isCorrect(q, sel)) {
        correct++;
      } else {
        wrong++;
        mistakes.push({ q, selected: sel, index: i });
      }
    });

    // update ticket progress if it was a ticket
    if (s.mode === 'ticket' && s.ticketIndex !== null) {
      // For ticket progress, use the answers from this session for the ticket's questions
      // markAnswer already saved per question; recompute
      recomputeTicketProgress(s.ticketIndex);
    }

    renderResult({ total, correct, wrong, mistakes, timeUp: !!timeUp });
    showView('result');
  }

  function renderResult({ total, correct, wrong, mistakes, timeUp }) {
    const s = currentSession;
    const mode = s ? s.mode : 'ticket';
    resultModeLabel.textContent = mode === 'exam' ? t('examResult') : (mode === 'errors' ? t('repeatResult') : t('result'));
    resultTitle.textContent = timeUp ? t('timeUp') : (mode === 'exam' ? t('examDone') : t('ticketDone'));

    $('resultScore').textContent = `${correct}/${total}`;
    $('resCorrect').textContent = String(correct);
    $('resWrong').textContent = String(wrong);

    const pct = total ? correct / total : 0;
    const ring = $('ringFg');
    const circumference = 2 * Math.PI * 52;
    ring.style.strokeDasharray = String(circumference);
    ring.style.strokeDashoffset = String(circumference * (1 - pct));
    ring.classList.remove('bad', 'warn');

    let verdict = '';
    let note = '';
    if (mode === 'exam') {
      const passed = wrong <= EXAM_MAX_ERRORS && !timeUp;
      const passedButTime = wrong <= EXAM_MAX_ERRORS && timeUp;
      if (passed) {
        verdict = t('examPassed');
        note = t('examPassedNote', wrong);
        ring.style.stroke = '';
      } else {
        verdict = t('examFailed');
        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);
        else note = t('examFailedNote', wrong);
        ring.classList.add('bad');
      }
      // show time spent
      $('resTimeWrap').style.display = '';
      const spentMs = Math.max(0, (Date.now() - s.startedAt));
      $('resTime').textContent = formatDuration(spentMs);
    } else {
      $('resTimeWrap').style.display = 'none';
      if (wrong === 0) {
        verdict = t('excellent');
        note = t('excellentNote');
      } else if (pct >= 0.8) {
        verdict = t('good');
        note = t('goodNote');
        ring.classList.add('warn');
      } else {
        verdict = t('bad');
        note = t('badNote');
        ring.classList.add('bad');
      }
    }
    $('resultVerdict').textContent = verdict;
    $('resultNote').textContent = note;

    // mistakes list
    const block = $('mistakesBlock');
    const list = $('mistakesList');
    list.innerHTML = '';
    if (mistakes.length === 0) {
      block.style.display = 'none';
    } else {
      block.style.display = '';
      mistakes.forEach(({ q, selected }) => {
        const opts = getQuestionOptions(q);
        const correctIdx = (q.correct_option || 1) - 1;
        const item = document.createElement('div');
        item.className = 'mistake-card';

        let answersHtml = '';
        opts.forEach((opt, i) => {
          const isC = i === correctIdx;
          const isW = selected === i && !isC;
          const cls = isC ? 'is-correct' : (isW ? 'is-wrong' : '');
          const prefix = isC ? '✓ ' : (isW ? '✗ ' : '');
          answersHtml += `<div class="mistake-answer ${cls}">${prefix}${escapeHtml(opt)}</div>`;
        });

        const imgSrc = resolveImage(q);
        const imgHtml = imgSrc ? `<img class="mistake-img" src="${escapeAttr(imgSrc)}" alt="Иллюстрация к вопросу ${q.number}" loading="lazy" onerror="this.style.display='none'">` : '';
        const expl = getQuestionExplanation(q);
        const autoNote = q.explanation_type === 'auto' ? `<div class="explanation-note">${escapeHtml(t('autoNote'))}</div>` : '';
        const explHtml = expl ? `<div class="mistake-expl"><strong>Пояснение:</strong> ${escapeHtml(expl)}${autoNote}</div>` : '';

        item.innerHTML = `
          <div class="mistake-head">
            <span class="mistake-qnum">Вопрос № ${q.number || ''}</span>
            <span class="mistake-badge">Ошибка</span>
          </div>
          ${imgHtml}
          <div class="mistake-text">${escapeHtml(getQuestionText(q))}</div>
          <div class="mistake-answers">${answersHtml}</div>
          ${explHtml}
        `;
        list.appendChild(item);
      });
    }

    // buttons visibility
    $('btnRetryErrors').style.display = mistakes.length > 0 ? '' : 'none';
  }

  function formatDuration(ms) {
    const totalSec = Math.round(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function retrySession() {
    const s = currentSession;
    if (!s) { goHome(); return; }
    if (s.mode === 'ticket' && s.ticketIndex !== null) {
      startTicket(s.ticketIndex);
      return;
    }
    if (s.mode === 'random') { startRandomTicket(); return; }
    if (s.mode === 'exam') { startExam(); return; }
    if (s.mode === 'errors') {
      // retry same set
      const list = s.questions.map(q => q);
      startErrorsMode(list);
      return;
    }
    goHome();
  }

  function retryOnlyErrors() {
    const s = currentSession;
    if (!s) { goHome(); return; }
    // collect wrong from this session
    const wrong = [];
    s.questions.forEach((q, i) => {
      const sel = s.answers[i];
      if (sel === undefined || !isCorrect(q, sel)) wrong.push(q);
    });
    if (wrong.length === 0) {
      alert(t('noErrorsSession'));
      return;
    }
    startErrorsMode(wrong);
  }

  // ---------- Theme ----------
  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  }
  function applyTheme(theme) {
    theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    $('themeToggle').setAttribute('aria-pressed', String(theme === 'dark'));
    writeStorage(THEME_KEY, theme);
  }

  // ---------- Helpers ----------
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function escapeAttr(str) {
    return escapeHtml(str).replace(/`/g, '&#96;');
  }
  // ---------- Boot ----------
  // If questions.js didn't load window.PDD_DATA, try fetching questions.json (works on http/https)
  async function boot() {
    if (!window.PDD_DATA) {
      try {
        const res = await fetch('questions.json', { cache: 'no-store' });
        if (res.ok) {
          window.PDD_DATA = await res.json();
        }
      } catch (e) {
        // ignore - will show error
      }
    }
    init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
