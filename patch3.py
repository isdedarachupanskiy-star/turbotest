import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# add applyI18n after syncLangButtons
old = """  function syncLangButtons() {
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.classList.toggle('chip-active', btn.dataset.lang === activeLang);
    });
  }"""
new = """  function syncLangButtons() {
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.classList.toggle('chip-active', btn.dataset.lang === activeLang);
    });
  }

  function applyI18n() {
    document.documentElement.lang = activeLang === 'uz_cyrl' ? 'uz-Cyrl' : (activeLang === 'uz' ? 'uz' : 'ru');
    const set = (id, val) => { const el=; if(el) el.textContent = val; };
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
    const si = searchInput; if (si) si.placeholder = t('searchPlaceholder');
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
    // footer
    const fs = document.querySelector('.footer-inner p.muted'); if (fs) fs.textContent = t('offlineNote');
  }"""
if old not in s:
    print('MISS')
    sys.exit(1)
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('ok')
