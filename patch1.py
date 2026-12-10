import sys

p='app.js'
s=open(p,'r',encoding='utf-8').read()

old = """  const STORAGE_KEY = 'pdd_uz_progress_v1';
  const THEME_KEY = 'pdd_uz_theme';
  const LANG_KEY = 'pdd_uz_lang';
  const QUESTIONS_PER_TICKET = 10;
  const EXAM_QUESTIONS = 20;
  const EXAM_MINUTES = 25;
  const EXAM_MAX_ERRORS = 2;"""
new = """  const STORAGE_KEY = 'pdd_uz_progress_v1';
  const THEME_KEY = 'pdd_uz_theme';
  const LANG_KEY = 'pdd_uz_lang';
  const QUESTIONS_PER_TICKET = 10;
  const EXAM_QUESTIONS = 20;
  const EXAM_MINUTES = 25;
  const EXAM_MAX_ERRORS = 2;

  const I18N = {
    ru: {
      brandSub:'Подготовка к экзамену', eyebrow:'Официальные вопросы экзамена', heroTitle:'Тренируйтесь на реальных билетах',
      heroLead:'Все вопросы с вариантами ответов и правильными ответами. Ошибки сохраняются — можно повторить именно их.',
      statQuestions:'вопросов', statSolved:'решено билетов', statErrors:'в «Моих ошибках»',
      btnExam:'Режим экзамена', btnRandom:'Случайный билет', btnErrors:'Мои ошибки',
      searchPlaceholder:'Поиск по тексту или номеру вопроса...', ticketsTitle:'Билеты',
      ticketsSub:'10 вопросов в каждом. Последний билет может содержать меньше.',
      back:'Назад', prev:'Назад', next:'Дальше', finish:'Завершить',
      explanation:'Пояснение', retry:'Пройти заново', retryErrors:'Только ошибки', toTickets:'К билетам',
      mistakesTitle:'Ошибки', mistakesSub:'Разберите вопросы, в которых был выбран неверный ответ.',
      correctLabel:'верно', resCorrect:'Правильно', resWrong:'Ошибок', resTime:'Время',
      question:'Вопрос', of:'из', ticket:'Билет', tickets:'билетов',
      noErrors:'В разделе «Мои ошибки» пока пусто. Ошибки появятся здесь после прохождения билетов.',
      noErrorsSession:'Ошибок в этом билете нет.',
      exitExam:'Выйти из экзамена? Прогресс этого экзамена не будет сохранён как результат.',
      nothingFound:'Ничего не найдено по запросу', questionsN:'вопросов',
      perfect:'Без ошибок', started:'Начат', result:'Результат', examResult:'Результат экзамена', repeatResult:'Результат повторения',
      ticketDone:'Билет завершён', examDone:'Экзамен завершён', timeUp:'Время вышло',
      correct:'Правильно!', incorrect:'Неправильно. Правильный ответ:', explanationWord:'Пояснение',
      yourAnswer:'Ваш ответ', correctAnswer:'Правильный ответ', errorsWord:'Ошибки', noExplanation:'Пояснения для этого вопроса пока нет.',
      examPassed:'Экзамен сдан', examFailed:'Экзамен не сдан', examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,
      excellent:'Отлично! Без ошибок', excellentNote:'Все ответы верные. Можно переходить к следующему билету.',
      good:'Хороший результат', goodNote:'Есть ошибки — повторите их, чтобы закрепить.',
      bad:'Нужно повторить', badNote:'Разберите ошибки и попробуйте пройти билет ещё раз.',
      modeTicket:'Билет', modeRandom:'Случайный билет', modeExam:Экзамен · 20 вопросов · 25 минут, modeErrors:'Повторение ошибок',
      sourceLabel:'Источник данных:', offlineNote:'Сайт работает офлайн. Прогресс хранится только в вашем браузере.',
      solvedOf:'решено', errorsCount:'Ошибок:', allowed:'(допустимо', qNum:'Вопрос №', ticketN:(n)=>Билет ,
      questionsRange:(a,b)=>Вопросы –, ticketsMeta:(t,n)=>${t} билетов · по  вопросов,
      answerPrefix:'Правильный ответ:',
    },
    uz: {
      brandSub:'Imtihonga tayyorgarlik', eyebrow:'Rasmiy imtihon savollari', heroTitle:'Haqiqiy savollar bilan mashq qiling',
      heroLead:'Barcha savollar javob variantlari va to‘g‘ri javoblar bilan. Xatolar saqlanadi — faqat ularni qayta ishlash mumkin.',
      statQuestions:'savol', statSolved:'yechilgan bilet', statErrors:'«Xatolarim»da',
      btnExam:'Imtihon rejimi', btnRandom:'Tasodifiy bilet', btnErrors:'Xatolarim',
      searchPlaceholder:'Savol matni yoki raqami bo‘yicha qidirish...', ticketsTitle:'Biletlar',
      ticketsSub:'Har birida 10 ta savol. Oxirgi biletda kamroq bo‘lishi mumkin.',
      back:'Orqaga', prev:'Orqaga', next:'Keyingi', finish:'Yakunlash',
      explanation:'Izoh', retry:'Qayta yechish', retryErrors:'Faqat xatolar', toTickets:'Biletlarga',
      mistakesTitle:'Xatolar', mistakesSub:'Noto‘g‘ri javob berilgan savollarni ko‘rib chiqing.',
      correctLabel:'to‘g‘ri', resCorrect:'To‘g‘ri', resWrong:'Xato', resTime:'Vaqt',
      question:'Savol', of:'/', ticket:'Bilet', tickets:'ta bilet',
      noErrors:'«Xatolarim» bo‘limi hozircha bo‘sh. Biletlarni yechgandan so‘ng xatolar shu yerda paydo bo‘ladi.',
      noErrorsSession:'Bu biletda xatolar yo‘q.',
      exitExam:'Imtihondan chiqasizmi? Bu imtihon natijasi saqlanmaydi.',
      nothingFound:'So‘rov bo‘yicha hech narsa topilmadi', questionsN:'savol',
      perfect:'Xatosiz', started:'Boshlangan', result:'Natija', examResult:'Imtihon natijasi', repeatResult:'Takrorlash natijasi',
      ticketDone:'Bilet yakunlandi', examDone:'Imtihon yakunlandi', timeUp:'Vaqt tugadi',
      correct:'To‘g‘ri!', incorrect:'Noto‘g‘ri. To‘g‘ri javob:', explanationWord:'Izoh',
      yourAnswer:'Sizning javobingiz', correctAnswer:'To‘g‘ri javob', errorsWord:'Xatolar', noExplanation:'Bu savol uchun izoh hozircha yo‘q.',
      examPassed:'Imtihon topshirildi', examFailed:'Imtihon topshirilmadi', examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O‘tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To‘g‘ri javoblar:  / .,
      excellent:'A’lo! Xatosiz', excellentNote:'Barcha javoblar to‘g‘ri. Keyingi biletga o‘tishingiz mumkin.',
      good:'Yaxshi natija', goodNote:'Xatolar bor — ularni takrorlab mustahkamlang.',
      bad:'Qayta ishlash kerak', badNote:'Xatolarni ko‘rib chiqing va biletni yana yeching.',
      modeTicket:'Bilet', modeRandom:'Tasodifiy bilet', modeExam:Imtihon · 20 savol · 25 daqiqa, modeErrors:'Xatolarni takrorlash',
      sourceLabel:'Maʼlumot manbai:', offlineNote:'Sayt oflayn ishlaydi. Natijalar faqat brauzeringizda saqlanadi.',
      solvedOf:'yechildi', errorsCount:'Xatolar:', allowed:'(ruxsat etiladi', qNum:'Savol №', ticketN:(n)=>Bilet ,
      questionsRange:(a,b)=>Savollar –, ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,
      answerPrefix:'To‘g‘ri javob:',
    },
    uz_cyrl: {
      brandSub:'Имтиҳонга тайёргарлик', eyebrow:'Расмий имтиҳон саволлари', heroTitle:'Ҳақиқий саволлар билан машқ қилинг',
      heroLead:'Барча саволлар жавоб вариантлари ва тўғри жавоблар билан. Хатолар сақланади — фақат уларни қайта ишлаш мумкин.',
      statQuestions:'савол', statSolved:'ечилган билет', statErrors:'«Хатоларим»да',
      btnExam:'Имтиҳон режими', btnRandom:'Тасодифий билет', btnErrors:'Хатоларим',
      searchPlaceholder:'Савол матни ёки рақами бўйича қидириш...', ticketsTitle:'Билетлар',
      ticketsSub:'Ҳар бирида 10 та савол. Охирги билетда камроқ бўлиши мумкин.',
      back:'Орқага', prev:'Орқага', next:'Кейинги', finish:'Якунлаш',
      explanation:'Изоҳ', retry:'Қайта ечиш', retryErrors:'Фақат хатолар', toTickets:'Билетларга',
      mistakesTitle:'Хатолар', mistakesSub:'Нотўғри жавоб берилган саволларни кўриб чиқинг.',
      correctLabel:'тўғри', resCorrect:'Тўғри', resWrong:'Хато', resTime:'Вақт',
      question:'Савол', of:'/', ticket:'Билет', tickets:'та билет',
      noErrors:'«Хатоларим» бўлими ҳозирча бўш. Билетларни ечгандан сўнг хатолар шу ерда пайдо бўлади.',
      noErrorsSession:'Бу билетда хатолар йўқ.',
      exitExam:'Имтиҳондан чиқасизми? Бу имтиҳон натижаси сақланмайди.',
      nothingFound:'Сўров бўйича ҳеч нарса топилмади', questionsN:'савол',
      perfect:'Хатосиз', started:'Бошланган', result:'Натижа', examResult:'Имтиҳон натижаси', repeatResult:'Такрорлаш натижаси',
      ticketDone:'Билет якунланди', examDone:'Имтиҳон якунланди', timeUp:'Вақт тугади',
      correct:'Тўғри!', incorrect:'Нотўғри. Тўғри жавоб:', explanationWord:'Изоҳ',
      yourAnswer:'Сизнинг жавобингиз', correctAnswer:'Тўғри жавоб', errorsWord:'Хатолар', noExplanation:'Бу савол учун изоҳ ҳозирча йўқ.',
      examPassed:'Имтиҳон топширилди', examFailed:'Имтиҳон топширилмади', examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,
      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,
      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,
      excellent:'Аъло! Хатосиз', excellentNote:'Барча жавоблар тўғри. Кейинги билетга ўтишингиз мумкин.',
      good:'Яхши натижа', goodNote:'Хатолар бор — уларни такрорлаб мустаҳкамланг.',
      bad:'Қайта ишлаш керак', badNote:'Хатоларни кўриб чиқинг ва билетни яна ечинг.',
      modeTicket:'Билет', modeRandom:'Тасодифий билет', modeExam:Имтиҳон · 20 савол · 25 дақиқа, modeErrors:'Хатоларни такрорлаш',
      sourceLabel:'Маълумот манбаи:', offlineNote:'Сайт офлайн ишлайди. Натижалар фақат браузерингизда сақланади.',
      solvedOf:'ечилди', errorsCount:'Хатолар:', allowed:'(рухсат этилади', qNum:'Савол №', ticketN:(n)=>Билет ,
      questionsRange:(a,b)=>Саволлар –, ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,
      answerPrefix:'Тўғри жавоб:',
    }
  };
  function t(key, ...args){ const d=I18N[activeLang]||I18N.ru; const v=d[key]; return typeof v==='function'?v(...args):(v ?? (I18N.ru[key] ?? key)); }"""
if old not in s:
    print('NOT FOUND')
    sys.exit(1)
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('ok')
