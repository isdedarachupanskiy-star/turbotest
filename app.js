/* Main application logic */
(() => {
  'use strict';

  const STORAGE_KEY = 'pdd_uz_progress_v2';
  const THEME_KEY = 'pdd_uz_theme';
  const LANG_KEY = 'pdd_uz_lang';
  const CONFIG = window.TURBOTEST_CONFIG || {};
  const FREE_TICKET_COUNT = Number(CONFIG.FREE_TICKETS) || 3;
  const QUESTIONS_PER_TICKET = 20;
  const EXAM_QUESTIONS = 20;
  const EXAM_MINUTES = 25;
  const EXAM_MAX_ERRORS = 2;

  function launchLanguage() {
    const saved = readStorage(LANG_KEY);
    if (['ru', 'uz', 'uz_cyrl'].includes(saved)) return saved;
    const requested = new URLSearchParams(window.location.search).get('lang');
    return ['ru', 'uz'].includes(requested) ? requested : 'ru';
  }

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
      questionNavigation:'Навигация по вопросам',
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
      questionNavigation:'Savollar bo‘yicha navigatsiya',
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
      questionNavigation:'Саволлар бўйича навигация',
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
      freeStatus:'Все 65 билетов бесплатны', accessChecking:'Проверяем подписку…', accessUntil:(date,days)=>`Доступ до ${date} · осталось ${days} дн.`,
      accessExpired:'Подписка не активна', subscribe:'Полный доступ', subTitle:'Полный доступ TurboTest', subDescription:'Видеоуроки, пояснения и работа над ошибками',
      notTelegram:'Для подписки откройте TurboTest в Telegram', apiError:'Не удалось проверить доступ, попробуйте позже', checking:'Проверяем доступ…',
      activeNotice:(date)=>`PRO активен до ${date}`, pendingNotice:'Доступ пока не открыт. Мы проверяем ваш чек.', choosePlan:'Выберите тариф для оформления подписки.',
      pendingCheck:'Чек на проверке', statusCheckFailed:'Не удалось проверить статус подписки', retry:'Повторить',
      days7:'7 дней', days14:'14 дней', month1:'1 месяц', month3:'3 месяца', popular:'Популярный', value:'Выгодно', discount:(n)=>`Скидка ${n}%`,
      payment:'Оплата', copyCard:'Скопировать номер карты', cardholder:'Владелец карты', userId:(id)=>`Ваш ID: ${id}`, userIdMissing:'Ваш ID появится при открытии в Telegram',
      proIncludes:'В PRO доступны пояснения и работа над ошибками.', howToPay:'Как оплатить',
      paymentStepOne:'Переведите сумму выбранного тарифа на карту.', paymentStepTwo:'Нажмите «Отправить чек» и прикрепите скриншот.', paymentStepThree:'После проверки доступ откроется, обычно за несколько минут.',
      sendReceipt:'Отправить чек', checkAccess:'Проверить доступ', receiptTitle:'Отправить чек', chooseImage:'Выбрать изображение', receiptFileNote:'Изображение до 10 МБ будет сжато перед отправкой.',
      contactLabel:'Контакт для связи', contactPlaceholder:'Telegram, телефон или имя', submitReceipt:'Отправить на проверку', sendingReceipt:'Отправляем…', cancelReceipt:'Назад к оплате',
      receiptSent:'Чек отправлен. Мы проверим и откроем доступ. Статус: на проверке.', receiptError:'Не удалось отправить, попробуйте ещё раз.',
      receiptNeedImage:'Добавьте изображение чека.', receiptInvalidImage:'Можно отправить только изображение.', receiptTooLarge:'Размер изображения должен быть не больше 10 МБ.', contactRequired:'Укажите контакт для связи.', viaBot:'Отправить через бота', receiptRateLimit:'Слишком много попыток. Попробуйте позже или отправьте чек через бота.', receiptSessionExpired:'Сессия устарела. Закройте и снова откройте TurboTest в Telegram.', receiptDeliveryFailed:'Не удалось доставить чек. Отправьте его через бота.', receiptInvalidFile:'Не удалось обработать изображение. Выберите другое или отправьте его через бота.',
      copied:'Номер карты скопирован', copyError:'Не удалось скопировать номер карты', locked:'Подписка', lockedTicket:(n)=>`Билет ${n} доступен по подписке`, close:'Закрыть'
    },
    uz: {
      freeStatus:'Barcha 65 ta bilet bepul', accessChecking:'Obuna tekshirilmoqda…', accessUntil:(date,days)=>`${date} gacha ochiq · ${days} kun qoldi`,
      accessExpired:'Obuna faol emas', subscribe:'To‘liq kirish', subTitle:'TurboTest to‘liq kirish', subDescription:'Videodarslar, izohlar va xatolar ustida ishlash',
      notTelegram:'Obuna uchun TurboTest’ni Telegram ichida oching', apiError:'Kirishni tekshirib bo‘lmadi, keyinroq urinib ko‘ring', checking:'Kirish tekshirilmoqda…',
      activeNotice:(date)=>`PRO ${date} gacha faol`, pendingNotice:'Kirish hali ochilmadi. Chekingiz tekshirilmoqda.', choosePlan:'Obuna uchun tarifni tanlang.',
      pendingCheck:'Chek tekshirilmoqda', statusCheckFailed:'Obuna holatini tekshirib bo‘lmadi', retry:'Qayta urinish',
      days7:'7 kun', days14:'14 kun', month1:'1 oy', month3:'3 oy', popular:'Ommabop', value:'Foydali', discount:(n)=>`${n}% chegirma`,
      payment:'To‘lov', copyCard:'Karta raqamini nusxalash', cardholder:'Karta egasi', userId:(id)=>`ID raqamingiz: ${id}`, userIdMissing:'ID raqamingiz Telegram’da ko‘rinadi',
      proIncludes:'PRO’da izohlar va xatolar ustida ishlash mavjud.', howToPay:'To‘lov tartibi',
      paymentStepOne:'Tanlangan tarif summasini kartaga o‘tkazing.', paymentStepTwo:'«Chekni yuborish»ni bosing va skrinshotni biriktiring.', paymentStepThree:'Tekshiruvdan so‘ng kirish ochiladi, odatda bir necha daqiqada.',
      sendReceipt:'Chekni yuborish', checkAccess:'Kirishni tekshirish', receiptTitle:'Chekni yuborish', chooseImage:'Rasmni tanlash', receiptFileNote:'10 MB gacha rasm yuborishdan oldin siqiladi.',
      contactLabel:'Bog‘lanish uchun kontakt', contactPlaceholder:'Telegram, telefon yoki ism', submitReceipt:'Tekshiruvga yuborish', sendingReceipt:'Yuborilmoqda…', cancelReceipt:'To‘lovga qaytish',
      receiptSent:'Chek yuborildi. Tekshiramiz va kirishni ochamiz. Holati: tekshirilmoqda.', receiptError:'Yuborib bo‘lmadi, qayta urinib ko‘ring.',
      receiptNeedImage:'Chek rasmini qo‘shing.', receiptInvalidImage:'Faqat rasm yuborish mumkin.', receiptTooLarge:'Rasm hajmi 10 MB dan oshmasligi kerak.', contactRequired:'Bog‘lanish uchun kontakt kiriting.', viaBot:'Bot orqali yuborish', receiptRateLimit:'Urinishlar ko‘p. Keyinroq urinib ko‘ring yoki chekni botga yuboring.', receiptSessionExpired:'Sessiya eskirdi. Telegram’da TurboTest’ni qayta oching.', receiptDeliveryFailed:'Chekni yetkazib bo‘lmadi. Uni bot orqali yuboring.', receiptInvalidFile:'Rasmni qayta ishlab bo‘lmadi. Boshqa rasm tanlang yoki botga yuboring.',
      copied:'Karta raqami nusxalandi', copyError:'Karta raqamini nusxalab bo‘lmadi', locked:'Obuna', lockedTicket:(n)=>`${n}-bilet obuna bilan ochiladi`, close:'Yopish'
    },
    uz_cyrl: {
      freeStatus:'Барча 65 та билет бепул', accessChecking:'Обуна текширилмоқда…', accessUntil:(date,days)=>`${date} гача очиқ · ${days} кун қолди`,
      accessExpired:'Обуна фаол эмас', subscribe:'Тўлиқ кириш', subTitle:'TurboTest тўлиқ кириш', subDescription:'Видеодарслар, изоҳлар ва хатолар устида ишлаш',
      notTelegram:'Обуна учун TurboTest’ни Telegram ичида очинг', apiError:'Киришни текшириб бўлмади, кейинроқ уриниб кўринг', checking:'Кириш текширилмоқда…',
      activeNotice:(date)=>`PRO ${date} гача фаол`, pendingNotice:'Кириш ҳали очилмади. Чек текширилмоқда.', choosePlan:'Обуна учун тарифни танланг.',
      pendingCheck:'Чек текширилмоқда', statusCheckFailed:'Обуна ҳолатини текшириб бўлмади', retry:'Қайта уриниш',
      days7:'7 кун', days14:'14 кун', month1:'1 ой', month3:'3 ой', popular:'Оммабоп', value:'Фойдали', discount:(n)=>`${n}% чегирма`,
      payment:'Тўлов', copyCard:'Карта рақамини нусхалаш', cardholder:'Карта эгаси', userId:(id)=>`ID рақамингиз: ${id}`, userIdMissing:'ID рақамингиз Telegram’да кўринади',
      proIncludes:'PRO’да изоҳлар ва хатолар устида ишлаш мавжуд.', howToPay:'Тўлов тартиби',
      paymentStepOne:'Танланган тариф суммасини картага ўтказинг.', paymentStepTwo:'«Чекни юбориш»ни босинг ва скриншотни бириктиринг.', paymentStepThree:'Текширувдан сўнг кириш очилади, одатда бир неча дақиқада.',
      sendReceipt:'Чекни юбориш', checkAccess:'Киришни текшириш', receiptTitle:'Чекни юбориш', chooseImage:'Расмни танлаш', receiptFileNote:'10 MB гача расм юборишдан олдин сиқилади.',
      contactLabel:'Боғланиш учун контакт', contactPlaceholder:'Telegram, телефон ёки исм', submitReceipt:'Текширувга юбориш', sendingReceipt:'Юборилмоқда…', cancelReceipt:'Тўловга қайтиш',
      receiptSent:'Чек юборилди. Текширамиз ва киришни очамиз. Ҳолати: текширилмоқда.', receiptError:'Юбориб бўлмади, қайта уриниб кўринг.',
      receiptNeedImage:'Чек расмини қўшинг.', receiptInvalidImage:'Фақат расм юбориш мумкин.', receiptTooLarge:'Расм ҳажми 10 MB дан ошмаслиги керак.', contactRequired:'Боғланиш учун контакт киритинг.', viaBot:'Бот орқали юбориш', receiptRateLimit:'Уринишлар кўп. Кейинроқ уриниб кўринг ёки чекни ботга юборинг.', receiptSessionExpired:'Сессия эскирди. Telegram’да TurboTest’ни қайта очинг.', receiptDeliveryFailed:'Чекни етказиб бўлмади. Уни бот орқали юборинг.', receiptInvalidFile:'Расмни қайта ишлаб бўлмади. Бошқа расм танланг ёки ботга юборинг.',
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
  // Counts from the published bank, available before the question records load.
  const TICKET_SIZES = [...Array(64).fill(20), 7];
  const QUESTION_COUNT = TICKET_SIZES.reduce((total, size) => total + size, 0);
  const QUESTION_STATUS = {
    ru: ['Загружаем вопросы…', 'Вопросы не загрузились. Попробуйте ещё раз.'],
    uz: ['Savollar yuklanmoqda…', 'Savollar yuklanmadi. Qayta urinib ko‘ring.'],
    uz_cyrl: ['Саволлар юкланмоқда…', 'Саволлар юкланмади. Қайта уриниб кўринг.']
  };
  let DATA = null;
  let fullQuestionBank = false;
  let questionDataRequest;
  let questionDataRequestedByUser = false;
  let QUESTIONS = [];
  let TICKETS = []; // array of arrays of question objects
  let byNumber = new Map();
  const publicTickets = new Map();
  const publicTicketRequests = new Map();
  let ticketOpenRequest = 0;
  let activeLang = launchLanguage();
  if (!['ru','uz','uz_cyrl'].includes(activeLang)) activeLang = 'ru';

  // ---------- State ----------
  let progress = loadProgress();
  let explanationAudioManifest;
  let explanationAudioQuestion = null;
  let explanationAudioRequest;
  let explanationAudioUrl;
  let currentSession = null; // {mode, ticketIndex, questions, answers: {idx: optionIndex}, revealed: {idx: bool}, startedAt, finishedAt}
  let accessState = { status: 'loading', active: false, pending: false, until: null, daysLeft: 0, notice: '' };
  let selectedTariffCode = '';
  let promoQuote = null;
  let promoQuoteLoading = false;
  let promoFeedback = '';
  let receiptFormOpen = false;
  let receiptSending = false;
  let receiptPreviewUrl = '';
  let pendingLockedTicket = null;
  let telegramBackBound = false;
  let timerInterval = null;
  let examEndsAt = null;

  // ---------- Elements ----------
  const $ = (id) => document.getElementById(id);
  const viewHome = $('view-home');
  const viewLessons = $('view-lessons');
  const viewAutodrom = $('view-autodrom');
  const lessonSoon = {
    ru: 'Работаем над этим. Очень скоро!',
    uz: 'Videodarslarni tayyorlayapmiz. Tez orada!',
    uz_cyrl: 'Видеодарсларни тайёрлаяпмиз. Тез орада!'
  };
  const navPages = ['home', 'lessons', 'autodrom', 'tickets', 'progress'];
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  function openTicketLanding(query) {
    const page = query.get('open');
    if ((page !== 'tickets' && page !== 'ticket') || currentSession) return;
    selectNavPage('tickets');
    if (page !== 'ticket') return;
    const input = query.get('ticket');
    if (!/^[1-9]\d?$/.test(input || '') || !isTicketUnlocked(Number(input))) return;
    window.requestAnimationFrame(() => {
      if (currentSession || $('channelGate').open || (miniActive() && document.documentElement.dataset.miniPage !== 'tickets')) return;
      const card = $('ticket-card-' + input);
      if (!card) return;
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
      card.focus({ preventScroll: true });
    });
  }

  function init() {
    applyTheme(readStorage(THEME_KEY, 'dark'));
    bindGlobal();
    syncLangButtons();
    const gate = $('channelGate');
    gate.addEventListener('cancel', event => event.preventDefault());
    $('channelGateJoin').addEventListener('click', event => {
      const telegram = getTelegramWebApp();
      if (typeof telegram?.openTelegramLink === 'function') {
        event.preventDefault();
        telegram.openTelegramLink(event.currentTarget.href);
      }
    });
    $('channelGateCheck').addEventListener('click', async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try { await refreshAccess({ manual: true }); }
      finally { button.disabled = false; }
    });
    applyI18n();
    renderHome();
    const launch = new URLSearchParams(window.location.search);
    if (launch.get('open') === 'guides') window.requestAnimationFrame(openSpeedGuide);
    const sdk = $('telegramSdk');
    const connect = async () => {
      initTelegramWebApp();
      if (isTelegramMiniApp()) await enableV7();
      if (launch.get('open') === 'lessons' || (!launch.has('open') && location.hash === '#view-lessons')) selectNavPage('lessons');
      else openTicketLanding(launch);
      void refreshAccess();
    };
    if (getTelegramWebApp() || sdk.dataset.done) connect();
    else {
      sdk.addEventListener('load', connect, { once: true });
      sdk.addEventListener('error', connect, { once: true });
    }
    if (launch.get('open') === 'pro') {
      window.requestAnimationFrame(() => openSubscription());
    }
  }

  function getTelegramWebApp() {
    try { return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null; }
    catch { return null; }
  }

  function isTelegramMiniApp() {
    const telegram = getTelegramWebApp();
    return Boolean(telegram && typeof telegram.initData === 'string' && telegram.initData.length > 0);
  }


  // V7 presentation is loaded only after a Telegram launch. Retain the existing app as a fallback.
  let v7Ui = null, v7Module = null, v7Marathon = null, v7PendingTrial = false;
  async function enableV7() {
    if (!isTelegramMiniApp() || v7Ui) return;
    try {
      const module = await import('./assets/mini-v7/mini-v7.js?v=7-4-quiz-keys');
      await module.loadV7Style();
      v7Module = module;
      const telegram = getTelegramWebApp();
      v7Marathon = module.createMarathon({
        account: telegramUserId(),
        cloud: telegram.isVersionAtLeast?.('6.9') ? telegram.CloudStorage : null,
        getLocal: readStorage, setLocal: writeStorage,
        onChange: () => v7Ui?.paint(),
      });
      v7Ui = module.mountV7({
        lang: () => activeLang, nav: page => goHome(page),
        hasAccess, pro: () => openSubscription(),
        name: () => [telegram.initDataUnsafe?.user?.first_name, telegram.initDataUnsafe?.user?.last_name].filter(Boolean).join(' '),
        proUntil: () => hasAccess() ? formatAccessDate(accessState.until) : '',
        ticketStatus, marathonData: () => v7Marathon.data,
        homeTicket: () => (miniDraft()?.ticketIndex ?? 0) + 1, draftExists: () => Boolean(miniDraft()),
        marathon: () => void startMarathon(), guide: openV7GuideTopic,
        preview: previewV7Trial, saved: () => {
          lessonFilter = 'saved';
          goHome('lessons');
          renderLessons();
        },
      });
      renderHome();
      window.addEventListener('pagehide', () => void v7Marathon.flush());
      document.addEventListener('visibilitychange', () => { if(document.hidden) void v7Marathon.flush(); });
      void v7Marathon.load();
    } catch {
      // Asset network failure leaves the previous Mini App fully usable.
      v7Module = null;
      v7Marathon = null;
    }
  }
  function openV7GuideTopic(topic) {
    if (topic !== 1 && !hasAccess()) return openSubscription();
    const guide = $('speedGuide');
    const selector = topic === 1 ? 'summary:not([data-guide-paid])' : 'summary[data-guide-paid="' + topic + '"]';
    const summary = guide.querySelector(selector);
    if (!summary) return;
    openSpeedGuide();
    for(const card of guide.querySelectorAll('.guide-topic')) card.open = card === summary.parentElement;
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:'nearest'});
  }
  function previewV7Trial() {
    closeSubscription();
    v7PendingTrial = true;
    lessonDisplay = 'blocks';
    activeLessonBlock = 1;
    lessonFilter = null;
    delete $('lessonList').dataset.signature;
    goHome('lessons');
    renderLessons();
  }
  async function startMarathon(reset = false) {
    if (waitingForMiniKeys(() => startMarathon(reset))) return;
    if (!v7Ui || !v7Marathon || !isTelegramMiniApp()) return;
    const requestId = ++ticketOpenRequest;
    const eligible = () => requestId === ticketOpenRequest && !document.hidden &&
      (!currentSession || (currentSession.mode === 'marathon' && currentSession.finished));
    try {
      const [, ready] = await Promise.all([v7Marathon.load(), ensureQuestions(false)]);
      if (!eligible()) return;
      if (!ready) throw Error('Bank unavailable');
      const questions = v7Module.validateMarathonBank(QUESTIONS);
      const copy = v7Module.v7Copy(activeLang);
      const run = v7Marathon.restore(questions, reset, answerLangCode());
      currentSession = {mode:'marathon', title:copy.names[2], modeLabel:copy.names[2],
        ticketIndex:null, examEndsAt:null, ...run};
      if (run.finished) return finishSession(false, {preview:true});
      showView('quiz'); renderSessionChrome(); renderQuestion();
    } catch {
      if (!eligible()) return;
      const status = $('questionsStatus');
      status.hidden = false;
      status.textContent = v7Module.v7Copy(activeLang).marquee;
    }
  }

  const MINI_DRAFT_KEY = 'turbotest.mini.ticket-draft';
  let miniProTrigger = null;
  let miniReferral = null;
  let referralRequest = 0;
  let openMiniInvite = new URLSearchParams(window.location.search).get('invite') === '1';
  const miniAnimations = new WeakMap();
  const miniCopy = {
    ru: {
      kicker: 'Теория вождения', home: 'Подготовка к экзамену', practice: 'Бесплатная тренировка',
      start: 'Решать билет', resume: 'Продолжить билет', answered: 'отвечено', all: 'Все билеты',
      questions: 'Список вопросов', review: 'Разобрать ошибки', reviewLocked: 'Для просмотра ошибок нужен PRO',
      plans: 'Выберите срок доступа', total: 'К оплате за весь срок',
      benefitsTitle: 'Что входит в PRO',
      invite: 'Поделиться',
      inviteClaimed: 'Бонус получен',
      inviteTitle: 'PRO за приглашения', inviteTeaser: 'Получить бесплатно PRO',
      inviteRule: (target, days) => `Пригласи ${target} друзей по своей ссылке — получи ${days} дня подписки бесплатно.`,
      inviteCount: (count, target) => `${count}/${target} друзей`,
      inviteRefresh: 'Обновить',
      inviteMessage: 'Готовься к экзамену по ПДД в TurboTest.',
      questionBank: count => `${count} вопросов ПДД`,
      ticketCount: tickets => `${tickets} билетов`,
      videos: 'Видеоуроки и разборы',
      explanations: 'Пояснения к каждому вопросу',
      studyGuides: 'Шпаргалки на узбекском',
      rulesLink: 'ПДД Узбекистана на Lex.uz',
      benefits: {
        check: ['Работа над ошибками'],
        clock: ['Пробный экзамен', `${EXAM_QUESTIONS} вопросов за ${EXAM_MINUTES} минут`],
        shuffle: ['Случайные билеты'],
        progress: ['Прогресс и точность'],
        language: ['Русский и узбекский', 'Латиница и кириллица']
      },
      nav: ['Главная', 'Уроки', 'Автодром', 'Билеты', 'Прогресс'],
      soon: 'Тренажёр пока недоступен', morePractice: 'К билетам'
    },
    uz: {
      kicker: 'Haydovchilik nazariyasi', home: 'Imtihonga tayyorgarlik', practice: 'Bepul mashq',
      start: 'Biletni yechish', resume: 'Biletni davom ettirish', answered: 'javob berildi', all: 'Barcha biletlar',
      questions: 'Savollar ro‘yxati', review: 'Xatolarni ko‘rib chiqish', reviewLocked: 'Xatolarni ko‘rish uchun PRO kerak',
      plans: 'Obuna muddatini tanlang', total: 'Butun muddat uchun to‘lov',
      benefitsTitle: 'PRO obunasiga nimalar kiradi',
      invite: 'Ulashish',
      inviteClaimed: 'Bonus olindi',
      inviteTitle: 'Takliflar uchun PRO', inviteTeaser: 'Bepul PRO olish',
      inviteRule: (target, days) => `Havolangiz orqali ${target} ta yangi do‘stni taklif qiling — ${days} kunlik obuna bepul.`,
      inviteCount: (count, target) => `${count}/${target} do‘st`,
      inviteRefresh: 'Yangilash',
      inviteMessage: 'TurboTest’da YHQ imtihoniga tayyorlaning.',
      questionBank: count => `${count} ta YHQ savoli`,
      ticketCount: tickets => `${tickets} ta bilet`,
      videos: 'Videodarslar va sharhlar',
      explanations: 'Har bir savolga izoh',
      studyGuides: 'Shpargalkalar',
      rulesLink: 'O‘zbekiston YHQ — Lex.uz',
      benefits: {
        check: ['Xatolar ustida ishlash'],
        clock: ['Sinov imtihoni', `${EXAM_MINUTES} daqiqada ${EXAM_QUESTIONS} ta savol`],
        shuffle: ['Tasodifiy biletlar'],
        progress: ['Natijalar va aniqlik'],
        language: ['Rus va o‘zbek tillari', 'Lotin va kirill yozuvi']
      },
      nav: ['Bosh sahifa', 'Darslar', 'Avtodrom', 'Biletlar', 'Natijalar'],
      soon: 'Trenajyor hozircha mavjud emas', morePractice: 'Biletlarga'
    },
    uz_cyrl: {
      kicker: 'Ҳайдовчилик назарияси', home: 'Имтиҳонга тайёргарлик', practice: 'Бепул машқ',
      start: 'Билетни ечиш', resume: 'Билетни давом эттириш', answered: 'жавоб берилди', all: 'Барча билетлар',
      questions: 'Саволлар рўйхати', review: 'Хатоларни кўриб чиқиш', reviewLocked: 'Хатоларни кўриш учун PRO керак',
      plans: 'Обуна муддатини танланг', total: 'Бутун муддат учун тўлов',
      benefitsTitle: 'PRO обунасига нималар киради',
      invite: 'Улашиш',
      inviteClaimed: 'Бонус олинди',
      inviteTitle: 'Таклифлар учун PRO', inviteTeaser: 'Бепул PRO олиш',
      inviteRule: (target, days) => `Ҳаволангиз орқали ${target} та янги дўстни таклиф қилинг — ${days} кунлик обуна бепул.`,
      inviteCount: (count, target) => `${count}/${target} дўст`,
      inviteRefresh: 'Янгилаш',
      inviteMessage: 'TurboTest’да ЙҲҚ имтиҳонига тайёрланинг.',
      questionBank: count => `${count} та ЙҲҚ саволи`,
      ticketCount: tickets => `${tickets} та билет`,
      videos: 'Видеодарслар ва шарҳлар',
      explanations: 'Ҳар бир саволга изоҳ',
      studyGuides: 'Лотин ёзувидаги шпаргалкалар',
      rulesLink: 'Ўзбекистон ЙҲҚ — Lex.uz',
      benefits: {
        check: ['Хатолар устида ишлаш'],
        clock: ['Синов имтиҳони', `${EXAM_MINUTES} дақиқада ${EXAM_QUESTIONS} та савол`],
        shuffle: ['Тасодифий билетлар'],
        progress: ['Натижалар ва аниқлик'],
        language: ['Рус ва ўзбек тиллари', 'Лотин ва кирилл ёзуви']
      },
      nav: ['Бош саҳифа', 'Дарслар', 'Автодром', 'Билетлар', 'Натижалар'],
      soon: 'Тренажёр ҳозирча мавжуд эмас', morePractice: 'Билетларга'
    }
  };


  const miniUx = {
    ru: {
      bank: (n, q) => n + ' билетов · ' + q + ' вопросов',
      free: 'Бесплатно', start: 'Начать тест', modes: 'Дополнительные режимы',
      all: n => n + ' билетов бесплатно', video: 'Видео',
      guide: 'Шпаргалки', guideDetail: '9 памяток · узбекский (латиница)', guideLanguage: 'Памятки на узбекском языке (латиница).',
      exam: 'Экзамен', timer: (questions, minutes) => questions + ' вопросов за ' + minutes + ' минут',
      random: 'Случайные билеты', randomHelp: 'Новая подборка при каждом запуске',
      errors: 'Работа над ошибками', errorsHelp: 'Повторите вопросы, в которых ошиблись',
      difficult: 'Сложные вопросы', noDifficult: 'Нет отмеченных сложных вопросов.', modeVideos: 'Видеоуроки',
      benefits: 'В подписку входят', videos: 'Видеоуроки', videoOffer: '130 уроков уже доступны, первые 3 бесплатно', explanations: 'Разбор каждого вопроса', explanationHelp: 'Узнайте, почему именно этот ответ правильный', proGuide: 'Шпаргалки по ПДД', guideOffer: '9 коротких шпаргалок для повторения правил перед экзаменом (на узбекском, латиница)', lockedExplanation: 'Открыть разбор в PRO',
      invite: 'Пригласите друзей', share: 'Поделиться ссылкой',
      freeLine: (n,q) => n + ' билетов и ' + q + ' вопросов бесплатно',
      subTitle: 'Подписка TurboTest', close: 'Закрыть', continueFree: 'Продолжить бесплатно', referTitle: 'Подписка за приглашения'
    },
    uz: {
      bank: (n, q) => n + ' ta bilet · ' + q + ' ta savol',
      free: 'Bepul', start: 'Testni boshlash', modes: 'Qo‘shimcha rejimlar',
      all: n => n + ' ta bilet bepul', video: 'Video',
      guide: 'Eslatmalar', guideDetail: 'YHQ bo‘yicha 9 ta qisqa eslatma', guideLanguage: '',
      exam: 'Real imtihon', timer: (questions, minutes) => minutes + ' daqiqada ' + questions + ' ta savol',
      random: 'Tasodifiy biletlar', randomHelp: 'Har safar yangi savollar to‘plami',
      errors: 'Xatolar ustida ishlash', errorsHelp: 'Xato qilgan savollaringizni qayta yeching',
      difficult: 'Qiyin savollar', noDifficult: 'Qiyin deb belgilangan savollar yo‘q.', modeVideos: 'Video darslar',
      benefits: 'Obunaga nimalar kiradi?', videos: 'Videodarslar', videoOffer: '130 ta dars tayyor, dastlabki 3 tasi bepul', explanations: 'Har bir savolga izoh', explanationHelp: 'Nega aynan shu javob to‘g‘ri ekanini bilib oling', proGuide: 'YHQ shpargalkalari', guideOffer: 'Imtihon oldidan qoidalarni takrorlash uchun 9 ta qisqa eslatma', lockedExplanation: 'Izohni PRO bilan ochish',
      invite: 'Do‘stlarni taklif qiling', share: 'Havolani ulashish',
      freeLine: (n,q) => n + ' ta bilet va ' + q + ' ta savol bepul',
      subTitle: 'TurboTest obunasi', close: 'Yopish', continueFree: 'Bepul davom ettirish', referTitle: 'Takliflar uchun obuna'
    },
    uz_cyrl: {
      bank: (n, q) => n + ' та билет · ' + q + ' та савол',
      free: 'Бепул', start: 'Тестни бошлаш', modes: 'Қўшимча режимлар',
      all: n => n + ' та билет бепул', video: 'Видео',
      guide: 'Эслатмалар', guideDetail: '9 та эслатма · лотин ёзувида', guideLanguage: 'Эслатмалар ўзбек тилида, лотин ёзувида.',
      exam: 'Реал имтиҳон', timer: (questions, minutes) => minutes + ' дақиқада ' + questions + ' та савол',
      random: 'Тасодифий билетлар', randomHelp: 'Ҳар сафар янги саволлар тўплами',
      errors: 'Хатолар устида ишлаш', errorsHelp: 'Хато қилган саволларингизни қайта ечинг',
      difficult: 'Қийин саволлар', noDifficult: 'Қийин деб белгиланган саволлар йўқ.', modeVideos: 'Видео дарслар',
      benefits: 'Обунага нималар киради?', videos: 'Видеодарслар', videoOffer: '130 та дарс тайёр, дастлабки 3 таси бепул', explanations: 'Ҳар бир саволга изоҳ', explanationHelp: 'Нега айнан шу жавоб тўғри эканини билиб олинг', proGuide: 'ЙҲҚ шпаргалкалари', guideOffer: 'Имтиҳон олдидан қоидаларни такрорлаш учун 9 та қисқа эслатма (лотин ёзувида)', lockedExplanation: 'Изоҳни PRO билан очиш',
      invite: 'Дўстларни таклиф қилинг', share: 'Ҳаволани улашиш',
      freeLine: (n,q) => n + ' та билет ва ' + q + ' та савол бепул',
      subTitle: 'TurboTest обунаси', close: 'Ёпиш', continueFree: 'Бепул давом эттириш', referTitle: 'Таклифлар учун обуна'
    }
  };

  const miniBankSize = TICKET_SIZES.reduce((total, size) => total + size, 0).toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  function miniActive() { return document.documentElement.hasAttribute('data-mini-app'); }

  function animateMiniContent(element, { x = 0, y = 8, duration = 200 } = {}) {
    if (!miniActive() || motionPreference.matches || !element?.animate) return;
    miniAnimations.get(element)?.cancel();
    miniAnimations.set(element, element.animate([
      { opacity: 0.35, transform: `translate(${x}px, ${y}px)` },
      { opacity: 1, transform: 'none' }
    ], { duration, easing: 'cubic-bezier(.2,.75,.25,1)' }));
  }

  function miniDraft() {
    try {
      const draft = JSON.parse(readStorage(MINI_DRAFT_KEY));
      return Number.isInteger(draft?.ticketIndex) && TICKET_SIZES[draft.ticketIndex]
        && isTicketUnlocked(draft.ticketIndex + 1) && draft.answers
        && typeof draft.answers === 'object' && !Array.isArray(draft.answers) ? draft : null;
    } catch { return null; }
  }

  function saveMiniDraft(session) {
    if (session.mode === 'marathon') { v7Marathon?.checkpoint(session); return; }
    if (!miniActive() || session.mode !== 'ticket') return;
    const { ticketIndex, index, answers, startedAt } = session;
    writeStorage(MINI_DRAFT_KEY, JSON.stringify({ ticketIndex, index, answers, answerLangs: session.answerLangs, elapsedMs: Date.now() - startedAt }));
  }

  function renderMiniHome() {
    if (!miniActive()) return;
    const copy = miniCopy[activeLang];
    const draft = miniDraft();
    const ticketIndex = draft?.ticketIndex ?? 0;
    const size = getTicketQuestions(ticketIndex + 1)?.length ?? TICKET_SIZES[ticketIndex] ?? 0;
    $('miniPracticeTitle').textContent = t('ticketN', ticketIndex + 1);
    $('miniPracticeLabel').textContent = miniUx[activeLang].free;
    $('miniPracticeDetail').textContent = draft
      ? `${Object.keys(draft.answers).length} / ${size} ${copy.answered}`
      : `${size} ${t('questionsN')}`;
    $('miniPracticeAction').textContent = draft ? copy.resume : miniUx[activeLang].start;
  }

  function renderMiniProBenefits(list) {
    if (v7Ui) return v7Ui.perks(list);
    const copy = miniUx[activeLang];
    const benefits = [
      ['check', [copy.errors, copy.errorsHelp]],
      ['book', [copy.explanations, copy.explanationHelp]],
      ['play', [copy.videos, copy.videoOffer]],
      ['layers', [copy.proGuide, copy.guideOffer]]
    ];
    list.replaceChildren(...benefits.map(([symbol, [title, detail]]) => {
      const item = document.createElement('li');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const use = document.createElementNS(svg.namespaceURI, 'use');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('viewBox', '0 0 24 24');
      use.setAttribute('href', `#icon-${symbol}`);
      svg.append(use);
      const text = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = title;
      text.append(label);
      if (detail) {
        const secondary = document.createElement('span');
        secondary.textContent = detail;
        text.append(secondary);
      }
      if (symbol === 'book') {
        const link = document.createElement('a');
        link.href = activeLang === 'ru' ? 'https://lex.uz/ru/docs/5953887' : 'https://lex.uz/uz/docs/-5953883';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = miniCopy[activeLang].rulesLink;
        text.append(link);
      }
      item.append(svg, text);
      return item;
    }));
  }

  function renderMiniCopy() {
    if (!miniActive()) return;
    const copy = miniCopy[activeLang];
    const ux = miniUx[activeLang];
    const strings = {
      miniHomeKicker: copy.kicker, miniHomeTitle: copy.home, miniAllTickets: copy.all,
      miniBank: ux.bank(TICKET_SIZES.length, miniBankSize),
      proContinueFree: ux.continueFree,
      miniAllTicketsDesc: ux.all(TICKET_SIZES.length),
      modesTitle: ux.modes,
      i18nBtnExam: ux.exam, modeExamDesc: ux.timer(EXAM_QUESTIONS, EXAM_MINUTES),
      i18nBtnRandom: ux.random, modeRandomDesc: ux.randomHelp,
      i18nBtnErrors: ux.errors + ' · PRO', modeErrorsDesc: ux.errorsHelp,
      modeLessonsTitle: ux.modeVideos + ' · PRO',
      speedGuideLabel: ux.guide + ' · PRO', speedGuideDetail: ux.guideDetail,
      speedGuideNavLabel: ux.guide, speedGuideTitle: ux.guide, speedGuideLanguage: ux.guideLanguage,
      miniTicketsTitle: t('ticketsTitle'),
      miniQuestionSummary: copy.questions,
      miniProBenefitsTitle: ux.benefits, explanationProLabel: ux.lockedExplanation,
      miniAutodromLabel: copy.nav[2], autodromSoon: copy.soon, miniAutodromTickets: copy.morePractice
    };
    for (const [id, value] of Object.entries(strings)) $(id).textContent = value;
    $('speedGuideOpen').hidden = false;
    $('speedGuideLanguage').hidden = !ux.guideLanguage;
    $('speedGuideClose').setAttribute('aria-label', ux.close);
    document.querySelectorAll('.mobile-nav [data-nav]').forEach(link => {
      const page = link.dataset.nav;
      link.querySelector('span').textContent = page === 'lessons' ? ux.video : copy.nav[navPages.indexOf(page)];
    });
    renderMiniHome();
    renderMiniReferral();
    v7Ui?.paint();
  }

  function renderMiniReferral() {
    if (!miniActive()) return;
    const valid = miniReferral && Number.isInteger(miniReferral.count) && miniReferral.count >= 0
      && Number.isInteger(miniReferral.target) && miniReferral.target > 0
      && Number.isInteger(miniReferral.rewardDays) && miniReferral.rewardDays > 0;
    const visible = valid && miniReferral.count < miniReferral.target && miniReferral.claimed === false
      && !hasAccess() && accessState.status === 'free';
    $('miniReferral').hidden = !visible;
    if (!visible) return;
    const copy = miniCopy[activeLang];
    const { count, target, rewardDays } = miniReferral;
    $('miniReferralTitle').textContent = copy.inviteTeaser;
    $('miniReferralRule').textContent = copy.inviteRule(target, rewardDays);
    $('miniReferralCount').textContent = copy.inviteCount(count, target);
    $('miniReferralProgress').max = target;
    $('miniReferralProgress').value = count;
    $('miniReferralProgress').setAttribute('aria-label', $('miniReferralCount').textContent);
    $('miniInvite').textContent = miniUx[activeLang].share;
    $('miniReferralRefresh').textContent = copy.inviteRefresh;
    $('miniReferralRefresh').disabled = accessState.status === 'checking';
    if (openMiniInvite) {
      openMiniInvite = false;
      goToMiniReferral();
    }
  }

  function setMiniReferralExpanded(open) {
    $('miniReferralToggle').setAttribute('aria-expanded', String(open));
    $('miniReferralBody').hidden = !open;
  }

  function goToMiniReferral() {
    if ($('miniReferral').hidden) return;
    if (!$('subscriptionModal').hidden) closeSubscription();
    selectNavPage(v7Ui ? 'profile' : 'home');
    requestAnimationFrame(() => {
      setMiniReferralExpanded(true);
      $('miniReferralToggle').scrollIntoView({ block: 'center', behavior: 'instant' });
      $('miniReferralToggle').focus({ preventScroll: true });
    });
  }

  function shareMiniReferral() {
    const userId = telegramUserId();
    const bot = String(CONFIG.BOT_USERNAME || '').replace(/^@/, '');
    if (!userId || !/^[A-Za-z0-9_]{5,32}$/.test(bot)) return;
    const invite = new URL(`https://t.me/${bot}`);
    invite.searchParams.set('startapp', `ref_${userId}`);
    const share = new URL('https://t.me/share/url');
    share.searchParams.set('url', invite.href);
    share.searchParams.set('text', miniCopy[activeLang].inviteMessage);
    const telegram = getTelegramWebApp();
    if (typeof telegram?.openTelegramLink === 'function') {
      try { telegram.openTelegramLink(share.href); return; } catch {}
    }
    window.open(share.href, '_blank', 'noopener,noreferrer');
  }

  function setMiniDialogOpen(open) {
    if (!miniActive()) return;
    $('subscriptionModal').inert = !open;
    for (const element of document.querySelectorAll('#app > :is(header, main, nav)')) {
      element.inert = open;
    }
    updateTelegramBackButton(document.documentElement.dataset.miniView);
  }

  function mountMiniApp(telegram) {
    if (miniActive()) return;
    const root = document.documentElement;
    root.dataset.miniApp = '';
    root.dataset.miniPage = 'home';
    root.dataset.miniView = 'home';
    const nav = document.querySelector('.mobile-nav');
    nav.children[0].after(nav.querySelector('[data-nav="tickets"]'));
    const guideNav = document.createElement('button');
    guideNav.type = 'button';
    guideNav.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-book"/></svg><span id="speedGuideNavLabel"></span>';
    guideNav.setAttribute('aria-haspopup', 'dialog');
    guideNav.addEventListener('click', openSpeedGuide);
    nav.querySelector('[data-nav="autodrom"]').replaceWith(guideNav);
    $('freeTickets').before(viewHome.querySelector('.toolbar'));
    const dots = $('qDots');
    const jump = document.createElement('details');
    jump.className = 'mini-jump';
    const summary = document.createElement('summary');
    summary.id = 'miniQuestionSummary';
    dots.before(jump);
    jump.append(summary, dots);
    dots.addEventListener('click', event => {
      if (event.target.closest('button')) jump.open = false;
    });
    $('miniPractice').addEventListener('click', () => {
      const draft = miniDraft();
      startTicket(draft?.ticketIndex ?? 0, undefined, draft);
    });
    $('miniReview').addEventListener('click', () => startErrorsMode());
    $('miniInvite').addEventListener('click', shareMiniReferral);
    $('miniReferralRefresh').addEventListener('click', () => { void refreshAccess(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && accessState.status !== 'checking') void refreshAccess();
    });
    $('explanationBox').after($('explanationPro'));
    $('explanationProText').hidden = true;
    $('feedbackBanner').setAttribute('role', 'status');
    $('proOfferTitle').firstChild.textContent = '';
    $('proOfferFeatures').classList.add('mini-pro-feature-grid');
    $('proContinueFree').addEventListener('click', () => {
      closeSubscription();
      if (['quiz', 'result'].includes(root.dataset.miniView)) return;
      selectNavPage('tickets');
      $('miniTicketsTitle').tabIndex = -1;
      $('miniTicketsTitle').focus({ preventScroll: true });
    });
    $('miniReferralToggle').addEventListener('click', () => setMiniReferralExpanded($('miniReferralBody').hidden));
    $('paymentTitle').after($('paymentAmount'));
    $('paymentTitle').tabIndex = -1;
    const syncInsets = () => {
      for (const edge of ['top', 'right', 'bottom', 'left']) {
        const safe = Number(telegram.safeAreaInset?.[edge]) || 0;
        const content = Number(telegram.contentSafeAreaInset?.[edge]) || 0;
        root.style.setProperty(`--mini-${edge}`, `${Math.max(0, safe + content)}px`);
      }
    };
    syncInsets();
    for (const event of ['safeAreaChanged', 'contentSafeAreaChanged']) {
      try { telegram.onEvent?.(event, syncInsets); } catch {}
    }
    renderMiniCopy();
    animateMiniContent(document.querySelector('.mini-home'));
    setMiniDialogOpen(!$('subscriptionModal').hidden);
    renderSubscriptionUI();
  }

  function initTelegramWebApp() {
    const telegram = getTelegramWebApp();
    if (!telegram) return;
    try { if (typeof telegram.ready === 'function') telegram.ready(); } catch {}
    try { if (typeof telegram.expand === 'function') telegram.expand(); } catch {}
    try {
      if (typeof telegram.disableVerticalSwipes === 'function') telegram.disableVerticalSwipes();
    } catch {}
    if (isTelegramMiniApp()) mountMiniApp(telegram);
    applyTelegramColors();
    try {
      const backButton = telegram.BackButton;
      if (!telegramBackBound && backButton && typeof backButton.onClick === 'function') {
        backButton.onClick(handleTelegramBack);
        telegramBackBound = true;
      }
    } catch {}
    updateTelegramBackButton(viewAutodrom.hidden ? 'home' : 'autodrom');
  }

  function applyTelegramColors() {
    const telegram = getTelegramWebApp();
    if (!telegram) return;
    const dark = document.documentElement.getAttribute('data-theme') !== 'light';
    const color = miniActive() ? getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
      : (dark ? '#08090d' : '#f6f8f7');
    const headerColor = color;
    const backgroundColor = color;
    try { if (typeof telegram.setHeaderColor === 'function') telegram.setHeaderColor(headerColor); } catch {}
    try { if (typeof telegram.setBackgroundColor === 'function') telegram.setBackgroundColor(backgroundColor); } catch {}
  }

  function updateTelegramBackButton(viewName) {
    const telegram = getTelegramWebApp();
    const backButton = telegram && telegram.BackButton;
    if (!backButton) return;
    try {
      if ($('speedGuide').open || viewName === 'quiz' || viewName === 'result' || viewName === 'autodrom'
          || (miniActive() && (document.documentElement.dataset.miniPage !== 'home' || !$('subscriptionModal').hidden))) {
        if (typeof backButton.show === 'function') backButton.show();
      } else if (typeof backButton.hide === 'function') backButton.hide();
    } catch {}
  }

  function handleTelegramBack() {
    if (lessonMedia?.dialog) {
      const trigger = lessonMedia.button;
      closeLessonMedia();
      trigger.focus({ preventScroll: true });
      return;
    }
    if ($('speedGuide').open) { $('speedGuide').close(); return; }
    if (miniActive() && !$('subscriptionModal').hidden) {
      if (receiptFormOpen) $('btnCancelReceipt').click();
      else closeSubscription();
      return;
    }
    if (!viewAutodrom.hidden) {
      selectNavPage('home');
    } else if (viewQuiz.style.display !== 'none') {
      $('quizBack').click();
    } else if (viewResult.style.display !== 'none') {
      if (currentSession?.lessonBlock) return returnToLessons();
      goHome(currentSession?.mode === 'marathon' ? 'home' : (miniActive() ? 'tickets' : 'home'));
    } else if (miniActive()) {
      selectNavPage('home');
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
    const selected = $('currentLanguage');
    if (selected) selected.textContent = ({ru:'RU',uz:'UZ',uz_cyrl:'ЎЗ'})[activeLang] || 'RU';
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.classList.toggle('chip-active', btn.dataset.lang === activeLang);
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === activeLang));
    });
  }

  function applyI18n() {
    $('speedGuideOpen').hidden = !miniActive() && activeLang !== 'uz';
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
    const autodromText = {
      ru: ['Автодром', 'Тренажёр практического экзамена', 'Скоро, мы работаем над этим'],
      uz: ['Avtodrom', 'Amaliy imtihon trenajyori', 'Tez orada, buning ustida ishlayapmiz'],
      uz_cyrl: ['Автодром', 'Амалий имтиҳон тренажёри', 'Тез орада, бунинг устида ишлаяпмиз']
    }[activeLang];
    set('autodromTitle', autodromText[0]);
    set('autodromDescription', autodromText[1]);
    set('autodromSoon', autodromText[2]);
    const design = {
      ru: {start:'Начать экзамен',free:'Первые билеты',modes:'Режимы подготовки',progress:'Ваш прогресс',exam:'Проверьте знания как на экзамене',random:'Тренируйтесь на случайных вопросах',errors:'Повторите вопросы с ошибками',nav:['Главная','Видеоуроки','Билеты','Прогресс'], lesson:['Билет 3 · Вопрос 1','Видео на узбекском языке','Загружаем урок…','Видеоурок сейчас недоступен.']},
      uz: {start:'Imtihonni boshlash',free:'Birinchi biletlar',modes:'Tayyorgarlik rejimlari',progress:'Sizning natijalaringiz',exam:'Bilimingizni imtihondagidek sinang',random:'Tasodifiy savollar bilan mashq qiling',errors:'Xato qilgan savollaringizni takrorlang',nav:['Bosh sahifa','Video darslar','Biletlar','Natijalar'], lesson:['3-bilet · 1-savol','Video o‘zbek tilida','Dars yuklanmoqda…','Video dars hozir mavjud emas.']},
      uz_cyrl: {start:'Имтиҳонни бошлаш',free:'Биринчи билетлар',modes:'Тайёргарлик режимлари',progress:'Сизнинг натижаларингиз',exam:'Билимингизни имтиҳондагидек синаб кўринг',random:'Тасодифий саволлар билан машқ қилинг',errors:'Хато қилган саволларингизни такрорланг',nav:['Бош саҳифа','Видео дарслар','Билетлар','Натижалар'], lesson:['3-билет · 1-савол','Видео ўзбек тилида','Дарс юкланмоқда…','Видео дарс ҳозир мавжуд эмас.']}
    }[activeLang];
    set('i18nBrandSub', t('brandSub'));
    const homeOffer = PRO_CONTENT[activeLang];
    const promoAvailable = Boolean(CONFIG.PRO_PROMO);
    $('i18nHeroTitle').classList.toggle('has-promo', promoAvailable);
    $('heroOffer').hidden = !promoAvailable;
    $('heroOfferEmoji').hidden = !promoAvailable;
    set('heroOfferPrice', promoAvailable ? promoHeadline(homeOffer) : t('brandSub'));
    set('heroOfferLabel', homeOffer.label);
    set('heroOfferTickets', homeOffer.tickets);
    set('heroOfferVideos', homeOffer.videos);
    set('heroOfferErrors', homeOffer.errors);
    set('heroOfferProgress', homeOffer.progress);
    set('heroOfferFree', homeOffer.free);
    set('heroStartLabel', design.start); set('freeTicketsTitle', design.free); set('modesTitle', design.modes); set('progressTitle', design.progress);
    set('modeExamDesc', design.exam); set('modeRandomDesc', design.random); set('modeErrorsDesc', design.errors);
    set('heroQuestionsLabel', t('statQuestions')); set('heroTicketsLabel', t('tickets')); set('heroAccuracyLabel', t('accuracyLabel'));
    const navLabels = [...design.nav];
    navLabels.splice(2, 0, autodromText[0]);
    document.querySelectorAll('nav [data-nav]').forEach(link => {
      link.querySelector('span').textContent = navLabels[navPages.indexOf(link.dataset.nav)];
    });
    set('lessonsTitle', miniUx[activeLang].videos);
    set('modeLessonsTitle', miniUx[activeLang].modeVideos + ' · PRO');
    set('lessonStatus', lessonSoon[activeLang]);
    renderLessons();
    set('i18nStatQuestions', t('statQuestions'));
    set('i18nStatSolved', t('statSolved'));
    set('i18nStatErrors', t('statErrors'));
    set('i18nStatAnswered', t('statAnswered'));
    set('i18nStatAccuracy', t('statAccuracy'));
    $('qDots').setAttribute('aria-label', t('questionNavigation'));
    $('homeAccuracyProgress').setAttribute('aria-label', t('statAccuracy'));
    set('i18nBtnExam', miniUx[activeLang].exam);
    set('i18nBtnRandom', miniUx[activeLang].random);
    set('i18nBtnErrors', t('btnErrors') + ' · PRO');
    const si = $('searchInput');
    if (si) { si.placeholder = t('searchPlaceholder'); si.setAttribute('aria-label', t('searchLabel')); }
    set('i18nTicketsTitle', t('ticketsTitle'));
    set('i18nTicketsSub', t('ticketsSub'));
    set('i18nBack', t('back'));
    if (miniActive()) $('quizBack').setAttribute('aria-label', t('back'));
    set('i18nPrev', t('prev'));
    set('i18nNext', currentSession && currentSession.index === currentSession.questions.length-1 ? t('finish') : t('next'));
    set('i18nExplanation', t('explanation'));
    const [proExplanation, buyPro] = {
      ru: ['Купите PRO, чтобы узнать, почему этот ответ правильный.', 'Купить PRO'],
      uz: ['Javob nega to‘g‘ri ekanini bilish uchun PRO obunasini oling.', 'PRO sotib olish'],
      uz_cyrl: ['Жавоб нега тўғри эканини билиш учун PRO обунасини олинг.', 'PRO сотиб олиш']
    }[activeLang];
    set('explanationProText', proExplanation);
    set('explanationProLabel', buyPro);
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
    $('proIncludes').textContent = at('proIncludes');
    $('paymentStepsTitle').textContent = at('howToPay');
    $('paymentStepOne').textContent = at('paymentStepOne');
    $('paymentStepTwo').textContent = at('paymentStepTwo');
    $('paymentStepThree').textContent = at('paymentStepThree');
    $('receiptTitle').textContent = at('receiptTitle');
    $('receiptChooseImage').textContent = at('chooseImage');
    $('receiptFileNote').textContent = at('receiptFileNote');
    $('receiptContactLabel').textContent = at('contactLabel');
    $('receiptContact').placeholder = at('contactPlaceholder');
    $('btnSubmitReceipt').textContent = receiptSending ? at('sendingReceipt') : at('submitReceipt');
    $('btnReceiptViaBot').textContent = at('viaBot');
    $('btnCancelReceipt').textContent = at('cancelReceipt');
    $('btnRetryAccess').textContent = at('retry');
    renderAccessStatus();
    renderMiniCopy();
    renderSubscriptionUI();
  }

  const lessonCatalog = { loaded: false, loading: false, items: [], practice: [], scope: '' };
  let lessonMedia = null;
  let activeLessonBlock = 1;
  let lessonFilter = null;
  const lessonFlowCopy = {
    ru: { pin:'Сохранить как сложный', pinned:'Сложный · сохранено', saved:'Ошибки и сложные', all:'Все уроки блока', review:'Пересмотреть', reviewTitle:'Видео по ошибкам', next:'Следующий билет', practice:'Закрепить', none:'Здесь будут ошибки и сохранённые вопросы.' },
    uz: { pin:'Qiyin deb saqlash', pinned:'Qiyin · saqlandi', saved:'Xatolar va qiyin savollar', all:'Blokdagi barcha darslar', review:'Qayta ko‘rish', reviewTitle:'Xatolar bo‘yicha videolar', next:'Keyingi bilet', practice:'Mustahkamlash', none:'Xatolar va saqlangan savollar shu yerda ko‘rinadi.' },
    uz_cyrl: { pin:'Қийин деб сақлаш', pinned:'Қийин · сақланди', saved:'Хатолар ва қийин саволлар', all:'Блокдаги барча дарслар', review:'Қайта кўриш', reviewTitle:'Хатолар бўйича видеолар', next:'Кейинги билет', practice:'Мустаҳкамлаш', none:'Хатолар ва сақланган саволлар шу ерда кўринади.' }
  };
  const lessonFlow = () => lessonFlowCopy[activeLang] || lessonFlowCopy.ru;
  const lessonProgressKey = () => 'turbotest.lesson-progress.' + (telegramUserId() || 'guest');
  function lessonProgress() {
    try {
      const data = JSON.parse(readStorage(lessonProgressKey(), '{}'));
      const ids = values => new Set((Array.isArray(values) ? values : []).filter(n => Number.isInteger(n) && n > 0));
      return { errors: ids(data.errors), difficult: ids(data.difficult), watched: ids(data.watched) };
    } catch { return { errors: new Set(), difficult: new Set(), watched: new Set() }; }
  }
  function saveLessonProgress(data) {
    writeStorage(lessonProgressKey(), JSON.stringify({ errors: [...data.errors], difficult: [...data.difficult], watched: [...data.watched] }));
  }
  function setDifficultLabel(session, q) {
    const label = $('lessonMarkDifficult');
    const learning = Boolean(session?.lessonBlock);
    label.hidden = !learning;
    if (!learning) return;
    const saved = lessonProgress().difficult.has(q.number);
    label.setAttribute('aria-pressed', saved ? 'true' : 'false');
    label.textContent = saved ? '★ ' + lessonFlow().pinned : '☆ ' + lessonFlow().pin;
  }
  function nextLessonBlock(block) {
    return lessonCatalog.items.find(x => x.block > block)?.block || null;
  }
  function openLessonResultVideos() {
    if (!currentSession?.lessonBlock || !currentSession.lessonMissed?.length) return;
    activeLessonBlock = currentSession.lessonBlock;
    lessonFilter = [...currentSession.lessonMissed];
    returnToLessons();
  }
  function openDifficultLessons() {
    if (!hasAccess()) return openSubscription();
    lessonFilter = 'difficult';
    selectNavPage('lessons');
    renderLessons();
  }
  function openNextLessonBlock() {
    if (!currentSession?.lessonBlock) return;
    const next = nextLessonBlock(currentSession.lessonBlock);
    if (!next) return;
    activeLessonBlock = next;
    lessonFilter = null;
    returnToLessons();
  }

  const lessonText = {
    ru: { block:'Учебный блок', question:'Вопрос', free:'Бесплатно', pro:'PRO', intro:'3 видео бесплатно. Тест и повтор ошибок доступны всем.', watch:'Смотреть', start:'Пройти тест · 10 вопросов', test:'Тест по блоку 1', review:'Закрепление', repeat:'Повторить ошибки', again:'Повторить тест', back:'К видеоурокам', loading:'Загружаем видео…', error:'Видео не открылось. Попробуйте ещё раз.', future:'Следующие учебные блоки', soon:'Этот блок ещё готовится.' },
    uz: { block:'O‘quv bloki', question:'Savol', free:'Bepul', pro:'PRO', intro:'3 ta video bepul. Test va xatolarni takrorlash hamma uchun ochiq.', watch:'Ko‘rish', start:'Testni boshlash · 10 ta savol', test:'1-blok testi', review:'Mustahkamlash', repeat:'Xatolarni takrorlash', again:'Testni takrorlash', back:'Videodarslarga qaytish', loading:'Video yuklanmoqda…', error:'Video ochilmadi. Qayta urinib ko‘ring.', future:'Keyingi o‘quv bloklari', soon:'Bu blok tayyorlanmoqda.' },
    uz_cyrl: { block:'Ўқув блоки', question:'Савол', free:'Бепул', pro:'PRO', intro:'3 та видео бепул. Тест ва хатоларни такрорлаш ҳамма учун очиқ.', watch:'Кўриш', start:'Тестни бошлаш · 10 та савол', test:'1-блок тести', review:'Мустаҳкамлаш', repeat:'Хатоларни такрорлаш', again:'Тестни такрорлаш', back:'Видеодарсларга қайтиш', loading:'Видео юкланмоқда…', error:'Видео очилмади. Қайта уриниб кўринг.', future:'Кейинги ўқув блоклари', soon:'Бу блок тайёрланмоқда.' }
  };
  const lessonCopy = () => lessonText[activeLang] || lessonText.ru;
  const lessonRuPlural = new Intl.PluralRules('ru');
  const lessonDesign = {
    ru:{blockTitle:n=>'Блок '+n,
      blockInfo:(n,m)=>'В '+n+'-м блоке '+m+' '+({one:'урок',few:'урока',many:'уроков',other:'урока'}[lessonRuPlural.select(m)]),
      available:'Уроки в блоке',watched:'Просмотрено',minutes:'Тесты бесплатны',all:'Уроки',saved:'Мои ошибки',review:'Видео по ошибкам',test:'Пройти тест',watch:'Смотреть видео',close:'Закрыть',video:'Видео',ready:'Доступно',count:n=>n+' видео',coverage:(n,m)=>n+' из '+m,starterSummary:'3 видеоурока',proSummary:'Видео с PRO',next:'Дальше',prev:'Назад',empty:'Здесь появятся ошибки и сохранённые вопросы.',list:'Все вопросы',opened:'Видео открыто',watchedLabel:'Просмотрено'},
    uz:{blockTitle:n=>n+'-blok',blockInfo:(n,m)=>n+'-blokda '+m+' ta dars',
      available:'Blokdagi darslar',watched:'Ko‘rilgan',minutes:'Testlar bepul',all:'Darslar',saved:'Xatolarim',review:'Xatolar bo‘yicha videolar',test:'Testni boshlash',watch:'Videoni ko‘rish',close:'Yopish',video:'Video',ready:'Mavjud',count:n=>n+' ta video',coverage:(n,m)=>m+' tadan '+n+' tasi',starterSummary:'3 ta videodars',proSummary:'Videolar PRO bilan',next:'Keyingi',prev:'Oldingi',empty:'Xatolar va saqlangan savollar shu yerda ko‘rinadi.',list:'Barcha savollar',opened:'Video ochildi',watchedLabel:'Ko‘rilgan'},
    uz_cyrl:{blockTitle:n=>n+'-блок',blockInfo:(n,m)=>n+'-блокда '+m+' та дарс',
      available:'Блокдаги дарслар',watched:'Кўрилган',minutes:'Тестлар бепул',all:'Дарслар',saved:'Хатоларим',review:'Хатолар бўйича видеолар',test:'Тестни бошлаш',watch:'Видеони кўриш',close:'Ёпиш',video:'Видео',ready:'Мавжуд',count:n=>n+' та видео',coverage:(n,m)=>m+' тадан '+n+' таси',starterSummary:'3 та видеодарс',proSummary:'Видеолар PRO билан',next:'Кейинги',prev:'Олдинги',empty:'Хатолар ва сақланган саволлар шу ерда кўринади.',list:'Барча саволлар',opened:'Видео очилди',watchedLabel:'Кўрилган'}
  };
  const lessonDesignCopy = () => lessonDesign[activeLang] || lessonDesign.ru;
  function lessonMiniIcon(name) {
    const geometry = {
      play:'<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
      lock:'<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/>',
      next:'<path d="m9 5 6 7-6 7"/>', prev:'<path d="m15 5-6 7 6 7"/>',
      arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', down:'<path d="m5 9 7 6 7-6"/>',
      check:'<path d="m5 12 4 4 10-10"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
      lesson:'<path d="M5 5h13a2 2 0 0 1 2 2v11H7a2 2 0 0 1-2-2z"/><path d="M5 15h15M9 8h7m-7 3h4"/>',
      saved:'<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/><path d="M9 8h6"/>'
    };
    const span = document.createElement('span');
    span.className = 'ld-icon';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + geometry[name] + '</svg>';
    return span;
  }
  function paintLessonProgress() {
    const block = lessonCatalog.items.filter(item => item.block === activeLessonBlock);
    const data = lessonProgress();
    const shown = block.filter(item => data.watched.has(item.global)).length;
    const meter = $('ldMeter');
    const count = $('ldWatchedCount');
    if (meter && count) {
      meter.max = Math.max(1, block.length);
      meter.value = shown;
      count.textContent = shown + ' / ' + block.length;
    }
    $('lessonList')?.querySelectorAll('.learning-row').forEach(row => {
      row.classList.toggle('ld-watched', data.watched.has(Number(row.dataset.global)));
      const dot = row.querySelector('.ld-watched-mark');
      if (dot) dot.hidden = !data.watched.has(Number(row.dataset.global));
    });
  }


  function closeLessonMedia() {
    if (!lessonMedia) return;
    const { player, request, url, slot, button, dialog } = lessonMedia;
    lessonMedia = null;
    request.abort();
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (url) URL.revokeObjectURL(url);
    slot.replaceChildren();
    button.setAttribute('aria-expanded', 'false');
    dialog?.close();
    dialog?.remove();
    if (dialog?.restorePosition && button.isConnected) dialog.restorePosition();
  }

  async function openLessonMedia(item, button, slot, dialog = null) {
    const tx = lessonCopy(), ui = lessonDesignCopy();
    if (lessonMedia?.slot === slot) { closeLessonMedia(); return; }
    closeLessonMedia();
    if (!item.free && !hasAccess()) return openSubscription();
    const player = document.createElement('video');
    const request = new AbortController();
    const state = { player, request, slot, button, dialog, url: null };
    lessonMedia = state;
    button.setAttribute('aria-expanded', 'true');
    const bar = document.createElement('div');
    bar.className = 'ld-playerbar';
    if (!dialog) {
      const title = document.createElement('span');
      title.textContent = ui.video + ' ' + String(item.local).padStart(2, '0');
      bar.append(title);
    }
    const close = document.createElement('button');
    close.className = 'ld-close';
    close.type = 'button';
    close.append(lessonMiniIcon('close'), document.createTextNode(ui.close));
    close.addEventListener('click', () => {
      if (lessonMedia === state) { closeLessonMedia(); button.focus({ preventScroll: true }); }
    });
    if (dialog) close.style.marginInlineStart = 'auto';
    bar.append(close);
    const pending = document.createElement('p');
    pending.className = 'ld-loading';
    pending.setAttribute('role', 'status');
    pending.textContent = tx.loading;
    slot.replaceChildren(bar, pending);
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.addEventListener('ended', () => {
      const data = lessonProgress();
      data.watched.add(item.global);
      saveLessonProgress(data);
      paintLessonProgress();
      if (dialog && !button.classList.contains('is-watched')) {
        button.classList.add('is-watched');
        button.firstElementChild?.replaceWith(lessonMiniIcon('check'));
      }
    }, { once: true });
    const showError = () => {
      if (lessonMedia !== state) return;
      if (!dialog) closeLessonMedia();
      const error = document.createElement('p');
      error.className = 'ld-loading';
      error.setAttribute('role', 'status');
      error.textContent = tx.error;
      slot.replaceChildren(...(dialog ? [bar, error] : [error]));
    };
    player.addEventListener('error', showError);
    player.addEventListener('loadedmetadata', () => pending.remove(), { once: true });
    try {
      if (item.free) {
        player.src = item.src;
      } else {
        const initData = getTelegramWebApp()?.initData;
        if (!initData || !CONFIG.API_URL) throw new Error('Telegram required');
        const response = await fetch(String(CONFIG.API_URL).replace(/\/$/, '') + '/api/video-lesson', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticket: item.ticket, question: item.question, initData }),
          signal: request.signal
        });
        if (!response.ok || !(response.headers.get('content-type') || '').startsWith('video/')) throw new Error('Lesson unavailable');
        const blob = await response.blob();
        if (lessonMedia !== state) return;
        state.url = URL.createObjectURL(blob);
        player.src = state.url;
      }
      slot.append(player);
    } catch { showError(); }
  }

  function wantedLessonCatalogScope() {
    return isTelegramMiniApp() && hasAccess() ? getTelegramWebApp().initData : '';
  }
  async function getLessonCatalogForScope(session) {
    const response = await fetch('./video-lessons/catalog.json?v=course-3', {cache:'no-cache'});
    if (!response.ok) throw Error('Catalog unavailable');
    const base = await response.json();
    if (!session || !CONFIG.API_URL) return base;
    try {
      const privateResponse = await fetch(String(CONFIG.API_URL).replace(/\/$/, '') + '/api/mini-lesson-catalog',{
        method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:session,lessonCatalogMax:550})
      });
      if (!privateResponse.ok) return base;
      const extra = await privateResponse.json();
      if (!Array.isArray(extra.lessons) || !Array.isArray(extra.practice) || extra.lessons.length!==extra.practice.length ||
          !extra.lessons.every((l,i)=>Number.isInteger(l.global) && l.global>130 && l.global<=550 &&
            (i===0 || l.global>extra.lessons[i-1].global) && l.free===false && !l.src &&
            l.block===Math.ceil(l.global/10) && l.local===(l.global-1)%10+1 &&
            l.ticket===Math.ceil(l.global/20) && l.question===(l.global-1)%20+1 &&
            l.sourceId==='t_'+l.ticket+'_q_'+l.question && extra.practice[i]?.number===l.global &&
            extra.practice[i].sourceId===l.sourceId && extra.practice[i].block===l.block)) return base;
      return {lessons:[...base.lessons,...extra.lessons],practice:[...base.practice,...extra.practice]};
    } catch { return base; }
  }


  // Optional authenticated thumbnails and short titles. Ordinary web never calls this route.
  let lessonVisuals = null;
  let lessonVisualObserver = null;
  const lessonVisualLocale = { ru:2,uz:3,uz_cyrl:4 };
  function prepareLessonVisuals(items) {
    const auth=getTelegramWebApp()?.initData;
    if(!isTelegramMiniApp()||!auth||!CONFIG.API_URL) return;
    const pro=hasAccess(), key=String(items.at(-1)?.global||0)+':'+Number(pro);
    if(lessonVisuals?.auth===auth&&lessonVisuals.key===key)return;
    if(lessonVisuals){
      lessonVisuals.abort.abort();
      for(const uri of lessonVisuals.urls.values())URL.revokeObjectURL(uri);
    }
    const state={auth,key,pro,abort:new AbortController(),rows:new Map(),urls:new Map(),blocks:new Map()};
    lessonVisuals=state;
    const allow=new Set(items.map(i=>i.global));
    const api=String(CONFIG.API_URL).replace(/\/$/, '')+'/api/mini-lesson-visuals';
    fetch(api,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'catalog',pro,initData:auth}),signal:state.abort.signal})
      .then(r=>{if(!r.ok)throw Error('Previews unavailable');return r.json();})
      .then(out=>{
        if(lessonVisuals!==state||!Array.isArray(out.rows)||out.rows.length<allow.size||out.rows.length>550)return;
        const found=new Map();
        for(const r of out.rows){
          if(!Array.isArray(r)||r.length!==8||!Number.isInteger(r[0]))return;
          if(!allow.has(r[0]))continue;
          if(found.has(r[0])||!r.slice(2,5).every(t=>typeof t==='string'&&t.trim()&&t.length<=160)||
             !Number.isInteger(r[5])||r[5]<0||!Number.isInteger(r[6])||r[6]<1||r[6]>8500||(r[7]!==0&&r[7]!==1))return;
          found.set(r[0],r);
        }
        if(found.size!==allow.size)return;
        state.rows=found;
        if(!viewLessons.hidden){delete $('lessonList').dataset.signature;renderLessons();}
      }).catch(()=>{});
  }
  function currentLessonVisual(global) {
    const state=lessonVisuals;
    if(!state||!isTelegramMiniApp()||state.pro!==hasAccess())return null;
    return state.rows.get(global)||null;
  }
  function lessonRoadVisualData(base) {
    const state=lessonVisuals;
    if(!state?.rows.size||state.pro!==hasAccess())return base;
    const original=new Map(base.lessons.map(t=>[t[0],t]));
    for(const row of state.rows.values())original.set(row[0],[row[0],original.get(row[0])?.[1]??null,row[2],row[3],row[4]]);
    const categories=base.categories.map(x=>[x[0],x[1],x[2],x[3],x[4].slice()]);
    const known=new Set(categories.flatMap(x=>x[4]));
    const byKey=new Map(categories.map(x=>[x[0],x[4]]));
    for(const row of state.rows.values())if(!known.has(row[0]))byKey.get(row[1])?.push(row[0]);
    return {...base, lessons:[...original.values()],categories};
  }
  function lessonVisualImage(global, compact = false) {
    const row=currentLessonVisual(global), state=lessonVisuals;
    if(!row)return null;
    const img=document.createElement('img');
    img.alt='';img.decoding='async';img.loading='lazy';
    img.width=compact?48:216;img.height=compact?32:144;
    if(compact)Object.assign(img.style,{flexShrink:'0',width:'48px',height:'32px',objectFit:'cover',borderRadius:'6px'});
    const apply=async()=>{
      if(lessonVisuals!==state||!img.isConnected)return;
      try{
        if(!state.urls.has(global)){
          const b=Math.ceil(global/10);
          if(!state.blocks.has(b)){
            const api=String(CONFIG.API_URL).replace(/\/$/, '')+'/api/mini-lesson-visuals';
            const request=fetch(api,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({kind:'block',block:b,initData:state.auth}),signal:state.abort.signal})
              .then(r=>{
                if(!r.ok||!r.headers.get('Content-Type')?.startsWith('application/octet-stream'))throw Error('Preview block unavailable');
                return r.arrayBuffer();
              }).catch(e=>{state.blocks.delete(b);throw e;});
            state.blocks.set(b,request);
          }
          const bytes=await state.blocks.get(b);
          if(lessonVisuals!==state||state.abort.signal.aborted)return;
          const offset=row[5], end=offset+row[6];
          if(end>bytes.byteLength)throw Error('Invalid preview range');
          if(!state.urls.has(global)){
            const mime=row[7]?'image/svg+xml':'image/webp';
            state.urls.set(global,URL.createObjectURL(new Blob([bytes.slice(offset,end)],{type:mime})));
          }
        }
        if(img.isConnected&&lessonVisuals===state)img.src=state.urls.get(global);
      }catch{if(img.isConnected)img.hidden=true;}
    };
    if(typeof IntersectionObserver==='function'){
      if(!lessonVisualObserver)lessonVisualObserver=new IntersectionObserver(entries=>{
        for(const item of entries)if(item.isIntersecting){lessonVisualObserver.unobserve(item.target);item.target.loadLessonVisual();}
      },{rootMargin:'180px'});
      img.loadLessonVisual=apply;lessonVisualObserver.observe(img);
    }else queueMicrotask(apply);
    return img;
  }


  let lessonRoadPack;
  let lessonRoadRequest;
  let lessonRoadFailed = false;
  const lessonDisplayKey = 'turbotest.lesson-display';
  let lessonDisplay = readStorage(lessonDisplayKey) === 'blocks' ? 'blocks' : 'road';
  function prepareLessonRoad() {
    if (lessonRoadRequest) return;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = './assets/lesson-road/road.css?v=1';
    document.head.append(css);
    lessonRoadRequest = Promise.all([
      import('./assets/lesson-road/road.js?v=4'),
      fetch('./assets/lesson-road/road.json?v=1').then(response => {
        if (!response.ok) throw new Error('Lesson road unavailable');
        return response.json();
      })
    ]).then(([module, data]) => {
      lessonRoadPack = { ...module, data };
      if (lessonDisplay === 'road' && lessonFilter === null) {
        delete $('lessonList').dataset.signature;
        renderLessons();
      }
    }).catch(() => {
      css.remove();
      lessonRoadFailed = true;
      if (lessonDisplay === 'road' && lessonFilter === null) {
        delete $('lessonList').dataset.signature;
        renderLessons();
      }
    });
  }
  function lessonVoiceCredit() {
    const credit = document.createElement('p');
    credit.className = 'learning-credit';
    const license = document.createElement('a');
    license.textContent = ' CC BY 4.0';
    license.href = 'https://creativecommons.org/licenses/by/4.0/';
    license.rel = 'noopener noreferrer';
    license.target = '_blank';
    const voice = document.createElement('a');
    voice.textContent = 'Gapiring v2 by Gapi';
    voice.href = 'https://huggingface.co/islomov/gapi-uz-gapiring-v2';
    voice.rel = license.rel;
    voice.target = '_blank';
    credit.replaceChildren('Voice: ', voice, ', adapted for TurboTest ·', license);
    return credit;
  }

  function focusRoadLesson(item, trigger) {
    if (!item.free && !hasAccess()) { openSubscription(); return; }
    if (!lessonCatalog.items.includes(item) || !trigger?.isConnected) return;
    closeLessonMedia();
    const dialog = document.createElement('dialog');
    const page = document.scrollingElement;
    const top = page.scrollTop;
    const left = page.scrollLeft;
    // Native dialog focus can move the page; keep the selected road position.
    dialog.restorePosition = () => page.scrollTo({ top, left, behavior: 'instant' });
    dialog.className = 'tt-road-player';
    dialog.setAttribute('aria-label', trigger.getAttribute('aria-label') || lessonDesignCopy().watch);
    const slot = document.createElement('div');
    slot.className = 'learning-media ld-player';
    dialog.append(slot);
    if (!miniActive()) dialog.append(lessonVoiceCredit());
    $('lessonList').append(dialog);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeLessonMedia();
      trigger.focus({ preventScroll: true });
    });
    dialog.showModal();
    void openLessonMedia(item, trigger, slot, dialog);
    slot.querySelector('.ld-close')?.focus({ preventScroll: true });
    dialog.restorePosition();
  }

  function renderLessons() {
    const list = $('lessonList');
    if (!list || viewLessons.hidden) return;
    const status = $('lessonStatus');
    const title = $('lessonsTitle');
    const scope=wantedLessonCatalogScope();
    if (lessonCatalog.scope!==scope) {
      lessonCatalog.scope=scope;
      lessonCatalog.loaded=false;
      lessonCatalog.loading=false;
      lessonCatalog.items=[]; lessonCatalog.practice=[];
      delete list.dataset.signature;
      if (!scope && activeLessonBlock>13) activeLessonBlock=1;
      if (title) viewLessons.prepend(title);
      closeLessonMedia(); list.replaceChildren();
    }
    if (!lessonCatalog.loaded) {
      if (!lessonCatalog.loading) {
        lessonCatalog.loading = true;
        const requestId=(lessonCatalog.requestId||0)+1; lessonCatalog.requestId=requestId;
        getLessonCatalogForScope(scope)
          .then(d => {
            if (lessonCatalog.requestId!==requestId || wantedLessonCatalogScope()!==scope) return;
            const items = d.lessons;
            const practice = d.practice;
            if (!Array.isArray(items) || !Array.isArray(practice) || items.length < 3 || practice.length !== items.length
                || !items.every((item,i) => Number.isInteger(item.global) && item.global > (items[i-1]?.global ?? 0)
                  && item.block === Math.ceil(item.global / 10) && item.local === (item.global - 1) % 10 + 1
                  && item.sourceId === 't_' + item.ticket + '_q_' + item.question && item.free === (item.global <= 3)
                  && (i < 3 ? item.global === i + 1 && item.src === 'video-lessons/bilet01/q0' + (i + 1) + '.mp4' : !item.src)
                  && practice[i].number === item.global && practice[i].block === item.block
                  && practice[i].sourceId === item.sourceId)) throw new Error('Invalid lesson catalog');
            lessonCatalog.items = items;
            lessonCatalog.practice = practice;
          })
          .catch(() => { if (lessonCatalog.requestId===requestId) { lessonCatalog.items=[]; lessonCatalog.practice=[]; } })
          .finally(() => { if (lessonCatalog.requestId!==requestId) return; lessonCatalog.loaded=true; lessonCatalog.loading=false; renderLessons(); });
      }
      return;
    }
    if (!lessonCatalog.items.length) {
      if (title) viewLessons.prepend(title);
      list.replaceChildren();
      if (status) status.hidden = false;
      return;
    }
    if (status) status.hidden = true;
    const tx = lessonCopy();
    const open = hasAccess();
    if (!open && lessonFilter === 'difficult') lessonFilter = null;
    const local = lessonProgress();
    const difficultOnly = lessonFilter === 'difficult';
    if (difficultOnly && !lessonCatalog.items.some(item => item.block === activeLessonBlock && local.difficult.has(item.global))) {
      activeLessonBlock = lessonCatalog.items.find(item => local.difficult.has(item.global))?.block ?? activeLessonBlock;
    }
    const miniModes = miniActive() && isTelegramMiniApp();
    if(miniModes)prepareLessonVisuals(lessonCatalog.items);
    const showRoad = miniModes && lessonDisplay === 'road' && lessonFilter === null && !lessonRoadFailed;
    const signature = [activeLang, open, activeLessonBlock, miniModes ? (showRoad ? 'road' : 'blocks') : '', Array.isArray(lessonFilter) ? lessonFilter.join(',') : lessonFilter,
      difficultOnly ? [...local.difficult].join(',') : ''].join('|');
    if (list.dataset.signature === signature) return;
    closeLessonMedia();
    list.dataset.signature = signature;
    if(miniModes)lessonVisualObserver?.disconnect();
    list.replaceChildren();
    function textNode(tag, value, css) {
      const el = document.createElement(tag);
      el.textContent = value;
      if (css) el.className = css;
      return el;
    }
    function button(label, css, action) {
      const el = textNode('button', label, css);
      el.type = 'button';
      el.addEventListener('click', action);
      return el;
    }
    if (miniModes) {
      const [label, roadLabel, blocksLabel] = {
        ru: ['Вид видеоуроков', 'Дорожка', 'Блоки'],
        uz: ['Videodarslar ko‘rinishi', 'Yo‘l', 'Bloklar'],
        uz_cyrl: ['Видеодарслар кўриниши', 'Йўл', 'Блоклар']
      }[activeLang];
      const modes = document.createElement('div');
      modes.className = 'tt-lesson-modes';
      modes.setAttribute('role', 'group');
      modes.setAttribute('aria-label', label);
      for (const [mode, name] of [['road', roadLabel], ['blocks', blocksLabel]]) {
        const control = button(name, 'tt-lesson-mode', () => {
          if ((mode === 'road') === showRoad && lessonFilter === null) return;
          lessonDisplay = mode;
          writeStorage(lessonDisplayKey, mode);
          lessonFilter = null;
          renderLessons();
          $('tt-lesson-mode-' + mode)?.focus({ preventScroll: true });
        });
        control.id = 'tt-lesson-mode-' + mode;
        control.setAttribute('aria-pressed', String((mode === 'road') === showRoad));
        if (mode === 'road' && lessonRoadFailed) control.disabled = true;
        modes.append(control);
      }
      if (showRoad && title) list.append(title);
      list.append(modes);
      if (showRoad) {
        const saved = button(lessonDesignCopy().saved, 'tt-road-saved', () => {
          lessonFilter = 'saved';
          renderLessons();
          $('ldSavedVideos')?.focus({ preventScroll: true });
        });
        if (lessonRoadPack) {
          try {
            list.append(saved, lessonRoadPack.mountRoad({
              items: lessonCatalog.items, watched: local.watched, lang: activeLang,
              open, select: focusRoadLesson, icon: lessonMiniIcon,
              data: lessonRoadVisualData(lessonRoadPack.data), preview: n => lessonVisualImage(n),
              jump: section => section?.scrollIntoView({ block: 'start' })
            }));
          } catch {
            lessonRoadFailed = true;
            renderLessons();
          }
        } else {
          const loading = textNode('p', {
            ru: 'Загружаем дорожку…', uz: 'Yo‘l yuklanmoqda…', uz_cyrl: 'Йўл юкланмоқда…'
          }[activeLang], 'ld-loading');
          loading.setAttribute('role', 'status');
          list.append(loading);
          prepareLessonRoad();
        }
        return;
      }
    }

    const availableBlocks = [...new Set(lessonCatalog.items.map(item => item.block))];
    const blockItems = lessonCatalog.items.filter(item => item.block === activeLessonBlock);
    const availableAnswers = new Map(lessonCatalog.practice.filter(q => q.block === activeLessonBlock).map(q => [q.number, q]));
    const ui = lessonDesignCopy(), flow = lessonFlow();
    const savedIds = new Set([...local.errors, ...local.difficult]);
    const savedHere = blockItems.filter(item => savedIds.has(item.global)).length;
    const exactReview = Array.isArray(lessonFilter) ? new Set(lessonFilter) : null;
    const reviewing = lessonFilter !== null;
    const shownIds = difficultOnly ? local.difficult : exactReview || (reviewing ? savedIds : null);
    const shown = shownIds ? blockItems.filter(item => shownIds.has(item.global)) : blockItems;
    const blockIndex = availableBlocks.indexOf(activeLessonBlock);
    const changeBlock = (number, focusId) => {
      activeLessonBlock = number;
      lessonFilter = null;
      renderLessons();
      const target = $(focusId);
      const other = $(focusId === 'lessonBlockPrev' ? 'lessonBlockNext' : 'lessonBlockPrev');
      (target?.disabled ? other : target)?.focus({ preventScroll: true });
    };

    const summary = document.createElement('section');
    summary.className = 'ld-summary';
    const lead = document.createElement('div');
    lead.className = 'ld-block-nav';
    lead.setAttribute('role','group');
    lead.setAttribute('aria-label', tx.block);
    const badge = textNode('span', ui.blockTitle(activeLessonBlock), 'ld-block-number');
    const before = button('', 'ld-step', () => changeBlock(availableBlocks[blockIndex-1], 'lessonBlockPrev'));
    before.id = 'lessonBlockPrev';
    before.setAttribute('aria-label', ui.prev);
    before.disabled = blockIndex <= 0;
    before.append(lessonMiniIcon('prev'));
    const after = button('', 'ld-step', () => changeBlock(availableBlocks[blockIndex+1], 'lessonBlockNext'));
    after.id = 'lessonBlockNext';
    after.setAttribute('aria-label', ui.next);
    after.disabled = blockIndex >= availableBlocks.length - 1;
    after.append(lessonMiniIcon('next'));
    const heading = document.createElement('div');
    heading.className = 'ld-heading-row';
    const detail = textNode('p', ui.blockInfo(activeLessonBlock, blockItems.length), 'ld-block-detail');
    detail.id = 'lessonBlockCount';
    lead.setAttribute('aria-describedby', detail.id);
    const blockDisplay = document.createElement('div');
    blockDisplay.className = 'ld-block-display';
    blockDisplay.append(badge, detail);
    lead.append(before, blockDisplay, after);
    heading.append(title, lead);
    const access = activeLessonBlock === 1 ? ui.starterSummary :
      (open ? ui.count(blockItems.length) : ui.proSummary);
    const metrics = document.createElement('div');
    metrics.className = 'ld-metrics';
    const progressHead = document.createElement('div');
    progressHead.className = 'ld-track-label';
    const count = textNode('span', '', 'ld-count');
    count.id = 'ldWatchedCount';
    progressHead.append(textNode('span', ui.watched), count);
    const meter = document.createElement('progress');
    meter.id = 'ldMeter';
    meter.setAttribute('aria-label', ui.watched);
    metrics.append(progressHead, meter);
    const action = button('', 'ld-primary learning-test', () => startLessonPractice());
    action.append(lessonMiniIcon('lesson'), textNode('span', ui.test), lessonMiniIcon('arrow'));
    const accessGroup = document.createElement('div');
    accessGroup.className = 'ld-access-group';
    accessGroup.append(textNode('p', access, 'ld-access'), textNode('p', ui.minutes, 'ld-access'));
    const meta = document.createElement('div');
    meta.className = 'ld-summary-meta';
    meta.append(accessGroup, metrics);
    summary.append(heading, meta, action);
    list.append(summary);

    const tabs = document.createElement('div');
    tabs.className = 'ld-tabs';
    const pickTab = (filter,id) => {
      if (miniModes && filter === null) {
        lessonDisplay = 'blocks';
        writeStorage(lessonDisplayKey, 'blocks');
      }
      lessonFilter = filter;
      renderLessons();
      $(id)?.focus({ preventScroll:true });
    };
    const tabAll = button(ui.all, 'ld-tab', () => pickTab(null,'ldAllVideos'));
    tabAll.id = 'ldAllVideos';
    tabAll.setAttribute('aria-pressed', reviewing ? 'false' : 'true');
    const tabSaved = button('', 'ld-tab learning-saved', () => pickTab('saved','ldSavedVideos'));
    tabSaved.id = 'ldSavedVideos';
    tabSaved.setAttribute('aria-pressed', reviewing ? 'true' : 'false');
    tabSaved.append(lessonMiniIcon('saved'), textNode('span',ui.saved));
    if (savedHere) tabSaved.append(textNode('span', String(savedHere), 'ld-tab-badge'));
    tabs.append(tabAll, tabSaved);
    list.append(tabs);

    const listHead = document.createElement('div');
    listHead.className = 'ld-list-head';
    const difficultCopy = miniUx[activeLang];
    listHead.append(textNode('h2', difficultOnly ? difficultCopy.difficult : exactReview ? ui.review : reviewing ? flow.saved : ui.list),
      textNode('span', ui.count(shown.length), 'ld-list-count'));
    list.append(listHead);
    if (!shown.length) list.append(textNode('p', difficultOnly ? difficultCopy.noDifficult : ui.empty, 'ld-empty'));
    const rows = document.createElement('div');
    rows.className = 'learning-rows ld-rows';
    shown.forEach(item => {
      const row = document.createElement('section');
      row.className = 'learning-row ld-row';
      row.dataset.question = String(item.local);
      row.dataset.global = String(item.global);
      const title = availableAnswers.get(item.global);
      const question = title ? getQuestionText(title) : tx.question + ' ' + String(item.local).padStart(2, '0');
      const thematicTitle=miniModes?(currentLessonVisual(item.global)?.[lessonVisualLocale[activeLang]??2]||question):question;
      const slot = document.createElement('div');
      slot.className = 'learning-media ld-player';
      slot.id = 'lesson-media-' + item.local;
      const unlocked = item.free || open;
      const play = button('', 'ld-video-row learning-watch', () => openLessonMedia(item, play, slot));
      play.setAttribute('aria-label', (unlocked ? ui.watch : tx.pro) + ' · ' + tx.question + ' ' + item.local + ' · ' + thematicTitle);
      play.title = question;
      const number = textNode('span', String(item.local).padStart(2, '0'), 'ld-row-number');
      const detail = document.createElement('span');
      detail.className = 'ld-row-detail';
      const meta = document.createElement('span');
      meta.className = 'ld-row-meta';
      meta.append(textNode('span', item.free ? tx.free : tx.pro, 'ld-tag' + (item.free ? ' ld-tag-free' : '')));
      const watched = textNode('span', '', 'ld-watched-mark');
      watched.append(lessonMiniIcon('check'));
      watched.title = ui.watchedLabel;
      watched.hidden = true;
      meta.append(watched);
      const label=textNode('span',thematicTitle,'ld-row-title');
      const preview=miniModes?lessonVisualImage(item.global,true):null;
      if(preview){
        const titleRow=document.createElement('span');
        Object.assign(titleRow.style,{display:'flex',alignItems:'center',gap:'8px',minWidth:'0'});
        titleRow.append(preview,label);detail.append(titleRow,meta);
      }else detail.append(label,meta);
      const glyph = document.createElement('span');
      glyph.className = 'ld-play-glyph' + (!unlocked ? ' ld-locked' : '');
      glyph.append(lessonMiniIcon(unlocked ? 'play' : 'lock'));
      play.append(number, detail, glyph);
      if (unlocked) {
        play.setAttribute('aria-controls', slot.id);
        play.setAttribute('aria-expanded', 'false');
      }
      row.append(play, slot);
      rows.appendChild(row);
    });
    if (shown.length) list.append(rows);
    paintLessonProgress();
    if (!miniActive()) list.append(lessonVoiceCredit());
    if (v7PendingTrial) {
      v7PendingTrial = false;
      list.querySelector('[data-global="1"] .learning-watch')?.click();
    }
  }

  async function startLessonPractice(onlyList = null, block = activeLessonBlock) {
    if (waitingForMiniKeys(() => startLessonPractice(onlyList, block))) return;
    const tx = lessonCopy();
    const chosen = lessonCatalog.practice.filter(q => q.block === block);
    if (!onlyList && !chosen.length) return;
    const previous = currentSession;
    const originalsByNumber = new Map();
    const requestBlock = activeLessonBlock;
    if (!onlyList) {
      try {
        const tickets = [...new Set(chosen.map(q => q.ticket_number))];
        const originals = (await Promise.all(tickets.map(ticket => getTicketQuestions(ticket) || loadPublicTicket(ticket)))).flat();
        for (const item of originals) originalsByNumber.set(item.number, item);
      } catch { alert(tx.error); return; }
      if (previous !== currentSession || requestBlock !== activeLessonBlock || (viewLessons.hidden && !previous?.lessonBlock)) return;
    }
    const questions = onlyList || chosen.map(q => {
      const original = originalsByNumber.get(q.number);
      if (miniActive() && (q.number === 320 || q.number === 444)) {
        if (!original || original.source_global_id !== q.sourceId) return null;
        return { ...q, ...original };
      }
      return { ...q, image: original?.image || '' };
    });
    if (questions.some(q => !q)) { alert(tx.error); return; }
    if (questions.some(q => q.needsImage && !q.image)) { alert(tx.error); return; }
    currentSession = {
      lessonBlock: block, mode: onlyList ? 'errors' : 'lesson-test', ticketIndex: null,
      title: onlyList ? tx.review : tx.test.replace('1', String(block)), modeLabel: tx.block + ' ' + String(block).padStart(2, '0'), questions,
      answers: {}, revealed: {}, index: 0, startedAt: Date.now(), finished: false, examEndsAt: null
    };
    showView('quiz');
    renderSessionChrome();
    renderQuestion();
  }

  function hasAccess() {
    return accessState.active === true && Number.isFinite(Date.parse(accessState.until)) && Date.parse(accessState.until) > Date.now();
  }

  function isTicketUnlocked(ticketNumber) {
    const number = Number(ticketNumber);
    return Number.isInteger(number) && number >= 1
      && number <= TICKET_SIZES.length;
  }

  function getTicketQuestions(ticketNumber) {
    if (!isTicketUnlocked(ticketNumber)) return null;
    const number = Number(ticketNumber);
    const bankTicket = !fullQuestionBank || hasAccess() ? TICKETS[number - 1] : null;
    return bankTicket || publicTickets.get(number) || null;
  }

  const auditedTickets = new Set([16, 23, 29, 31, 41, 44, 48, 49, 50, 54, 55, 56, 61, 62, 64, 65]);
  function loadPublicTicket(number) {
    if (publicTickets.has(number)) return Promise.resolve(publicTickets.get(number));
    if (publicTicketRequests.has(number)) return publicTicketRequests.get(number);
    const request = fetch('./question-tickets/open-1/' + number + '.json' + (number === 1 ? '?v=first-explanations-1' : auditedTickets.has(number) ? '?v=audit-r1' : ''))
      .then(response => {
        if (!response.ok) throw new Error('Ticket unavailable');
        return response.json();
      }).then(data => {
        const questions = data?.questions;
        if (data?.number !== number || !Array.isArray(questions)
          || questions.length !== TICKET_SIZES[number - 1]
          || questions.some(q => !q || q.ticket_number !== number || !Array.isArray(q.options))
          || new Set(questions.map(q => q.number)).size !== questions.length) {
          throw new Error('Invalid ticket');
        }
        publicTickets.set(number, questions);
        return questions;
      }).finally(() => publicTicketRequests.delete(number));
    publicTicketRequests.set(number, request);
    return request;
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
    v7Ui?.paint();
    const copy = miniCopy[activeLang];
    $('miniReviewLabel').textContent = hasAccess() ? copy.review : copy.reviewLocked;
    const guide = $('speedGuide');
    if (guide?.open) {
      guide.dataset.pro = hasAccess() ? 'yes' : 'no';
      if (!hasAccess()) for (const summary of guide.querySelectorAll('summary[data-guide-paid]')) {
        const card = summary.parentElement;
        guidePending.get(card)?.abort();
        guidePending.delete(card);
        card.open = false;
        card.querySelector('.guide-topic-body')?.replaceChildren();
      }
    }
    renderLessons();
    renderMiniReferral();
    const label = $('premiumStatusText');
    if (!label) return;
    if (hasAccess()) label.textContent = at('accessUntil', formatAccessDate(accessState.until), accessState.daysLeft || 0);
    else if (accessState.status === 'pending') label.textContent = at('pendingCheck');
    else if (accessState.status === 'checking') label.textContent = at('accessChecking');
    else label.textContent = at('freeStatus');
  }

  async function refreshAccess({ manual = false } = {}) {
    const request = ++referralRequest;
    miniReferral = null;
    const telegram = getTelegramWebApp();
    const initData = typeof telegram?.initData === 'string' ? telegram.initData : '';
    if (!telegram || !initData) {
      accessState = { status: 'not-telegram', active: false, until: null, daysLeft: 0, notice: '' };
      renderAccessStatus(); renderSubscriptionUI();
      return false;
    }
    if (!CONFIG.API_URL || String(CONFIG.API_URL).includes('YOUR-WORKER')) {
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
      const baseUrl = String(CONFIG.API_URL).replace(/\/$/, '');
      const response = await fetch(`${baseUrl}/access`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData }),
        ...(controller ? { signal: controller.signal } : {})
      });
      const data = await response.json();
      const gate = $('channelGate');
      if (response.status === 403 && data.error === 'channel_subscription_required') {
        const [title, join, check] = {
          ru: ['Подпишитесь на канал TurboTest', 'Подписаться', 'Проверить подписку'],
          uz: ['TurboTest kanaliga obuna bo‘ling', 'Obuna bo‘lish', 'Obunani tekshirish'],
          uz_cyrl: ['TurboTest каналига обуна бўлинг', 'Обуна бўлиш', 'Обунани текшириш']
        }[activeLang];
        $('channelGateTitle').textContent = title;
        $('channelGateJoin').textContent = join;
        $('channelGateCheck').textContent = check;
        accessState = { status: 'free', active: false, until: null, daysLeft: 0 };
        if (!gate.open) gate.showModal();
        return false;
      }
      if (!response.ok) throw new Error(`access API ${response.status}`);
      if (gate.open) gate.close();
      const isActive = data.status === 'pro' || data.active === true;
      const isPending = data.status === 'pending';
      if (typeof data.active !== 'boolean' && !['free', 'pending', 'pro'].includes(data.status)) throw new Error('invalid access response');
      if (miniActive() && request === referralRequest && data.status === 'free' && !isActive) {
        miniReferral = data.referral || null;
      }
      accessState = {
        status: isActive ? 'active' : (isPending ? 'pending' : 'free'), active: isActive, pending: isPending,
        until: data.until || null, daysLeft: Math.max(0, Number(data.daysLeft) || 0),
        notice: ''
      };
      if (fullQuestionBank && !hasAccess()) void ensureQuestions(true, false);
      if (currentSession && viewQuiz.style.display !== 'none') renderQuestion();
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

  function trackAnalytics(event) {
    const initData = getTelegramWebApp()?.initData;
    if (typeof initData !== 'string' || !initData || !CONFIG.API_URL) return;
    void fetch(`${String(CONFIG.API_URL).replace(/\/$/, '')}/api/analytics`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({event,initData}), keepalive:true
    }).catch(() => {});
  }

  function openSubscription(ticketNumber) {
    trackAnalytics('pro');
    if (miniActive() && $('subscriptionModal').hidden) {
      miniProTrigger = document.activeElement === document.body ? null : document.activeElement;
    }
    if (Number.isInteger(Number(ticketNumber))) pendingLockedTicket = Number(ticketNumber);
    receiptFormOpen = false;
    selectedTariffCode = '';
    promoQuote = null;
    promoFeedback = '';
    $('subscriptionModal').hidden = false;
    document.body.classList.add('subscription-open');
    setMiniDialogOpen(true);
    renderSubscriptionUI();
    if (miniActive()) $('subscriptionModal').querySelector('.subscription-dialog').scrollTop = 0;
    $('btnCloseSubscription').focus();
  }

  function closeSubscription() {
    $('subscriptionModal').hidden = true;
    document.body.classList.remove('subscription-open');
    receiptFormOpen = false;
    setMiniDialogOpen(false);
    if (miniActive()) {
      const trigger = miniProTrigger?.isConnected ? miniProTrigger : $('btnHeaderPro');
      trigger.focus({ preventScroll: true });
      miniProTrigger = null;
    }
  }

  function selectedTariff() {
    if (selectedTariffCode === CONFIG.PRO_PROMO.code && promoQuote?.expiresAt > Date.now()) {
      return { ...CONFIG.PRO_PROMO, promo: true };
    }
    return (Array.isArray(CONFIG.TARIFFS) ? CONFIG.TARIFFS : []).find(plan => plan.code === selectedTariffCode) || null;
  }

  function formatSum(value) {
    const currency = activeLang === 'uz_cyrl' ? 'сўм' : (activeLang === 'uz' ? 'so‘m' : 'сум');
    return `${Number(value).toLocaleString('ru-RU')} ${currency}`;
  }

  function formatCardNumber(value) {
    return String(value || '').replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
  }

  const PRO_CONTENT = {
    ru: {
      price: (months, price) => `${months} месяца за ${price}`,
      label: 'В подписку входят:',
      tickets: 'Разбор каждого вопроса: почему именно этот ответ правильный.',
      videos: '130 видеоуроков уже доступны. Первые 3 бесплатно.',
      exam: `Режим экзамена: ${EXAM_QUESTIONS} вопросов за ${EXAM_MINUTES} минут.`,
      errors: 'Работа над ошибками: повторяйте вопросы, в которых ошиблись.',
      progress: 'Прогресс сохраняется. Интерфейс на русском и узбекском.',
      free: 'Все 65 билетов бесплатно.'
    },
    uz: {
      price: (months, price) => `${months} oy ${price} evaziga`,
      label: 'Obunaga quyidagilar kiradi:',
      tickets: 'Har bir savolga izoh: nega aynan shu javob to‘g‘ri?',
      videos: '130 ta videodars tayyor. Dastlabki 3 tasi bepul.',
      exam: `Imtihon rejimi: ${EXAM_MINUTES} daqiqada ${EXAM_QUESTIONS} ta savol.`,
      errors: 'Xatolar ustida ishlash: xato qilgan savollaringizni takrorlang.',
      progress: 'Natijalar saqlanadi. Interfeys rus va o‘zbek tillarida.',
      free: 'Barcha 65 ta bilet bepul.'
    },
    uz_cyrl: {
      price: (months, price) => `${months} ой ${price} эвазига`,
      label: 'Обунага қуйидагилар киради:',
      tickets: 'Ҳар бир саволга изоҳ: нега айнан шу жавоб тўғри?',
      videos: '130 та видеодарс тайёр. Дастлабки 3 таси бепул.',
      exam: `Имтиҳон режими: ${EXAM_MINUTES} дақиқада ${EXAM_QUESTIONS} та савол.`,
      errors: 'Хатолар устида ишлаш: хато қилган саволларингизни такрорланг.',
      progress: 'Натижалар сақланади. Интерфейс рус ва ўзбек тилларида.',
      free: 'Барча 65 та билет бепул.'
    }
  };

  const proOfferCopy = {
    ru: {
      terms: months => `Один платёж за ${months} месяца доступа`,
      cta: months => `Купить на ${months} месяца`,
      unavailable: 'Не удалось открыть оплату. Попробуйте снова.'
    },
    uz: {
      terms: months => `${months} oylik PRO uchun bir martalik to‘lov`,
      cta: months => `${months} oyga obuna sotib olish`,
      unavailable: 'To‘lov sahifasi ochilmadi. Qayta urinib ko‘ring.'
    },
    uz_cyrl: {
      terms: months => `${months} ойлик PRO учун бир марталик тўлов`,
      cta: months => `${months} ойга обуна сотиб олиш`,
      unavailable: 'Тўлов саҳифаси очилмади. Қайта уриниб кўринг.'
    }
  };

  function promoHeadline(content) {
    const { months, price } = CONFIG.PRO_PROMO;
    return content.price(months, formatSum(price).replaceAll(' ', ' '));
  }

  function renderProOffer(visible) {
    const offer = CONFIG.PRO_PROMO;
    const show = visible && Boolean(offer);
    $('proOffer').hidden = !show;
    if (!show) return false;
    const copy = proOfferCopy[activeLang];
    const content = PRO_CONTENT[activeLang];
    $('proOfferPrice').textContent = promoHeadline(content);
    $('proOfferLabel').textContent = miniActive() ? miniUx[activeLang].benefits : content.label;
    $('proOfferProgress').textContent = content.progress;
    $('proOfferTerms').textContent = copy.terms(offer.months);
    $('proOfferFreeText').textContent = miniActive()
      ? miniUx[activeLang].freeLine(TICKET_SIZES.length, miniBankSize) : content.free;
    const button = $('btnProOffer');
    button.textContent = copy.cta(offer.months);
    button.disabled = promoQuoteLoading;
    button.setAttribute('aria-busy', String(promoQuoteLoading));
    $('proOfferFeedback').textContent = promoFeedback === 'notTelegram' ? at('notTelegram') : copy[promoFeedback] || '';
    if (miniActive()) {
      renderMiniProBenefits($('proOfferFeatures'));
      return true;
    }
    const features = [['📚', content.tickets], ['🎥', content.videos], ['✅', content.errors], ['📝', `${miniUx[activeLang].proGuide}: ${miniUx[activeLang].guideOffer}`]];
    $('proOfferFeatures').replaceChildren(...features.map(([icon, feature]) => {
      const item = document.createElement('li');
      const marker = document.createElement('span');
      marker.className = 'pro-emoji';
      marker.setAttribute('aria-hidden', 'true');
      marker.textContent = icon;
      item.append(marker, document.createTextNode(' ' + feature));
      return item;
    }));
    return true;
  }

  async function selectProOffer() {
    if (promoQuoteLoading || hasAccess() || accessState.status === 'pending') return;
    if (!isTelegramMiniApp()) {
      promoFeedback = 'notTelegram';
      renderSubscriptionUI();
      return;
    }
    selectedTariffCode = '';
    promoQuote = null;
    promoFeedback = '';
    promoQuoteLoading = true;
    renderSubscriptionUI();
    try {
      const offer = CONFIG.PRO_PROMO;
      const base = String(CONFIG.API_URL).replace(/\/$/, '');
      const response = await fetch(`${base}/api/promo-quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: getTelegramWebApp().initData }),
        signal: AbortSignal.timeout(8000)
      });
      const data = await response.json();
      if (!response.ok || data.code !== offer.code || data.price !== offer.price
          || data.months !== offer.months || data.endsAt !== offer.endsAt
          || !(data.expiresAt > Date.now()) || !data.quote) throw new Error('promo_terms_unavailable');
      if ($('subscriptionModal').hidden || selectedTariffCode) return;
      promoQuote = data;
      selectedTariffCode = offer.code;
      trackAnalytics('requisites_shown');
    } catch {
      promoFeedback = 'unavailable';
    } finally {
      promoQuoteLoading = false;
      renderSubscriptionUI();
      if (selectedTariff()?.promo && !$('paymentPanel').hidden) {
        $('paymentPanel').scrollIntoView({ behavior: motionPreference.matches ? 'instant' : 'smooth', block: 'start' });
      }
    }
  }

  function renderSubscriptionUI() {
    const modal = $('subscriptionModal');
    if (!modal || modal.hidden) return;
    $('subscriptionTitle').textContent = miniActive() ? miniUx[activeLang].subTitle : at('subTitle');
    $('subscriptionDescription').textContent = at('subDescription');
    $('paymentTitle').textContent = at('payment');
    $('btnCopyCard').textContent = at('copyCard');
    $('cardholderLabel').textContent = at('cardholder');
    $('paymentCardNumber').textContent = formatCardNumber(CONFIG.CARD_NUMBER);
    $('paymentCardholder').textContent = CONFIG.CARDHOLDER || '';
    $('btnSendReceipt').textContent = at('sendReceipt');
    $('btnCheckAccess').textContent = at('checkAccess');
    $('btnRetryAccess').textContent = at('retry');
    $('btnSubmitReceipt').textContent = receiptSending ? at('sendingReceipt') : at('submitReceipt');
    $('btnCancelReceipt').textContent = at('cancelReceipt');
    $('receiptTitle').textContent = at('receiptTitle');
    $('receiptChooseImage').textContent = at('chooseImage');
    $('receiptFileNote').textContent = at('receiptFileNote');
    $('receiptContactLabel').textContent = at('contactLabel');
    $('receiptContact').placeholder = at('contactPlaceholder');
    const userId = telegramUserId();
    $('paymentUserId').textContent = userId ? at('userId', userId) : at('userIdMissing');

    const telegram = getTelegramWebApp();
    const inTelegram = isTelegramMiniApp();
    const active = hasAccess();
    const pending = accessState.status === 'pending';
    let notice = miniActive() ? '' : at('choosePlan');
    if (!inTelegram) notice = at('notTelegram');
    else if (active) notice = at('activeNotice', formatAccessDate(accessState.until));
    else if (pending) notice = at('pendingCheck');
    else if (accessState.status === 'error') notice = at('statusCheckFailed');
    else if (accessState.status === 'checking' || accessState.status === 'loading') notice = at('checking');
    $('subscriptionNotice').textContent = notice;
    $('subscriptionNotice').classList.toggle('is-error', accessState.status === 'error');
    $('subscriptionStatusActions').hidden = !inTelegram || !(active || pending || accessState.status === 'error');
    const allowOffer = miniActive() ? accessState.status === 'free' : !active && !pending;
    const showPromo = renderProOffer(allowOffer && !receiptFormOpen);
    $('proIncludes').hidden = active || pending || showPromo;
    $('subscriptionDescription').hidden = showPromo;
    if (miniActive()) {
      $('miniProBenefits').hidden = showPromo || active || pending || receiptFormOpen;
      if (!$('miniProBenefits').hidden) renderMiniProBenefits($('miniProFeatureList'));
    }

    const plan = selectedTariff();
    $('paymentPanel').hidden = !plan || !inTelegram || active || pending || receiptFormOpen;
    $('receiptPanel').hidden = !receiptFormOpen || !inTelegram || active || pending;
    $('btnReceiptViaBot').hidden = selectedTariffCode === CONFIG.PRO_PROMO.code;
    if (plan) {
      const amount = $('paymentAmount');
      const details = `${at(plan.duration)} · ${formatSum(plan.price)}`;
      if (miniActive()) {
        const label = document.createElement('span');
        label.textContent = miniCopy[activeLang].total;
        const total = document.createElement('strong');
        total.textContent = details;
        amount.replaceChildren(label, total);
      } else amount.textContent = details;
    }
    if (plan) $('receiptPlanSummary').textContent = `${at(plan.duration)} · ${formatSum(plan.price)}`;
    const username = String(telegram?.initDataUnsafe?.user?.username || '').trim();
    const contactWrap = $('receiptContactWrap');
    contactWrap.hidden = Boolean(username);
    $('receiptContact').required = !username;
    $('btnSubmitReceipt').disabled = receiptSending || !$('receiptImageInput').files?.[0]
      || (!username && !$('receiptContact').value.trim());
    $('btnSubmitReceipt').setAttribute('aria-busy', String(receiptSending));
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

  function openReceiptForm() {
    const plan = selectedTariff();
    const telegram = getTelegramWebApp();
    if (!plan) { $('subscriptionNotice').textContent = at('choosePlan'); return; }
    if (!isTelegramMiniApp()) { $('subscriptionNotice').textContent = at('notTelegram'); return; }
    receiptFormOpen = true;
    $('receiptFeedback').textContent = '';
    $('receiptFeedback').classList.remove('is-error');
    renderSubscriptionUI();
  }

  function checkReceiptImage(file) {
    if (!file) return at('receiptNeedImage');
    if (!String(file.type || '').startsWith('image/')) return at('receiptInvalidImage');
    if (file.size > 10 * 1024 * 1024) return at('receiptTooLarge');
    return '';
  }

  function updateReceiptImage() {
    const input = $('receiptImageInput');
    const file = input.files && input.files[0];
    const preview = $('receiptPreview');
    if (receiptPreviewUrl) URL.revokeObjectURL(receiptPreviewUrl);
    receiptPreviewUrl = '';
    preview.removeAttribute('src');
    preview.hidden = true;
    if (!file) {
      $('receiptFeedback').textContent = '';
      $('receiptFeedback').classList.remove('is-error');
      renderSubscriptionUI();
      return;
    }
    const error = checkReceiptImage(file);
    if (error) {
      input.value = '';
      $('receiptFeedback').textContent = error;
      $('receiptFeedback').classList.add('is-error');
    } else {
      receiptPreviewUrl = URL.createObjectURL(file);
      preview.src = receiptPreviewUrl;
      preview.alt = at('receiptTitle');
      preview.hidden = false;
      $('receiptFeedback').textContent = '';
      $('receiptFeedback').classList.remove('is-error');
    }
    renderSubscriptionUI();
  }

  async function imageDimensions(file) {
    if (typeof window.createImageBitmap === 'function') {
      try {
        const bitmap = await window.createImageBitmap(file);
        return { source: bitmap, width: bitmap.width, height: bitmap.height, cleanup: () => bitmap.close?.() };
      } catch {}
    }
    const url = URL.createObjectURL(file);
    try {
      const image = await new Promise((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('image decode failed'));
        element.src = url;
      });
      return { source: image, width: image.naturalWidth, height: image.naturalHeight, cleanup: () => URL.revokeObjectURL(url) };
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }

  async function compressReceiptImage(file) {
    const image = await imageDimensions(file);
    try {
      const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas unavailable');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image.source, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(value => value ? resolve(value) : reject(new Error('image compression failed')), 'image/jpeg', .8);
      });
      if (blob.size > 5 * 1024 * 1024) throw new Error('compressed image too large');
      const baseName = String(file.name || 'receipt').replace(/\.[^.]+$/, '') || 'receipt';
      return { blob, name: `${baseName}.jpg` };
    } finally { image.cleanup(); }
  }

  async function submitReceipt() {
    if (receiptSending) return;
    const telegram = getTelegramWebApp();
    const initData = typeof telegram?.initData === 'string' ? telegram.initData : '';
    const userId = telegramUserId();
    const plan = selectedTariff();
    const file = $('receiptImageInput').files?.[0];
    const username = String(telegram?.initDataUnsafe?.user?.username || '').trim();
    const contact = $('receiptContact').value.trim();
    const fileError = checkReceiptImage(file);
    if (fileError) {
      $('receiptFeedback').textContent = fileError;
      $('receiptFeedback').classList.add('is-error');
      return;
    }
    if (!plan || !initData || !userId || !CONFIG.API_URL) {
      $('receiptFeedback').textContent = at('receiptError');
      $('receiptFeedback').classList.add('is-error');
      return;
    }
    if (!username && !contact) {
      $('receiptFeedback').textContent = at('contactRequired');
      $('receiptFeedback').classList.add('is-error');
      return;
    }

    receiptSending = true;
    $('receiptFeedback').textContent = '';
    $('receiptFeedback').classList.remove('is-error');
    renderSubscriptionUI();
    try {
      let compressed;
      try { compressed = await compressReceiptImage(file); }
      catch {
        if (file.size <= 5 * 1024 * 1024 && ['image/jpeg', 'image/png'].includes(file.type)) compressed = { blob: file, name: file.name || 'receipt.jpg' };
        else throw new Error('image_processing_failed');
      }
      const form = new FormData();
      form.append('photo', compressed.blob, compressed.name);
      form.append('tariff_id', plan.code);
      if (plan.promo) form.append('promo_quote', promoQuote.quote);
      form.append('username', username || contact);
      form.append('contact', username ? '' : contact);
      form.append('user_id', userId);
      form.append('initData', initData);
      const response = await fetch(`${String(CONFIG.API_URL).replace(/\/$/, '')}/receipt`, { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (response.status === 409 && data.error === 'receipt_pending') {
        accessState = { status: 'pending', active: false, pending: true, until: null, daysLeft: 0, notice: '' };
        receiptFormOpen = false;
        renderAccessStatus();
        return;
      }
      if (!response.ok) throw new Error(data.error || `receipt_api_${response.status}`);
      if (data.status !== 'pending' && data.pending !== true) throw new Error('invalid receipt response');
      accessState = { status: 'pending', active: false, pending: true, until: null, daysLeft: 0, notice: '' };
      receiptFormOpen = false;
      if (receiptPreviewUrl) URL.revokeObjectURL(receiptPreviewUrl);
      receiptPreviewUrl = '';
      $('receiptPreview').removeAttribute('src');
      $('receiptPreview').hidden = true;
      $('receiptImageInput').value = '';
      renderAccessStatus();
      renderSubscriptionUI();
      $('subscriptionNotice').textContent = at('receiptSent');
    } catch (error) {
      const key = ({receipt_rate_limit:'receiptRateLimit', invalid_init_data:'receiptSessionExpired', receipt_delivery_failed:'receiptDeliveryFailed', image_processing_failed:'receiptInvalidFile', image_required:'receiptInvalidImage', image_too_large:'receiptTooLarge', promo_quote_invalid:'receiptSessionExpired', contact_required:'contactRequired'})[error?.message] || 'receiptError';
      $('receiptFeedback').textContent = at(key);
      $('receiptFeedback').classList.add('is-error');
    } finally {
      receiptSending = false;
      renderSubscriptionUI();
      if (accessState.status === 'pending' && !receiptFormOpen) $('subscriptionNotice').textContent = at('receiptSent');
    }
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
    const total = TICKET_SIZES[ticketIndex] ?? 0;
    const rec = progress.tickets[String(ticketIndex)];
    if (!rec || !total) return { status: 'none', correct: 0, wrong: 0, answered: 0, total };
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
    const t = getTicketQuestions(ticketIndex + 1);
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
    renderMiniHome();
    const questionCount = QUESTION_COUNT;
    const ticketSizes = TICKET_SIZES;
    $('statTotal').textContent = String(questionCount);
    const solved = Object.values(progress.tickets).filter(t => t && t.answeredCount >= t.total && t.total > 0).length;
    $('statSolved').textContent = String(solved);
    $('statErrors').textContent = String(progress.wrongNumbers.length);
    const answerRecords = Object.values(progress.answers || {});
    const answered = answerRecords.length;
    const correct = answerRecords.filter(answer => answer && answer.correct).length;
    $('statAnswered').textContent = String(answered);
    const accuracy = answered ? Math.round(correct / answered * 100) : 0;
    $('statAccuracy').textContent = `${accuracy}%`;
    $('heroAccuracy').textContent = `${accuracy}%`;
    $('heroQuestionCount').textContent = String(questionCount);
    $('heroTicketCount').textContent = String(ticketSizes.length);
    const accuracyFill = $('homeAccuracyFill');
    const accuracyTrack = $('homeAccuracyProgress');
    if (accuracyFill) accuracyFill.style.width = `${accuracy}%`;
    if (accuracyTrack) accuracyTrack.setAttribute('aria-valuenow', String(accuracy));

    ticketsMeta.textContent = t('ticketsMeta', ticketSizes.length, questionCount);

    const focusedTicket = document.activeElement?.id;
    const freeTicketsGrid = $('freeTicketsGrid');
    freeTicketsGrid.replaceChildren();
    ticketsGrid.innerHTML = '';
    ticketSizes.forEach((size, i) => {
      const st = ticketStatus(i);
      const unlocked = isTicketUnlocked(i + 1);
      const btn = document.createElement('button');
      btn.id = 'ticket-card-' + (i + 1);
      btn.className = `ticket-card status-${st.status === 'none' ? 'new' : st.status}`;
      btn.classList.toggle('is-locked', !unlocked);
      if (st.status === 'perfect') btn.classList.add('status-perfect');
      else if (st.status === 'errors') btn.classList.add('status-errors');
      else if (st.status === 'started') btn.classList.add('status-started');

      let statusHtml = '';
      if (!unlocked) statusHtml = 'PRO';
      else if (st.status === 'perfect') statusHtml = `<span class="dot"></span>${t('perfect')}`;
      else if (st.status === 'errors') statusHtml = `<span class="dot"></span>${st.wrong} ${t('errorsWord').toLowerCase()}`;
      else if (st.status === 'started') statusHtml = `<span class="dot"></span>${t('started')} (${st.answered}/${st.total})`;
      else statusHtml = ({ru:'Бесплатно',uz:'Bepul',uz_cyrl:'Бепул'})[activeLang];

      btn.innerHTML = `
        <span class="ticket-num">${t('ticket')} ${i + 1}</span>
        <svg class="ticket-access-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="${unlocked ? 'M9 10V7a4 4 0 0 1 7.5-2' : 'M8 10V7a4 4 0 0 1 8 0v3'}"/></svg>
        <span class="ticket-range">${size} ${t('questionsN')}</span>
        <span class="ticket-status">${statusHtml}</span>
      `;
      btn.setAttribute('aria-label', unlocked ? t('ticketN', i + 1) : at('lockedTicket', i + 1));
      btn.addEventListener('click', () => {
        if (!isTicketUnlocked(i + 1)) { pendingLockedTicket = i + 1; openSubscription(i + 1); return; }
        startTicket(i);
      });
      const grid = i < FREE_TICKET_COUNT ? freeTicketsGrid : ticketsGrid;
      grid.appendChild(btn);
    });
    v7Ui?.restyleTickets();
    v7Ui?.paint();
    if (/^ticket-card-[1-9]\d?$/.test(focusedTicket || '') && !$('channelGate').open) {
      $(focusedTicket)?.focus({ preventScroll: true });
    }
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }
  // ---------- Search ----------
  const guidePending = new Map();
  const guideStatusCopy = () => ({
    ru: { busy: 'Загружаем…', failure: 'Памятка не загрузилась.', retry: 'Повторить' },
    uz: { busy: 'Yuklanmoqda…', failure: 'Eslatma yuklanmadi.', retry: 'Qayta urinish' },
    uz_cyrl: { busy: 'Юкланмоқда…', failure: 'Эслатма юкланмади.', retry: 'Қайта уриниш' }
  }[activeLang]);
  function openSpeedGuide() {
    const guide = $('speedGuide');
    guide.dataset.pro = hasAccess() ? 'yes' : 'no';
    if (!guide.open) guide.showModal();
    updateTelegramBackButton(document.documentElement.dataset.miniView);
  }
  function privateGuideBody(topic, data) {
    const text = (tag, value) => {
      const node = document.createElement(tag);
      node.textContent = value; return node;
    };
    if (!Array.isArray(data) || !data.length || data.length > 8) throw Error('Guide data');
    const content = document.createDocumentFragment();
    let group=0;
    for(const block of data){
      if (typeof block?.paragraph === 'string' && block.paragraph.length <= 1500){content.append(text('p',block.paragraph));continue;}
      if (typeof block?.heading !== 'string' || !Array.isArray(block.rows) || !block.rows.length || block.rows.length > 16) throw Error('Guide rules');
      const section = document.createElement('section');
      section.dataset.guideGroup=String(++group);
      const h = text('h3', block.heading);
      if (block.id && /^[a-z][a-z0-9-]{0,32}$/i.test(block.id)){h.id=block.id;section.setAttribute('aria-labelledby',block.id);}
      const list=document.createElement('dl');
      for(const rule of block.rows){
        if(typeof rule?.context!=='string'||typeof rule?.answer!=='string'||rule.context.length>1500||rule.answer.length>180)throw Error('Guide rule');
        const row=document.createElement('div');row.className='guide-rule';
        const value=document.createElement('dd');
        const m=/^(\d+(?:[.,–−-]\d+)*)(\s*)([^\d<>]+)$/u.exec(rule.answer);
        if(m){
          value.dataset.guideNumeric=''; if (m[1].includes('–')) value.dataset.guideRange=''; if (/^[%°]$/u.test(m[3])) value.dataset.guideSymbol='';
          const number=text('span',m[1].replace(/(?<=\d)–(?=\d)/g,' – ')),unit=text('span',m[3]);
          number.className='guide-amount';unit.className='guide-unit';
          value.append(number,document.createTextNode(m[2]),unit);
        }else{
          const compound=/^(\d+(?:[.,–−-]\d+)*)(\s+)(m)(\s*\/\s*)(\d+(?:[.,–−-]\d+)*)(\s+)(m)$/u.exec(rule.answer);
          if(compound){
            value.dataset.guideCompound='';
            const pair=(n,space,u)=>{
              const group=document.createElement('span');group.className='guide-inline-pair';
              const amount=text('span',n),unit=text('span',u);
              amount.className='guide-amount';unit.className='guide-unit';
              group.append(amount,document.createTextNode(space),unit);return group;
            };
            value.append(pair(compound[1],compound[2],compound[3]),text('span',compound[4]),pair(compound[5],compound[6],compound[7]));
          }else value.textContent=rule.answer;
        }
        row.append(text('dt',rule.context),value);list.append(row);
      }
      section.append(h,list);content.append(section);
    }
    topic.replaceChildren(content);
  }
  async function loadPrivateGuide(card) {
    const guide = $('speedGuide');
    const summary = card.querySelector('summary[data-guide-paid]');
    const slot = card.querySelector('.guide-topic-body');
    const topic = Number(summary?.dataset.guidePaid);
    if(!summary || !slot || !guide.open || !card.open || guidePending.has(card)) return;
    if(!hasAccess()){card.open=false;return;}
    const initData = getTelegramWebApp()?.initData;
    const copy = guideStatusCopy();
    if(!initData || !CONFIG.API_URL){card.open=false;return;}
    const ctrl=new AbortController();
    const timeout=window.setTimeout(()=>ctrl.abort(),8000);
    guidePending.set(card,ctrl);
    const status=document.createElement('p');
    status.className='guide-load';status.setAttribute('role','status');status.textContent=copy.busy;
    slot.replaceChildren(status);
    try{
      const reply=await fetch(String(CONFIG.API_URL).replace(/\/$/,'')+'/api/cheat-sheets',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({initData,topic}),cache:'no-store',signal:ctrl.signal
      });
      if(!guide.open||!card.open||guidePending.get(card)!==ctrl)return;
      if(reply.status===401||reply.status===403){
        guide.close(); openSubscription(); return;
      }
      if(!reply.ok)throw Error('Guide request');
      const body=await reply.json();
      if(body?.version!==1||body?.topic!==topic)throw Error('Guide response');
      if(guide.open&&card.open&&guidePending.get(card)===ctrl&&hasAccess())privateGuideBody(slot,body.content);
    } catch {
      if(guide.open&&card.open&&guidePending.get(card)===ctrl){
        status.textContent=copy.failure;
        const retry=document.createElement('button');retry.type='button';retry.className='btn btn-secondary guide-retry';retry.textContent=copy.retry;
        retry.addEventListener('click',()=>void loadPrivateGuide(card));
        slot.replaceChildren(status,retry);
      }
    } finally {
      window.clearTimeout(timeout);
      if(guidePending.get(card)===ctrl)guidePending.delete(card);
    }
  }
  function bindPrivateGuide() {
    const guide = $('speedGuide');
    const paid = [...guide.querySelectorAll('summary[data-guide-paid]')];
    const clear = card => {
      guidePending.get(card)?.abort();guidePending.delete(card);
      card.querySelector('.guide-topic-body')?.replaceChildren();
    };
    for(const summary of paid){
      const card=summary.parentElement;
      summary.addEventListener('click',event=>{
        if(!hasAccess()){
          event.preventDefault();guide.close();openSubscription();
        }
      });
      card.addEventListener('toggle',()=>{if(card.open&&guide.open)void loadPrivateGuide(card);else clear(card);});
    }
    const emptyPaid = () => {
      for(const summary of paid){const card=summary.parentElement;card.open=false;clear(card);}
    };
    guide.addEventListener('close',()=>{
      emptyPaid();updateTelegramBackButton(document.documentElement.dataset.miniView);
    });
    window.addEventListener('pagehide',()=>{
      if(guide.open)guide.close();
      emptyPaid();
    });
  }

  function bindGlobal() {
    $('speedGuideOpen').addEventListener('click', openSpeedGuide);
    bindPrivateGuide();
    $('btnExplanationPro').addEventListener('click', () => openSubscription());
    const explanationPlayer = $('izohAudio');
    const explanationButton = $('izohAudioButton');
    explanationButton.addEventListener('click', async () => {
      if (!hasAccess() || explanationAudioQuestion === null || explanationAudioRequest) return;
      if (!explanationPlayer.paused) {
        explanationPlayer.pause();
        return;
      }
      if (!explanationPlayer.hasAttribute('src')) {
        const controller = new AbortController();
        explanationAudioRequest = controller;
        try {
          const base = String(CONFIG.API_URL).replace(/\/$/, '');
          const response = await fetch(base + '/api/explanation-audio', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: explanationAudioQuestion, initData: getTelegramWebApp()?.initData }),
            signal: controller.signal
          });
          if (!response.ok) throw new Error('Audio unavailable');
          const audio = await response.blob();
          if (controller.signal.aborted || !hasAccess()) return;
          explanationAudioUrl = URL.createObjectURL(audio);
          explanationPlayer.src = explanationAudioUrl;
        } catch {
          if (!controller.signal.aborted) explanationButton.hidden = true;
          return;
        } finally {
          if (explanationAudioRequest === controller) explanationAudioRequest = null;
        }
      }
      explanationPlayer.play().catch(() => {});
    });
    for (const event of ['playing', 'pause', 'ended', 'emptied']) {
      explanationPlayer.addEventListener(event, () => {
        explanationButton.setAttribute('aria-pressed', String(
          Boolean(explanationPlayer.currentSrc) && !explanationPlayer.paused && !explanationPlayer.ended
        ));
      });
    }
    explanationPlayer.addEventListener('error', () => {
      if (explanationPlayer.hasAttribute('src')) explanationButton.hidden = true;
    });
    $('goHome').addEventListener('click', () => goHome());
    $('btnExam').addEventListener('click', startExam);
    document.querySelectorAll('[data-nav]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (currentSession && document.body.classList.contains('is-quiz')) return;
      ticketOpenRequest++;
      $('questionsStatus').hidden = true;
      selectNavPage(link.dataset.nav);
    }));
    window.addEventListener('pagehide', () => {
      $('izohAudio').pause();
      closeLessonMedia();
      if (currentSession && !currentSession.finished) saveMiniDraft(currentSession);
    });
    $('btnRandomTicket').addEventListener('click', startRandomTicket);
    $('btnMyErrors').addEventListener('click', () => startErrorsMode());
    $('btnOpenSubscription').addEventListener('click', () => openSubscription());
    $('btnHeaderPro').addEventListener('click', () => openSubscription());
    $('btnProOffer').addEventListener('click', selectProOffer);
    $('btnCloseSubscription').addEventListener('click', closeSubscription);
    $('btnCopyCard').addEventListener('click', copyPaymentCard);
    $('btnSendReceipt').addEventListener('click', openReceiptForm);
    $('btnCheckAccess').addEventListener('click', checkAccessFromDialog);
    $('btnRetryAccess').addEventListener('click', checkAccessFromDialog);
    $('btnSubmitReceipt').addEventListener('click', submitReceipt);
    $('btnReceiptViaBot').addEventListener('click', () => {
      const username = String(CONFIG.BOT_USERNAME || '').replace(/^@/, '');
      const plan = selectedTariff();
      if (!/^[A-Za-z0-9_]{5,32}$/.test(username) || !plan || !/^tariff_(7|14|30|90)$/.test(plan.code)) return;
      const url = `https://t.me/${username}?start=${encodeURIComponent(plan.code)}`;
      const telegram = getTelegramWebApp();
      if (typeof telegram?.openTelegramLink === 'function') { try { telegram.openTelegramLink(url); return; } catch {} }
      window.open(url, '_blank', 'noopener,noreferrer');
    });
    $('btnCancelReceipt').addEventListener('click', () => {
      receiptFormOpen = false;
      renderSubscriptionUI();
    });
    $('receiptImageInput').addEventListener('change', updateReceiptImage);
    $('receiptContact').addEventListener('input', renderSubscriptionUI);
    $('subscriptionModal').addEventListener('click', event => {
      if (event.target === $('subscriptionModal')) closeSubscription();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && lessonMedia && $('subscriptionModal').hidden) {
        const target = lessonMedia.button;
        closeLessonMedia();
        target.focus({ preventScroll: true });
        event.preventDefault();
        return;
      }
      if (event.key === 'Escape' && !$('subscriptionModal').hidden) closeSubscription();
      if (event.key === 'Escape') $('langSwitch').open = false;
    });
    document.addEventListener('click', event => {
      if (!$('langSwitch').contains(event.target)) $('langSwitch').open = false;
    });
    $('themeToggle').addEventListener('click', toggleTheme);

    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        activeLang = btn.dataset.lang;
        $('langSwitch').open = false;
        writeStorage(LANG_KEY, activeLang);
        syncLangButtons();
        applyI18n();
        if (!viewHome.style.display || viewHome.style.display !== 'none') { renderHome(); }
        if (currentSession) {
          if (currentSession.finished && miniActive()) { finishSession(currentSession._lastTimeUp || false, { preview: true }); }
          else if (currentSession.finished) { showResult(currentSession._lastTimeUp || false); }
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
      if (currentSession?.lessonBlock) return returnToLessons();
      goHome(currentSession?.mode === 'marathon' ? 'home' : (miniActive() ? document.documentElement.dataset.miniPage : 'home'));
    });
    $('prevQ').addEventListener('click', () => goToQuestion(currentSession.index - 1));
    $('nextQ').addEventListener('click', () => {
      if (!currentSession) return;
      if (currentSession.mode === 'marathon' && !currentSession.revealed[currentSession.index]) return;
      if (currentSession.index < currentSession.questions.length - 1) {
        goToQuestion(currentSession.index + 1);
      } else {
        finishSession();
      }
    });

    $('lessonMarkDifficult').addEventListener('click', () => {
      const s = currentSession;
      const q = s?.lessonBlock && s.questions[s.index];
      if (!q) return;
      const progress = lessonProgress();
      if (progress.difficult.has(q.number)) progress.difficult.delete(q.number); else progress.difficult.add(q.number);
      saveLessonProgress(progress);
      $('lessonList').dataset.signature = '';
      setDifficultLabel(s, q);
    });
    $('lessonResultVideos').addEventListener('click', openLessonResultVideos);
    $('lessonNextBlock').addEventListener('click', openNextLessonBlock);
    $('btnRetry').addEventListener('click', retrySession);
    $('btnRetryErrors').addEventListener('click', retryOnlyErrors);
    $('btnShareResult').addEventListener('click', shareResult);
    $('btnResultHome').addEventListener('click', () => currentSession?.lessonBlock ? returnToLessons() : goHome(currentSession?.mode === 'marathon' ? 'home' : (miniActive() ? 'tickets' : 'home')));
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

    if (!DATA || (hasAccess() && !fullQuestionBank)) {
      searchResults.textContent = QUESTION_STATUS[activeLang][0];
      void ensureQuestions();
      return;
    }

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
    results = results.filter(item => isTicketUnlocked(item.ticket_index + 1)).slice(0, 60);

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
  let navAnimation;

  function selectNavPage(page) {
    const views = { home: viewHome, lessons: viewLessons, autodrom: viewAutodrom };
    if (v7Ui) {
      views.guides = $('view-guides'); views.profile = $('view-profile');
      if (page === 'progress') page = 'profile';
    }
    const previous = !viewLessons.hidden ? 'lessons' : !viewAutodrom.hidden ? 'autodrom' : 'home';
    const next = Object.hasOwn(views, page) ? page : 'home';
    const changedView = previous !== next;
    const scrollBehavior = motionPreference.matches ? 'instant' : 'smooth';
    const mobileNav = document.querySelector('.mobile-nav');
    mobileNav.style.setProperty('--nav-index', navPages.indexOf(page));
    document.querySelectorAll('nav [data-nav]').forEach(link => {
      const active = link.dataset.nav === page;
      link.classList.toggle('nav-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (miniActive()) {
      const root = document.documentElement;
      if (root.dataset.miniPage === page && root.dataset.miniView === next) {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
        return;
      }
      root.dataset.miniPage = page;
      showView(next, 'instant');
      return;
    }

    if (changedView) {
      showView(next, 'instant');
      const incoming = views[next];
      navAnimation?.cancel();
      if (!motionPreference.matches) {
        navAnimation = incoming.animate(
          [{ opacity: 0, transform: 'translateY(11px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 200, easing: 'ease-out' }
        );
      }
    }
    if (page === 'tickets' || page === 'progress') {
      const target = page === 'tickets' ? $('freeTickets') : $('heroStats');
      target.scrollIntoView({ behavior: changedView ? 'instant' : scrollBehavior });
    } else if (!changedView) {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    }
  }

  function returnToLessons() {
    currentSession = null;
    selectNavPage('lessons');
  }

  function showView(name, scrollBehavior = 'smooth') {
    if (v7Ui) {
      viewQuiz.toggleAttribute('data-v7-marathon',name==='quiz' && currentSession?.mode==='marathon');
      v7Ui.show(document.documentElement.dataset.miniPage, name);
      if (name !== 'lessons') v7PendingTrial = false;
    }
    if (name !== 'quiz') { stopQuestionVoice(true); setExplanationAudio(null); }
    if (name !== 'lessons') closeLessonMedia();
    if (miniActive()) {
      document.documentElement.dataset.miniView = name;
      if (name === 'quiz') document.querySelector('.mini-jump').open = false;
    }
    viewLessons.hidden = name !== 'lessons';
    if (name === 'lessons') renderLessons();
    viewAutodrom.hidden = name !== 'autodrom';
    document.body.classList.toggle('is-autodrom', name === 'autodrom');
    viewHome.style.display = name === 'home' ? '' : 'none';
    viewQuiz.style.display = name === 'quiz' ? '' : 'none';
    viewResult.style.display = name === 'result' ? '' : 'none';
    document.body.classList.toggle('is-quiz', name === 'quiz' || name === 'result');
    updateTelegramBackButton(name);
    window.scrollTo({ top: 0, behavior: miniActive() && motionPreference.matches ? 'instant' : scrollBehavior });
    if (miniActive()) {
      const homeScreens = {
        home: '.mini-home', tickets: '.mini-tickets-title, #freeTickets',
        progress: '.home-progress'
      };
      const screens = {
        home: homeScreens[document.documentElement.dataset.miniPage],
        lessons: '#view-lessons', autodrom: '#view-autodrom',
        quiz: '#questionCard', result: '#resultCard'
      };
      document.querySelectorAll(screens[name] || '#view-home').forEach(element => animateMiniContent(element));
    }
  }

  function goHome(page = 'home') {
    ticketOpenRequest++;
    $('questionsStatus').hidden = true;
    stopTimer();
    if (currentSession && !currentSession.finished) saveMiniDraft(currentSession);
    currentSession = null;
    renderHome();
    if (miniActive()) selectNavPage(page);
    else showView('home');
  }

  // ---------- Session ----------
  async function startTicket(ticketIndex, jumpToNumber, draft = null) {
    if (waitingForMiniKeys(() => startTicket(ticketIndex, jumpToNumber, draft))) return;
    const number = ticketIndex + 1;
    if (!isTicketUnlocked(number)) { pendingLockedTicket = number; openSubscription(number); return; }
    const opening = ++ticketOpenRequest;
    const previousSession = currentSession;
    const status = $('questionsStatus');
    const stillOpening = () => opening === ticketOpenRequest && previousSession === currentSession
      && !$('channelGate').open && $('subscriptionModal').hidden;
    let ticket = getTicketQuestions(number);
    if (!ticket || (number === 1 && !hasAccess() && !publicTickets.has(number))) {
      status.hidden = false;
      status.textContent = QUESTION_STATUS[activeLang][0];
      try {
        ticket = await loadPublicTicket(number);
      } catch {
        // Keep the existing public API as a fallback if Pages assets are missing or stale.
        if (!stillOpening()) {
          if (opening === ticketOpenRequest) status.hidden = true;
          return;
        }
        if (await ensureQuestions(false, false)) ticket = getTicketQuestions(number);
      }
      if (!stillOpening()) {
        if (opening === ticketOpenRequest) status.hidden = true;
        return;
      }
    }
    if (!ticket?.length) {
      status.textContent = QUESTION_STATUS[activeLang][1];
      return;
    }
    status.hidden = true;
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
    if (miniActive() && draft?.ticketIndex === ticketIndex) {
      if (Number.isInteger(draft.index) && questions[draft.index]) currentSession.index = draft.index;
      if (Number.isFinite(draft.elapsedMs) && draft.elapsedMs >= 0) {
        currentSession.startedAt -= draft.elapsedMs;
      }
      for (const [index, answer] of Object.entries(draft.answers)) {
        if (!/^\d+$/.test(index) || !questions[index] || !Number.isInteger(answer)
            || answer < 0 || answer >= getQuestionOptions(questions[index]).length) continue;
        (currentSession.answerLangs ??= {})[index] = /^[ruc]$/.test(draft.answerLangs?.[index] || '') ? draft.answerLangs[index] : answerLangCode();
        currentSession.answers[index] = answer;
        currentSession.revealed[index] = true;
      }
    }
    if (jumpToNumber) {
      const idx = questions.findIndex(q => q.number === jumpToNumber);
      if (idx >= 0) currentSession.index = idx;
    }
    showView('quiz');
    saveMiniDraft(currentSession);
    renderSessionChrome();
    renderQuestion();
  }

  function startRandomTicket() {
    if (waitingForMiniKeys(() => startRandomTicket())) return;
    if (!DATA || fullQuestionBank !== hasAccess()) return runWithQuestions(startRandomTicket);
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
    if (waitingForMiniKeys(() => startExam())) return;
    if (!DATA || fullQuestionBank !== hasAccess()) return runWithQuestions(startExam);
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
    if (waitingForMiniKeys(() => startErrorsMode(onlyList))) return;
    if (!hasAccess()) return openSubscription();
    if (!fullQuestionBank) return runWithQuestions(() => startErrorsMode(onlyList));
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
    $('quizModeLabel').textContent = s.mode === 'marathon' ? v7Module.v7Copy(activeLang).names[2] : s.modeLabel;
    $('quizTitle').textContent = s.mode === 'marathon' ? v7Module.v7Copy(activeLang).names[2] : s.title;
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
    if (v7Ui) nextQ.disabled = s.mode === 'marathon' && !s.revealed[s.index];
    renderDots();
  }

  function countCorrect(s) {
    let c = 0;
    for (const [idxStr, selected] of Object.entries(s.answers)) {
      const q = s.questions[Number(idxStr)];
      if (!q) continue;
      if (isCorrect(q, selected, answerLang(s, idxStr))) c++;
    }
    return c;
  }

  // This module is never loaded on the ordinary website. A failed download must not start a misgraded quiz.
  let miniGrader = null, miniGraderRequest = null, gradeIntent = 0;
  function waitingForMiniKeys(resume) {
    if (!miniActive() || miniGrader) return false;
    const intent = ++gradeIntent, before = currentSession, view = document.documentElement.dataset.miniView;
    miniGraderRequest ??= import('./assets/mini-v7/answer-keys-open1.js?v=1')
      .then(m => { miniGrader = m.correctOptionForQuestion; })
      .finally(() => { miniGraderRequest = null; });
    miniGraderRequest.then(() => {
      if (intent === gradeIntent && before === currentSession && view === document.documentElement.dataset.miniView) resume();
    }).catch(() => {
      if (intent !== gradeIntent) return;
      const el = $('questionsStatus'); el.hidden = false; el.textContent = QUESTION_STATUS[activeLang][1];
    });
    return true;
  }
  function correctOption(q, lang = activeLang) {
    return miniActive() ? miniGrader?.(q, lang) ?? null : q.correct_option;
  }
  function answerLang(session, index) {
    const code = miniActive() && session.answerLangs?.[index];
    return code === 'r' ? 'ru' : code === 'u' ? 'uz' : code === 'c' ? 'uz_cyrl' : activeLang;
  }
  function answerLangCode() { return activeLang === 'uz' ? 'u' : activeLang === 'uz_cyrl' ? 'c' : 'r'; }
  function isCorrect(q, selectedIndex, lang = activeLang) { return (selectedIndex + 1) === correctOption(q, lang); }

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
        b.classList.add(isCorrect(q, s.answers[i], answerLang(s, i)) ? 'answered-ok' : 'answered-bad');
      }
      b.textContent = String(i + 1);
      b.title = `${t('question')} ${i + 1}`;
      b.setAttribute('aria-label', `${t('question')} ${i + 1}`);
      b.setAttribute('aria-current', i === s.index ? 'step' : 'false');
      b.addEventListener('click', () => goToQuestion(i));
      wrap.appendChild(b);
    });
  }

  // Question narration is independent of answer explanations and only exists for Telegram Uzbek questions.
  let questionVoice = null;
  function questionVoiceCopy() {
    return activeLang === 'uz_cyrl'
      ? {listen:'Саволни тинглаш', stop:'Овозни тўхтатиш', wait:'Овоз юкланмоқда…', pro:'Савол аудиоси · PRO', retry:'Қайта уриниш'}
      : {listen:'Savolni tinglash', stop:'Ovozni to‘xtatish', wait:'Ovoz yuklanmoqda…', pro:'Savol audiosi · PRO', retry:'Qayta urinish'};
  }
  function refreshQuestionVoiceButton() {
    const state = questionVoice;
    if (!state || !state.id) return;
    const words = questionVoiceCopy();
    const locked = state.ticket !== 1 && !hasAccess();
    const playing = Boolean(state.url && !state.player.paused);
    state.label.textContent = locked ? words.pro : state.abort ? words.wait :
      playing ? words.stop : state.error ? words.retry : words.listen;
    state.glyph.setAttribute('d', locked ? 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4' :
      playing ? 'M7 7h10v10H7z' : 'M11 5 6 9H3v6h3l5 4z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12');
    state.button.setAttribute('aria-pressed', String(playing));
    state.button.setAttribute('aria-busy', String(Boolean(state.abort)));
  }
  function stopQuestionVoice(hide = false) {
    const state = questionVoice;
    if (!state) return;
    state.epoch++;
    state.abort?.abort();
    state.abort = null;
    state.player.pause();
    if (state.url) {
      state.player.removeAttribute('src');
      state.player.load();
      URL.revokeObjectURL(state.url);
      state.url = '';
    }
    state.error = false;
    if (hide) { state.row.hidden = true; state.id = ''; }
    refreshQuestionVoiceButton();
  }
  function showQuestionVoice(q) {
    const id = q?.source_global_id || q?.sourceId || '';
    const pair = /^t_([1-9]|[1-5][0-9]|6[0-5])_q_([1-9]|1[0-9]|20)$/.exec(id);
    if (!isTelegramMiniApp() || !CONFIG.API_URL || !['uz','uz_cyrl'].includes(activeLang)
        || ['t_16_q_20','t_48_q_8','t_50_q_18','t_54_q_1','t_55_q_9','t_61_q_3','t_61_q_20','t_62_q_6'].includes(id)
        || !pair || (Number(pair[1]) === 65 && Number(pair[2]) > 7)
        || typeof q.text_uz !== 'string' || !q.text_uz.trim()
        || (q.ticket_number != null && q.ticket_number !== Number(pair[1]))
        || (q.ticket_order != null && q.ticket_order !== Number(pair[2]))) {
      stopQuestionVoice(true);
      return;
    }
    if (!questionVoice) {
      const row = document.createElement('div');
      row.style.margin = '0 0 12px';
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'btn';
      Object.assign(button.style, {
        display:'inline-flex', alignItems:'center', justifyContent:'center',
        gap:'8px', minHeight:'44px', maxWidth:'100%', padding:'8px 14px',
        borderRadius:'12px', border:'1px solid #38bdf8', background:'#7dd3fc',
        color:'#082f49', fontWeight:'750', whiteSpace:'nowrap'
      });
      const svgNS = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(svgNS, 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('width', '18'); icon.setAttribute('height', '18');
      icon.setAttribute('aria-hidden', 'true'); icon.setAttribute('focusable', 'false');
      icon.setAttribute('fill', 'none'); icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '2'); icon.setAttribute('stroke-linecap', 'round');
      icon.setAttribute('stroke-linejoin', 'round'); icon.style.flexShrink = '0';
      const glyph = document.createElementNS(svgNS, 'path');
      icon.append(glyph);
      const label = document.createElement('span');
      button.append(icon, label);
      row.append(button);
      $('qText').after(row);
      const player = new Audio();
      player.preload = 'none';
      questionVoice = {row, button, label, glyph, player, epoch:0, id:'', ticket:0, text:'', lang:'', abort:null, url:'', error:false};
      button.addEventListener('click', playQuestionVoice);
      for (const event of ['playing','pause','ended']) player.addEventListener(event, refreshQuestionVoiceButton);
      $('izohAudio')?.addEventListener('playing', () => { if (questionVoice?.url || questionVoice?.abort) stopQuestionVoice(); });
      player.addEventListener('error', () => {
        if (!questionVoice?.url) return;
        stopQuestionVoice(); questionVoice.error = true; refreshQuestionVoiceButton();
      });
      document.addEventListener('visibilitychange', () => { if (document.hidden) stopQuestionVoice(); });
    }
    const state = questionVoice;
    if (state.id !== id || state.text !== q.text_uz || state.lang !== activeLang ||
        (state.ticket !== 1 && !hasAccess() && (state.abort || state.url))) {
      stopQuestionVoice();
    }
    state.id = id; state.ticket = Number(pair[1]); state.text = q.text_uz; state.lang = activeLang;
    state.row.hidden = false;
    refreshQuestionVoiceButton();
  }
  async function playQuestionVoice() {
    const state = questionVoice;
    if (!state?.id || !isTelegramMiniApp()) return;
    if (state.ticket !== 1 && !hasAccess()) { stopQuestionVoice(); openSubscription(); return; }
    if (state.abort || !state.player.paused) { stopQuestionVoice(); return; }
    $('izohAudio')?.pause();
    state.error = false;
    const epoch = state.epoch;
    if (!state.url) {
      const controller = new AbortController();
      state.abort = controller;
      refreshQuestionVoiceButton();
      try {
        const r = await fetch(String(CONFIG.API_URL).replace(/\/$/, '') + '/api/question-voice', {
          method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({questionId:state.id,questionText:state.text,language:state.lang,initData:getTelegramWebApp()?.initData}),
          signal:controller.signal
        });
        if (controller.signal.aborted || epoch !== state.epoch) return;
        if (r.status === 403 && state.ticket !== 1) { openSubscription(); return; }
        if (r.status === 409) { stopQuestionVoice(true); return; }
        if (!r.ok || !(r.headers.get('content-type') || '').startsWith('audio/mpeg')) throw new Error('Voice unavailable');
        const audio = await r.blob();
        if (controller.signal.aborted || epoch !== state.epoch || (state.ticket !== 1 && !hasAccess())) return;
        state.url = URL.createObjectURL(audio);
        state.player.src = state.url;
      } catch {
        if (!controller.signal.aborted && epoch === state.epoch) state.error = true;
        return;
      } finally {
        if (state.abort === controller) state.abort = null;
        if (epoch === state.epoch) refreshQuestionVoiceButton();
      }
    }
    if (epoch !== state.epoch || !state.url) return;
    if (state.player.ended) state.player.currentTime = 0;
    try { await state.player.play(); } catch (e) {
      // A WebView may need a second tap once the authenticated download is ready.
      if (epoch === state.epoch && e?.name !== 'NotAllowedError') {
        stopQuestionVoice(); state.error = true;
      }
    }
    if (epoch === state.epoch) refreshQuestionVoiceButton();
  }


  function renderQuestion() {
    const s = currentSession;
    if (!s) return;
    const q = s.questions[s.index];
    if (!q) return;
    const lang = answerLang(s, s.index);

    $('qBadge').textContent = miniActive() ? `${t('question')} ${s.index + 1}` : `Вопрос ${s.index + 1}`;
    $('qNumber').textContent = Number.isInteger(q.ticket_number) && Number.isInteger(q.ticket_order)
      ? `${t('ticketN', q.ticket_number)} · ${t('question')} ${q.ticket_order}`
      : (q.number ? `№ ${q.number}` : '');
    $('qText').textContent = getQuestionText(q, lang);
    showQuestionVoice(q);
    setDifficultLabel(s, q);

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
    const options = getQuestionOptions(q, lang);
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
        const correct = isCorrect(q, i, lang);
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
    const explOffer = $('explanationPro');
    explOffer.hidden = true;
    explText.hidden = false;
    if (revealed && selected !== undefined) {
      fb.style.display = '';
      const ok = isCorrect(q, selected, lang);
      banner.className = 'feedback-banner ' + (ok ? 'ok' : 'bad');
      if (miniActive() && !hasAccess()) banner.classList.add('mini-feedback-sr');
      if (ok) {
        banner.textContent = t('correct');
      } else {
        const correctIdx = (correctOption(q, lang) || 1) - 1;
        const correctText = options[correctIdx] || '';
        banner.textContent = `Неправильно. Правильный ответ: ${String.fromCharCode(65 + correctIdx)}.`;
        // also show correct text in banner for clarity
        if (correctText) banner.textContent = `Неправильно. Правильный ответ: ${String.fromCharCode(65 + correctIdx)} — ${correctText}`;
        if (miniActive()) banner.textContent = `${t('correctAnswer')} · ${String.fromCharCode(65 + correctIdx)}${correctText ? ' — ' + correctText : ''}`;
      }
      const expl = getQuestionExplanation(q, lang);
      if (expl) {
        explBox.style.display = '';
        explText.textContent = expl;
        const note = $('explanationNote');
        note.textContent = t('autoNote');
        note.style.display = q.explanation_type === 'auto' ? '' : 'none';
      } else {
        const showOffer = !hasAccess() && !isFirstTicketExplanation(q);
        explBox.style.display = showOffer && !miniActive() ? '' : 'none';
        explText.textContent = '';
        explText.hidden = true;
        explOffer.hidden = !showOffer;
        $('explanationNote').style.display = 'none';
      }
    } else {
      fb.style.display = 'none';
      banner.className = 'feedback-banner';
      banner.textContent = '';
      explBox.style.display = 'none';
    }

    if (revealed && hasAccess() && s.mode === 'ticket' && !fullQuestionBank && !questionDataRequest) {
      void ensureQuestions(true, true);
    }
    const canListen = hasAccess() && s.mode === 'ticket' && lang !== 'ru' && (byNumber.get(q.number) || q).explanation_uz
      && revealed && selected !== undefined && !isCorrect(q, selected, lang);
    setExplanationAudio(canListen ? q.number : null);
    updateProgress();
  }

  function setExplanationAudio(questionId) {
    if (questionId === explanationAudioQuestion) return;
    explanationAudioQuestion = questionId;
    explanationAudioRequest?.abort();
    explanationAudioRequest = null;
    if (explanationAudioUrl) URL.revokeObjectURL(explanationAudioUrl);
    explanationAudioUrl = null;
    const button = $('izohAudioButton');
    const player = $('izohAudio');
    player.pause();
    if (player.hasAttribute('src')) {
      player.removeAttribute('src');
      player.load();
    }
    button.hidden = true;
    button.setAttribute('aria-pressed', 'false');
    if (questionId === null) return;
    if (!explanationAudioManifest) {
      explanationAudioManifest = fetch('./audio/uz/manifest.json')
        .then(response => response.ok ? response.json() : {})
        .catch(() => ({}));
    }
    explanationAudioManifest.then(manifest => {
      if (explanationAudioQuestion === questionId && Object.hasOwn(manifest, questionId)) {
        button.hidden = false;
      }
    });
  }

  function getQuestionText(q, lang = activeLang) {
    if (lang === 'uz') return q.text_uz || q.text || '';
    if (lang === 'uz_cyrl') return q.text_uz_cyrl || q.text_uz || q.text || '';
    return q.text || '';
  }
  function getQuestionOptions(q, lang = activeLang) {
    if (lang === 'uz') return (Array.isArray(q.options_uz) && q.options_uz.length ? q.options_uz : q.options) || [];
    if (lang === 'uz_cyrl') return (Array.isArray(q.options_uz_cyrl) && q.options_uz_cyrl.length ? q.options_uz_cyrl : (Array.isArray(q.options_uz) && q.options_uz.length ? q.options_uz : q.options)) || [];
    return q.options || [];
  }
  function isFirstTicketExplanation(q) {
    return currentSession?.mode === 'ticket' && currentSession.ticketIndex === 0 && !currentSession.lessonBlock
      && q.ticket_index === 0 && q.ticket_number === 1;
  }

  function getQuestionExplanation(q, lang = activeLang) {
    if (currentSession?.lessonBlock) return ''; // This test uses the explanations inside its matching video lessons.
    if (!hasAccess() && !isFirstTicketExplanation(q)) return '';
    if (hasAccess() && fullQuestionBank) q = byNumber.get(q.number) || q;
    if (lang === 'uz') return q.explanation_uz || q.explanation || '';
    if (lang === 'uz_cyrl') return q.explanation_uz_cyrl || q.explanation_uz || q.explanation || '';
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
    if (miniActive()) (s.answerLangs ??= {})[s.index] = answerLangCode();
    s.answers[s.index] = optionIndex;
    s.revealed[s.index] = true;
    if (s.mode === 'ticket' && Number.isInteger(s.ticketIndex) && s.ticketIndex >= 0
      && s.ticketIndex < FREE_TICKET_COUNT && Object.keys(s.answers).length === s.questions.length) {
      trackAnalytics('free_ticket_completed');
    }

    const correct = isCorrect(q, optionIndex);
    if (!s.lessonBlock && s.mode !== 'marathon') markAnswer(q.number, optionIndex, correct);
    saveMiniDraft(s);
    triggerAnswerHaptic(correct);

    // if in exam mode and too many errors, we still let them continue but show status
    // (real exam rules vary; we enforce "no more than 2 mistakes" as fail condition at end)
    renderQuestion();

    animateMiniContent($('answerFeedback'), { y: 5, duration: 170 });

    // Keep the explanation visible until the user advances.
    // But provide clear next button.
  }

  function goToQuestion(index) {
    const s = currentSession;
    if (!s) return;
    if (index < 0 || index >= s.questions.length || (s.mode === 'marathon' && index > s.index && !s.revealed[s.index])) return;
    const direction = Math.sign(index - s.index);
    s.index = index;
    saveMiniDraft(s);
    renderQuestion();
    if (miniActive()) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (direction) animateMiniContent($('questionCard'), { x: 12 * direction, y: 0 });
      return;
    }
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
  function finishSession(timeUp, { preview = false } = {}) {
    const s = currentSession;
    if (!s || (s.mode === 'marathon' && Object.keys(s.answers).length !== s.questions.length)) return;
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
        if (!preview && !s.lessonBlock && s.mode !== 'marathon') markAnswer(q.number, -1, false);
      } else if (isCorrect(q, sel, answerLang(s, i))) {
        correct++;
      } else {
        wrong++;
        mistakes.push({ q, selected: sel, index: i });
      }
    });

    if (s.lessonBlock) {
      s.lessonMissed = mistakes.map(item => item.q.number);
      if (!preview) {
        const progress = lessonProgress();
        for (const q of s.questions) {
          if (s.lessonMissed.includes(q.number)) progress.errors.add(q.number); else progress.errors.delete(q.number);
        }
        saveLessonProgress(progress);
        $('lessonList').dataset.signature = '';
      }
    }
    // update ticket progress if it was a ticket
    if (!preview && s.mode === 'ticket' && s.ticketIndex !== null) {
      // For ticket progress, use the answers from this session for the ticket's questions
      // markAnswer already saved per question; recompute
      recomputeTicketProgress(s.ticketIndex);
      if (miniActive() && miniDraft()?.ticketIndex === s.ticketIndex) writeStorage(MINI_DRAFT_KEY, 'null');
    }

    if (!preview && s.mode === 'marathon') v7Marathon?.finish(s,correct);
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
    if (mistakes.length === 0 || mode === 'marathon') {
      block.style.display = 'none';
    } else {
      block.style.display = '';
      mistakes.forEach(({ q, selected, index }) => {
        const lang = answerLang(s, index);
        const opts = getQuestionOptions(q, lang);
        const correctIdx = (correctOption(q, lang) || 1) - 1;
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
        const questionLabel = `${miniActive() ? t('question') : 'Вопрос'} № ${q.number || ''}`;
        const imgAlt = miniActive() ? questionLabel : `Иллюстрация к вопросу ${q.number}`;
        const imgHtml = imgSrc ? `<img class="mistake-img" src="${escapeAttr(imgSrc)}" alt="${escapeAttr(imgAlt)}" loading="lazy" onerror="this.style.display='none'">` : '';
        const expl = getQuestionExplanation(q, lang);
        const autoNote = q.explanation_type === 'auto' ? `<div class="explanation-note">${escapeHtml(t('autoNote'))}</div>` : '';
        const explanation = miniActive() ? escapeHtml(t('explanation')) : 'Пояснение:';
        const explHtml = expl ? `<div class="mistake-expl"><strong>${explanation}</strong> ${escapeHtml(expl)}${autoNote}</div>` : '';

        item.innerHTML = `
          <div class="mistake-head">
            <span class="mistake-qnum">${escapeHtml(questionLabel)}</span>
            ${miniActive() ? '' : '<span class="mistake-badge">Ошибка</span>'}
          </div>
          ${imgHtml}
          <div class="mistake-text">${escapeHtml(getQuestionText(q, lang))}</div>
          <div class="mistake-answers">${answersHtml}</div>
          ${explHtml}
        `;
        list.appendChild(item);
      });
    }

    const learning = Boolean(s?.lessonBlock);
    resultCard.classList.toggle('ld-lesson-result', learning);
    if (learning) {
      resultTitle.textContent = ({ru:'Тест завершён', uz:'Test yakunlandi', uz_cyrl:'Тест якунланди'})[activeLang];
      $('resultVerdict').textContent = lessonDesignCopy().coverage(correct, total);
    }
    const tx = lessonCopy();
    $('lessonResultStage').hidden = !learning;
    $('lessonResultStage').textContent = learning ? tx.review : '';
    const flow = lessonFlow();
    $('lessonResultVideos').textContent = learning && mistakes.length ? flow.review + ' · ' + mistakes.length : flow.review;
    $('lessonResultVideos').hidden = !learning || !mistakes.length;
    $('lessonNextBlock').textContent = flow.next;
    $('lessonNextBlock').hidden = !learning || !nextLessonBlock(s.lessonBlock);
    $('i18nRetry').textContent = learning ? flow.practice : t('retry');
    $('i18nRetryErrors').textContent = learning ? tx.repeat : t('retryErrors');
    $('i18nToTickets').textContent = learning ? tx.back : t('toTickets');
    // buttons visibility
    $('btnRetryErrors').style.display = !learning && mode !== 'marathon' && mistakes.length > 0 ? '' : 'none';
    if (v7Ui) {
      $('btnShareResult').hidden = mode === 'marathon';
      if (mode === 'marathon') {
        const copy = v7Module.v7Copy(activeLang);
        resultModeLabel.textContent = copy.names[2];
        resultTitle.textContent = copy.finished;
        $('i18nRetry').textContent = copy.restart;
        $('i18nToTickets').textContent = copy.nav[0];
      }
    }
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
    if (s.mode === 'marathon') { void startMarathon(true); return; }
    if (s.lessonBlock) {
      const missed = new Set(s.lessonMissed || []);
      const questions = s.questions.filter(q => missed.has(q.number));
      startLessonPractice(questions.length ? questions : null, s.lessonBlock);
      return;
    }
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
      if (sel === undefined || !isCorrect(q, sel, answerLang(s, i))) wrong.push(q);
    });
    if (wrong.length === 0) {
      alert(t('noErrorsSession'));
      return;
    }
    if (s.lessonBlock) { startLessonPractice(wrong, s.lessonBlock); return; }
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
  function ensureQuestions(background = false, full = hasAccess()) {
    if (DATA && (fullQuestionBank === full || (!full && hasAccess()))) return Promise.resolve(true);
    const status = $('questionsStatus');
    if (!background) {
      questionDataRequestedByUser = true;
      status.hidden = false;
      status.textContent = QUESTION_STATUS[activeLang][0];
    }
    if (questionDataRequest) {
      return questionDataRequest.then(ready => ready && ensureQuestions(background, full));
    }
    questionDataRequest = (async () => {
      const base = String(CONFIG.API_URL).replace(/\/$/, '');
      const response = await fetch(`${base}/api/questions?bank=open-1${miniActive() ? '&edition=audit-r1' : ''}`, full ? {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: getTelegramWebApp()?.initData })
      } : undefined);
      if (!response.ok) throw new Error('Questions unavailable');
      const data = await response.json();
      if (!Array.isArray(data?.questions) || !data.questions.length || (full && !hasAccess())) {
        throw new Error('No questions');
      }
      QUESTIONS = data.questions.slice().sort((a, b) => (a.number || 0) - (b.number || 0));
      byNumber = new Map(QUESTIONS.map(question => [question.number, question]));
      DATA = data;
      fullQuestionBank = full;
      buildTickets();
      updateLangUI();
      applyI18n();
      if (currentSession && viewQuiz.style.display !== 'none') renderQuestion();
      if (viewHome.style.display !== 'none') {
        renderHome();
        if (searchInput.value.trim()) handleSearch();
      }
      status.hidden = true;
      return true;
    })().catch(() => {
      if (questionDataRequestedByUser) {
        status.textContent = QUESTION_STATUS[activeLang][1];
        if (searchInput.value.trim()) searchResults.textContent = status.textContent;
      }
      return false;
    }).finally(() => {
      questionDataRequest = null;
      questionDataRequestedByUser = false;
    });
    return questionDataRequest;
  }

  function runWithQuestions(action, full = hasAccess()) {
    void ensureQuestions(false, full).then(ready => {
      if (ready && !currentSession && (viewHome.style.display !== 'none' || (v7Ui && document.documentElement.dataset.miniPage === 'profile'))) action();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
