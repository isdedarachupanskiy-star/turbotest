# Update index.html: add third language button and change labels to be i18n-ready
html = open('index.html','r',encoding='utf-8').read()
old = '''          <div class="lang-switch" id="langSwitch" title="Язык вопросов">
            <button class="chip chip-active" data-lang="ru">RU</button>
            <button class="chip" data-lang="uz" id="langUzBtn">UZ</button>
          </div>'''
new = '''          <div class="lang-switch" id="langSwitch" title="Язык / Til">
            <button class="chip chip-active" data-lang="ru">RU</button>
            <button class="chip" data-lang="uz" id="langUzBtn">UZ</button>
            <button class="chip" data-lang="uz_cyrl" id="langUzCyrlBtn">ЎЗ</button>
          </div>'''
assert old in html, 'not found'
html = html.replace(old, new)
# change static hero/buttons text to have ids/hooks where needed - easier to replace in JS, but also add data-i18n attributes
# Add a few ids
html = html.replace('<span class="brand-sub">Подготовка к экзамену</span>', '<span class="brand-sub" id="i18nBrandSub">Подготовка к экзамену</span>')
html = html.replace('<p class="eyebrow">Официальные вопросы экзамена</p>', '<p class="eyebrow" id="i18nEyebrow">Официальные вопросы экзамена</p>', 1)
html = html.replace('<h1>Тренируйтесь на реальных билетах</h1>', '<h1 id="i18nHeroTitle">Тренируйтесь на реальных билетах</h1>')
html = html.replace('<p class="hero-lead">Все вопросы с вариантами ответов и правильными ответами. Ошибки сохраняются — можно повторить именно их.</p>', '<p class="hero-lead" id="i18nHeroLead">Все вопросы с вариантами ответов и правильными ответами. Ошибки сохраняются — можно повторить именно их.</p>')
html = html.replace('<span class="stat-label">вопросов</span>', '<span class="stat-label" id="i18nStatQuestions">вопросов</span>',1)
html = html.replace('<span class="stat-label">решено билетов</span>', '<span class="stat-label" id="i18nStatSolved">решено билетов</span>',1)
html = html.replace('<span class="stat-label">в «Моих ошибках»</span>', '<span class="stat-label" id="i18nStatErrors">в «Моих ошибках»</span>',1)
html = html.replace('''            <button class="btn btn-primary" id="btnExam">
              <span class="btn-icon" aria-hidden="true">⏱</span>
              Режим экзамена
            </button>''',
'''            <button class="btn btn-primary" id="btnExam">
              <span class="btn-icon" aria-hidden="true">⏱</span>
              <span id="i18nBtnExam">Режим экзамена</span>
            </button>''')
html = html.replace('''            <button class="btn btn-secondary" id="btnRandomTicket">
              <span class="btn-icon" aria-hidden="true">🎲</span>
              Случайный билет
            </button>''',
'''            <button class="btn btn-secondary" id="btnRandomTicket">
              <span class="btn-icon" aria-hidden="true">🎲</span>
              <span id="i18nBtnRandom">Случайный билет</span>
            </button>''')
html = html.replace('''            <button class="btn btn-secondary" id="btnMyErrors">
              <span class="btn-icon" aria-hidden="true">↺</span>
              Мои ошибки
            </button>''',
'''            <button class="btn btn-secondary" id="btnMyErrors">
              <span class="btn-icon" aria-hidden="true">↺</span>
              <span id="i18nBtnErrors">Мои ошибки</span>
            </button>''')
html = html.replace('placeholder="Поиск по тексту или номеру вопроса..."', 'placeholder="Поиск по тексту или номеру вопроса..." id="i18nSearchPlaceholder"')
# actually input can't have duplicate id; better set id on input already has id searchInput
html = html.replace('<h2>Билеты</h2>', '<h2 id="i18nTicketsTitle">Билеты</h2>',1)
html = html.replace('<p class="section-sub">10 вопросов в каждом. Последний билет может содержать меньше.</p>', '<p class="section-sub" id="i18nTicketsSub">10 вопросов в каждом. Последний билет может содержать меньше.</p>',1)
html = html.replace('''          <button class="btn btn-ghost" id="quizBack">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Назад
          </button>''',
'''          <button class="btn btn-ghost" id="quizBack">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span id="i18nBack">Назад</span>
          </button>''')
html = html.replace('<button class="btn btn-secondary" id="prevQ" type="button">Назад</button>', '<button class="btn btn-secondary" id="prevQ" type="button"><span id="i18nPrev">Назад</span></button>')
html = html.replace('<button class="btn btn-primary" id="nextQ" type="button">Дальше</button>', '<button class="btn btn-primary" id="nextQ" type="button"><span id="i18nNext">Дальше</span></button>')
html = html.replace('<div class="explanation-label">Пояснение</div>', '<div class="explanation-label" id="i18nExplanation">Пояснение</div>')
html = html.replace('<button class="btn btn-primary" id="btnRetry">Пройти заново</button>', '<button class="btn btn-primary" id="btnRetry"><span id="i18nRetry">Пройти заново</span></button>')
html = html.replace('<button class="btn btn-secondary" id="btnRetryErrors">Только ошибки</button>', '<button class="btn btn-secondary" id="btnRetryErrors"><span id="i18nRetryErrors">Только ошибки</span></button>')
html = html.replace('<button class="btn btn-ghost" id="btnResultHome">К билетам</button>', '<button class="btn btn-ghost" id="btnResultHome"><span id="i18nToTickets">К билетам</span></button>')
html = html.replace('<h2>Ошибки</h2>', '<h2 id="i18nMistakesTitle">Ошибки</h2>',1)
html = html.replace('<p class="section-sub">Разберите вопросы, в которых был выбран неверный ответ.</p>', '<p class="section-sub" id="i18nMistakesSub">Разберите вопросы, в которых был выбран неверный ответ.</p>',1)
html = html.replace('<span class="result-score-label">верно</span>', '<span class="result-score-label" id="i18nCorrectLabel">верно</span>')
html = html.replace('<span class="rstat-l">Правильно</span>', '<span class="rstat-l" id="i18nResCorrect">Правильно</span>')
html = html.replace('<span class="rstat-l">Ошибок</span>', '<span class="rstat-l" id="i18nResWrong">Ошибок</span>')
html = html.replace('<span class="rstat-l">Время</span>', '<span class="rstat-l" id="i18nResTime">Время</span>')
open('index.html','w',encoding='utf-8').write(html)
print('ok')
