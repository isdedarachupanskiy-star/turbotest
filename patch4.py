import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# hook applyI18n into init and language switch
s=s.replace("""    // default lang
    if (activeLang !== 'uz' && activeLang !== 'ru') activeLang = 'ru';
    syncLangButtons();
  }""",
"""    // default lang
    if (!['ru','uz','uz_cyrl'].includes(activeLang)) activeLang = 'ru';
    syncLangButtons();
    applyI18n();
  }""")

# language click
old="""    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        activeLang = btn.dataset.lang;
        localStorage.setItem(LANG_KEY, activeLang);
        syncLangButtons();
        if (currentSession) renderQuestion();
        if (!viewHome.style.display || viewHome.style.display !== 'none') { /* no-op */ }
        // re-render search results if visible
        if (searchInput.value.trim()) handleSearch();
      });
    });"""
new="""    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        activeLang = btn.dataset.lang;
        localStorage.setItem(LANG_KEY, activeLang);
        syncLangButtons();
        applyI18n();
        if (!viewHome.style.display || viewHome.style.display !== 'none') { renderHome(); }
        if (currentSession) { renderSessionChrome(); renderQuestion(); if (currentSession.finished) { /* result already rendered */ } }
        if (searchInput.value.trim()) handleSearch();
      });
    });"""
if old not in s:
    print('MISS')
else:
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
