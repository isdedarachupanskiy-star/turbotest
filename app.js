/* Main application logic */
(() => {
  'use strict';

  const STORAGE_KEY = 'pdd_uz_progress_v2';
  const THEME_KEY = 'pdd_uz_theme';
  const LANG_KEY = 'pdd_uz_lang';
  const CONFIG = window.TURBOTEST_CONFIG || {};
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
      statAnswered:'пройдено вопросов',
      statAccuracy:'точность ответов',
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
      retryErrors:'Работа над ошибками',
      shareResult:'Поделиться результатом',
      toTickets:'К билетам',
      mistakesTitle:'Ошибки',
      mistakesSub:'Разберите вопросы, в которых был выбран неверный ответ.',
      accuracyLabel:'точность',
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
      passed:'Сдал',
      failed:'Не сдал',
      shareMessage:(pct,passed)=>`Я ${passed ? 'сдал' : 'не сдал'} тест на ${pct}% в TurboTest.`,
      shareErrorsMessage:(pct)=>`Я набрал ${pct}% в режиме работы над ошибками TurboTest.`,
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
      heroLead:"Barcha savollar javob variantlari va to'g'ri javoblar bilan. Xatolar saqlanadi — faqat ularni qayta ishlash mumkin.",
      statQuestions:'savol',
      statSolved:'yechilgan bilet',
      statErrors:"«Xatolarim»da",
      statAnswered:'yechilgan savol',
      statAccuracy:'javoblar aniqligi',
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
      retryErrors:'Xatolar ustida ishlash',
      shareResult:'Natijani ulashish',
      toTickets:'Biletlarga',
      mistakesTitle:'Xatolar',
      mistakesSub:"Noto'g'ri javob berilgan savollarni ko'rib chiqing.",
      accuracyLabel:'aniqlik',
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
      passed:'Topshirdim',
      failed:'Topshira olmadim',
      shareMessage:(pct,passed)=>`Men TurboTest testini ${pct}% natija bilan ${passed ? 'topshirdim' : 'topshira olmadim'}.`,
      shareErrorsMessage:(pct)=>`Men TurboTest xatolar ustida ishlash rejimida ${pct}% oldim.`,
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
      statAnswered:'ечилган савол',
      statAccuracy:'жавоблар аниқлиги',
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
      retryErrors:'Хатолар устида ишлаш',
      shareResult:'Натижани улашиш',
      toTickets:'Билетларга',
      mistakesTitle:'Хатолар',
      mistakesSub:"Нотўғри жавоб берилган саволларни кўриб чиқинг.",
      accuracyLabel:'аниқлик',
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
      passed:'Топширдим',
      failed:'Топшира олмадим',
      shareMessage:(pct,passed)=>`Мен TurboTest тестини ${pct}% натижа билан ${passed ? 'топширдим' : 'топшира олмадим'}.`,
      shareErrorsMessage:(pct)=>`Мен TurboTest хатолар устида ишлаш режимида ${pct}% олдим.`,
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

  const ACCESS_I18N = {
    ru: {
      freeStatus:'Бесплатно доступны билеты 1–5', accessChecking:'Проверяем подписку…', accessUntil:(date,days)=>`Доступ до ${date} · осталось ${days} дн.`,
      accessExpired:'Подписка не активна', subscribe:'Полный доступ', subTitle:'Полный доступ TurboTest', subDescription:'Все билеты, экзамен, работа над ошибками',
      notTelegram:'Для подписки откройте TurboTest в Telegram', apiError:'Не удалось проверить доступ, попробуйте позже', checking:'Проверяем доступ…',
      activeNotice:(date)=>`Доступ открыт до ${date}`, pendingNotice:'Доступ пока не открыт. Мы проверяем ваш чек.', choosePlan:'Выберите тариф для оформления подписки.',
      days7:'7 дней', days14:'14 дней', month1:'1 месяц', month3:'3 месяца', popular:'Популярный', value:'Выгодно', discount:(n)=>`Скидка ${n}%`,
      payment:'Оплата', copyCard:'Скопировать номер карты', cardholder:'Владелец карты', userId:(id)=>`Ваш ID: ${id}`, userIdMissing:'Ваш ID появится при открытии в Telegram',
      instruction:'Оплатите на карту, затем нажмите «Отправить чек» и пришлите скриншот боту.', sendReceipt:'Отправить чек', checkAccess:'Проверить доступ',
      copied:'Номер карты скопирован', copyError:'Не удалось скопировать номер карты', locked:'Подписка', lockedTicket:(n)=>`Билет ${n} доступен по подписке`, close:'Закрыть'
    },
    uz: {
      freeStatus:'1–5-biletlar bepul', accessChecking:'Obuna tekshirilmoqda…', accessUntil:(date,days)=>`${date} gacha ochiq · ${days} kun qoldi`,
      accessExpired:'Obuna faol emas', subscribe:'To‘liq kirish', subTitle:'TurboTest to‘liq kirish', subDescription:'Barcha biletlar, imtihon va xatolar ustida ishlash',
      notTelegram:'Obuna uchun TurboTest’ni Telegram ichida oching', apiError:'Kirishni tekshirib bo‘lmadi, keyinroq urinib ko‘ring', checking:'Kirish tekshirilmoqda…',
      activeNotice:(date)=>`Kirish ${date} gacha ochiq`, pendingNotice:'Kirish hali ochilmadi. Chekingiz tekshirilmoqda.', choosePlan:'Obuna uchun tarifni tanlang.',
      days7:'7 kun', days14:'14 kun', month1:'1 oy', month3:'3 oy', popular:'Ommabop', value:'Foydali', discount:(n)=>`${n}% chegirma`,
      payment:'To‘lov', copyCard:'Karta raqamini nusxalash', cardholder:'Karta egasi', userId:(id)=>`ID raqamingiz: ${id}`, userIdMissing:'ID raqamingiz Telegram’da ko‘rinadi',
      instruction:'Kartaga to‘lov qiling, keyin «Chekni yuborish»ni bosing va botga skrinshot yuboring.', sendReceipt:'Chekni yuborish', checkAccess:'Kirishni tekshirish',
      copied:'Karta raqami nusxalandi', copyError:'Karta raqamini nusxalab bo‘lmadi', locked:'Obuna', lockedTicket:(n)=>`${n}-bilet obuna bilan ochiladi`, close:'Yopish'
    },
    uz_cyrl: {
      freeStatus:'1–5-билетлар бепул', accessChecking:'Обуна текширилмоқда…', accessUntil:(date,days)=>`${date} гача очиқ · ${days} кун қолди`,
      accessExpired:'Обуна фаол эмас', subscribe:'Тўлиқ кириш', subTitle:'TurboTest тўлиқ кириш', subDescription:'Барча билетлар, имтиҳон ва хатолар устида ишлаш',
      notTelegram:'Обуна учун TurboTest’ни Telegram ичида очинг', apiError:'Киришни текшириб бўлмади, кейинроқ уриниб кўринг', checking:'Кириш текширилмоқда…',
      activeNotice:(date)=>`Кириш ${date} гача очиқ`, pendingNotice:'Кириш ҳали очилмади. Чек текширилмоқда.', choosePlan:'Обуна учун тарифни танланг.',
      days7:'7 кун', days14:'14 кун', month1:'1 ой', month3:'3 ой', popular:'Оммабоп', value:'Фойдали', discount:(n)=>`${n}% чегирма`,
      payment:'Тўлов', copyCard:'Карта рақамини нусхалаш', cardholder:'Карта эгаси', userId:(id)=>`ID рақамингиз: ${id}`, userIdMissing:'ID рақамингиз Telegram’да кўринади',
      instruction:'Картага тўлов қилинг, кейин «Чекни юбориш»ни босинг ва ботга скриншот юборинг.', sendReceipt:'Чекни юбориш', checkAccess:'Киришни текшириш',
      copied:'Карта рақами нусхаланди', copyError:'Карта рақамини нусхалаб бўлмади', locked:'Обуна', lockedTicket:(n)=>`${n}-билет обуна билан очилади`, close:'Ёпиш'
    }
  };
  function at(key, ...args) {
    const dict = ACCESS_I18N[activeLang] || ACCESS_I18N.ru;
    const value = dict[key] ?? ACCESS_I18N.ru[key] ?? key;
    return typeof value === 'function' ? value(...args) : value;
  }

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
  let accessState = { status: 'loading', active: false, until: null, daysLeft: 0, notice: '' };
  let selectedTariffCode = '';
  let pendingLockedTicket = null;
  let telegramBackBound = false;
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
    initTelegramWebApp();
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
    void refreshAccess();
  }

  function getTelegramWebApp() {
    try { return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null; }
    catch { return null; }
  }

  function initTelegramWebApp() {
    const telegram = getTelegramWebApp();
    if (!telegram) return;
    try { if (typeof telegram.ready === 'function') telegram.ready(); } catch {}
    try { if (typeof telegram.expand === 'function') telegram.expand(); } catch {}
    try {
      if (typeof telegram.disableVerticalSwipes === 'function') telegram.disableVerticalSwipes();
    } catch {}
    applyTelegramColors();
    try {
      const backButton = telegram.BackButton;
      if (!telegramBackBound && backButton && typeof backButton.onClick === 'function') {
        backButton.onClick(handleTelegramBack);
        telegramBackBound = true;
      }
    } catch {}
    updateTelegramBackButton('home');
  }

  function applyTelegramColors() {
    const telegram = getTelegramWebApp();
    if (!telegram) return;
    const dark = document.documentElement.getAttribute('data-theme') !== 'light';
    const headerColor = dark ? '#08090d' : '#f6f8f7';
    const backgroundColor = dark ? '#08090d' : '#f6f8f7';
    try { if (typeof telegram.setHeaderColor === 'function') telegram.setHeaderColor(headerColor); } catch {}
    try { if (typeof telegram.setBackgroundColor === 'function') telegram.setBackgroundColor(backgroundColor); } catch {}
  }

  function updateTelegramBackButton(viewName) {
    const telegram = getTelegramWebApp();
    const backButton = telegram && telegram.BackButton;
    if (!backButton) return;
    try {
      if (viewName === 'quiz' || viewName === 'result') {
        if (typeof backButton.show === 'function') backButton.show();
      } else if (typeof backButton.hide === 'function') backButton.hide();
    } catch {}
  }

  function handleTelegramBack() {
    if (viewQuiz.style.display !== 'none') {
      $('quizBack').click();
    } else if (viewResult.style.display !== 'none') {
      goHome();
    }
  }

  function triggerAnswerHaptic(correct) {
    const telegram = getTelegramWebApp();
    const haptic = telegram && telegram.HapticFeedback;
    if (!haptic) return;
    try {
      if (correct && typeof haptic.impactOccurred === 'function') haptic.impactOccurred('light');
      else if (!correct && typeof haptic.notificationOccurred === 'function') haptic.notificationOccurred('warning');
    } catch {}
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
    set('i18nStatAnswered', t('statAnswered'));
    set('i18nStatAccuracy', t('statAccuracy'));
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
    set('i18nAccuracyLabel', t('accuracyLabel'));
    set('i18nResCorrect', t('resCorrect'));
    set('i18nResWrong', t('resWrong'));
    set('i18nResTime', t('resTime'));
    set('i18nSubscribe', at('subscribe'));
    renderAccessStatus();
    renderSubscriptionUI();
  }

  function hasAccess() {
    return accessState.status === 'active' && accessState.active === true
      && Number.isFinite(Date.parse(accessState.until)) && Date.parse(accessState.until) > Date.now();
  }

  function isTicketUnlocked(ticketNumber) {
    const number = Number(ticketNumber);
    return Number.isInteger(number) && number >= 1
      && (number <= (Number(CONFIG.FREE_TICKETS) || 5) || hasAccess());
  }

  function getTicketQuestions(ticketNumber) {
    if (!isTicketUnlocked(ticketNumber)) return null;
    return TICKETS[Number(ticketNumber) - 1] || null;
  }

  function telegramUserId() {
    try {
      const value = Number(getTelegramWebApp()?.initDataUnsafe?.user?.id);
      return Number.isSafeInteger(value) && value > 0 ? String(value) : '';
    } catch { return ''; }
  }

  function formatAccessDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(activeLang === 'ru' ? 'ru-RU' : 'uz-UZ', {
      timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric'
    }).format(date);
  }

  function renderAccessStatus() {
    const label = $('premiumStatusText');
    if (!label) return;
    if (hasAccess()) label.textContent = at('accessUntil', formatAccessDate(accessState.until), accessState.daysLeft || 0);
    else if (accessState.status === 'checking') label.textContent = at('accessChecking');
    else label.textContent = at('freeStatus');
  }

  async function refreshAccess({ manual = false } = {}) {
    const telegram = getTelegramWebApp();
    const initData = typeof telegram?.initData === 'string' ? telegram.initData : '';
    if (!telegram) {
      accessState = { status: 'not-telegram', active: false, until: null, daysLeft: 0, notice: '' };
      renderAccessStatus(); renderSubscriptionUI();
      return false;
    }
    if (!initData || !CONFIG.API_URL || String(CONFIG.API_URL).includes('YOUR-WORKER')) {
      accessState = { status: 'error', active: false, until: null, daysLeft: 0, notice: '' };
      renderAccessStatus(); renderSubscriptionUI();
      return false;
    }

    accessState = { ...accessState, status: 'checking', notice: '' };
    renderAccessStatus(); renderSubscriptionUI();
    let timeoutId = null;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    try {
      if (controller) timeoutId = window.setTimeout(() => controller.abort(), 8000);
      const response = await fetch(`${String(CONFIG.API_URL).replace(/\/$/, '')}/api/access`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData }),
        ...(controller ? { signal: controller.signal } : {})
      });
      if (!response.ok) throw new Error(`access API ${response.status}`);
      const data = await response.json();
      if (typeof data.active !== 'boolean') throw new Error('invalid access response');
      accessState = {
        status: data.active ? 'active' : 'inactive', active: data.active,
        until: data.until || null, daysLeft: Math.max(0, Number(data.daysLeft) || 0),
        notice: manual && !data.active ? 'pending' : ''
      };
      if (viewHome.style.display !== 'none') renderHome();
      renderAccessStatus(); renderSubscriptionUI();
      return hasAccess();
    } catch {
      accessState = { status: 'error', active: false, until: null, daysLeft: 0, notice: '' };
      renderAccessStatus(); renderSubscriptionUI();
      return false;
    } finally {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    }
  }

  function openSubscription(ticketNumber) {
    if (Number.isInteger(Number(ticketNumber))) pendingLockedTicket = Number(ticketNumber);
    $('subscriptionModal').hidden = false;
    document.body.classList.add('subscription-open');
    renderSubscriptionUI();
    $('btnCloseSubscription').focus();
  }

  function closeSubscription() {
    $('subscriptionModal').hidden = true;
    document.body.classList.remove('subscription-open');
  }

  function selectedTariff() {
    return (Array.isArray(CONFIG.TARIFFS) ? CONFIG.TARIFFS : []).find(plan => plan.code === selectedTariffCode) || null;
  }

  function formatSum(value) {
    const currency = activeLang === 'uz_cyrl' ? 'сўм' : (activeLang === 'uz' ? 'so‘m' : 'сум');
    return `${Number(value).toLocaleString('ru-RU')} ${currency}`;
  }

  function formatCardNumber(value) {
    return String(value || '').replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
  }

  function renderSubscriptionUI() {
    const modal = $('subscriptionModal');
    if (!modal) return;
    $('subscriptionTitle').textContent = at('subTitle');
    $('subscriptionDescription').textContent = at('subDescription');
    $('paymentTitle').textContent = at('payment');
    $('btnCopyCard').textContent = at('copyCard');
    $('cardholderLabel').textContent = at('cardholder');
    $('paymentCardNumber').textContent = formatCardNumber(CONFIG.CARD_NUMBER);
    $('paymentCardholder').textContent = CONFIG.CARDHOLDER || '';
    $('paymentInstruction').textContent = at('instruction');
    $('btnSendReceipt').textContent = at('sendReceipt');
    $('btnCheckAccess').textContent = at('checkAccess');
    const userId = telegramUserId();
    $('paymentUserId').textContent = userId ? at('userId', userId) : at('userIdMissing');

    const telegram = getTelegramWebApp();
    let notice = at('choosePlan');
    if (!telegram) notice = at('notTelegram');
    else if (accessState.status === 'checking') notice = at('checking');
    else if (accessState.status === 'error') notice = at('apiError');
    else if (hasAccess()) notice = at('activeNotice', formatAccessDate(accessState.until));
    else if (accessState.notice === 'pending') notice = at('pendingNotice');
    $('subscriptionNotice').textContent = notice;
    $('subscriptionNotice').classList.toggle('is-error', accessState.status === 'error');

    const plans = Array.isArray(CONFIG.TARIFFS) ? CONFIG.TARIFFS : [];
    $('subscriptionPlans').innerHTML = plans.map(plan => {
      const title = at(plan.duration);
      const badge = plan.badge ? `<span class="plan-badge ${plan.badge === 'popular' ? 'is-popular' : 'is-value'}">${at(plan.badge)}</span>` : '';
      const oldPrice = plan.oldPrice ? `<s>${escapeHtml(formatSum(plan.oldPrice))}</s>` : '';
      const discount = plan.discount ? `<span class="plan-discount">${at('discount', plan.discount)}</span>` : '';
      const selected = plan.code === selectedTariffCode;
      return `<button class="plan-card${selected ? ' is-selected' : ''}" type="button" data-plan-code="${escapeHtml(plan.code)}" aria-pressed="${selected}">
        ${badge}<span class="plan-duration">${escapeHtml(title)}</span><strong class="plan-price">${escapeHtml(formatSum(plan.price))}</strong>
        <span class="plan-old-price">${oldPrice}</span>${discount}</button>`;
    }).join('');
    $('subscriptionPlans').querySelectorAll('[data-plan-code]').forEach(button => {
      button.addEventListener('click', () => {
        selectedTariffCode = button.getAttribute('data-plan-code') || '';
        renderSubscriptionUI();
      });
    });

    const plan = selectedTariff();
    $('paymentPanel').hidden = !plan || !telegram;
    if (plan) $('paymentAmount').textContent = `${at(plan.duration)} · ${formatSum(plan.price)}`;
  }

  async function copyPaymentCard() {
    const number = String(CONFIG.CARD_NUMBER || '').replace(/\D/g, '');
    if (!number) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(number);
      else {
        const input = document.createElement('textarea'); input.value = number; input.style.position = 'fixed'; input.style.opacity = '0';
        document.body.appendChild(input); input.select();
        const copied = document.execCommand('copy'); input.remove();
        if (!copied) throw new Error('copy failed');
      }
      $('subscriptionNotice').textContent = at('copied');
    } catch { $('subscriptionNotice').textContent = at('copyError'); }
  }

  function sendReceiptToBot() {
    const plan = selectedTariff();
    if (!plan) { $('subscriptionNotice').textContent = at('choosePlan'); return; }
    const username = String(CONFIG.BOT_USERNAME || '').replace(/^@/, '');
    if (!username || username.includes('YOUR_')) { $('subscriptionNotice').textContent = at('apiError'); return; }
    const url = `https://t.me/${encodeURIComponent(username)}?start=${encodeURIComponent(plan.code)}`;
    const telegram = getTelegramWebApp();
    try {
      if (telegram && typeof telegram.openTelegramLink === 'function') telegram.openTelegramLink(url);
      else window.open(url, '_blank', 'noopener,noreferrer');
    } catch { window.open(url, '_blank', 'noopener,noreferrer'); }
  }

  async function checkAccessFromDialog() {
    const active = await refreshAccess({ manual: true });
    if (active) {
      pendingLockedTicket = null;
      closeSubscription();
      renderHome();
    }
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
    renderAccessStatus();
    $('statTotal').textContent = String(QUESTIONS.length);
    const solved = Object.values(progress.tickets).filter(t => t && t.answeredCount >= t.total && t.total > 0).length;
    $('statSolved').textContent = String(solved);
    $('statErrors').textContent = String(progress.wrongNumbers.length);
    const answerRecords = Object.values(progress.answers || {});
    const answered = answerRecords.length;
    const correct = answerRecords.filter(answer => answer && answer.correct).length;
    $('statAnswered').textContent = String(answered);
    $('statAccuracy').textContent = `${answered ? Math.round(correct / answered * 100) : 0}%`;

    ticketsMeta.textContent = t('ticketsMeta', TICKETS.length, QUESTIONS.length);

    ticketsGrid.innerHTML = '';
    TICKETS.forEach((ticket, i) => {
      const st = ticketStatus(i);
      const unlocked = isTicketUnlocked(i + 1);
      const btn = document.createElement('button');
      btn.className = `ticket-card status-${st.status === 'none' ? 'new' : st.status}`;
      btn.classList.toggle('is-locked', !unlocked);
      if (st.status === 'perfect') btn.classList.add('status-perfect');
      else if (st.status === 'errors') btn.classList.add('status-errors');
      else if (st.status === 'started') btn.classList.add('status-started');

      const first = ticket[0]?.ticket_order || ticket[0]?.number || (i * QUESTIONS_PER_TICKET + 1);
      const last = ticket[ticket.length - 1]?.ticket_order || ticket[ticket.length - 1]?.number || (first + ticket.length - 1);
      let statusHtml = '';
      if (!unlocked) statusHtml = `<span class="ticket-lock" aria-hidden="true">🔒</span>${at('locked')}`;
      else if (st.status === 'perfect') statusHtml = `<span class="dot"></span>${t('perfect')}`;
      else if (st.status === 'errors') statusHtml = `<span class="dot"></span>${st.wrong} ${t('errorsWord').toLowerCase()}`;
      else if (st.status === 'started') statusHtml = `<span class="dot"></span>${t('started')} (${st.answered}/${st.total})`;
      else statusHtml = `<span class="dot"></span>${ticket.length} ${t('questionsN')}`;

      btn.innerHTML = `
        <span class="ticket-num">${t('ticket')} ${i + 1}</span>
        <span class="ticket-range">${t('questionsRange', first, last)}</span>
        <span class="ticket-status">${statusHtml}</span>
      `;
      btn.setAttribute('aria-label', unlocked ? t('ticketN', i + 1) : at('lockedTicket', i + 1));
      btn.addEventListener('click', () => {
        if (!isTicketUnlocked(i + 1)) { pendingLockedTicket = i + 1; openSubscription(i + 1); return; }
        startTicket(i);
      });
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
    $('btnOpenSubscription').addEventListener('click', () => openSubscription());
    $('btnHeaderPro').addEventListener('click', () => openSubscription());
    $('btnCloseSubscription').addEventListener('click', closeSubscription);
    $('btnCopyCard').addEventListener('click', copyPaymentCard);
    $('btnSendReceipt').addEventListener('click', sendReceiptToBot);
    $('btnCheckAccess').addEventListener('click', checkAccessFromDialog);
    $('subscriptionModal').addEventListener('click', event => {
      if (event.target === $('subscriptionModal')) closeSubscription();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !$('subscriptionModal').hidden) closeSubscription();
    });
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
    $('btnShareResult').addEventListener('click', shareResult);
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
    updateTelegramBackButton(name);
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
    if (!isTicketUnlocked(ticketIndex + 1)) { pendingLockedTicket = ticketIndex + 1; openSubscription(ticketIndex + 1); return; }
    const ticket = getTicketQuestions(ticketIndex + 1);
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
    if (!hasAccess()) { openSubscription(); return; }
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
    if (!hasAccess()) { openSubscription(); return; }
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
    if (!hasAccess()) { openSubscription(); return; }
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
    // Keep bundled image references relative to the GitHub Pages repository path.
    if (q.image) {
      if (/^(?:https?:|data:|blob:)/i.test(q.image)) {
        if (!/^https?:/i.test(q.image)) return q.image;
      } else {
        const path = String(q.image).replace(/^\/+/, '');
        return path.startsWith('./') || path.startsWith('../') ? path : `./${path}`;
      }
      // if it's a URL, try to use local copy name
      const name = localImageName(q);
      return name ? `./images/${name}` : q.image;
    }
    if (q.image_url) {
      const name = localImageName(q);
      if (name) return `./images/${name}`;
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
    triggerAnswerHaptic(correct);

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
      card.classList.remove('question-enter');
      void card.offsetWidth;
      card.classList.add('question-enter');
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

    $('resultScore').textContent = `${Math.round(total ? correct / total * 100 : 0)}%`;
    $('resCorrect').textContent = String(correct);
    $('resWrong').textContent = String(wrong);

    const pct = total ? correct / total : 0;
    const ring = $('ringFg');
    const circumference = 2 * Math.PI * 52;
    ring.style.strokeDasharray = String(circumference);
    ring.style.strokeDashoffset = String(circumference * (1 - pct));
    ring.classList.remove('bad', 'warn', 'passed');
    const resultCard = $('resultCard');
    resultCard.classList.remove('is-passed');

    let verdict = '';
    let note = '';
    const passed = mode === 'exam'
      ? wrong <= EXAM_MAX_ERRORS && !timeUp
      : pct >= 0.9 && !timeUp;
    if (mode === 'exam') {
      if (passed) {
        verdict = t('passed');
        note = t('examPassedNote', wrong);
        ring.classList.add('passed');
      } else {
        verdict = t('failed');
        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);
        else note = t('examFailedNote', wrong);
        ring.classList.add('bad');
      }
      // show time spent
      $('resTimeWrap').style.display = '';
      const spentMs = Math.max(0, (Date.now() - s.startedAt));
      $('resTime').textContent = formatDuration(spentMs);
    } else if (mode === 'errors') {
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
    } else {
      $('resTimeWrap').style.display = 'none';
      verdict = passed ? t('passed') : t('failed');
      if (wrong === 0) note = t('excellentNote');
      else if (pct >= 0.8) note = t('goodNote');
      else note = t('badNote');
      ring.classList.add(passed ? 'passed' : (pct >= 0.8 ? 'warn' : 'bad'));
    }
    if (mode !== 'errors' && passed) {
      void resultCard.offsetWidth;
      resultCard.classList.add('is-passed');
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
    applyTelegramColors();
  }

  function shareResult() {
    const session = currentSession;
    if (!session) return;
    const total = session.questions.length;
    const correct = countCorrect(session);
    const pct = total ? Math.round(correct / total * 100) : 0;
    const wrong = total - correct;
    const passed = session.mode === 'exam'
      ? wrong <= EXAM_MAX_ERRORS && !session._lastTimeUp
      : pct >= 90 && !session._lastTimeUp;
    const message = session.mode === 'errors'
      ? t('shareErrorsMessage', pct)
      : t('shareMessage', pct, passed);
    const pageUrl = window.location.origin && window.location.pathname
      ? `${window.location.origin}${window.location.pathname}`
      : window.location.href;
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(message)}`;
    const telegram = getTelegramWebApp();
    if (telegram && typeof telegram.openTelegramLink === 'function') {
      try { telegram.openTelegramLink(shareUrl); return; } catch {}
    }
    try {
      const popup = window.open(shareUrl, '_blank', 'noopener,noreferrer');
      if (!popup) window.location.href = shareUrl;
    } catch {
      window.location.href = shareUrl;
    }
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
